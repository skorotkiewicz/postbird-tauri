import { invoke } from "@tauri-apps/api/core";
import { useEffect, useState } from "preact/hooks";

const SchemaCompareDialog = ({ isOpen, onClose, connection }) => {
	const [sourceSchema, setSourceSchema] = useState("");
	const [targetSchema, setTargetSchema] = useState("");
	const [availableSchemas, setAvailableSchemas] = useState([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const [comparisonResult, setComparisonResult] = useState("");

	useEffect(() => {
		if (isOpen) {
			loadSchemas();
		}
	}, [isOpen]);

	const loadSchemas = async () => {
		try {
			const result = await invoke("execute_sql", {
				request: {
					connection_string: connection.connectionString,
					sql: "SELECT schema_name FROM information_schema.schemata WHERE schema_name NOT IN ('information_schema', 'pg_catalog', 'pg_toast') ORDER BY schema_name",
				},
			});

			if (result.success && result.data) {
				const schemaNames = result.data.map((row) => Object.values(row)[0]);
				setAvailableSchemas(schemaNames);
			}
		} catch (err) {
			setError(err.message || "Failed to load schemas");
		}
	};

	const compareSchemas = async () => {
		if (!sourceSchema.trim() || !targetSchema.trim()) {
			setError("Please select both source and target schemas");
			return;
		}

		if (sourceSchema === targetSchema) {
			setError("Source and target schemas must be different");
			return;
		}

		setLoading(true);
		setError("");

		try {
			const result = await invoke("schema_compare", {
				request: {
					connection_string: connection.connectionString,
					source_schema: sourceSchema,
					target_schema: targetSchema,
				},
			});

			if (result.success) {
				setComparisonResult(result.data || "");
			} else {
				setError(result.error || "Failed to compare schemas");
			}
		} catch (err) {
			setError(err.message || "Failed to compare schemas");
		} finally {
			setLoading(false);
		}
	};

	const handleClose = () => {
		setSourceSchema("");
		setTargetSchema("");
		setError("");
		setComparisonResult("");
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
					minWidth: "700px",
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
						Schema Compare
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

				<div
					style={{
						display: "grid",
						gridTemplateColumns: "1fr 1fr",
						gap: "1rem",
						marginBottom: "1rem",
					}}
				>
					{/* Left Column - Configuration */}
					<div>
						{/* Source Schema */}
						<div style={{ marginBottom: "1rem" }}>
							<label
								htmlFor="source-schema-select"
								style={{
									display: "block",
									marginBottom: "0.5rem",
									color: "var(--text-secondary)",
									fontWeight: "500",
								}}
							>
								Source Schema
							</label>
							<select
								id="source-schema-select"
								value={sourceSchema}
								onChange={(e) => setSourceSchema(e.target.value)}
								style={{
									width: "100%",
									padding: "0.5rem",
									border: "1px solid var(--border)",
									borderRadius: "0.25rem",
									backgroundColor: "var(--background)",
									color: "var(--text-primary)",
								}}
							>
								<option value="">Select source schema</option>
								{availableSchemas.map((schema) => (
									<option key={schema} value={schema}>
										{schema}
									</option>
								))}
							</select>
						</div>

						{/* Target Schema */}
						<div style={{ marginBottom: "1rem" }}>
							<label
								htmlFor="target-schema-select"
								style={{
									display: "block",
									marginBottom: "0.5rem",
									color: "var(--text-secondary)",
									fontWeight: "500",
								}}
							>
								Target Schema
							</label>
							<select
								id="target-schema-select"
								value={targetSchema}
								onChange={(e) => setTargetSchema(e.target.value)}
								style={{
									width: "100%",
									padding: "0.5rem",
									border: "1px solid var(--border)",
									borderRadius: "0.25rem",
									backgroundColor: "var(--background)",
									color: "var(--text-primary)",
								}}
							>
								<option value="">Select target schema</option>
								{availableSchemas.map((schema) => (
									<option key={schema} value={schema}>
										{schema}
									</option>
								))}
							</select>
						</div>

						{/* Compare Button */}
						<button
							type="button"
							onClick={compareSchemas}
							disabled={loading || !sourceSchema || !targetSchema}
							style={{
								width: "100%",
								padding: "0.75rem",
								border: "none",
								borderRadius: "0.25rem",
								backgroundColor: "var(--primary-color)",
								color: "white",
								cursor: "pointer",
								fontSize: "1rem",
								fontWeight: "500",
							}}
						>
							{loading ? "Comparing..." : "Compare Schemas"}
						</button>

						{/* Info */}
						<div
							style={{
								marginTop: "1rem",
								padding: "0.75rem",
								backgroundColor: "var(--surface)",
								border: "1px solid var(--border)",
								borderRadius: "0.375rem",
								fontSize: "0.875rem",
								color: "var(--text-secondary)",
							}}
						>
							<p style={{ margin: 0, marginBottom: "0.5rem" }}>
								<strong>Schema Compare</strong> compares the structure of two
								schemas and shows:
							</p>
							<ul style={{ margin: 0, paddingLeft: "1rem" }}>
								<li>Tables present in both schemas</li>
								<li>Tables missing in source schema</li>
								<li>Tables missing in target schema</li>
							</ul>
						</div>
					</div>

					{/* Right Column - Comparison Result */}
					<div>
						<div
							style={{
								display: "flex",
								justifyContent: "space-between",
								alignItems: "center",
								marginBottom: "0.5rem",
							}}
						>
							<div
								style={{
									color: "var(--text-secondary)",
									fontWeight: "500",
								}}
							>
								Comparison Result
							</div>
						</div>

						<textarea
							value={comparisonResult}
							readOnly
							placeholder="Schema comparison result will appear here..."
							style={{
								width: "100%",
								height: "400px",
								padding: "0.75rem",
								border: "1px solid var(--border)",
								borderRadius: "0.375rem",
								backgroundColor: "var(--surface)",
								color: "var(--text-primary)",
								fontFamily: 'Monaco, Consolas, "Courier New", monospace',
								fontSize: "0.875rem",
								lineHeight: "1.5",
								resize: "vertical",
							}}
						/>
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
						Close
					</button>
				</div>
			</div>
		</div>
	);
};

export default SchemaCompareDialog;
