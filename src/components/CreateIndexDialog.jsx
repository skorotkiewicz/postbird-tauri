import { invoke } from "@tauri-apps/api/core";
import { useEffect, useState } from "preact/hooks";

const CreateIndexDialog = ({
	isOpen,
	onClose,
	connection,
	tableName,
	onSuccess,
}) => {
	const [indexName, setIndexName] = useState("");
	const [selectedColumns, setSelectedColumns] = useState([]);
	const [indexType, setIndexType] = useState("btree");
	const [isUnique, setIsUnique] = useState(false);
	const [availableColumns, setAvailableColumns] = useState([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	const indexTypes = ["btree", "hash", "gin", "gist", "spgist", "brin"];

	useEffect(() => {
		if (isOpen && tableName) {
			loadTableColumns();
		}
	}, [isOpen, tableName]);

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

	const handleColumnToggle = (columnName) => {
		setSelectedColumns((prev) =>
			prev.includes(columnName)
				? prev.filter((col) => col !== columnName)
				: [...prev, columnName],
		);
	};

	const handleCreate = async () => {
		if (!indexName.trim()) {
			setError("Index name is required");
			return;
		}

		if (selectedColumns.length === 0) {
			setError("At least one column must be selected");
			return;
		}

		setLoading(true);
		setError("");

		try {
			const uniqueClause = isUnique ? "UNIQUE " : "";
			const columnsStr = selectedColumns.map((col) => `"${col}"`).join(", ");
			const sql = `CREATE ${uniqueClause}INDEX "${indexName.trim()}" ON "${tableName}" USING ${indexType} (${columnsStr})`;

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
				setError(result.error || "Failed to create index");
			}
		} catch (err) {
			setError(err.message || "Failed to create index");
		} finally {
			setLoading(false);
		}
	};

	const handleClose = () => {
		setIndexName("");
		setSelectedColumns([]);
		setIndexType("btree");
		setIsUnique(false);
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
						Create Index on: {tableName}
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
						htmlFor="index-name-input"
						style={{
							display: "block",
							marginBottom: "0.5rem",
							color: "var(--text-secondary)",
							fontWeight: "500",
						}}
					>
						Index Name
					</label>
					<input
						id="index-name-input"
						type="text"
						value={indexName}
						onChange={(e) => setIndexName(e.target.value)}
						placeholder="Enter index name"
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
						htmlFor="index-type-select"
						style={{
							display: "block",
							marginBottom: "0.5rem",
							color: "var(--text-secondary)",
							fontWeight: "500",
						}}
					>
						Index Type
					</label>
					<select
						id="index-type-select"
						value={indexType}
						onChange={(e) => setIndexType(e.target.value)}
						style={{
							width: "100%",
							padding: "0.5rem",
							border: "1px solid var(--border)",
							borderRadius: "0.25rem",
							backgroundColor: "var(--background)",
							color: "var(--text-primary)",
						}}
					>
						{indexTypes.map((type) => (
							<option key={type} value={type}>
								{type.toUpperCase()}
							</option>
						))}
					</select>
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
							checked={isUnique}
							onChange={(e) => setIsUnique(e.target.checked)}
						/>
						Unique Index
					</label>
				</div>

				<div style={{ marginBottom: "1rem" }}>
					<label
						style={{
							display: "block",
							marginBottom: "0.5rem",
							color: "var(--text-secondary)",
							fontWeight: "500",
						}}
					>
						Columns ({selectedColumns.length} selected)
					</label>
					<div
						style={{
							border: "1px solid var(--border)",
							borderRadius: "0.375rem",
							padding: "0.75rem",
							maxHeight: "200px",
							overflow: "auto",
							backgroundColor: "var(--surface)",
						}}
					>
						{availableColumns.map((column) => (
							<label
								key={column}
								htmlFor={`column-checkbox-${column}`}
								style={{
									display: "flex",
									alignItems: "center",
									gap: "0.5rem",
									marginBottom: "0.5rem",
									cursor: "pointer",
								}}
							>
								<input
									id={`column-checkbox-${column}`}
									type="checkbox"
									checked={selectedColumns.includes(column)}
									onChange={() => handleColumnToggle(column)}
								/>
								{column}
							</label>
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
						disabled={
							loading || !indexName.trim() || selectedColumns.length === 0
						}
						style={{
							padding: "0.5rem 1rem",
							border: "none",
							borderRadius: "0.25rem",
							backgroundColor: "var(--primary-color)",
							color: "white",
							cursor: "pointer",
						}}
					>
						{loading ? "Creating..." : "Create Index"}
					</button>
				</div>
			</div>
		</div>
	);
};

export default CreateIndexDialog;
