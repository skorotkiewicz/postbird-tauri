import { invoke } from "@tauri-apps/api/core";
import { useEffect, useState } from "preact/hooks";

const Sidebar = ({ connection, onTableClick, onConnect }) => {
	const [databases, setDatabases] = useState([]);
	const [tables, setTables] = useState([]);
	const [loading, setLoading] = useState(false);
	const [activeDatabase, setActiveDatabase] = useState(connection.database);
	const [tableFilter, setTableFilter] = useState("");
	const [showSystemTables, setShowSystemTables] = useState(false);

	useEffect(() => {
		loadDatabases();
		loadTables();
	}, [connection]);

	const loadDatabases = async () => {
		try {
			setLoading(true);
			const result = await invoke("execute_sql", {
				request: {
					connection_string: connection.connectionString,
					sql: "SELECT datname FROM pg_database WHERE datistemplate = false ORDER BY datname",
				},
			});
			if (result.success && result.data) {
				const databases = result.data.map((row) => Object.values(row)[0]);
				setDatabases(databases);
			}
		} catch (error) {
			console.error("Failed to load databases:", error);
		} finally {
			setLoading(false);
		}
	};

	const loadTables = async () => {
		try {
			setLoading(true);
			const result = await invoke("execute_sql", {
				request: {
					connection_string: connection.connectionString,
					sql: "SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename",
				},
			});
			if (result.success && result.data) {
				const tables = result.data.map((row) => Object.values(row)[0]);
				setTables(tables);
			}
		} catch (error) {
			console.error("Failed to load tables:", error);
		} finally {
			setLoading(false);
		}
	};

	const filteredTables = tables.filter((table) => {
		const matchesFilter = table
			.toLowerCase()
			.includes(tableFilter.toLowerCase());
		const isSystemTable =
			table.startsWith("pg_") || table.startsWith("information_schema");
		return matchesFilter && (showSystemTables || !isSystemTable);
	});

	const handleTableClick = (tableName) => {
		console.log("Table clicked:", tableName);
		if (onTableClick) {
			onTableClick(tableName);
		}
	};

	const handleDatabaseClick = (databaseName) => {
		if (databaseName === activeDatabase) return; // Don't reconnect to same database

		// Update active database for current tab
		setActiveDatabase(databaseName);

		// Create new connection with same credentials but different database
		const newConnectionData = {
			...connection,
			database: databaseName,
			tabName: `${connection.host}:${connection.port}/${databaseName}`,
			connectionString: `postgresql://${connection.username}:${connection.password}@${connection.host}:${connection.port}/${databaseName}`,
		};

		if (onConnect) {
			onConnect(newConnectionData);
		}
	};

	return (
		<div class="db-sidebar">
			<div style={{ padding: "1rem" }}>
				<h3 style={{ marginBottom: "1rem", color: "var(--text-primary)" }}>
					{connection.tabName}
				</h3>

				<div style={{ marginBottom: "1.5rem" }}>
					<h4
						style={{
							marginBottom: "0.5rem",
							fontSize: "0.875rem",
							color: "var(--text-secondary)",
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
						}}
					>
						Databases
						<button
							type="button"
							onClick={loadDatabases}
							style={{
								background: "none",
								border: "none",
								color: "var(--text-muted)",
								cursor: "pointer",
								fontSize: "0.75rem",
							}}
						>
							↻
						</button>
					</h4>
					<div style={{ fontSize: "0.875rem" }}>
						{loading ? (
							<div style={{ color: "var(--text-muted)" }}>Loading...</div>
						) : (
							databases.map((db) => (
								<button
									key={db}
									type="button"
									onClick={() => handleDatabaseClick(db)}
									style={{
										padding: "0.25rem 0.5rem",
										borderRadius: "0.25rem",
										cursor: "pointer",
										color:
											db === activeDatabase
												? "var(--primary-color)"
												: "var(--text-muted)",
										backgroundColor:
											db === activeDatabase ? "var(--surface)" : "transparent",
										border: "none",
										width: "100%",
										textAlign: "left",
										fontSize: "0.875rem",
									}}
								>
									{db}
								</button>
							))
						)}
					</div>
				</div>

				<div>
					<h4
						style={{
							marginBottom: "0.5rem",
							fontSize: "0.875rem",
							color: "var(--text-secondary)",
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
						}}
					>
						Tables
						<button
							type="button"
							onClick={loadTables}
							style={{
								background: "none",
								border: "none",
								color: "var(--text-muted)",
								cursor: "pointer",
								fontSize: "0.75rem",
							}}
						>
							↻
						</button>
					</h4>

					{/* Table Filter */}
					<div style={{ marginBottom: "0.5rem" }}>
						<input
							type="text"
							placeholder="Filter tables..."
							value={tableFilter}
							onChange={(e) => setTableFilter(e.target.value)}
							style={{
								width: "100%",
								padding: "0.25rem 0.5rem",
								border: "1px solid var(--border)",
								borderRadius: "0.25rem",
								fontSize: "0.75rem",
								backgroundColor: "var(--background)",
								color: "var(--text-primary)",
							}}
						/>
					</div>

					{/* Show System Tables Toggle */}
					<div style={{ marginBottom: "0.5rem" }}>
						<label
							style={{
								display: "flex",
								alignItems: "center",
								gap: "0.25rem",
								fontSize: "0.75rem",
								color: "var(--text-secondary)",
								cursor: "pointer",
							}}
						>
							<input
								type="checkbox"
								checked={showSystemTables}
								onChange={(e) => setShowSystemTables(e.target.checked)}
								style={{
									margin: 0,
								}}
							/>
							Show system tables
						</label>
					</div>
					<div style={{ fontSize: "0.875rem" }}>
						{loading ? (
							<div style={{ color: "var(--text-muted)" }}>Loading...</div>
						) : (
							<>
								{filteredTables.length > 0 && (
									<div
										style={{
											fontSize: "0.75rem",
											color: "var(--text-muted)",
											marginBottom: "0.5rem",
										}}
									>
										{filteredTables.length} table
										{filteredTables.length !== 1 ? "s" : ""}
										{tables.length !== filteredTables.length &&
											` (${tables.length} total)`}
									</div>
								)}
								{filteredTables.map((table) => (
									<button
										key={table}
										type="button"
										style={{
											padding: "0.25rem 0.5rem",
											borderRadius: "0.25rem",
											cursor: "pointer",
											color: "var(--text-muted)",
											transition: "all 0.2s ease",
											border: "none",
											width: "100%",
											textAlign: "left",
											fontSize: "0.875rem",
											backgroundColor: "transparent",
										}}
										onClick={() => handleTableClick(table)}
										onMouseEnter={(e) => {
											e.target.style.backgroundColor = "var(--surface)";
											e.target.style.color = "var(--text-primary)";
										}}
										onMouseLeave={(e) => {
											e.target.style.backgroundColor = "transparent";
											e.target.style.color = "var(--text-muted)";
										}}
									>
										📋 {table}
									</button>
								))}
								{filteredTables.length === 0 && !loading && (
									<div
										style={{
											color: "var(--text-muted)",
											fontStyle: "italic",
											padding: "0.5rem",
										}}
									>
										{tableFilter
											? "No tables match the filter"
											: "No tables found"}
									</div>
								)}
							</>
						)}
					</div>
				</div>
			</div>
		</div>
	);
};

export default Sidebar;
