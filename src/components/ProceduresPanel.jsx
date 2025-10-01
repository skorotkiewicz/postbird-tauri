import { invoke } from "@tauri-apps/api/core";
import { useEffect, useState } from "preact/hooks";

const ProceduresPanel = ({ connection }) => {
	const [procedures, setProcedures] = useState([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const [selectedProcedure, setSelectedProcedure] = useState(null);

	useEffect(() => {
		loadProcedures();
	}, [connection]);

	const loadProcedures = async () => {
		setLoading(true);
		setError("");

		try {
			const result = await invoke("execute_sql", {
				request: {
					connection_string: connection.connectionString,
					sql: "SELECT p.proname as name, pg_get_function_result(p.oid) as return_type, pg_get_function_arguments(p.oid) as arguments, l.lanname as language, pg_get_functiondef(p.oid) as source FROM pg_proc p JOIN pg_language l ON p.prolang = l.oid WHERE p.prokind = 'f' ORDER BY p.proname",
				},
			});

			if (result.success && result.data) {
				const procedures = result.data.map((row) => ({
					name: row.name,
					return_type: row.return_type,
					arguments: row.arguments,
					language: row.language,
					source: row.source,
				}));
				setProcedures(procedures);
			}
		} catch (err) {
			setError(err.message || "Failed to load procedures");
		} finally {
			setLoading(false);
		}
	};

	const handleProcedureClick = (procedure) => {
		setSelectedProcedure(procedure);
	};

	const closeSourceDialog = () => {
		setSelectedProcedure(null);
	};

	if (loading) {
		return (
			<div style={{ padding: "2rem", textAlign: "center" }}>
				<div style={{ color: "var(--text-muted)" }}>Loading procedures...</div>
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
					Procedures & Functions
				</h3>
				<button
					type="button"
					onClick={loadProcedures}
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
								Return Type
							</th>
							<th
								style={{
									padding: "0.75rem",
									textAlign: "left",
									borderBottom: "1px solid var(--border)",
									fontWeight: "500",
								}}
							>
								Arguments
							</th>
							<th
								style={{
									padding: "0.75rem",
									textAlign: "left",
									borderBottom: "1px solid var(--border)",
									fontWeight: "500",
								}}
							>
								Language
							</th>
							<th
								style={{
									padding: "0.75rem",
									textAlign: "center",
									borderBottom: "1px solid var(--border)",
									fontWeight: "500",
								}}
							>
								Actions
							</th>
						</tr>
					</thead>
					<tbody>
						{procedures.map((procedure) => (
							<tr key={procedure.name}>
								<td
									style={{
										padding: "0.75rem",
										borderBottom: "1px solid var(--border)",
										fontWeight: "500",
										fontFamily: 'Monaco, Consolas, "Courier New", monospace',
									}}
								>
									{procedure.name}
								</td>
								<td
									style={{
										padding: "0.75rem",
										borderBottom: "1px solid var(--border)",
										fontFamily: 'Monaco, Consolas, "Courier New", monospace',
										fontSize: "0.875rem",
									}}
								>
									{procedure.return_type}
								</td>
								<td
									style={{
										padding: "0.75rem",
										borderBottom: "1px solid var(--border)",
										fontFamily: 'Monaco, Consolas, "Courier New", monospace',
										fontSize: "0.875rem",
									}}
								>
									{procedure.arguments || "()"}
								</td>
								<td
									style={{
										padding: "0.75rem",
										borderBottom: "1px solid var(--border)",
									}}
								>
									{procedure.language}
								</td>
								<td
									style={{
										padding: "0.75rem",
										borderBottom: "1px solid var(--border)",
										textAlign: "center",
									}}
								>
									<button
										type="button"
										onClick={() => handleProcedureClick(procedure)}
										style={{
											padding: "0.25rem 0.5rem",
											border: "1px solid var(--border)",
											borderRadius: "0.25rem",
											backgroundColor: "var(--background)",
											color: "var(--text-primary)",
											cursor: "pointer",
											fontSize: "0.75rem",
										}}
									>
										View Source
									</button>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>

			{procedures.length === 0 && (
				<div
					style={{
						padding: "2rem",
						textAlign: "center",
						color: "var(--text-muted)",
					}}
				>
					No procedures found
				</div>
			)}

			{/* Source Dialog */}
			{selectedProcedure && (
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
							minWidth: "600px",
							maxWidth: "80vw",
							maxHeight: "80vh",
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
								{selectedProcedure.name} Source
							</h3>
							<button
								type="button"
								onClick={closeSourceDialog}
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

						<div
							style={{
								border: "1px solid var(--border)",
								borderRadius: "0.375rem",
								padding: "1rem",
								backgroundColor: "var(--surface)",
								fontFamily: 'Monaco, Consolas, "Courier New", monospace',
								fontSize: "0.875rem",
								lineHeight: "1.5",
								whiteSpace: "pre-wrap",
								overflow: "auto",
								maxHeight: "400px",
							}}
						>
							{selectedProcedure.source || "No source available"}
						</div>
					</div>
				</div>
			)}
		</div>
	);
};

export default ProceduresPanel;
