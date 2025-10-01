import { invoke } from "@tauri-apps/api/core";
import { useState } from "preact/hooks";

const CreateUserDialog = ({ isOpen, onClose, connection, onSuccess }) => {
	const [user, setUser] = useState({
		username: "",
		password: "",
		is_superuser: false,
		can_create_db: false,
		can_create_role: false,
		can_login: true,
		valid_until: "",
	});
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	const handleCreate = async () => {
		if (!user.username.trim()) {
			setError("Username is required");
			return;
		}

		if (user.can_login && !user.password.trim()) {
			setError("Password is required for users that can login");
			return;
		}

		setLoading(true);
		setError("");

		try {
			// Build CREATE ROLE SQL
			let sql = `CREATE ROLE "${user.username.trim()}"`;

			if (user.password && user.password.trim()) {
				sql += ` WITH LOGIN PASSWORD '${user.password}'`;
			} else if (user.can_login) {
				sql += ` WITH LOGIN`;
			} else {
				sql += ` WITH NOLOGIN`;
			}

			if (user.is_superuser) {
				sql += ` SUPERUSER`;
			}

			if (user.can_create_db) {
				sql += ` CREATEDB`;
			}

			if (user.can_create_role) {
				sql += ` CREATEROLE`;
			}

			if (user.valid_until && user.valid_until.trim()) {
				sql += ` VALID UNTIL '${user.valid_until.trim()}'`;
			}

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
				setError(result.error || "Failed to create user");
			}
		} catch (err) {
			setError(err.message || "Failed to create user");
		} finally {
			setLoading(false);
		}
	};

	const handleClose = () => {
		setUser({
			username: "",
			password: "",
			is_superuser: false,
			can_create_db: false,
			can_create_role: false,
			can_login: true,
			valid_until: "",
		});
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
						Create New User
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
						htmlFor="username-input"
						style={{
							display: "block",
							marginBottom: "0.5rem",
							color: "var(--text-secondary)",
							fontWeight: "500",
						}}
					>
						Username
					</label>
					<input
						id="username-input"
						type="text"
						value={user.username}
						onChange={(e) => setUser({ ...user, username: e.target.value })}
						placeholder="Enter username"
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
						htmlFor="password-input"
						style={{
							display: "block",
							marginBottom: "0.5rem",
							color: "var(--text-secondary)",
							fontWeight: "500",
						}}
					>
						Password
					</label>
					<input
						id="password-input"
						type="password"
						value={user.password}
						onChange={(e) => setUser({ ...user, password: e.target.value })}
						placeholder="Enter password"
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
						htmlFor="valid-until-input"
						style={{
							display: "block",
							marginBottom: "0.5rem",
							color: "var(--text-secondary)",
							fontWeight: "500",
						}}
					>
						Valid Until (optional)
					</label>
					<input
						id="valid-until-input"
						type="datetime-local"
						value={user.valid_until}
						onChange={(e) => setUser({ ...user, valid_until: e.target.value })}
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
					<h4
						style={{
							marginBottom: "0.5rem",
							color: "var(--text-secondary)",
						}}
					>
						Permissions
					</h4>

					<div
						style={{
							display: "grid",
							gridTemplateColumns: "1fr 1fr",
							gap: "0.5rem",
						}}
					>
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
								checked={user.can_login}
								onChange={(e) =>
									setUser({ ...user, can_login: e.target.checked })
								}
							/>
							Can Login
						</label>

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
								checked={user.is_superuser}
								onChange={(e) =>
									setUser({ ...user, is_superuser: e.target.checked })
								}
							/>
							Superuser
						</label>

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
								checked={user.can_create_db}
								onChange={(e) =>
									setUser({ ...user, can_create_db: e.target.checked })
								}
							/>
							Can Create Database
						</label>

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
								checked={user.can_create_role}
								onChange={(e) =>
									setUser({ ...user, can_create_role: e.target.checked })
								}
							/>
							Can Create Role
						</label>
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
						disabled={loading || !user.username.trim()}
						style={{
							padding: "0.5rem 1rem",
							border: "none",
							borderRadius: "0.25rem",
							backgroundColor: "var(--primary-color)",
							color: "white",
							cursor: "pointer",
						}}
					>
						{loading ? "Creating..." : "Create User"}
					</button>
				</div>
			</div>
		</div>
	);
};

export default CreateUserDialog;
