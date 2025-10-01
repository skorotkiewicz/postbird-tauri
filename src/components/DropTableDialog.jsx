import { invoke } from "@tauri-apps/api/core";
import { useState } from "preact/hooks";

const DropTableDialog = ({
	isOpen,
	onClose,
	connection,
	tableName,
	onSuccess,
}) => {
	const [cascade, setCascade] = useState(false);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	const handleDrop = async () => {
		setLoading(true);
		setError("");

		try {
			const cascadeClause = cascade ? " CASCADE" : "";
			const sql = `DROP TABLE "${tableName}"${cascadeClause}`;

			const result = await invoke("execute_sql", {
				request: {
					connection_string: connection.connectionString,
					sql: sql,
				},
			});

			if (result.success) {
				onSuccess?.();
				handleClose();
			} else {
				setError(result.error || "Failed to drop table");
			}
		} catch (err) {
			setError(err.message || "Failed to drop table");
		} finally {
			setLoading(false);
		}
	};

	const handleClose = () => {
		setCascade(false);
		setError("");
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
					minWidth: "400px",
					maxWidth: "90vw",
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
						Drop Table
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
						}}
					>
						{error}
					</div>
				)}

				<div
					style={{
						padding: "1rem",
						backgroundColor: "#fef2f2",
						border: "1px solid #fecaca",
						borderRadius: "0.375rem",
						marginBottom: "1rem",
					}}
				>
					<p
						style={{
							margin: 0,
							color: "#dc2626",
							fontWeight: "500",
						}}
					>
						⚠️ Warning: This action cannot be undone!
					</p>
					<p
						style={{
							margin: "0.5rem 0 0 0",
							color: "#dc2626",
						}}
					>
						You are about to drop the table: <strong>{tableName}</strong>
					</p>
				</div>

				<div style={{ marginBottom: "1rem" }}>
					<label
						style={{
							display: "flex",
							alignItems: "center",
							gap: "0.5rem",
							cursor: "pointer",
						}}
					>
						<input
							type="checkbox"
							checked={cascade}
							onChange={(e) => setCascade(e.target.checked)}
						/>
						Drop with CASCADE (also drop dependent objects)
					</label>
					<p
						style={{
							margin: "0.5rem 0 0 0",
							fontSize: "0.875rem",
							color: "var(--text-secondary)",
						}}
					>
						If checked, this will also drop views, foreign keys, and other
						objects that depend on this table.
					</p>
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
						onClick={handleDrop}
						disabled={loading}
						style={{
							padding: "0.5rem 1rem",
							border: "none",
							borderRadius: "0.25rem",
							backgroundColor: "#dc2626",
							color: "white",
							cursor: "pointer",
						}}
					>
						{loading ? "Dropping..." : "Drop Table"}
					</button>
				</div>
			</div>
		</div>
	);
};

export default DropTableDialog;
