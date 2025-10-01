import { invoke } from "@tauri-apps/api/core";
import { useState } from "preact/hooks";

const ConnectionForm = ({ onConnect, onCancel }) => {
	const [formData, setFormData] = useState({
		host: "localhost",
		port: "5432",
		database: "postgres",
		username: "",
		password: "",
		ssl: false,
		tabName: "",
	});
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const [saveConnection, setSaveConnection] = useState(false);

	const handleInputChange = (field) => (e) => {
		setFormData((prev) => ({
			...prev,
			[field]: e.target.value,
		}));
	};

	const handleCheckboxChange = (field) => (e) => {
		setFormData((prev) => ({
			...prev,
			[field]: e.target.checked,
		}));
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setLoading(true);
		setError("");

		try {
			const connectionString = `postgresql://${formData.username}:${formData.password}@${formData.host}:${formData.port}/${formData.database}${formData.ssl ? "?sslmode=require" : ""}`;

			const options = {
				...formData,
				port: parseInt(formData.port, 10),
			};

			const result = await invoke("test_connection", {
				connectionString,
				options,
			});

			if (result.success) {
				const connectionData = {
					...formData,
					connectionString,
					tabName: formData.tabName || `${formData.host}:${formData.port}`,
				};

				// Save connection if requested
				if (saveConnection) {
					const savedConnections = JSON.parse(
						localStorage.getItem("postbird-connections") || "[]",
					);
					const newConnection = {
						id: Date.now(),
						...connectionData,
						savedAt: new Date().toISOString(),
					};
					savedConnections.push(newConnection);
					localStorage.setItem(
						"postbird-connections",
						JSON.stringify(savedConnections),
					);
				}

				onConnect(connectionData);
			} else {
				setError(result.error || "Connection failed");
			}
		} catch (err) {
			setError(err.message || "Connection failed");
		} finally {
			setLoading(false);
		}
	};

	return (
		<div class="connection-form">
			<h2>Connect to PostgreSQL</h2>

			{error && (
				<div
					style={{
						padding: "0.75rem",
						backgroundColor: "#fef2f2",
						border: "1px solid #fecaca",
						borderRadius: "0.375rem",
						color: "#dc2626",
						marginBottom: "1rem",
					}}
				>
					{error}
				</div>
			)}

			<form onSubmit={handleSubmit}>
				<div class="form-group">
					<label for="tabName" class="form-label">
						Connection Name (optional)
					</label>
					<input
						id="tabName"
						type="text"
						class="form-input"
						value={formData.tabName}
						onChange={handleInputChange("tabName")}
						placeholder="My Database Connection"
					/>
				</div>

				<div class="form-row">
					<div class="form-group">
						<label for="host" class="form-label">
							Host
						</label>
						<input
							id="host"
							type="text"
							class="form-input"
							value={formData.host}
							onChange={handleInputChange("host")}
							required
						/>
					</div>
					<div class="form-group">
						<label for="port" class="form-label">
							Port
						</label>
						<input
							id="port"
							type="number"
							class="form-input"
							value={formData.port}
							onChange={handleInputChange("port")}
							required
						/>
					</div>
				</div>

				<div class="form-group">
					<label for="database" class="form-label">
						Database
					</label>
					<input
						id="database"
						type="text"
						class="form-input"
						value={formData.database}
						onChange={handleInputChange("database")}
						required
					/>
				</div>

				<div class="form-row">
					<div class="form-group">
						<label for="username" class="form-label">
							Username
						</label>
						<input
							id="username"
							type="text"
							class="form-input"
							value={formData.username}
							onChange={handleInputChange("username")}
							required
						/>
					</div>
					<div class="form-group">
						<label for="password" class="form-label">
							Password
						</label>
						<input
							id="password"
							type="password"
							class="form-input"
							value={formData.password}
							onChange={handleInputChange("password")}
						/>
					</div>
				</div>

				<div class="form-group">
					<label
						style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
					>
						<input
							type="checkbox"
							checked={formData.ssl}
							onChange={handleCheckboxChange("ssl")}
						/>
						Use SSL
					</label>
				</div>

				<div class="form-group">
					<label
						style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
					>
						<input
							type="checkbox"
							checked={saveConnection}
							onChange={(e) => setSaveConnection(e.target.checked)}
						/>
						Save this connection
					</label>
				</div>

				<div
					style={{ display: "flex", gap: "1rem", justifyContent: "flex-end" }}
				>
					<button
						type="button"
						class="btn btn-secondary"
						onClick={onCancel}
						disabled={loading}
					>
						Cancel
					</button>
					<button type="submit" class="btn btn-primary" disabled={loading}>
						{loading ? (
							<span class="loading">
								<span class="spinner"></span>
								Connecting...
							</span>
						) : (
							"Connect"
						)}
					</button>
				</div>
			</form>
		</div>
	);
};

export default ConnectionForm;
