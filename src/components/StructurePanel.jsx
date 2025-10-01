import { invoke } from "@tauri-apps/api/core";
import { useEffect, useState } from "preact/hooks";

const StructurePanel = ({ connection, tableName }) => {
	const [structure, setStructure] = useState(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	useEffect(() => {
		if (tableName) {
			loadStructure();
		}
	}, [tableName, connection]);

	const loadStructure = async () => {
		if (!tableName) return;

		setLoading(true);
		setError("");

		try {
			// Get columns
			const columnsResult = await invoke("execute_sql", {
				request: {
					connection_string: connection.connectionString,
					sql: `SELECT column_name, data_type, character_maximum_length, column_default, is_nullable, ordinal_position FROM information_schema.columns WHERE table_name = '${tableName}' AND table_schema = 'public' ORDER BY ordinal_position`,
				},
			});

			// Get indexes
			const indexesResult = await invoke("execute_sql", {
				request: {
					connection_string: connection.connectionString,
					sql: `SELECT idx.relname as index_name, i.indisprimary as is_primary, i.indisunique as is_unique, i.indisvalid as is_valid, pg_get_indexdef(i.indexrelid) as index_def FROM pg_index i JOIN pg_class c ON c.oid = i.indrelid JOIN pg_class idx ON idx.oid = i.indexrelid JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relname = '${tableName}' AND n.nspname = 'public'`,
				},
			});

			// Get constraints
			const constraintsResult = await invoke("execute_sql", {
				request: {
					connection_string: connection.connectionString,
					sql: `SELECT tc.constraint_name, tc.constraint_type, pg_get_constraintdef(cc.oid) as source FROM information_schema.table_constraints tc JOIN pg_constraint cc ON tc.constraint_name = cc.conname WHERE tc.table_name = '${tableName}' AND tc.table_schema = 'public'`,
				},
			});

			if (
				columnsResult.success &&
				indexesResult.success &&
				constraintsResult.success
			) {
				const structure = {
					columns:
						columnsResult.data?.map((row) => ({
							column_name: row.column_name,
							data_type: row.data_type,
							character_maximum_length: row.character_maximum_length,
							column_default: row.column_default,
							is_primary_key: false, // Simplified for now
							is_nullable: row.is_nullable === "YES",
							ordinal_position: parseInt(row.ordinal_position),
						})) || [],
					indexes:
						indexesResult.data?.map((row) => ({
							index_name: row.index_name,
							is_primary: row.is_primary === "true",
							is_unique: row.is_unique === "true",
							is_valid: row.is_valid === "true",
							columns: [], // Simplified for now
							index_type: "btree",
						})) || [],
					constraints:
						constraintsResult.data?.map((row) => ({
							constraint_name: row.constraint_name,
							constraint_type: row.constraint_type,
							source: row.source,
						})) || [],
				};
				setStructure(structure);
			} else {
				setError("Failed to load table structure");
			}
		} catch (err) {
			setError(err.message || "Failed to load table structure");
		} finally {
			setLoading(false);
		}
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
				Select a table to view its structure
			</div>
		);
	}

	if (loading) {
		return (
			<div style={{ padding: "2rem", textAlign: "center" }}>
				<div style={{ color: "var(--text-muted)" }}>Loading structure...</div>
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

	if (!structure) {
		return (
			<div
				style={{
					padding: "2rem",
					textAlign: "center",
					color: "var(--text-muted)",
				}}
			>
				No structure data available
			</div>
		);
	}

	return (
		<div style={{ padding: "1rem" }}>
			<h3 style={{ marginBottom: "1rem", color: "var(--text-primary)" }}>
				Structure: {tableName}
			</h3>

			{/* Columns */}
			<div style={{ marginBottom: "2rem" }}>
				<h4 style={{ marginBottom: "0.5rem", color: "var(--text-secondary)" }}>
					Columns
				</h4>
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
									Column
								</th>
								<th
									style={{
										padding: "0.75rem",
										textAlign: "left",
										borderBottom: "1px solid var(--border)",
										fontWeight: "500",
									}}
								>
									Type
								</th>
								<th
									style={{
										padding: "0.75rem",
										textAlign: "left",
										borderBottom: "1px solid var(--border)",
										fontWeight: "500",
									}}
								>
									Length
								</th>
								<th
									style={{
										padding: "0.75rem",
										textAlign: "left",
										borderBottom: "1px solid var(--border)",
										fontWeight: "500",
									}}
								>
									Default
								</th>
								<th
									style={{
										padding: "0.75rem",
										textAlign: "center",
										borderBottom: "1px solid var(--border)",
										fontWeight: "500",
									}}
								>
									PK
								</th>
								<th
									style={{
										padding: "0.75rem",
										textAlign: "center",
										borderBottom: "1px solid var(--border)",
										fontWeight: "500",
									}}
								>
									Null
								</th>
							</tr>
						</thead>
						<tbody>
							{structure.columns.map((column) => (
								<tr key={column.column_name}>
									<td
										style={{
											padding: "0.75rem",
											borderBottom: "1px solid var(--border)",
											fontWeight: "500",
										}}
									>
										{column.column_name}
									</td>
									<td
										style={{
											padding: "0.75rem",
											borderBottom: "1px solid var(--border)",
											fontFamily: 'Monaco, Consolas, "Courier New", monospace',
											fontSize: "0.875rem",
										}}
									>
										{column.data_type}
									</td>
									<td
										style={{
											padding: "0.75rem",
											borderBottom: "1px solid var(--border)",
											textAlign: "center",
										}}
									>
										{column.character_maximum_length || "-"}
									</td>
									<td
										style={{
											padding: "0.75rem",
											borderBottom: "1px solid var(--border)",
											fontFamily: 'Monaco, Consolas, "Courier New", monospace',
											fontSize: "0.875rem",
										}}
									>
										{column.column_default || "-"}
									</td>
									<td
										style={{
											padding: "0.75rem",
											borderBottom: "1px solid var(--border)",
											textAlign: "center",
										}}
									>
										{column.is_primary_key ? "✓" : "-"}
									</td>
									<td
										style={{
											padding: "0.75rem",
											borderBottom: "1px solid var(--border)",
											textAlign: "center",
										}}
									>
										{column.is_nullable ? "✓" : "-"}
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</div>

			{/* Indexes */}
			{structure.indexes.length > 0 && (
				<div style={{ marginBottom: "2rem" }}>
					<h4
						style={{ marginBottom: "0.5rem", color: "var(--text-secondary)" }}
					>
						Indexes
					</h4>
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
											textAlign: "center",
											borderBottom: "1px solid var(--border)",
											fontWeight: "500",
										}}
									>
										Primary
									</th>
									<th
										style={{
											padding: "0.75rem",
											textAlign: "center",
											borderBottom: "1px solid var(--border)",
											fontWeight: "500",
										}}
									>
										Unique
									</th>
									<th
										style={{
											padding: "0.75rem",
											textAlign: "left",
											borderBottom: "1px solid var(--border)",
											fontWeight: "500",
										}}
									>
										Type
									</th>
									<th
										style={{
											padding: "0.75rem",
											textAlign: "center",
											borderBottom: "1px solid var(--border)",
											fontWeight: "500",
										}}
									>
										Valid
									</th>
								</tr>
							</thead>
							<tbody>
								{structure.indexes.map((index) => (
									<tr key={index.index_name}>
										<td
											style={{
												padding: "0.75rem",
												borderBottom: "1px solid var(--border)",
												fontWeight: "500",
											}}
										>
											{index.index_name}
										</td>
										<td
											style={{
												padding: "0.75rem",
												borderBottom: "1px solid var(--border)",
												textAlign: "center",
											}}
										>
											{index.is_primary ? "✓" : "-"}
										</td>
										<td
											style={{
												padding: "0.75rem",
												borderBottom: "1px solid var(--border)",
												textAlign: "center",
											}}
										>
											{index.is_unique ? "✓" : "-"}
										</td>
										<td
											style={{
												padding: "0.75rem",
												borderBottom: "1px solid var(--border)",
												fontFamily:
													'Monaco, Consolas, "Courier New", monospace',
												fontSize: "0.875rem",
											}}
										>
											{index.index_type}
										</td>
										<td
											style={{
												padding: "0.75rem",
												borderBottom: "1px solid var(--border)",
												textAlign: "center",
											}}
										>
											{index.is_valid ? "✓" : "✗"}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</div>
			)}

			{/* Constraints */}
			{structure.constraints.length > 0 && (
				<div>
					<h4
						style={{ marginBottom: "0.5rem", color: "var(--text-secondary)" }}
					>
						Constraints
					</h4>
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
										Type
									</th>
									<th
										style={{
											padding: "0.75rem",
											textAlign: "left",
											borderBottom: "1px solid var(--border)",
											fontWeight: "500",
										}}
									>
										Definition
									</th>
								</tr>
							</thead>
							<tbody>
								{structure.constraints.map((constraint) => (
									<tr key={constraint.constraint_name}>
										<td
											style={{
												padding: "0.75rem",
												borderBottom: "1px solid var(--border)",
												fontWeight: "500",
											}}
										>
											{constraint.constraint_name}
										</td>
										<td
											style={{
												padding: "0.75rem",
												borderBottom: "1px solid var(--border)",
											}}
										>
											{constraint.constraint_type}
										</td>
										<td
											style={{
												padding: "0.75rem",
												borderBottom: "1px solid var(--border)",
												fontFamily:
													'Monaco, Consolas, "Courier New", monospace',
												fontSize: "0.875rem",
											}}
										>
											{constraint.source}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</div>
			)}
		</div>
	);
};

export default StructurePanel;
