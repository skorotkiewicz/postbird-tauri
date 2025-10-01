import { invoke } from "@tauri-apps/api/core";
import { useState } from "preact/hooks";

const ExportDialog = ({ isOpen, onClose, connection }) => {
	const [exportData, setExportData] = useState(true);
	const [exportStructure, setExportStructure] = useState(true);
	const [exportOwners, setExportOwners] = useState(false);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const [exportContent, setExportContent] = useState("");
	const [showContent, setShowContent] = useState(false);

	const handleExport = async () => {
		setLoading(true);
		setError("");
		setExportContent("");

		try {
			// Generate export SQL manually
			let exportContent = `-- PostgreSQL database export\n`;
			exportContent += `-- Database: ${connection.database}\n`;
			exportContent += `-- Generated: ${new Date().toISOString()}\n\n`;

			if (exportStructure) {
				// Get tables
				const tablesResult = await invoke("execute_sql", {
					request: {
						connection_string: connection.connectionString,
						sql: "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name",
					},
				});

				if (tablesResult.success && tablesResult.data) {
					for (const tableRow of tablesResult.data) {
						const tableName = tableRow.table_name;

						// Get table structure
						const structureResult = await invoke("execute_sql", {
							request: {
								connection_string: connection.connectionString,
								sql: `SELECT 
									'CREATE TABLE "' || table_name || '" (' || 
									string_agg(
										'"' || column_name || '" ' || 
										CASE 
											WHEN data_type = 'character varying' THEN 'VARCHAR(' || COALESCE(character_maximum_length::text, '') || ')'
											WHEN data_type = 'character' THEN 'CHAR(' || COALESCE(character_maximum_length::text, '') || ')'
											WHEN data_type = 'numeric' THEN 'NUMERIC(' || COALESCE(numeric_precision::text, '') || ',' || COALESCE(numeric_scale::text, '') || ')'
											ELSE UPPER(data_type)
										END ||
										CASE WHEN is_nullable = 'NO' THEN ' NOT NULL' ELSE '' END ||
										CASE WHEN column_default IS NOT NULL THEN ' DEFAULT ' || column_default ELSE '' END,
										', '
									) || ');' as create_statement
								FROM information_schema.columns 
								WHERE table_name = '${tableName}' AND table_schema = 'public'
								GROUP BY table_name`,
							},
						});

						if (
							structureResult.success &&
							structureResult.data &&
							structureResult.data.length > 0
						) {
							exportContent += `${structureResult.data[0].create_statement}\n\n`;
						}
					}
				}
			}

			if (exportData) {
				// Get tables for data export
				const tablesResult = await invoke("execute_sql", {
					request: {
						connection_string: connection.connectionString,
						sql: "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name",
					},
				});

				if (tablesResult.success && tablesResult.data) {
					for (const tableRow of tablesResult.data) {
						const tableName = tableRow.table_name;

						// Get data
						const dataResult = await invoke("execute_sql", {
							request: {
								connection_string: connection.connectionString,
								sql: `SELECT * FROM "${tableName}"`,
							},
						});

						if (
							dataResult.success &&
							dataResult.data &&
							dataResult.data.length > 0
						) {
							exportContent += `-- Data for table: ${tableName}\n`;

							dataResult.data.forEach((row) => {
								const values = Object.values(row).map((value) =>
									value === null
										? "NULL"
										: `'${String(value).replace(/'/g, "''")}'`,
								);
								exportContent += `INSERT INTO "${tableName}" VALUES (${values.join(", ")});\n`;
							});
							exportContent += "\n";
						}
					}
				}
			}

			setExportContent(exportContent);
			setShowContent(true);
		} catch (err) {
			setError(err.message || "Export failed");
		} finally {
			setLoading(false);
		}
	};

	const handleDownload = () => {
		const blob = new Blob([exportContent], { type: "text/plain" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `${connection.database}_export_${new Date().toISOString().split("T")[0]}.sql`;
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		URL.revokeObjectURL(url);
	};

	const handleClose = () => {
		setExportContent("");
		setShowContent(false);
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
						Export Database: {connection.database}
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

				{!showContent ? (
					<div>
						<div style={{ marginBottom: "1rem" }}>
							<h4
								style={{
									marginBottom: "0.5rem",
									color: "var(--text-secondary)",
								}}
							>
								Export Options
							</h4>

							<div style={{ marginBottom: "0.5rem" }}>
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
										checked={exportStructure}
										onChange={(e) => setExportStructure(e.target.checked)}
									/>
									Export table structure (CREATE TABLE statements)
								</label>
							</div>

							<div style={{ marginBottom: "0.5rem" }}>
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
										checked={exportData}
										onChange={(e) => setExportData(e.target.checked)}
									/>
									Export data (INSERT statements)
								</label>
							</div>

							<div style={{ marginBottom: "1rem" }}>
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
										checked={exportOwners}
										onChange={(e) => setExportOwners(e.target.checked)}
									/>
									Include ownership information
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
								onClick={handleExport}
								disabled={loading}
								style={{
									padding: "0.5rem 1rem",
									border: "none",
									borderRadius: "0.25rem",
									backgroundColor: "var(--primary-color)",
									color: "white",
									cursor: "pointer",
								}}
							>
								{loading ? "Exporting..." : "Export"}
							</button>
						</div>
					</div>
				) : (
					<div>
						<div
							style={{
								display: "flex",
								gap: "1rem",
								marginBottom: "1rem",
							}}
						>
							<button
								type="button"
								onClick={handleDownload}
								style={{
									padding: "0.5rem 1rem",
									border: "none",
									borderRadius: "0.25rem",
									backgroundColor: "var(--primary-color)",
									color: "white",
									cursor: "pointer",
								}}
							>
								Download SQL File
							</button>
							<button
								type="button"
								onClick={() => setShowContent(false)}
								style={{
									padding: "0.5rem 1rem",
									border: "1px solid var(--border)",
									borderRadius: "0.25rem",
									backgroundColor: "var(--background)",
									color: "var(--text-primary)",
									cursor: "pointer",
								}}
							>
								Back to Options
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
							{exportContent}
						</div>
					</div>
				)}
			</div>
		</div>
	);
};

export default ExportDialog;
