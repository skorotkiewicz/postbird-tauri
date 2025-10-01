import { invoke } from "@tauri-apps/api/core";
import { useState } from "preact/hooks";

const ImportDialog = ({ isOpen, onClose, connection }) => {
	const [sqlContent, setSqlContent] = useState("");
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const [success, setSuccess] = useState("");

	const handleFileSelect = (event) => {
		const file = event.target.files[0];
		if (file) {
			const reader = new FileReader();
			reader.onload = (e) => {
				setSqlContent(e.target.result);
			};
			reader.readAsText(file);
		}
	};

	const handleImport = async () => {
		if (!sqlContent.trim()) {
			setError("Please enter SQL content or select a file");
			return;
		}

		setLoading(true);
		setError("");
		setSuccess("");

		try {
			// Split SQL content into individual statements
			const statements = sqlContent
				.split(";")
				.map((s) => s.trim())
				.filter((s) => s.length > 0 && !s.startsWith("--"));

			let executedCount = 0;
			const errors = [];

			for (const statement of statements) {
				if (statement.trim().length === 0) continue;

				try {
					const result = await invoke("execute_sql", {
						request: {
							connection_string: connection.connectionString,
							sql: statement,
						},
					});

					if (result.success) {
						executedCount++;
					} else {
						errors.push(
							`Statement failed: ${statement} - Error: ${result.error}`,
						);
					}
				} catch (err) {
					errors.push(`Statement failed: ${statement} - Error: ${err.message}`);
				}
			}

			if (errors.length === 0) {
				setSuccess(`Successfully executed ${executedCount} SQL statements`);
				setSqlContent("");
			} else {
				setError(
					`Executed ${executedCount} statements, ${errors.length} failed. Errors: ${errors.join("\n")}`,
				);
			}
		} catch (err) {
			setError(err.message || "Import failed");
		} finally {
			setLoading(false);
		}
	};

	const handleClose = () => {
		setSqlContent("");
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
				backgroundColor: "rgba(0, 0, 0, 0.5)",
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
					minWidth: "600px",
					maxWidth: "90vw",
					maxHeight: "90vh",
					overflow: "auto",
				}}
			>
				<div
					style={{
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
						marginBottom: "1rem",
					}}
				>
					<h3
						style={{
							margin: 0,
							color: "var(--text-primary)",
						}}
					>
						Import SQL to: {connection.database}
					</h3>
					<button
						type="button"
						onClick={handleClose}
						style={{
							padding: "0.5rem",
							border: "none",
							borderRadius: "0.25rem",
							backgroundColor: "var(--surface)",
							color: "var(--text-primary)",
							cursor: "pointer",
						}}
					>
						✕
					</button>
				</div>

				{error && (
					<div
						style={{
							padding: "0.75rem",
							backgroundColor: "#fef2f2",
							border: "1px solid #fecaca",
							borderRadius: "0.375rem",
							color: "#dc2626",
							marginBottom: "1rem",
							whiteSpace: "pre-wrap",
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
							borderRadius: "0.375rem",
							color: "#16a34a",
							marginBottom: "1rem",
						}}
					>
						{success}
					</div>
				)}

				<div style={{ marginBottom: "1rem" }}>
					<label
						htmlFor="sql-file-input"
						style={{
							display: "block",
							marginBottom: "0.5rem",
							color: "var(--text-secondary)",
							fontWeight: "500",
						}}
					>
						Select SQL File (optional)
					</label>
					<input
						id="sql-file-input"
						type="file"
						accept=".sql,.txt"
						onChange={handleFileSelect}
						style={{
							width: "100%",
							padding: "0.5rem",
							border: "1px solid var(--border)",
							borderRadius: "0.25rem",
							backgroundColor: "var(--background)",
							color: "var(--text-primary)",
							marginBottom: "1rem",
						}}
					/>
				</div>

				<div style={{ marginBottom: "1rem" }}>
					<label
						htmlFor="sql-content-textarea"
						style={{
							display: "block",
							marginBottom: "0.5rem",
							color: "var(--text-secondary)",
							fontWeight: "500",
						}}
					>
						SQL Content
					</label>
					<textarea
						id="sql-content-textarea"
						value={sqlContent}
						onChange={(e) => setSqlContent(e.target.value)}
						placeholder="Enter SQL statements here... (separate multiple statements with semicolons)"
						style={{
							width: "100%",
							height: "300px",
							padding: "0.75rem",
							border: "1px solid var(--border)",
							borderRadius: "0.375rem",
							backgroundColor: "var(--surface)",
							color: "var(--text-primary)",
							fontFamily: 'Monaco, Consolas, "Courier New", monospace',
							fontSize: "0.875rem",
							lineHeight: "1.5",
							resize: "vertical",
						}}
					/>
				</div>

				<div
					style={{
						display: "flex",
						gap: "1rem",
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
							backgroundColor: "var(--background)",
							color: "var(--text-primary)",
							cursor: "pointer",
						}}
					>
						Cancel
					</button>
					<button
						type="button"
						onClick={handleImport}
						disabled={loading || !sqlContent.trim()}
						style={{
							padding: "0.5rem 1rem",
							border: "none",
							borderRadius: "0.25rem",
							backgroundColor: "var(--primary-color)",
							color: "white",
							cursor: "pointer",
						}}
					>
						{loading ? "Importing..." : "Import SQL"}
					</button>
				</div>
			</div>
		</div>
	);
};

export default ImportDialog;
