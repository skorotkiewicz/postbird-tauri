import { invoke } from "@tauri-apps/api/core";
import { useRef, useState } from "preact/hooks";
import Sidebar from "./Sidebar";

const DatabaseScreen = ({ connection }) => {
	const [query, setQuery] = useState("");
	const [results, setResults] = useState(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const textareaRef = useRef(null);

	const handleTableClick = (tableName) => {
		// Generate a SELECT query for the clicked table
		const newQuery = `SELECT * FROM "${tableName}" LIMIT 100;`;
		setQuery(newQuery);
		// Auto-execute the query
		executeQuery(newQuery);
	};

	const executeQuery = async (queryToExecute = null) => {
		const queryText = queryToExecute || query;
		if (!queryText.trim()) return;

		setLoading(true);
		setError("");
		setResults(null);

		try {
			const result = await invoke("execute_query", {
				connectionString: connection.connectionString,
				query: queryText.trim(),
			});

			if (result.success) {
				setResults(result.data);
			} else {
				setError(result.error || "Query execution failed");
			}
		} catch (err) {
			setError(err.message || "Query execution failed");
		} finally {
			setLoading(false);
		}
	};

	const handleKeyDown = (e) => {
		if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
			e.preventDefault();
			executeQuery();
		}
	};

	const formatResults = (data) => {
		if (!data || !data.rows) return null;

		const columns = data.fields?.map((field) => field.name) || [];
		const rows = data.rows || [];

		return (
			<div class="query-results">
				<div
					style={{
						padding: "0.5rem",
						backgroundColor: "var(--surface)",
						borderBottom: "1px solid var(--border)",
					}}
				>
					<strong>{data.rowCount || 0} rows returned</strong>
				</div>
				<table style={{ width: "100%", borderCollapse: "collapse" }}>
					<thead>
						<tr style={{ backgroundColor: "var(--surface)" }}>
							{columns.map((col) => (
								<th
									key={col}
									style={{
										padding: "0.5rem",
										textAlign: "left",
										borderBottom: "1px solid var(--border)",
									}}
								>
									{col}
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{rows.map((row, index) => (
							<tr key={`row-${JSON.stringify(row)}-${index}`}>
								{columns.map((col) => (
									<td
										key={`${col}-${row[col] || "null"}`}
										style={{
											padding: "0.5rem",
											borderBottom: "1px solid var(--border)",
										}}
									>
										{row[col] !== null ? (
											String(row[col])
										) : (
											<em style={{ color: "var(--text-muted)" }}>NULL</em>
										)}
									</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			</div>
		);
	};

	return (
		<div class="db-screen">
			<div style={{ display: "flex", height: "100%" }}>
				{/* Sidebar */}
				<Sidebar connection={connection} onTableClick={handleTableClick} />

				{/* Main content */}
				<div class="db-main">
					{/* Query Editor */}
					<div class="query-editor">
						<div
							style={{
								padding: "0.5rem",
								backgroundColor: "var(--surface)",
								borderBottom: "1px solid var(--border)",
							}}
						>
							<button
								type="button"
								class="btn btn-primary"
								onClick={executeQuery}
								disabled={loading || !query.trim()}
								style={{ fontSize: "0.875rem", padding: "0.5rem 1rem" }}
							>
								{loading ? (
									<span class="loading">
										<span class="spinner"></span>
										Executing...
									</span>
								) : (
									"Execute (Ctrl+Enter)"
								)}
							</button>
						</div>
						<textarea
							ref={textareaRef}
							value={query}
							onChange={(e) => setQuery(e.target.value)}
							onKeyDown={handleKeyDown}
							placeholder="Enter your SQL query here..."
							style={{
								width: "100%",
								height: "calc(100% - 3rem)",
								border: "none",
								padding: "1rem",
								fontFamily: 'Monaco, Consolas, "Courier New", monospace',
								fontSize: "14px",
								lineHeight: "1.5",
								resize: "none",
								outline: "none",
								backgroundColor: "var(--background)",
								color: "var(--text-primary)",
							}}
						/>
					</div>

					{/* Results */}
					{error && (
						<div
							style={{
								margin: "1rem",
								padding: "0.75rem",
								backgroundColor: "#fef2f2",
								border: "1px solid #fecaca",
								borderRadius: "0.375rem",
								color: "#dc2626",
							}}
						>
							{error}
						</div>
					)}

					{results && formatResults(results)}
				</div>
			</div>
		</div>
	);
};

export default DatabaseScreen;
