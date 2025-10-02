import { invoke } from "@tauri-apps/api/core";
import { useRef, useState } from "preact/hooks";
import AddRowDialog from "./AddRowDialog";
import EditValueDialog from "./EditValueDialog";
import ExtensionsPanel from "./ExtensionsPanel";
import InfoPanel from "./InfoPanel";
import ProceduresPanel from "./ProceduresPanel";
import Sidebar from "./Sidebar";
import StructurePanel from "./StructurePanel";
import UsersPanel from "./UsersPanel";

const DatabaseScreen = ({ connection, onConnect }) => {
	const [query, setQuery] = useState("");
	const [results, setResults] = useState(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const textareaRef = useRef(null);
	const [editDialog, setEditDialog] = useState(null);
	const [contextMenu, setContextMenu] = useState(null);
	const [activePanel, setActivePanel] = useState("content");
	const [selectedTable, setSelectedTable] = useState(null);
	const [addRowDialog, setAddRowDialog] = useState(false);

	const handleTableClick = (tableName) => {
		setSelectedTable(tableName);
		// Generate a SELECT query for the clicked table with ctid for row operations
		const newQuery = `SELECT *, ctid FROM "${tableName}" LIMIT 100;`;
		setQuery(newQuery);
		// Auto-execute the query
		executeQuery(newQuery);
		// Switch to content panel
		setActivePanel("content");
	};

	const handleCellClick = (row, fieldName, fieldType, value) => {
		// Extract table name from query
		const tableMatch = query.match(/FROM\s+"([^"]+)"/i);
		if (!tableMatch) return;

		const tableName = tableMatch[1];
		const ctid = row.ctid;

		setEditDialog({
			fieldName,
			fieldType,
			value,
			tableName,
			ctid,
		});
	};

	const handleCellRightClick = (e, row, fieldName) => {
		e.preventDefault();
		const tableMatch = query.match(/FROM\s+"([^"]+)"/i);
		if (!tableMatch) return;

		setContextMenu({
			x: e.clientX,
			y: e.clientY,
			row,
			fieldName,
			tableName: tableMatch[1],
		});
	};

	const handleDeleteRow = async (row, tableName) => {
		if (!confirm("Are you sure you want to delete this row?")) return;

		try {
			const sql = `DELETE FROM "${tableName}" WHERE ctid = '${row.ctid}'`;

			const result = await invoke("execute_sql", {
				request: {
					connection_string: connection.connectionString,
					sql: sql,
				},
			});

			if (result.success) {
				// Refresh the data
				executeQuery();
			} else {
				setError(result.error || "Delete failed");
			}
		} catch (err) {
			setError(err.message || "Delete failed");
		}
	};

	const handleEditValue = () => {
		// Refresh the data after successful edit
		executeQuery();
	};

	const closeContextMenu = () => {
		setContextMenu(null);
	};

	const closeEditDialog = () => {
		setEditDialog(null);
	};

	const handleAddRow = () => {
		if (!selectedTable) {
			setError("Please select a table first");
			return;
		}
		setAddRowDialog(true);
	};

	const handleAddRowSuccess = () => {
		// Refresh the data after successful insert
		executeQuery();
	};

	const closeAddRowDialog = () => {
		setAddRowDialog(false);
	};

	const executeQuery = async (queryToExecute = null) => {
		const queryText = queryToExecute || query;
		if (!queryText.trim()) return;

		setLoading(true);
		setError("");
		setResults(null);

		try {
			const result = await invoke("execute_sql", {
				request: {
					connection_string: connection.connectionString,
					sql: queryText.trim(),
				},
			});

			if (result.success) {
				// Convert the new format to the old format for compatibility
				if (result.data) {
					const convertedResult = {
						row_count: result.data.length,
						fields:
							result.data.length > 0
								? Object.keys(result.data[0]).map((name) => ({
										name,
										data_type: "unknown",
									}))
								: [],
						rows: result.data,
					};
					setResults(convertedResult);
				} else {
					// For non-SELECT queries, show the message
					setResults({
						row_count: result.row_count || 0,
						fields: [],
						rows: [],
						message: result.message,
					});
				}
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
					<strong>{data.row_count || 0} rows returned</strong>
				</div>
				<div style={{ overflowX: "auto", width: "100%" }}>
					<table
						style={{
							width: "100%",
							borderCollapse: "collapse",
							minWidth: "max-content",
						}}
					>
						<thead>
							<tr style={{ backgroundColor: "var(--surface)" }}>
								{columns.map((col) => (
									<th
										key={col}
										style={{
											padding: "0.5rem",
											textAlign: "left",
											borderBottom: "1px solid var(--border)",
											whiteSpace: "nowrap",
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
									{columns.map((col) => {
										if (col === "ctid") return null; // Hide ctid column
										const fieldType =
											data.fields?.find((f) => f.name === col)?.data_type ||
											"text";
										return (
											<td
												key={`${col}-${row[col] || "null"}`}
												style={{
													padding: "0.5rem",
													borderBottom: "1px solid var(--border)",
													cursor: "pointer",
													transition: "background-color 0.2s ease",
													whiteSpace: "nowrap",
													maxWidth: "300px",
													overflow: "hidden",
													textOverflow: "ellipsis",
												}}
												onClick={() =>
													handleCellClick(row, col, fieldType, row[col])
												}
												onKeyDown={(e) => {
													if (e.key === "Enter" || e.key === " ") {
														e.preventDefault();
														handleCellClick(row, col, fieldType, row[col]);
													}
												}}
												onContextMenu={(e) => handleCellRightClick(e, row, col)}
												onMouseEnter={(e) => {
													e.target.style.backgroundColor = "var(--surface)";
												}}
												onMouseLeave={(e) => {
													e.target.style.backgroundColor = "transparent";
												}}
												aria-label={`Edit ${col} value`}
											>
												{row[col] !== null && row[col] !== "NULL" ? (
													String(row[col])
												) : (
													<em style={{ color: "var(--text-muted)" }}>NULL</em>
												)}
											</td>
										);
									})}
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</div>
		);
	};

	return (
		<div class="db-screen">
			<div style={{ display: "flex", height: "100%" }}>
				{/* Sidebar */}
				<Sidebar
					connection={connection}
					onTableClick={handleTableClick}
					onConnect={onConnect}
				/>

				{/* Main content */}
				<div class="db-main">
					{/* Panel Tabs */}
					<div
						style={{
							display: "flex",
							borderBottom: "1px solid var(--border)",
							backgroundColor: "var(--surface)",
						}}
					>
						{[
							{ id: "content", label: "Content" },
							{ id: "structure", label: "Structure" },
							{ id: "info", label: "Info" },
							{ id: "query", label: "Query" },
							{ id: "users", label: "Users" },
							{ id: "extensions", label: "Extensions" },
							{ id: "procedures", label: "Procedures" },
						].map((panel) => (
							<button
								key={panel.id}
								type="button"
								onClick={() => setActivePanel(panel.id)}
								style={{
									padding: "0.75rem 1rem",
									border: "none",
									borderBottom:
										activePanel === panel.id
											? "2px solid var(--primary-color)"
											: "2px solid transparent",
									backgroundColor: "transparent",
									color:
										activePanel === panel.id
											? "var(--primary-color)"
											: "var(--text-secondary)",
									cursor: "pointer",
									fontSize: "0.875rem",
									fontWeight: activePanel === panel.id ? "500" : "400",
								}}
							>
								{panel.label}
							</button>
						))}
					</div>

					{/* Panel Content */}
					{activePanel === "content" && (
						<>
							{/* Query Editor */}
							<div class="query-editor">
								<div
									style={{
										padding: "0.5rem",
										backgroundColor: "var(--surface)",
										borderBottom: "1px solid var(--border)",
										display: "flex",
										gap: "0.5rem",
										alignItems: "center",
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
									<button
										type="button"
										onClick={handleAddRow}
										disabled={!selectedTable}
										style={{
											fontSize: "0.875rem",
											padding: "0.5rem 1rem",
											border: "1px solid var(--border)",
											borderRadius: "0.25rem",
											backgroundColor: "var(--background)",
											color: "var(--text-primary)",
											cursor: selectedTable ? "pointer" : "not-allowed",
											opacity: selectedTable ? 1 : 0.5,
										}}
									>
										+ Add Row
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
						</>
					)}

					{activePanel === "structure" && (
						<StructurePanel connection={connection} tableName={selectedTable} />
					)}

					{activePanel === "info" && (
						<InfoPanel connection={connection} tableName={selectedTable} />
					)}

					{activePanel === "query" && (
						<div style={{ padding: "1rem" }}>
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
									height: "calc(100vh - 200px)",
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
					)}

					{activePanel === "users" && <UsersPanel connection={connection} />}

					{activePanel === "extensions" && (
						<ExtensionsPanel connection={connection} />
					)}

					{activePanel === "procedures" && (
						<ProceduresPanel connection={connection} />
					)}
				</div>
			</div>

			{/* Edit Value Dialog */}
			{editDialog && (
				<EditValueDialog
					isOpen={true}
					onClose={closeEditDialog}
					fieldName={editDialog.fieldName}
					fieldType={editDialog.fieldType}
					value={editDialog.value}
					onSave={handleEditValue}
					connectionString={connection.connectionString}
					tableName={editDialog.tableName}
					ctid={editDialog.ctid}
				/>
			)}

			{/* Add Row Dialog */}
			{addRowDialog && (
				<AddRowDialog
					isOpen={true}
					onClose={closeAddRowDialog}
					connection={connection}
					tableName={selectedTable}
					onSuccess={handleAddRowSuccess}
				/>
			)}

			{/* Context Menu */}
			{contextMenu && (
				<div
					style={{
						position: "fixed",
						top: contextMenu.y,
						left: contextMenu.x,
						backgroundColor: "var(--background)",
						border: "1px solid var(--border)",
						borderRadius: "0.25rem",
						boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
						zIndex: 1001,
						minWidth: "150px",
					}}
					onClick={closeContextMenu}
					onKeyDown={(e) => {
						if (e.key === "Escape") {
							closeContextMenu();
						}
					}}
					role="menu"
				>
					<button
						type="button"
						onClick={() => {
							const fieldType =
								results?.fields?.find((f) => f.name === contextMenu.fieldName)
									?.data_type || "text";
							handleCellClick(
								contextMenu.row,
								contextMenu.fieldName,
								fieldType,
								contextMenu.row[contextMenu.fieldName],
							);
							closeContextMenu();
						}}
						style={{
							width: "100%",
							padding: "0.5rem",
							border: "none",
							backgroundColor: "transparent",
							color: "var(--text-primary)",
							textAlign: "left",
							cursor: "pointer",
						}}
					>
						Edit Value
					</button>
					<button
						type="button"
						onClick={() => {
							handleAddRow();
							closeContextMenu();
						}}
						style={{
							width: "100%",
							padding: "0.5rem",
							border: "none",
							backgroundColor: "transparent",
							color: "var(--text-primary)",
							textAlign: "left",
							cursor: "pointer",
						}}
					>
						Add Row
					</button>
					<button
						type="button"
						onClick={() => {
							handleDeleteRow(contextMenu.row, contextMenu.tableName);
							closeContextMenu();
						}}
						style={{
							width: "100%",
							padding: "0.5rem",
							border: "none",
							backgroundColor: "transparent",
							color: "#dc2626",
							textAlign: "left",
							cursor: "pointer",
						}}
					>
						Delete Row
					</button>
				</div>
			)}

			{/* Click outside to close context menu */}
			{contextMenu && (
				<div
					style={{
						position: "fixed",
						top: 0,
						left: 0,
						right: 0,
						bottom: 0,
						zIndex: 1000,
					}}
					onClick={closeContextMenu}
					onKeyDown={(e) => {
						if (e.key === "Escape") {
							closeContextMenu();
						}
					}}
				/>
			)}
		</div>
	);
};

export default DatabaseScreen;
