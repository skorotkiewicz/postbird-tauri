import { invoke } from "@tauri-apps/api/core";
import { useEffect, useState } from "preact/hooks";

const DataGeneratorDialog = ({ isOpen, onClose, connection }) => {
	const [tableName, setTableName] = useState("");
	const [rowCount, setRowCount] = useState(10);
	const [columnData, setColumnData] = useState([]);
	const [availableTables, setAvailableTables] = useState([]);
	const [availableColumns, setAvailableColumns] = useState([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const [generatedSQL, setGeneratedSQL] = useState("");

	const generatorTypes = [
		{ value: "random_string", label: "Random String" },
		{ value: "random_number", label: "Random Number" },
		{ value: "random_email", label: "Random Email" },
		{ value: "random_date", label: "Random Date" },
		{ value: "sequence", label: "Sequence (1, 2, 3...)" },
		{ value: "uuid", label: "UUID" },
		{ value: "null", label: "NULL" },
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

				// Initialize column data
				const initialColumnData = columns.map((col) => ({
					column_name: col,
					data_type: "VARCHAR",
					generator_type: "random_string",
					min_value: "",
					max_value: "10",
					pattern: "",
				}));
				setColumnData(initialColumnData);
			}
		} catch (err) {
			setError(err.message || "Failed to load table columns");
		}
	};

	const updateColumnData = (index, field, value) => {
		setColumnData(
			columnData.map((col, i) =>
				i === index ? { ...col, [field]: value } : col,
			),
		);
	};

	const generateData = async () => {
		if (!tableName.trim()) {
			setError("Please select a table");
			return;
		}

		if (rowCount < 1 || rowCount > 10000) {
			setError("Row count must be between 1 and 10,000");
			return;
		}

		setLoading(true);
		setError("");

		try {
			const result = await invoke("data_generator", {
				request: {
					connection_string: connection.connectionString,
					table_name: tableName,
					row_count: rowCount,
					column_data: columnData.map((col) => ({
						column_name: col.column_name,
						data_type: col.data_type,
						generator_type: col.generator_type,
						min_value: col.min_value || null,
						max_value: col.max_value || null,
						pattern: col.pattern || null,
					})),
				},
			});

			if (result.success) {
				setGeneratedSQL(result.data || "");
			} else {
				setError(result.error || "Failed to generate data");
			}
		} catch (err) {
			setError(err.message || "Failed to generate data");
		} finally {
			setLoading(false);
		}
	};

	const handleClose = () => {
		setTableName("");
		setRowCount(10);
		setColumnData([]);
		setError("");
		setGeneratedSQL("");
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
						Data Generator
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
					{/* Left Column - Configuration */}
					<div>
						{/* Table Selection */}
						<div style={{ marginBottom: "1rem" }}>
							<label
								htmlFor="dg-table-select"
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
								id="dg-table-select"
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

						{/* Row Count */}
						<div style={{ marginBottom: "1rem" }}>
							<label
								htmlFor="row-count-input"
								style={{
									display: "block",
									marginBottom: "0.5rem",
									color: "var(--text-secondary)",
									fontWeight: "500",
								}}
							>
								Number of Rows
							</label>
							<input
								id="row-count-input"
								type="number"
								value={rowCount}
								onChange={(e) => setRowCount(parseInt(e.target.value, 10) || 1)}
								min="1"
								max="10000"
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

						{/* Column Configuration */}
						{tableName && columnData.length > 0 && (
							<div style={{ marginBottom: "1rem" }}>
								<h4
									style={{
										marginBottom: "0.5rem",
										color: "var(--text-secondary)",
									}}
								>
									Column Configuration
								</h4>
								<div
									style={{
										border: "1px solid var(--border)",
										borderRadius: "0.375rem",
										padding: "0.75rem",
										maxHeight: "300px",
										overflow: "auto",
										backgroundColor: "var(--surface)",
									}}
								>
									{columnData.map((col, index) => (
										<div
											key={col.column_name}
											style={{
												padding: "0.75rem",
												borderBottom:
													index < columnData.length - 1
														? "1px solid var(--border)"
														: "none",
												marginBottom:
													index < columnData.length - 1 ? "0.5rem" : "0",
											}}
										>
											<div
												style={{
													fontWeight: "500",
													marginBottom: "0.5rem",
													color: "var(--text-primary)",
												}}
											>
												{col.column_name}
											</div>

											<div
												style={{
													display: "grid",
													gridTemplateColumns: "1fr 1fr",
													gap: "0.5rem",
													marginBottom: "0.5rem",
												}}
											>
												<div>
													<label
														htmlFor={`gen-type-${index}`}
														style={{
															display: "block",
															fontSize: "0.875rem",
															color: "var(--text-secondary)",
															marginBottom: "0.25rem",
														}}
													>
														Generator Type
													</label>
													<select
														id={`gen-type-${index}`}
														value={col.generator_type}
														onChange={(e) =>
															updateColumnData(
																index,
																"generator_type",
																e.target.value,
															)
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
														{generatorTypes.map((type) => (
															<option key={type.value} value={type.value}>
																{type.label}
															</option>
														))}
													</select>
												</div>

												{col.generator_type === "random_string" && (
													<div>
														<label
															htmlFor={`max-length-${index}`}
															style={{
																display: "block",
																fontSize: "0.875rem",
																color: "var(--text-secondary)",
																marginBottom: "0.25rem",
															}}
														>
															Max Length
														</label>
														<input
															id={`max-length-${index}`}
															type="number"
															value={col.max_value || ""}
															onChange={(e) =>
																updateColumnData(
																	index,
																	"max_value",
																	e.target.value,
																)
															}
															placeholder="10"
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
												)}

												{col.generator_type === "random_number" && (
													<>
														<div>
															<label
																htmlFor={`min-value-${index}`}
																style={{
																	display: "block",
																	fontSize: "0.875rem",
																	color: "var(--text-secondary)",
																	marginBottom: "0.25rem",
																}}
															>
																Min Value
															</label>
															<input
																id={`min-value-${index}`}
																type="number"
																value={col.min_value || ""}
																onChange={(e) =>
																	updateColumnData(
																		index,
																		"min_value",
																		e.target.value,
																	)
																}
																placeholder="1"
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
																htmlFor={`max-value-${index}`}
																style={{
																	display: "block",
																	fontSize: "0.875rem",
																	color: "var(--text-secondary)",
																	marginBottom: "0.25rem",
																}}
															>
																Max Value
															</label>
															<input
																id={`max-value-${index}`}
																type="number"
																value={col.max_value || ""}
																onChange={(e) =>
																	updateColumnData(
																		index,
																		"max_value",
																		e.target.value,
																	)
																}
																placeholder="100"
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
													</>
												)}
											</div>
										</div>
									))}
								</div>
							</div>
						)}
					</div>

					{/* Right Column - Generated SQL */}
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
								Generated INSERT Statements
							</div>
							<button
								type="button"
								onClick={generateData}
								disabled={loading || !tableName || columnData.length === 0}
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
								{loading ? "Generating..." : "Generate Data"}
							</button>
						</div>

						<textarea
							value={generatedSQL}
							readOnly
							placeholder="Generated INSERT statements will appear here..."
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

// Helper functions for data generation
const generateRandomString = (length) => {
	const chars =
		"abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
	let result = "";
	for (let i = 0; i < length; i++) {
		result += chars.charAt(Math.floor(Math.random() * chars.length));
	}
	return result;
};

const generateRandomNumber = (min, max) => {
	return Math.floor(Math.random() * (max - min + 1)) + min;
};

const generateRandomDate = () => {
	const start = new Date(2020, 0, 1);
	const end = new Date();
	const randomTime =
		start.getTime() + Math.random() * (end.getTime() - start.getTime());
	return new Date(randomTime).toISOString().split("T")[0];
};

const generateUUID = () => {
	return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
		const r = (Math.random() * 16) | 0;
		const v = c == "x" ? r : (r & 0x3) | 0x8;
		return v.toString(16);
	});
};

export default DataGeneratorDialog;
