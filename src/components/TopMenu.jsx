import { useState } from "preact/hooks";

const TopMenu = ({
	onNewConnection,
	onReconnect,
	onImport,
	onExport,
	onCreateTable,
	onDropTable,
	onCreateIndex,
	onDropIndex,
	onCreateUser,
	onDropUser,
	onQueryBuilder,
	onDataGenerator,
	onSchemaCompare,
	onUniversalQuery,
	onCreateDatabase,
	onDropDatabase,
}) => {
	const [activeMenu, setActiveMenu] = useState(null);

	const handleMenuClick = (menuName) => {
		setActiveMenu(activeMenu === menuName ? null : menuName);
	};

	const handleMenuAction = (action) => {
		setActiveMenu(null);
		action();
	};

	const MenuDropdown = ({ children, isOpen }) => {
		if (!isOpen) return null;

		return (
			<div
				style={{
					position: "absolute",
					top: "100%",
					left: 0,
					backgroundColor: "var(--background)",
					border: "1px solid var(--border)",
					borderRadius: "0.25rem",
					boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
					minWidth: "150px",
					zIndex: 1000,
				}}
			>
				{children}
			</div>
		);
	};

	const MenuItem = ({ onClick, children, disabled = false }) => (
		<button
			type="button"
			onClick={onClick}
			disabled={disabled}
			style={{
				width: "100%",
				padding: "0.5rem 1rem",
				border: "none",
				backgroundColor: "transparent",
				color: disabled ? "var(--text-muted)" : "var(--text-primary)",
				textAlign: "left",
				cursor: disabled ? "not-allowed" : "pointer",
				fontSize: "0.875rem",
				opacity: disabled ? 0.5 : 1,
			}}
			onMouseEnter={(e) => {
				if (!disabled) {
					e.target.style.backgroundColor = "var(--surface)";
				}
			}}
			onMouseLeave={(e) => {
				e.target.style.backgroundColor = "transparent";
			}}
		>
			{children}
		</button>
	);

	return (
		<div
			style={{
				display: "flex",
				backgroundColor: "var(--surface)",
				borderBottom: "1px solid var(--border)",
				padding: "0 1rem",
				position: "relative",
			}}
		>
			{/* File Menu */}
			<div style={{ position: "relative" }}>
				<button
					type="button"
					onClick={() => handleMenuClick("file")}
					style={{
						padding: "0.5rem 1rem",
						border: "none",
						backgroundColor: "transparent",
						color: "var(--text-primary)",
						cursor: "pointer",
						fontSize: "0.875rem",
					}}
					onMouseEnter={(e) => {
						e.target.style.backgroundColor = "var(--background)";
					}}
					onMouseLeave={(e) => {
						e.target.style.backgroundColor = "transparent";
					}}
				>
					File
				</button>
				<MenuDropdown isOpen={activeMenu === "file"}>
					<MenuItem onClick={() => handleMenuAction(onNewConnection)}>
						New Connection
					</MenuItem>
					<MenuItem onClick={() => handleMenuAction(onReconnect)}>
						Reconnect
					</MenuItem>
					<MenuItem onClick={() => handleMenuAction(onImport)}>
						Import SQL File
					</MenuItem>
					<MenuItem onClick={() => handleMenuAction(onExport)}>
						Export Database
					</MenuItem>
				</MenuDropdown>
			</div>

			{/* Database Menu */}
			<div style={{ position: "relative" }}>
				<button
					type="button"
					onClick={() => handleMenuClick("database")}
					style={{
						padding: "0.5rem 1rem",
						border: "none",
						backgroundColor: "transparent",
						color: "var(--text-primary)",
						cursor: "pointer",
						fontSize: "0.875rem",
					}}
					onMouseEnter={(e) => {
						e.target.style.backgroundColor = "var(--background)";
					}}
					onMouseLeave={(e) => {
						e.target.style.backgroundColor = "transparent";
					}}
				>
					Database
				</button>
				<MenuDropdown isOpen={activeMenu === "database"}>
					<MenuItem onClick={() => handleMenuAction(onCreateDatabase)}>
						Create Database
					</MenuItem>
					<MenuItem onClick={() => handleMenuAction(onDropDatabase)}>
						Drop Database
					</MenuItem>
					<MenuItem onClick={() => handleMenuAction(onCreateTable)}>
						Create Table
					</MenuItem>
					<MenuItem onClick={() => handleMenuAction(onDropTable)}>
						Drop Table
					</MenuItem>
					<MenuItem onClick={() => handleMenuAction(onCreateIndex)}>
						Create Index
					</MenuItem>
					<MenuItem onClick={() => handleMenuAction(onDropIndex)}>
						Drop Index
					</MenuItem>
					<MenuItem onClick={() => handleMenuAction(onCreateUser)}>
						Create User
					</MenuItem>
					<MenuItem onClick={() => handleMenuAction(onDropUser)}>
						Drop User
					</MenuItem>
					<MenuItem
						onClick={() => handleMenuAction(() => console.log("Refresh"))}
					>
						Refresh
					</MenuItem>
				</MenuDropdown>
			</div>

			{/* Tools Menu */}
			<div style={{ position: "relative" }}>
				<button
					type="button"
					onClick={() => handleMenuClick("tools")}
					style={{
						padding: "0.5rem 1rem",
						border: "none",
						backgroundColor: "transparent",
						color: "var(--text-primary)",
						cursor: "pointer",
						fontSize: "0.875rem",
					}}
					onMouseEnter={(e) => {
						e.target.style.backgroundColor = "var(--background)";
					}}
					onMouseLeave={(e) => {
						e.target.style.backgroundColor = "transparent";
					}}
				>
					Tools
				</button>
				<MenuDropdown isOpen={activeMenu === "tools"}>
					<MenuItem onClick={() => handleMenuAction(onUniversalQuery)}>
						Universal SQL Query
					</MenuItem>
					<MenuItem onClick={() => handleMenuAction(onQueryBuilder)}>
						Query Builder
					</MenuItem>
					<MenuItem onClick={() => handleMenuAction(onDataGenerator)}>
						Data Generator
					</MenuItem>
					<MenuItem onClick={() => handleMenuAction(onSchemaCompare)}>
						Schema Compare
					</MenuItem>
				</MenuDropdown>
			</div>

			{/* Help Menu */}
			<div style={{ position: "relative" }}>
				<button
					type="button"
					onClick={() => handleMenuClick("help")}
					style={{
						padding: "0.5rem 1rem",
						border: "none",
						backgroundColor: "transparent",
						color: "var(--text-primary)",
						cursor: "pointer",
						fontSize: "0.875rem",
					}}
					onMouseEnter={(e) => {
						e.target.style.backgroundColor = "var(--background)";
					}}
					onMouseLeave={(e) => {
						e.target.style.backgroundColor = "transparent";
					}}
				>
					Help
				</button>
				<MenuDropdown isOpen={activeMenu === "help"}>
					<MenuItem
						onClick={() => handleMenuAction(() => console.log("Documentation"))}
					>
						Documentation
					</MenuItem>
					<MenuItem
						onClick={() =>
							handleMenuAction(() => console.log("Keyboard Shortcuts"))
						}
					>
						Keyboard Shortcuts
					</MenuItem>
					<MenuItem
						onClick={() => handleMenuAction(() => console.log("About"))}
					>
						About Postbird Tauri
					</MenuItem>
				</MenuDropdown>
			</div>

			{/* Click outside to close menu */}
			{activeMenu && (
				<div
					style={{
						position: "fixed",
						top: 0,
						left: 0,
						right: 0,
						bottom: 0,
						zIndex: 999,
					}}
					onClick={() => setActiveMenu(null)}
					onKeyDown={(e) => {
						if (e.key === "Escape") {
							setActiveMenu(null);
						}
					}}
					tabIndex={0}
					role="button"
					aria-label="Close menu"
				/>
			)}
		</div>
	);
};

export default TopMenu;
