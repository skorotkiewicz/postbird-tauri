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
			const result = await invoke("get_table_structure", {
				connectionString: connection.connectionString,
				tableName: tableName,
			});

			setStructure(result);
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
