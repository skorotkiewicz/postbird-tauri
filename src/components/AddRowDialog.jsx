import { invoke } from "@tauri-apps/api/core";
import { useEffect, useState } from "preact/hooks";

const AddRowDialog = ({
	isOpen,
	onClose,
	connection,
	tableName,
	onSuccess,
}) => {
	const [columns, setColumns] = useState([]);
	const [values, setValues] = useState({});
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	useEffect(() => {
		if (isOpen && tableName) {
			loadTableStructure();
		}
	}, [isOpen, tableName]);

	const loadTableStructure = async () => {
		try {
			const result = await invoke("get_table_structure", {
				connectionString: connection.connectionString,
				tableName: tableName,
			});

			setColumns(result.columns);
			// Initialize values with empty strings
			const initialValues = {};
			result.columns.forEach((col) => {
				initialValues[col.column_name] = "";
			});
			setValues(initialValues);
		} catch (err) {
			setError(err.message || "Failed to load table structure");
		}
	};

	const handleInputChange = (columnName, value) => {
		setValues((prev) => ({
			...prev,
			[columnName]: value,
		}));
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setLoading(true);
		setError("");

		try {
			// Convert values to proper format
			const insertValues = {};
			columns.forEach((col) => {
				const value = values[col.column_name];
				if (value === "" || value === null) {
					insertValues[col.column_name] = null;
				} else {
					insertValues[col.column_name] = value;
				}
			});

			const result = await invoke("insert_row", {
				request: {
					connection_string: connection.connectionString,
					table_name: tableName,
					values: insertValues,
				},
			});

			if (result.success) {
				onSuccess();
				onClose();
			} else {
				setError(result.error || "Insert failed");
			}
		} catch (err) {
			setError(err.message || "Insert failed");
		} finally {
			setLoading(false);
		}
	};

	const handleCancel = () => {
		setValues({});
		setError("");
		onClose();
	};

	const renderInput = (column) => {
		const numericTypes = [
			"bigint",
			"integer",
			"real",
			"smallint",
			"double precision",
			"numeric",
			"decimal",
		];
		const isNumeric =
			numericTypes.includes(column.data_type) ||
			column.data_type.includes("int") ||
			column.data_type.includes("numeric");
		const isBoolean =
			column.data_type === "bool" || column.data_type === "boolean";
		const isDate =
			column.data_type.includes("timestamp") ||
			column.data_type.includes("date") ||
			column.data_type.includes("time");
		const isJson = column.data_type === "json" || column.data_type === "jsonb";

		const value = values[column.column_name] || "";

		if (isBoolean) {
			return (
				<select
					id={`input-${column.column_name}`}
					value={value}
					onChange={(e) =>
						handleInputChange(column.column_name, e.target.value)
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
					<option value="">-- Select --</option>
					<option value="true">true</option>
					<option value="false">false</option>
				</select>
			);
		}

		if (isNumeric) {
			return (
				<input
					id={`input-${column.column_name}`}
					type="number"
					value={value}
					onChange={(e) =>
						handleInputChange(column.column_name, e.target.value)
					}
					placeholder={column.column_default || ""}
					style={{
						width: "100%",
						padding: "0.5rem",
						border: "1px solid var(--border)",
						borderRadius: "0.25rem",
						backgroundColor: "var(--background)",
						color: "var(--text-primary)",
					}}
				/>
			);
		}

		if (isDate) {
			return (
				<input
					id={`input-${column.column_name}`}
					type="text"
					value={value}
					onChange={(e) =>
						handleInputChange(column.column_name, e.target.value)
					}
					placeholder="YYYY-MM-DD HH:MM:SS"
					style={{
						width: "100%",
						padding: "0.5rem",
						border: "1px solid var(--border)",
						borderRadius: "0.25rem",
						backgroundColor: "var(--background)",
						color: "var(--text-primary)",
					}}
				/>
			);
		}

		if (isJson || value.length > 50) {
			return (
				<textarea
					id={`input-${column.column_name}`}
					value={value}
					onChange={(e) =>
						handleInputChange(column.column_name, e.target.value)
					}
					rows={3}
					placeholder={column.column_default || ""}
					style={{
						width: "100%",
						padding: "0.5rem",
						border: "1px solid var(--border)",
						borderRadius: "0.25rem",
						backgroundColor: "var(--background)",
						color: "var(--text-primary)",
						fontFamily: 'Monaco, Consolas, "Courier New", monospace',
						resize: "vertical",
					}}
				/>
			);
		}

		return (
			<input
				id={`input-${column.column_name}`}
				type="text"
				value={value}
				onChange={(e) => handleInputChange(column.column_name, e.target.value)}
				placeholder={column.column_default || ""}
				style={{
					width: "100%",
					padding: "0.5rem",
					border: "1px solid var(--border)",
					borderRadius: "0.25rem",
					backgroundColor: "var(--background)",
					color: "var(--text-primary)",
				}}
			/>
		);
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
					maxWidth: "80vw",
					maxHeight: "80vh",
					overflow: "auto",
				}}
			>
				<h3
					style={{
						marginTop: 0,
						marginBottom: "1rem",
						color: "var(--text-primary)",
					}}
				>
					Add New Row to {tableName}
				</h3>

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
					<div style={{ marginBottom: "1rem" }}>
						{columns.map((column) => (
							<div key={column.column_name} style={{ marginBottom: "1rem" }}>
								<label
									htmlFor={`input-${column.column_name}`}
									style={{
										display: "block",
										marginBottom: "0.5rem",
										fontWeight: "500",
										color: "var(--text-primary)",
									}}
								>
									{column.column_name}
									{!column.is_nullable && (
										<span style={{ color: "#dc2626", marginLeft: "0.25rem" }}>
											*
										</span>
									)}
									{column.is_primary_key && (
										<span
											style={{
												color: "#059669",
												marginLeft: "0.25rem",
												fontSize: "0.75rem",
											}}
										>
											(PK)
										</span>
									)}
									<span
										style={{
											color: "var(--text-muted)",
											fontSize: "0.75rem",
											marginLeft: "0.5rem",
											fontFamily: 'Monaco, Consolas, "Courier New", monospace',
										}}
									>
										{column.data_type}
									</span>
								</label>
								{renderInput(column)}
								{column.column_default && (
									<div
										style={{
											fontSize: "0.75rem",
											color: "var(--text-muted)",
											marginTop: "0.25rem",
										}}
									>
										Default: {column.column_default}
									</div>
								)}
							</div>
						))}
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
							onClick={handleCancel}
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
							type="submit"
							disabled={loading}
							style={{
								padding: "0.5rem 1rem",
								border: "none",
								borderRadius: "0.25rem",
								backgroundColor: "var(--primary-color)",
								color: "white",
								cursor: "pointer",
							}}
						>
							{loading ? "Inserting..." : "Insert Row"}
						</button>
					</div>
				</form>
			</div>
		</div>
	);
};

export default AddRowDialog;
