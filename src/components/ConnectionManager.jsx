import { useEffect, useState } from "preact/hooks";

const ConnectionManager = ({ onConnect }) => {
	const [savedConnections, setSavedConnections] = useState([]);

	useEffect(() => {
		// Load saved connections from localStorage
		const saved = localStorage.getItem("postbird-connections");
		if (saved) {
			try {
				setSavedConnections(JSON.parse(saved));
			} catch (error) {
				console.error("Failed to parse saved connections:", error);
			}
		}
	}, []);

	const deleteConnection = (id) => {
		const updated = savedConnections.filter((conn) => conn.id !== id);
		setSavedConnections(updated);
		localStorage.setItem("postbird-connections", JSON.stringify(updated));
	};

	const loadConnection = (connectionData) => {
		onConnect(connectionData);
	};

	return (
		<div style={{ padding: "1rem" }}>
			<h3 style={{ marginBottom: "1rem", color: "var(--text-primary)" }}>
				Saved Connections
			</h3>

			{savedConnections.length === 0 ? (
				<div
					style={{
						color: "var(--text-muted)",
						fontStyle: "italic",
						textAlign: "center",
						padding: "2rem",
					}}
				>
					No saved connections yet
				</div>
			) : (
				<div
					style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}
				>
					{savedConnections.map((conn) => (
						<div
							key={conn.id}
							style={{
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								padding: "0.75rem",
								backgroundColor: "var(--surface)",
								borderRadius: "0.375rem",
								border: "1px solid var(--border)",
							}}
						>
							<div>
								<div
									style={{ fontWeight: "500", color: "var(--text-primary)" }}
								>
									{conn.name}
								</div>
								<div
									style={{
										fontSize: "0.875rem",
										color: "var(--text-secondary)",
									}}
								>
									{conn.host}:{conn.port}/{conn.database}
								</div>
							</div>
							<div style={{ display: "flex", gap: "0.5rem" }}>
								<button
									type="button"
									class="btn btn-primary"
									style={{ fontSize: "0.75rem", padding: "0.5rem" }}
									onClick={() => loadConnection(conn)}
								>
									Connect
								</button>
								<button
									type="button"
									class="btn btn-danger"
									style={{ fontSize: "0.75rem", padding: "0.5rem" }}
									onClick={() => deleteConnection(conn.id)}
								>
									Delete
								</button>
							</div>
						</div>
					))}
				</div>
			)}
		</div>
	);
};

export default ConnectionManager;
