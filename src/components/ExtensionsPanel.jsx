import { invoke } from "@tauri-apps/api/core";
import { useEffect, useState } from "preact/hooks";

const ExtensionsPanel = ({ connection }) => {
	const [extensions, setExtensions] = useState([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	useEffect(() => {
		loadExtensions();
	}, [connection]);

	const loadExtensions = async () => {
		setLoading(true);
		setError("");

		try {
			const result = await invoke("execute_sql", {
				request: {
					connection_string: connection.connectionString,
					sql: "SELECT e.extname as name, e.extversion as version, obj_description(e.oid, 'pg_extension') as description, true as installed FROM pg_extension e ORDER BY e.extname",
				},
			});

			if (result.success && result.data) {
				const extensions = result.data.map((row) => ({
					name: row.name,
					version: row.version,
					description: row.description,
					installed: row.installed === "true",
				}));
				setExtensions(extensions);
			}
		} catch (err) {
			setError(err.message || "Failed to load extensions");
		} finally {
			setLoading(false);
		}
	};

	if (loading) {
		return (
			<div style={{ padding: "2rem", textAlign: "center" }}>
				<div style={{ color: "var(--text-muted)" }}>Loading extensions...</div>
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

	return (
		<div style={{ padding: "1rem" }}>
			<div
				style={{
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
					marginBottom: "1rem",
				}}
			>
				<h3 style={{ margin: 0, color: "var(--text-primary)" }}>
					PostgreSQL Extensions
				</h3>
				<button
					type="button"
					onClick={loadExtensions}
					style={{
						padding: "0.5rem 1rem",
						border: "1px solid var(--border)",
						borderRadius: "0.25rem",
						backgroundColor: "var(--background)",
						color: "var(--text-primary)",
						cursor: "pointer",
					}}
				>
					Refresh
				</button>
			</div>

			<div
				style={{
					border: "1px solid var(--border)",
					borderRadius: "0.375rem",
					overflow: "hidden",
				}}
			>
				<table style={{ width: "100%", borderCollapse: "collapse" }}>
					<thead>
						<tr style={{ backgroundColor: "var(--surface)" }}>
							<th
								style={{
									padding: "0.75rem",
									textAlign: "left",
									borderBottom: "1px solid var(--border)",
									fontWeight: "500",
								}}
							>
								Name
							</th>
							<th
								style={{
									padding: "0.75rem",
									textAlign: "left",
									borderBottom: "1px solid var(--border)",
									fontWeight: "500",
								}}
							>
								Version
							</th>
							<th
								style={{
									padding: "0.75rem",
									textAlign: "center",
									borderBottom: "1px solid var(--border)",
									fontWeight: "500",
								}}
							>
								Status
							</th>
							<th
								style={{
									padding: "0.75rem",
									textAlign: "left",
									borderBottom: "1px solid var(--border)",
									fontWeight: "500",
								}}
							>
								Description
							</th>
						</tr>
					</thead>
					<tbody>
						{extensions.map((extension) => (
							<tr key={extension.name}>
								<td
									style={{
										padding: "0.75rem",
										borderBottom: "1px solid var(--border)",
										fontWeight: "500",
										fontFamily: 'Monaco, Consolas, "Courier New", monospace',
									}}
								>
									{extension.name}
								</td>
								<td
									style={{
										padding: "0.75rem",
										borderBottom: "1px solid var(--border)",
										fontFamily: 'Monaco, Consolas, "Courier New", monospace',
										fontSize: "0.875rem",
									}}
								>
									{extension.version}
								</td>
								<td
									style={{
										padding: "0.75rem",
										borderBottom: "1px solid var(--border)",
										textAlign: "center",
									}}
								>
									{extension.installed ? (
										<span
											style={{
												color: "#059669",
												fontWeight: "500",
											}}
										>
											Installed
										</span>
									) : (
										<span
											style={{
												color: "var(--text-muted)",
											}}
										>
											Not Installed
										</span>
									)}
								</td>
								<td
									style={{
										padding: "0.75rem",
										borderBottom: "1px solid var(--border)",
										color: "var(--text-secondary)",
									}}
								>
									{extension.description || "No description available"}
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>

			{extensions.length === 0 && (
				<div
					style={{
						padding: "2rem",
						textAlign: "center",
						color: "var(--text-muted)",
					}}
				>
					No extensions found
				</div>
			)}

			<div
				style={{
					marginTop: "1rem",
					fontSize: "0.875rem",
					color: "var(--text-muted)",
				}}
			>
				<p>
					Extensions add extra functionality to PostgreSQL. Only installed
					extensions are shown here.
				</p>
			</div>
		</div>
	);
};

export default ExtensionsPanel;
