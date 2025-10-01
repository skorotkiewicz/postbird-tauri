import { invoke } from "@tauri-apps/api/core";
import { useState } from "preact/hooks";

const CreateTableDialog = ({ isOpen, onClose, connection, onSuccess }) => {
	const [tableName, setTableName] = useState("");
	const [columns, setColumns] = useState([
		{
			name: "",
			data_type: "VARCHAR(255)",
			is_nullable: true,
			default_value: "",
			is_primary_key: false,
		},
	]);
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

	const addColumn = () => {
		setColumns([
			...columns,
			{
				name: "",
				data_type: "VARCHAR(255)",
				is_nullable: true,
				default_value: "",
				is_primary_key: false,
			},
		]);
	};

	const removeColumn = (index) => {
		if (columns.length > 1) {
			setColumns(columns.filter((_, i) => i !== index));
		}
	};

	const updateColumn = (index, field, value) => {
		setColumns(
			columns.map((col, i) => (i === index ? { ...col, [field]: value } : col)),
		);
	};

	const handleCreate = async () => {
		if (!tableName.trim()) {
			setError("Table name is required");
			return;
		}

		const validColumns = columns.filter((col) => col.name.trim());
		if (validColumns.length === 0) {
			setError("At least one column is required");
			return;
		}

		setLoading(true);
		setError("");

		try {
			// Build CREATE TABLE SQL
			let sql = `CREATE TABLE "${tableName.trim()}" (\n`;

			const columnDefinitions = [];
			const primaryKeys = [];

			validColumns.forEach((col) => {
				let colDef = `"${col.name.trim()}" ${col.data_type}`;

				if (!col.is_nullable) {
					colDef += " NOT NULL";
				}

				if (col.default_value && col.default_value.trim()) {
					colDef += ` DEFAULT ${col.default_value.trim()}`;
				}

				columnDefinitions.push(colDef);

				if (col.is_primary_key) {
					primaryKeys.push(`"${col.name.trim()}"`);
				}
			});

			sql += columnDefinitions.join(",\n");

			if (primaryKeys.length > 0) {
				sql += `,\nPRIMARY KEY (${primaryKeys.join(", ")})`;
			}

			sql += "\n);";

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
				setError(result.error || "Failed to create table");
			}
		} catch (err) {
			setError(err.message || "Failed to create table");
		} finally {
			setLoading(false);
		}
	};

	const handleClose = () => {
		setTableName("");
		setColumns([
			{
				name: "",
				data_type: "VARCHAR(255)",
				is_nullable: true,
				default_value: "",
				is_primary_key: false,
			},
		]);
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
					minWidth: "700px",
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
						Create New Table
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
						htmlFor="table-name-input"
						style={{
							display: "block",
							marginBottom: "0.5rem",
							color: "var(--text-secondary)",
							fontWeight: "500",
						}}
					>
						Table Name
					</label>
					<input
						id="table-name-input"
						type="text"
						value={tableName}
						onChange={(e) => setTableName(e.target.value)}
						placeholder="Enter table name"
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
							justifyContent: "space-between",
							alignItems: "center",
							marginBottom: "0.5rem",
						}}
					>
						<h4
							style={{
								margin: 0,
								color: "var(--text-secondary)",
							}}
						>
							Columns
						</h4>
						<button
							type="button"
							onClick={addColumn}
							style={{
								padding: "0.25rem 0.5rem",
								border: "none",
								borderRadius: "0.25rem",
								backgroundColor: "var(--primary-color)",
								color: "white",
								cursor: "pointer",
								fontSize: "0.875rem",
							}}
						>
							+ Add Column
						</button>
					</div>

					<div
						style={{
							border: "1px solid var(--border)",
							borderRadius: "0.375rem",
							overflow: "hidden",
						}}
					>
						{columns.map((column, index) => (
							<div
								key={`${column.name}-${index}`}
								style={{
									padding: "1rem",
									borderBottom:
										index < columns.length - 1
											? "1px solid var(--border)"
											: "none",
									backgroundColor:
										index % 2 === 0 ? "var(--background)" : "var(--surface)",
								}}
							>
								<div
									style={{
										display: "grid",
										gridTemplateColumns: "1fr 1fr 1fr auto",
										gap: "0.5rem",
										alignItems: "end",
									}}
								>
									<div>
										<label
											htmlFor={`col-name-${index}`}
											style={{
												display: "block",
												marginBottom: "0.25rem",
												fontSize: "0.875rem",
												color: "var(--text-secondary)",
											}}
										>
											Name
										</label>
										<input
											id={`col-name-${index}`}
											type="text"
											value={column.name}
											onChange={(e) =>
												updateColumn(index, "name", e.target.value)
											}
											placeholder="Column name"
											style={{
												width: "100%",
												padding: "0.375rem",
												border: "1px solid var(--border)",
												borderRadius: "0.25rem",
												backgroundColor: "var(--background)",
												color: "var(--text-primary)",
												fontSize: "0.875rem",
											}}
										/>
									</div>

									<div>
										<label
											htmlFor={`col-type-${index}`}
											style={{
												display: "block",
												marginBottom: "0.25rem",
												fontSize: "0.875rem",
												color: "var(--text-secondary)",
											}}
										>
											Type
										</label>
										<select
											id={`col-type-${index}`}
											value={column.data_type}
											onChange={(e) =>
												updateColumn(index, "data_type", e.target.value)
											}
											style={{
												width: "100%",
												padding: "0.375rem",
												border: "1px solid var(--border)",
												borderRadius: "0.25rem",
												backgroundColor: "var(--background)",
												color: "var(--text-primary)",
												fontSize: "0.875rem",
											}}
										>
											{dataTypes.map((type) => (
												<option key={type} value={type}>
													{type}
												</option>
											))}
										</select>
									</div>

									<div>
										<label
											htmlFor={`col-default-${index}`}
											style={{
												display: "block",
												marginBottom: "0.25rem",
												fontSize: "0.875rem",
												color: "var(--text-secondary)",
											}}
										>
											Default
										</label>
										<input
											id={`col-default-${index}`}
											type="text"
											value={column.default_value}
											onChange={(e) =>
												updateColumn(index, "default_value", e.target.value)
											}
											placeholder="Default value"
											style={{
												width: "100%",
												padding: "0.375rem",
												border: "1px solid var(--border)",
												borderRadius: "0.25rem",
												backgroundColor: "var(--background)",
												color: "var(--text-primary)",
												fontSize: "0.875rem",
											}}
										/>
									</div>

									<div
										style={{
											display: "flex",
											flexDirection: "column",
											gap: "0.25rem",
										}}
									>
										<label
											style={{
												display: "flex",
												alignItems: "center",
												gap: "0.25rem",
												fontSize: "0.875rem",
												color: "var(--text-secondary)",
												cursor: "pointer",
											}}
										>
											<input
												type="checkbox"
												checked={column.is_nullable}
												onChange={(e) =>
													updateColumn(index, "is_nullable", e.target.checked)
												}
											/>
											Nullable
										</label>

										<label
											style={{
												display: "flex",
												alignItems: "center",
												gap: "0.25rem",
												fontSize: "0.875rem",
												color: "var(--text-secondary)",
												cursor: "pointer",
											}}
										>
											<input
												type="checkbox"
												checked={column.is_primary_key}
												onChange={(e) =>
													updateColumn(
														index,
														"is_primary_key",
														e.target.checked,
													)
												}
											/>
											Primary Key
										</label>

										{columns.length > 1 && (
											<button
												type="button"
												onClick={() => removeColumn(index)}
												style={{
													padding: "0.25rem",
													border: "none",
													borderRadius: "0.25rem",
													backgroundColor: "#dc2626",
													color: "white",
													cursor: "pointer",
													fontSize: "0.75rem",
												}}
											>
												Remove
											</button>
										)}
									</div>
								</div>
							</div>
						))}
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
						onClick={handleCreate}
						disabled={loading || !tableName.trim()}
						style={{
							padding: "0.5rem 1rem",
							border: "none",
							borderRadius: "0.25rem",
							backgroundColor: "var(--primary-color)",
							color: "white",
							cursor: "pointer",
						}}
					>
						{loading ? "Creating..." : "Create Table"}
					</button>
				</div>
			</div>
		</div>
	);
};

export default CreateTableDialog;
