import { invoke } from "@tauri-apps/api/core";
import { useState } from "preact/hooks";

const AddColumnDialog = ({
	isOpen,
	onClose,
	connection,
	tableName,
	onSuccess,
}) => {
	const [column, setColumn] = useState({
		name: "",
		data_type: "VARCHAR(255)",
		is_nullable: true,
		default_value: "",
		is_primary_key: false,
	});
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	const dataTypes = [
		"VARCHAR(255)",
		"TEXT",
		"INTEGER",
		"BIGINT",
		"SMALLINT",
		"DECIMAL(10,2)",
		"NUMERIC(10,2)",
		"REAL",
		"DOUBLE PRECISION",
		"BOOLEAN",
		"DATE",
		"TIME",
		"TIMESTAMP",
		"TIMESTAMPTZ",
		"UUID",
		"JSON",
		"JSONB",
		"BYTEA",
	];

	const handleAdd = async () => {
		if (!column.name.trim()) {
			setError("Column name is required");
			return;
		}

		setLoading(true);
		setError("");

		try {
			// Build ALTER TABLE ADD COLUMN SQL
			let sql = `ALTER TABLE "${tableName}" ADD COLUMN "${column.name.trim()}" ${column.data_type}`;

			if (!column.is_nullable) {
				sql += " NOT NULL";
			}

			if (column.default_value && column.default_value.trim()) {
				sql += ` DEFAULT ${column.default_value.trim()}`;
			}

			const result = await invoke("execute_sql", {
				request: {
					connection_string: connection.connectionString,
					sql: sql,
				},
			});

			if (result.success) {
				// If it's a primary key, add the constraint separately
				if (column.is_primary_key) {
					const pkSql = `ALTER TABLE "${tableName}" ADD PRIMARY KEY ("${column.name.trim()}")`;

					const pkResult = await invoke("execute_sql", {
						request: {
							connection_string: connection.connectionString,
							sql: pkSql,
						},
					});

					if (!pkResult.success) {
						setError(
							`Column added but failed to add primary key constraint: ${pkResult.error}`,
						);
						return;
					}
				}

				onSuccess?.();
				handleClose();
			} else {
				setError(result.error || "Failed to add column");
			}
		} catch (err) {
			setError(err.message || "Failed to add column");
		} finally {
			setLoading(false);
		}
	};

	const handleClose = () => {
		setColumn({
			name: "",
			data_type: "VARCHAR(255)",
			is_nullable: true,
			default_value: "",
			is_primary_key: false,
		});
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
					minWidth: "500px",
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
						Add Column to: {tableName}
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

				<div style={{ marginBottom: "1rem" }}>
					<label
						htmlFor="column-name-input"
						style={{
							display: "block",
							marginBottom: "0.5rem",
							color: "var(--text-secondary)",
							fontWeight: "500",
						}}
					>
						Column Name
					</label>
					<input
						id="column-name-input"
						type="text"
						value={column.name}
						onChange={(e) => setColumn({ ...column, name: e.target.value })}
						placeholder="Enter column name"
						style={{
							width: "100%",
							padding: "0.5rem",
							border: "1px solid var(--border)",
							borderRadius: "0.25rem",
							backgroundColor: "var(--background)",
							color: "var(--text-primary)",
						}}
					/>
				</div>

				<div style={{ marginBottom: "1rem" }}>
					<label
						htmlFor="column-type-select"
						style={{
							display: "block",
							marginBottom: "0.5rem",
							color: "var(--text-secondary)",
							fontWeight: "500",
						}}
					>
						Data Type
					</label>
					<select
						id="column-type-select"
						value={column.data_type}
						onChange={(e) =>
							setColumn({ ...column, data_type: e.target.value })
						}
						style={{
							width: "100%",
							padding: "0.5rem",
							border: "1px solid var(--border)",
							borderRadius: "0.25rem",
							backgroundColor: "var(--background)",
							color: "var(--text-primary)",
						}}
					>
						{dataTypes.map((type) => (
							<option key={type} value={type}>
								{type}
							</option>
						))}
					</select>
				</div>

				<div style={{ marginBottom: "1rem" }}>
					<label
						htmlFor="column-default-input"
						style={{
							display: "block",
							marginBottom: "0.5rem",
							color: "var(--text-secondary)",
							fontWeight: "500",
						}}
					>
						Default Value (optional)
					</label>
					<input
						id="column-default-input"
						type="text"
						value={column.default_value}
						onChange={(e) =>
							setColumn({ ...column, default_value: e.target.value })
						}
						placeholder="Default value"
						style={{
							width: "100%",
							padding: "0.5rem",
							border: "1px solid var(--border)",
							borderRadius: "0.25rem",
							backgroundColor: "var(--background)",
							color: "var(--text-primary)",
						}}
					/>
				</div>

				<div style={{ marginBottom: "1rem" }}>
					<div
						style={{
							display: "flex",
							gap: "1rem",
						}}
					>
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
								checked={column.is_nullable}
								onChange={(e) =>
									setColumn({ ...column, is_nullable: e.target.checked })
								}
							/>
							Allow NULL values
						</label>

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
								checked={column.is_primary_key}
								onChange={(e) =>
									setColumn({ ...column, is_primary_key: e.target.checked })
								}
							/>
							Primary Key
						</label>
					</div>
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
						onClick={handleAdd}
						disabled={loading || !column.name.trim()}
						style={{
							padding: "0.5rem 1rem",
							border: "none",
							borderRadius: "0.25rem",
							backgroundColor: "var(--primary-color)",
							color: "white",
							cursor: "pointer",
						}}
					>
						{loading ? "Adding..." : "Add Column"}
					</button>
				</div>
			</div>
		</div>
	);
};

export default AddColumnDialog;
