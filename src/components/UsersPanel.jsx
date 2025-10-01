import { invoke } from "@tauri-apps/api/core";
import { useEffect, useState } from "preact/hooks";

const UsersPanel = ({ connection }) => {
	const [users, setUsers] = useState([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	useEffect(() => {
		loadUsers();
	}, [connection]);

	const loadUsers = async () => {
		setLoading(true);
		setError("");

		try {
			const result = await invoke("execute_sql", {
				request: {
					connection_string: connection.connectionString,
					sql: "SELECT rolname as username, rolsuper as is_superuser, rolcreatedb as can_create_db, rolcreaterole as can_create_role, rolcanlogin as can_login, rolvaliduntil::text as valid_until FROM pg_roles ORDER BY rolname",
				},
			});

			if (result.success && result.data) {
				const users = result.data.map((row) => ({
					username: row.username,
					is_superuser: row.is_superuser === "true",
					can_create_db: row.can_create_db === "true",
					can_create_role: row.can_create_role === "true",
					can_login: row.can_login === "true",
					valid_until: row.valid_until,
				}));
				setUsers(users);
			}
		} catch (err) {
			setError(err.message || "Failed to load users");
		} finally {
			setLoading(false);
		}
	};

	if (loading) {
		return (
			<div style={{ padding: "2rem", textAlign: "center" }}>
				<div style={{ color: "var(--text-muted)" }}>Loading users...</div>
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
				<h3 style={{ margin: 0, color: "var(--text-primary)" }}>Users</h3>
				<button
					type="button"
					onClick={loadUsers}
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
								Username
							</th>
							<th
								style={{
									padding: "0.75rem",
									textAlign: "center",
									borderBottom: "1px solid var(--border)",
									fontWeight: "500",
								}}
							>
								Superuser
							</th>
							<th
								style={{
									padding: "0.75rem",
									textAlign: "center",
									borderBottom: "1px solid var(--border)",
									fontWeight: "500",
								}}
							>
								Create DB
							</th>
							<th
								style={{
									padding: "0.75rem",
									textAlign: "center",
									borderBottom: "1px solid var(--border)",
									fontWeight: "500",
								}}
							>
								Create Role
							</th>
							<th
								style={{
									padding: "0.75rem",
									textAlign: "center",
									borderBottom: "1px solid var(--border)",
									fontWeight: "500",
								}}
							>
								Can Login
							</th>
							<th
								style={{
									padding: "0.75rem",
									textAlign: "left",
									borderBottom: "1px solid var(--border)",
									fontWeight: "500",
								}}
							>
								Valid Until
							</th>
						</tr>
					</thead>
					<tbody>
						{users.map((user) => (
							<tr key={user.username}>
								<td
									style={{
										padding: "0.75rem",
										borderBottom: "1px solid var(--border)",
										fontWeight: "500",
									}}
								>
									{user.username}
								</td>
								<td
									style={{
										padding: "0.75rem",
										borderBottom: "1px solid var(--border)",
										textAlign: "center",
									}}
								>
									{user.is_superuser ? (
										<span
											style={{
												color: "#dc2626",
												fontWeight: "500",
											}}
										>
											✓
										</span>
									) : (
										"-"
									)}
								</td>
								<td
									style={{
										padding: "0.75rem",
										borderBottom: "1px solid var(--border)",
										textAlign: "center",
									}}
								>
									{user.can_create_db ? "✓" : "-"}
								</td>
								<td
									style={{
										padding: "0.75rem",
										borderBottom: "1px solid var(--border)",
										textAlign: "center",
									}}
								>
									{user.can_create_role ? "✓" : "-"}
								</td>
								<td
									style={{
										padding: "0.75rem",
										borderBottom: "1px solid var(--border)",
										textAlign: "center",
									}}
								>
									{user.can_login ? "✓" : "-"}
								</td>
								<td
									style={{
										padding: "0.75rem",
										borderBottom: "1px solid var(--border)",
										fontFamily: 'Monaco, Consolas, "Courier New", monospace',
										fontSize: "0.875rem",
									}}
								>
									{user.valid_until || "Never"}
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>

			{users.length === 0 && (
				<div
					style={{
						padding: "2rem",
						textAlign: "center",
						color: "var(--text-muted)",
					}}
				>
					No users found
				</div>
			)}
		</div>
	);
};

export default UsersPanel;
