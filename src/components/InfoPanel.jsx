import { invoke } from "@tauri-apps/api/core";
import { useEffect, useState } from "preact/hooks";

const InfoPanel = ({ connection, tableName }) => {
	const [info, setInfo] = useState(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	useEffect(() => {
		if (tableName) {
			loadInfo();
		}
	}, [tableName, connection]);

	const loadInfo = async () => {
		if (!tableName) return;

		setLoading(true);
		setError("");

		try {
			const result = await invoke("execute_sql", {
				request: {
					connection_string: connection.connectionString,
					sql: `SELECT 
						'${tableName}' as table_name,
						'TABLE' as table_type,
						COALESCE(n_tup_ins - n_tup_del, 0) as row_count,
						pg_size_pretty(pg_total_relation_size('${tableName}')) as table_size
					FROM pg_stat_user_tables 
					WHERE relname = '${tableName}'`,
				},
			});

			if (result.success && result.data && result.data.length > 0) {
				const row = result.data[0];
				const info = {
					table_name: row.table_name,
					table_type: row.table_type,
					row_count: parseInt(row.row_count) || 0,
					size_bytes: null, // Not available in this query
					description: null,
					table_size: row.table_size,
				};
				setInfo(info);
			} else {
				// Fallback if pg_stat_user_tables doesn't have the table
				const countResult = await invoke("execute_sql", {
					request: {
						connection_string: connection.connectionString,
						sql: `SELECT COUNT(*) as row_count FROM "${tableName}"`,
					},
				});

				if (
					countResult.success &&
					countResult.data &&
					countResult.data.length > 0
				) {
					const info = {
						table_name: tableName,
						table_type: "TABLE",
						row_count: parseInt(countResult.data[0].row_count, 10) || 0,
						size_bytes: null,
						description: null,
						table_size: "Unknown",
					};
					setInfo(info);
				}
			}
		} catch (err) {
			setError(err.message || "Failed to load table info");
		} finally {
			setLoading(false);
		}
	};

	const formatBytes = (bytes) => {
		if (!bytes) return "Unknown";
		const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
		if (bytes === 0) return "0 Bytes";
		const i = Math.floor(Math.log(bytes) / Math.log(1024));
		return Math.round((bytes / 1024 ** i) * 100) / 100 + " " + sizes[i];
	};

	if (!tableName) {
		return (
			<div
				style={{
					padding: "2rem",
					textAlign: "center",
					color: "var(--text-muted)",
				}}
			>
				Select a table to view its information
			</div>
		);
	}

	if (loading) {
		return (
			<div style={{ padding: "2rem", textAlign: "center" }}>
				<div style={{ color: "var(--text-muted)" }}>Loading info...</div>
			</div>
		);
	}

	if (error) {
		return (
			<div style={{ padding: "1rem" }}>
				<div
					style={{
						padding: "0.75rem",
						backgroundColor: "#fef2f2",
						border: "1px solid #fecaca",
						borderRadius: "0.375rem",
						color: "#dc2626",
					}}
				>
					{error}
				</div>
			</div>
		);
	}

	if (!info) {
		return (
			<div
				style={{
					padding: "2rem",
					textAlign: "center",
					color: "var(--text-muted)",
				}}
			>
				No information available
			</div>
		);
	}

	return (
		<div style={{ padding: "1rem" }}>
			<h3 style={{ marginBottom: "1rem", color: "var(--text-primary)" }}>
				Table Information: {tableName}
			</h3>

			<div
				style={{
					border: "1px solid var(--border)",
					borderRadius: "0.375rem",
					overflow: "hidden",
				}}
			>
				<table style={{ width: "100%", borderCollapse: "collapse" }}>
					<tbody>
						<tr>
							<td
								style={{
									padding: "0.75rem",
									borderBottom: "1px solid var(--border)",
									backgroundColor: "var(--surface)",
									fontWeight: "500",
									width: "200px",
								}}
							>
								Table Name
							</td>
							<td
								style={{
									padding: "0.75rem",
									borderBottom: "1px solid var(--border)",
									fontFamily: 'Monaco, Consolas, "Courier New", monospace',
								}}
							>
								{info.table_name}
							</td>
						</tr>
						<tr>
							<td
								style={{
									padding: "0.75rem",
									borderBottom: "1px solid var(--border)",
									backgroundColor: "var(--surface)",
									fontWeight: "500",
								}}
							>
								Table Type
							</td>
							<td
								style={{
									padding: "0.75rem",
									borderBottom: "1px solid var(--border)",
								}}
							>
								{info.table_type}
							</td>
						</tr>
						<tr>
							<td
								style={{
									padding: "0.75rem",
									borderBottom: "1px solid var(--border)",
									backgroundColor: "var(--surface)",
									fontWeight: "500",
								}}
							>
								Row Count
							</td>
							<td
								style={{
									padding: "0.75rem",
									borderBottom: "1px solid var(--border)",
								}}
							>
								{info.row_count !== null
									? info.row_count.toLocaleString()
									: "Unknown"}
							</td>
						</tr>
						<tr>
							<td
								style={{
									padding: "0.75rem",
									borderBottom: "1px solid var(--border)",
									backgroundColor: "var(--surface)",
									fontWeight: "500",
								}}
							>
								Size
							</td>
							<td
								style={{
									padding: "0.75rem",
									borderBottom: "1px solid var(--border)",
								}}
							>
								{formatBytes(info.size_bytes)}
							</td>
						</tr>
						{info.description && (
							<tr>
								<td
									style={{
										padding: "0.75rem",
										backgroundColor: "var(--surface)",
										fontWeight: "500",
									}}
								>
									Description
								</td>
								<td
									style={{
										padding: "0.75rem",
									}}
								>
									{info.description}
								</td>
							</tr>
						)}
					</tbody>
				</table>
			</div>

			<div style={{ marginTop: "2rem" }}>
				<h4 style={{ marginBottom: "0.5rem", color: "var(--text-secondary)" }}>
					Connection Information
				</h4>
				<div
					style={{
						border: "1px solid var(--border)",
						borderRadius: "0.375rem",
						overflow: "hidden",
					}}
				>
					<table style={{ width: "100%", borderCollapse: "collapse" }}>
						<tbody>
							<tr>
								<td
									style={{
										padding: "0.75rem",
										borderBottom: "1px solid var(--border)",
										backgroundColor: "var(--surface)",
										fontWeight: "500",
										width: "200px",
									}}
								>
									Database
								</td>
								<td
									style={{
										padding: "0.75rem",
										borderBottom: "1px solid var(--border)",
										fontFamily: 'Monaco, Consolas, "Courier New", monospace',
									}}
								>
									{connection.database}
								</td>
							</tr>
							<tr>
								<td
									style={{
										padding: "0.75rem",
										borderBottom: "1px solid var(--border)",
										backgroundColor: "var(--surface)",
										fontWeight: "500",
									}}
								>
									Host
								</td>
								<td
									style={{
										padding: "0.75rem",
										borderBottom: "1px solid var(--border)",
										fontFamily: 'Monaco, Consolas, "Courier New", monospace',
									}}
								>
									{connection.host}:{connection.port}
								</td>
							</tr>
							<tr>
								<td
									style={{
										padding: "0.75rem",
										borderBottom: "1px solid var(--border)",
										backgroundColor: "var(--surface)",
										fontWeight: "500",
									}}
								>
									Username
								</td>
								<td
									style={{
										padding: "0.75rem",
										borderBottom: "1px solid var(--border)",
										fontFamily: 'Monaco, Consolas, "Courier New", monospace',
									}}
								>
									{connection.username}
								</td>
							</tr>
							<tr>
								<td
									style={{
										padding: "0.75rem",
										backgroundColor: "var(--surface)",
										fontWeight: "500",
									}}
								>
									SSL
								</td>
								<td
									style={{
										padding: "0.75rem",
									}}
								>
									{connection.ssl ? "Enabled" : "Disabled"}
								</td>
							</tr>
						</tbody>
					</table>
				</div>
			</div>
		</div>
	);
};

export default InfoPanel;
