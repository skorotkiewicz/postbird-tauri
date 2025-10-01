import { invoke } from "@tauri-apps/api/core";
import { useEffect, useState } from "preact/hooks";

const QueryBuilderDialog = ({ isOpen, onClose, connection }) => {
	const [tableName, setTableName] = useState("");
	const [selectedColumns, setSelectedColumns] = useState([]);
	const [conditions, setConditions] = useState([]);
	const [orderBy, setOrderBy] = useState([]);
	const [limit, setLimit] = useState("");
	const [availableColumns, setAvailableColumns] = useState([]);
	const [availableTables, setAvailableTables] = useState([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const [generatedQuery, setGeneratedQuery] = useState("");

	const operators = [
		"=",
		"!=",
		"<",
		">",
		"<=",
		">=",
		"LIKE",
		"ILIKE",
		"IN",
		"NOT IN",
		"IS NULL",
		"IS NOT NULL",
	];

	useEffect(() => {
		if (isOpen) {
			loadTables();
		}
	}, [isOpen]);

	useEffect(() => {
		if (tableName) {
			loadTableColumns();
		}
	}, [tableName]);

	const loadTables = async () => {
		try {
			const result = await invoke("execute_sql", {
				request: {
					connection_string: connection.connectionString,
					sql: "SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename",
				},
			});

			if (result.success && result.data) {
				const tables = result.data.map((row) => Object.values(row)[0]);
				setAvailableTables(tables);
			}
		} catch (err) {
			setError(err.message || "Failed to load tables");
		}
	};

	const loadTableColumns = async () => {
		try {
			const result = await invoke("execute_sql", {
				request: {
					connection_string: connection.connectionString,
					sql: `SELECT column_name FROM information_schema.columns WHERE table_name = '${tableName}' AND table_schema = 'public' ORDER BY ordinal_position`,
				},
			});

			if (result.success && result.data) {
				const columns = result.data.map((row) => row.column_name);
				setAvailableColumns(columns);
			}
		} catch (err) {
			setError(err.message || "Failed to load table columns");
		}
	};

	const addCondition = () => {
		setConditions([...conditions, { column: "", operator: "=", value: "" }]);
	};

	const removeCondition = (index) => {
		setConditions(conditions.filter((_, i) => i !== index));
	};

	const updateCondition = (index, field, value) => {
		setConditions(
			conditions.map((cond, i) =>
				i === index ? { ...cond, [field]: value } : cond,
			),
		);
	};

	const addOrderBy = () => {
		setOrderBy([...orderBy, ""]);
	};

	const removeOrderBy = (index) => {
		setOrderBy(orderBy.filter((_, i) => i !== index));
	};

	const updateOrderBy = (index, value) => {
		setOrderBy(orderBy.map((col, i) => (i === index ? value : col)));
	};

	const handleColumnToggle = (columnName) => {
		setSelectedColumns((prev) =>
			prev.includes(columnName)
				? prev.filter((col) => col !== columnName)
				: [...prev, columnName],
		);
	};

	const generateQuery = async () => {
		if (!tableName.trim()) {
			setError("Please select a table");
			return;
		}

		setLoading(true);
		setError("");

		try {
			const result = await invoke("query_builder", {
				request: {
					connection_string: connection.connectionString,
					table_name: tableName,
					columns: selectedColumns,
					conditions: conditions
						.filter((cond) => cond.column && cond.operator && cond.value)
						.map((cond) => ({
							column: cond.column,
							operator: cond.operator,
							value: cond.value,
						})),
					order_by: orderBy.filter((col) => col.trim()),
					limit: limit.trim() ? parseInt(limit.trim(), 10) : null,
				},
			});

			if (result.success) {
				setGeneratedQuery(result.data || "");
			} else {
				setError(result.error || "Failed to generate query");
			}
		} catch (err) {
			setError(err.message || "Failed to generate query");
		} finally {
			setLoading(false);
		}
	};

	const handleClose = () => {
		setTableName("");
		setSelectedColumns([]);
		setConditions([]);
		setOrderBy([]);
		setLimit("");
		setError("");
		setGeneratedQuery("");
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
					minWidth: "800px",
					maxWidth: "95vw",
					maxHeight: "95vh",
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
						Query Builder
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
						display: "grid",
						gridTemplateColumns: "1fr 1fr",
						gap: "1rem",
						marginBottom: "1rem",
					}}
				>
					{/* Left Column */}
					<div>
						{/* Table Selection */}
						<div style={{ marginBottom: "1rem" }}>
							<label
								htmlFor="table-select"
								style={{
									display: "block",
									marginBottom: "0.5rem",
									color: "var(--text-secondary)",
									fontWeight: "500",
								}}
							>
								Table
							</label>
							<select
								id="table-select"
								value={tableName}
								onChange={(e) => setTableName(e.target.value)}
								style={{
									width: "100%",
									padding: "0.5rem",
									border: "1px solid var(--border)",
									borderRadius: "0.25rem",
									backgroundColor: "var(--background)",
									color: "var(--text-primary)",
								}}
							>
								<option value="">Select a table</option>
								{availableTables.map((table) => (
									<option key={table} value={table}>
										{table}
									</option>
								))}
							</select>
						</div>

						{/* Column Selection */}
						{tableName && (
							<div style={{ marginBottom: "1rem" }}>
								<div
									style={{
										display: "block",
										marginBottom: "0.5rem",
										color: "var(--text-secondary)",
										fontWeight: "500",
									}}
								>
									Columns ({selectedColumns.length} selected)
								</div>
								<div
									style={{
										border: "1px solid var(--border)",
										borderRadius: "0.375rem",
										padding: "0.75rem",
										maxHeight: "150px",
										overflow: "auto",
										backgroundColor: "var(--surface)",
									}}
								>
									{availableColumns.map((column) => (
										<label
											key={column}
											htmlFor={`qb-column-${column}`}
											style={{
												display: "flex",
												alignItems: "center",
												gap: "0.5rem",
												marginBottom: "0.5rem",
												cursor: "pointer",
											}}
										>
											<input
												id={`qb-column-${column}`}
												type="checkbox"
												checked={selectedColumns.includes(column)}
												onChange={() => handleColumnToggle(column)}
											/>
											{column}
										</label>
									))}
								</div>
							</div>
						)}

						{/* Conditions */}
						{tableName && (
							<div style={{ marginBottom: "1rem" }}>
								<div
									style={{
										display: "flex",
										justifyContent: "space-between",
										alignItems: "center",
										marginBottom: "0.5rem",
									}}
								>
									<div
										style={{
											color: "var(--text-secondary)",
											fontWeight: "500",
										}}
									>
										WHERE Conditions
									</div>
									<button
										type="button"
										onClick={addCondition}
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
										+ Add Condition
									</button>
								</div>

								{conditions.map((condition, index) => (
									<div
										key={`condition-${index}-${condition.column}`}
										style={{
											display: "grid",
											gridTemplateColumns: "1fr 1fr 1fr auto",
											gap: "0.5rem",
											marginBottom: "0.5rem",
											alignItems: "end",
										}}
									>
										<select
											value={condition.column}
											onChange={(e) =>
												updateCondition(index, "column", e.target.value)
											}
											style={{
												padding: "0.375rem",
												border: "1px solid var(--border)",
												borderRadius: "0.25rem",
												backgroundColor: "var(--background)",
												color: "var(--text-primary)",
												fontSize: "0.875rem",
											}}
										>
											<option value="">Column</option>
											{availableColumns.map((col) => (
												<option key={col} value={col}>
													{col}
												</option>
											))}
										</select>

										<select
											value={condition.operator}
											onChange={(e) =>
												updateCondition(index, "operator", e.target.value)
											}
											style={{
												padding: "0.375rem",
												border: "1px solid var(--border)",
												borderRadius: "0.25rem",
												backgroundColor: "var(--background)",
												color: "var(--text-primary)",
												fontSize: "0.875rem",
											}}
										>
											{operators.map((op) => (
												<option key={op} value={op}>
													{op}
												</option>
											))}
										</select>

										<input
											type="text"
											value={condition.value}
											onChange={(e) =>
												updateCondition(index, "value", e.target.value)
											}
											placeholder="Value"
											disabled={
												condition.operator === "IS NULL" ||
												condition.operator === "IS NOT NULL"
											}
											style={{
												padding: "0.375rem",
												border: "1px solid var(--border)",
												borderRadius: "0.25rem",
												backgroundColor: "var(--background)",
												color: "var(--text-primary)",
												fontSize: "0.875rem",
											}}
										/>

										<button
											type="button"
											onClick={() => removeCondition(index)}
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
									</div>
								))}
							</div>
						)}

						{/* ORDER BY */}
						{tableName && (
							<div style={{ marginBottom: "1rem" }}>
								<div
									style={{
										display: "flex",
										justifyContent: "space-between",
										alignItems: "center",
										marginBottom: "0.5rem",
									}}
								>
									<div
										style={{
											color: "var(--text-secondary)",
											fontWeight: "500",
										}}
									>
										ORDER BY
									</div>
									<button
										type="button"
										onClick={addOrderBy}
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

								{orderBy.map((column, index) => (
									<div
										key={`orderby-${index}-${column}`}
										style={{
											display: "grid",
											gridTemplateColumns: "1fr auto",
											gap: "0.5rem",
											marginBottom: "0.5rem",
											alignItems: "end",
										}}
									>
										<select
											value={column}
											onChange={(e) => updateOrderBy(index, e.target.value)}
											style={{
												padding: "0.375rem",
												border: "1px solid var(--border)",
												borderRadius: "0.25rem",
												backgroundColor: "var(--background)",
												color: "var(--text-primary)",
												fontSize: "0.875rem",
											}}
										>
											<option value="">Select column</option>
											{availableColumns.map((col) => (
												<option key={col} value={col}>
													{col}
												</option>
											))}
										</select>

										<button
											type="button"
											onClick={() => removeOrderBy(index)}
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
									</div>
								))}
							</div>
						)}

						{/* LIMIT */}
						{tableName && (
							<div style={{ marginBottom: "1rem" }}>
								<label
									htmlFor="limit-input"
									style={{
										display: "block",
										marginBottom: "0.5rem",
										color: "var(--text-secondary)",
										fontWeight: "500",
									}}
								>
									LIMIT (optional)
								</label>
								<input
									id="limit-input"
									type="number"
									value={limit}
									onChange={(e) => setLimit(e.target.value)}
									placeholder="Number of rows"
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
						)}
					</div>

					{/* Right Column - Generated Query */}
					<div>
						<div
							style={{
								display: "flex",
								justifyContent: "space-between",
								alignItems: "center",
								marginBottom: "0.5rem",
							}}
						>
							<div
								style={{
									color: "var(--text-secondary)",
									fontWeight: "500",
								}}
							>
								Generated Query
							</div>
							<button
								type="button"
								onClick={generateQuery}
								disabled={loading || !tableName}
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
								{loading ? "Generating..." : "Generate Query"}
							</button>
						</div>

						<textarea
							value={generatedQuery}
							readOnly
							placeholder="Generated SQL query will appear here..."
							style={{
								width: "100%",
								height: "400px",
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
						Close
					</button>
				</div>
			</div>
		</div>
	);
};

export default QueryBuilderDialog;
