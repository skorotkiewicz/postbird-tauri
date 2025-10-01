import { invoke } from "@tauri-apps/api/core";
import { useEffect, useState } from "preact/hooks";

const Sidebar = ({ connection, onTableClick }) => {
	const [databases, setDatabases] = useState([]);
	const [tables, setTables] = useState([]);
	const [loading, setLoading] = useState(false);
	const [activeDatabase, setActiveDatabase] = useState(connection.database);

	useEffect(() => {
		loadDatabases();
		loadTables();
	}, [connection]);

	const loadDatabases = async () => {
		try {
			setLoading(true);
			const result = await invoke("get_databases", {
				connectionString: connection.connectionString,
			});
			setDatabases(result);
		} catch (error) {
			console.error("Failed to load databases:", error);
		} finally {
			setLoading(false);
		}
	};

	const loadTables = async () => {
		try {
			setLoading(true);
			const result = await invoke("get_tables", {
				connectionString: connection.connectionString,
				schema: "public",
			});
			setTables(result);
		} catch (error) {
			console.error("Failed to load tables:", error);
		} finally {
			setLoading(false);
		}
	};

	const handleTableClick = (tableName) => {
		console.log("Table clicked:", tableName);
		if (onTableClick) {
			onTableClick(tableName);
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
									onClick={() => setActiveDatabase(db)}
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
					<div style={{ fontSize: "0.875rem" }}>
						{loading ? (
							<div style={{ color: "var(--text-muted)" }}>Loading...</div>
						) : (
							tables.map((table) => (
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
							))
						)}
					</div>
				</div>
			</div>
		</div>
	);
};

export default Sidebar;
