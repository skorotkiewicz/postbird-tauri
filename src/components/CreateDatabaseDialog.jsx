import { invoke } from "@tauri-apps/api/core";
import { useState } from "preact/hooks";

const CreateDatabaseDialog = ({ isOpen, onClose, connection, onSuccess }) => {
	const [databaseName, setDatabaseName] = useState("");
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const [success, setSuccess] = useState("");

	const handleCreate = async () => {
		if (!databaseName.trim()) {
			setError("Database name is required");
			return;
		}

		setLoading(true);
		setError("");
		setSuccess("");

		try {
			const result = await invoke("execute_sql", {
				request: {
					connection_string: connection.connectionString,
					sql: `CREATE DATABASE "${databaseName.trim()}"`,
				},
			});

			if (result.success) {
				setSuccess("Database created successfully");
				setTimeout(() => {
					handleClose();
					onSuccess?.();
				}, 1500);
			} else {
				setError(result.error || "Failed to create database");
			}
		} catch (err) {
			setError(err.message || "Failed to create database");
		} finally {
			setLoading(false);
		}
	};

	const handleClose = () => {
		setDatabaseName("");
		setError("");
		setSuccess("");
		onClose();
	};

	if (!isOpen) return null;

	return (
		<div
			style={{
				position: "fixed",
				top: 0,
				left: 0,
				right: 0,
				bottom: 0,
				backgroundColor: "rgba(0, 0, 0, 0.7)",
				backdropFilter: "blur(4px)",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				zIndex: 1000,
			}}
		>
			<div
				style={{
					backgroundColor: "var(--background)",
					border: "1px solid var(--border)",
					borderRadius: "0.5rem",
					padding: "1.5rem",
					minWidth: "400px",
					maxWidth: "500px",
					boxShadow: "0 10px 25px rgba(0, 0, 0, 0.2)",
				}}
			>
				{/* Header */}
				<div
					style={{
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
						marginBottom: "1.5rem",
					}}
				>
					<h3
						style={{
							margin: 0,
							color: "var(--text-primary)",
						}}
					>
						Create Database
					</h3>
					<button
						type="button"
						onClick={handleClose}
						style={{
							background: "none",
							border: "none",
							fontSize: "1.5rem",
							cursor: "pointer",
							color: "var(--text-secondary)",
						}}
					>
						×
					</button>
				</div>

				{/* Form */}
				<div style={{ marginBottom: "1.5rem" }}>
					<label
						htmlFor="database-name"
						style={{
							display: "block",
							marginBottom: "0.5rem",
							color: "var(--text-primary)",
							fontWeight: "500",
						}}
					>
						Database Name
					</label>
					<input
						id="database-name"
						type="text"
						value={databaseName}
						onChange={(e) => setDatabaseName(e.target.value)}
						placeholder="Enter database name"
						disabled={loading}
						style={{
							width: "100%",
							padding: "0.75rem",
							border: "1px solid var(--border)",
							borderRadius: "0.25rem",
							backgroundColor: "var(--surface)",
							color: "var(--text-primary)",
							fontSize: "1rem",
						}}
					/>
				</div>

				{/* Error/Success Messages */}
				{error && (
					<div
						style={{
							padding: "0.75rem",
							backgroundColor: "#fef2f2",
							border: "1px solid #fecaca",
							borderRadius: "0.25rem",
							color: "#dc2626",
							marginBottom: "1rem",
							fontSize: "0.875rem",
						}}
					>
						{error}
					</div>
				)}

				{success && (
					<div
						style={{
							padding: "0.75rem",
							backgroundColor: "#f0fdf4",
							border: "1px solid #bbf7d0",
							borderRadius: "0.25rem",
							color: "#16a34a",
							marginBottom: "1rem",
							fontSize: "0.875rem",
						}}
					>
						{success}
					</div>
				)}

				{/* Actions */}
				<div
					style={{
						display: "flex",
						gap: "0.75rem",
						justifyContent: "flex-end",
					}}
				>
					<button
						type="button"
						onClick={handleClose}
						disabled={loading}
						style={{
							padding: "0.5rem 1rem",
							border: "1px solid var(--border)",
							borderRadius: "0.25rem",
							backgroundColor: "var(--surface)",
							color: "var(--text-primary)",
							cursor: "pointer",
							fontSize: "0.875rem",
						}}
					>
						Cancel
					</button>
					<button
						type="button"
						onClick={handleCreate}
						disabled={loading || !databaseName.trim()}
						style={{
							padding: "0.5rem 1rem",
							border: "none",
							borderRadius: "0.25rem",
							backgroundColor: "var(--primary-color)",
							color: "white",
							cursor: "pointer",
							fontSize: "0.875rem",
						}}
					>
						{loading ? "Creating..." : "Create Database"}
					</button>
				</div>
			</div>
		</div>
	);
};

export default CreateDatabaseDialog;
