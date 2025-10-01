import { invoke } from "@tauri-apps/api/core";
import { useState } from "preact/hooks";

const UniversalQueryDialog = ({ isOpen, onClose, connection }) => {
	const [sql, setSql] = useState("");
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const [result, setResult] = useState(null);

	const executeQuery = async () => {
		if (!sql.trim()) {
			setError("Please enter a SQL query");
			return;
		}

		setLoading(true);
		setError("");
		setResult(null);

		try {
			const response = await invoke("execute_sql", {
				request: {
					connection_string: connection.connectionString,
					sql: sql.trim(),
				},
			});

			if (response.success) {
				setResult(response);
			} else {
				setError(response.error || "Query execution failed");
			}
		} catch (err) {
			setError(err.message || "Query execution failed");
		} finally {
			setLoading(false);
		}
	};

	const handleClose = () => {
		setSql("");
		setError("");
		setResult(null);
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
					minWidth: "800px",
					maxWidth: "95vw",
					maxHeight: "95vh",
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
						Universal SQL Query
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

				{result && (
					<div
						style={{
							padding: "0.75rem",
							backgroundColor: "#f0f9ff",
							border: "1px solid #bae6fd",
							borderRadius: "0.375rem",
							color: "#0369a1",
							marginBottom: "1rem",
						}}
					>
						{result.message}
					</div>
				)}

				<div style={{ marginBottom: "1rem" }}>
					<label
						htmlFor="sql-textarea"
						style={{
							display: "block",
							marginBottom: "0.5rem",
							color: "var(--text-secondary)",
							fontWeight: "500",
						}}
					>
						SQL Query
					</label>
					<textarea
						id="sql-textarea"
						value={sql}
						onChange={(e) => setSql(e.target.value)}
						placeholder="Enter your SQL query here..."
						style={{
							width: "100%",
							height: "200px",
							padding: "0.75rem",
							border: "1px solid var(--border)",
							borderRadius: "0.375rem",
							backgroundColor: "var(--background)",
							color: "var(--text-primary)",
							fontFamily: 'Monaco, Consolas, "Courier New", monospace',
							fontSize: "0.875rem",
							lineHeight: "1.5",
							resize: "vertical",
						}}
					/>
				</div>

				{result?.data && (
					<div style={{ marginBottom: "1rem" }}>
						<div
							style={{
								marginBottom: "0.5rem",
								color: "var(--text-secondary)",
								fontWeight: "500",
							}}
						>
							Query Results ({result.row_count} rows)
						</div>
						<div
							style={{
								border: "1px solid var(--border)",
								borderRadius: "0.375rem",
								maxHeight: "300px",
								overflow: "auto",
								backgroundColor: "var(--surface)",
							}}
						>
							<div style={{ overflowX: "auto", width: "100%" }}>
								<table
									style={{
										width: "100%",
										borderCollapse: "collapse",
										fontSize: "0.875rem",
										minWidth: "max-content",
									}}
								>
									<thead>
										<tr
											style={{
												backgroundColor: "var(--background)",
												borderBottom: "1px solid var(--border)",
											}}
										>
											{result.data?.length > 0 &&
												Object.keys(result.data[0]).map((column) => (
													<th
														key={column}
														style={{
															padding: "0.5rem",
															textAlign: "left",
															fontWeight: "500",
															color: "var(--text-primary)",
															whiteSpace: "nowrap",
														}}
													>
														{column}
													</th>
												))}
										</tr>
									</thead>
									<tbody>
										{result.data.map((row, index) => (
											<tr
												key={`row-${index}-${JSON.stringify(row).slice(0, 20)}`}
												style={{
													borderBottom: "1px solid var(--border)",
												}}
											>
												{Object.values(row).map((value, colIndex) => (
													<td
														key={`col-${index}-${colIndex}-${String(value).slice(0, 10)}`}
														style={{
															padding: "0.5rem",
															color: "var(--text-primary)",
															whiteSpace: "nowrap",
															maxWidth: "300px",
															overflow: "hidden",
															textOverflow: "ellipsis",
														}}
													>
														{value}
													</td>
												))}
											</tr>
										))}
									</tbody>
								</table>
							</div>
						</div>
					</div>
				)}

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
						Close
					</button>
					<button
						type="button"
						onClick={executeQuery}
						disabled={loading || !sql.trim()}
						style={{
							padding: "0.5rem 1rem",
							border: "none",
							borderRadius: "0.25rem",
							backgroundColor: "var(--primary-color)",
							color: "white",
							cursor: "pointer",
						}}
					>
						{loading ? "Executing..." : "Execute Query"}
					</button>
				</div>
			</div>
		</div>
	);
};

export default UniversalQueryDialog;
