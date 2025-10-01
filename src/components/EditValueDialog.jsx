import { invoke } from "@tauri-apps/api/core";
import { useState } from "preact/hooks";

const EditValueDialog = ({
	isOpen,
	onClose,
	fieldName,
	fieldType,
	value,
	onSave,
	connectionString,
	tableName,
	ctid,
}) => {
	const [editValue, setEditValue] = useState(value || "");
	const [isNull, setIsNull] = useState(value === null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	if (!isOpen) return null;

	const handleSubmit = async (e) => {
		e.preventDefault();
		setLoading(true);
		setError("");

		try {
			const sql = isNull
				? `UPDATE "${tableName}" SET "${fieldName}" = NULL WHERE ctid = '${ctid}'`
				: `UPDATE "${tableName}" SET "${fieldName}" = '${editValue.replace(/'/g, "''")}' WHERE ctid = '${ctid}'`;

			const result = await invoke("execute_sql", {
				request: {
					connection_string: connectionString,
					sql: sql,
				},
			});

			if (result.success) {
				if (result.row_count === 0) {
					setError(
						"No records updated. The data may have been changed by another user.",
					);
				} else {
					onSave(isNull ? null : editValue);
					onClose();
				}
			} else {
				setError(result.error || "Update failed");
			}
		} catch (err) {
			setError(err.message || "Update failed");
		} finally {
			setLoading(false);
		}
	};

	const handleCancel = () => {
		setEditValue(value || "");
		setIsNull(value === null);
		setError("");
		onClose();
	};

	const renderInput = () => {
		const numericTypes = [
			"bigint",
			"integer",
			"real",
			"smallint",
			"double precision",
			"numeric",
			"decimal",
		];
		const isNumeric =
			numericTypes.includes(fieldType) ||
			fieldType.includes("int") ||
			fieldType.includes("numeric");
		const isBoolean = fieldType === "bool" || fieldType === "boolean";
		const isDate =
			fieldType.includes("timestamp") ||
			fieldType.includes("date") ||
			fieldType.includes("time");
		const isJson = fieldType === "json" || fieldType === "jsonb";

		if (isNull) {
			return (
				<input
					type="text"
					value=""
					disabled
					placeholder="NULL"
					style={{
						width: "100%",
						padding: "0.5rem",
						border: "1px solid var(--border)",
						borderRadius: "0.25rem",
						backgroundColor: "var(--surface)",
						color: "var(--text-muted)",
					}}
				/>
			);
		}

		if (isBoolean) {
			return (
				<select
					value={editValue}
					onChange={(e) => setEditValue(e.target.value)}
					style={{
						width: "100%",
						padding: "0.5rem",
						border: "1px solid var(--border)",
						borderRadius: "0.25rem",
						backgroundColor: "var(--background)",
						color: "var(--text-primary)",
					}}
				>
					<option value="true">true</option>
					<option value="false">false</option>
				</select>
			);
		}

		if (isNumeric) {
			return (
				<input
					type="number"
					value={editValue}
					onChange={(e) => setEditValue(e.target.value)}
					style={{
						width: "100%",
						padding: "0.5rem",
						border: "1px solid var(--border)",
						borderRadius: "0.25rem",
						backgroundColor: "var(--background)",
						color: "var(--text-primary)",
					}}
				/>
			);
		}

		if (isDate) {
			return (
				<input
					type="text"
					value={editValue}
					onChange={(e) => setEditValue(e.target.value)}
					placeholder="YYYY-MM-DD HH:MM:SS"
					style={{
						width: "100%",
						padding: "0.5rem",
						border: "1px solid var(--border)",
						borderRadius: "0.25rem",
						backgroundColor: "var(--background)",
						color: "var(--text-primary)",
					}}
				/>
			);
		}

		if (isJson || editValue.length > 50) {
			return (
				<textarea
					value={editValue}
					onChange={(e) => setEditValue(e.target.value)}
					rows={8}
					style={{
						width: "100%",
						padding: "0.5rem",
						border: "1px solid var(--border)",
						borderRadius: "0.25rem",
						backgroundColor: "var(--background)",
						color: "var(--text-primary)",
						fontFamily: 'Monaco, Consolas, "Courier New", monospace',
						resize: "vertical",
					}}
				/>
			);
		}

		return (
			<input
				type="text"
				value={editValue}
				onChange={(e) => setEditValue(e.target.value)}
				style={{
					width: "100%",
					padding: "0.5rem",
					border: "1px solid var(--border)",
					borderRadius: "0.25rem",
					backgroundColor: "var(--background)",
					color: "var(--text-primary)",
				}}
			/>
		);
	};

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
					minWidth: "400px",
					maxWidth: "600px",
					maxHeight: "80vh",
					overflow: "auto",
				}}
			>
				<h3
					style={{
						marginTop: 0,
						marginBottom: "1rem",
						color: "var(--text-primary)",
					}}
				>
					Edit {fieldName}
				</h3>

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

				<form onSubmit={handleSubmit}>
					<div style={{ marginBottom: "1rem" }}>
						<label
							htmlFor="edit-value-input"
							style={{
								display: "block",
								marginBottom: "0.5rem",
								fontWeight: "500",
								color: "var(--text-primary)",
							}}
						>
							Value
						</label>
						<div id="edit-value-input">{renderInput()}</div>
					</div>

					<div style={{ marginBottom: "1.5rem" }}>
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
								checked={isNull}
								onChange={(e) => setIsNull(e.target.checked)}
							/>
							<span style={{ color: "var(--text-primary)" }}>Set to NULL</span>
						</label>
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
							onClick={handleCancel}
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
							type="submit"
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
							{loading ? "Updating..." : "Update"}
						</button>
					</div>
				</form>
			</div>
		</div>
	);
};

export default EditValueDialog;
