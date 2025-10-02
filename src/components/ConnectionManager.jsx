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
								padding: "0.75rem",
								backgroundColor: "var(--surface)",
								borderRadius: "0.375rem",
								border: "1px solid var(--border)",
							}}
						>
							<div
								style={{
									fontWeight: "500",
									color: "var(--text-primary)",
									marginBottom: "0.25rem",
								}}
							>
								{conn.tabName || conn.name || `${conn.host}:${conn.port}`}
							</div>
							<div
								style={{
									fontSize: "0.875rem",
									color: "var(--text-secondary)",
									marginBottom: "0.75rem",
								}}
							>
								{conn.host}:{conn.port}/{conn.database}
							</div>
							<div style={{ display: "flex", gap: "0.5rem" }}>
								<button
									type="button"
									onClick={() => loadConnection(conn)}
									style={{
										padding: "0.375rem 0.75rem",
										border: "none",
										borderRadius: "0.25rem",
										backgroundColor: "var(--primary-color)",
										color: "white",
										fontSize: "0.75rem",
										fontWeight: "500",
										cursor: "pointer",
										transition: "all 0.2s ease",
									}}
									onMouseEnter={(e) => {
										e.target.style.backgroundColor = "var(--primary-hover)";
									}}
									onMouseLeave={(e) => {
										e.target.style.backgroundColor = "var(--primary-color)";
									}}
								>
									Connect
								</button>
								<button
									type="button"
									onClick={() => deleteConnection(conn.id)}
									style={{
										padding: "0.375rem 0.75rem",
										border: "1px solid #dc2626",
										borderRadius: "0.25rem",
										backgroundColor: "transparent",
										color: "#dc2626",
										fontSize: "0.75rem",
										fontWeight: "500",
										cursor: "pointer",
										transition: "all 0.2s ease",
									}}
									onMouseEnter={(e) => {
										e.target.style.backgroundColor = "#dc2626";
										e.target.style.color = "white";
									}}
									onMouseLeave={(e) => {
										e.target.style.backgroundColor = "transparent";
										e.target.style.color = "#dc2626";
									}}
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
