import { useCallback, useState } from "preact/hooks";
import ConnectionForm from "./components/ConnectionForm";
import ConnectionManager from "./components/ConnectionManager";
import CreateDatabaseDialog from "./components/CreateDatabaseDialog";
import CreateIndexDialog from "./components/CreateIndexDialog";
import CreateTableDialog from "./components/CreateTableDialog";
import CreateUserDialog from "./components/CreateUserDialog";
import DatabaseScreen from "./components/DatabaseScreen";
import DataGeneratorDialog from "./components/DataGeneratorDialog";
import DropDatabaseDialog from "./components/DropDatabaseDialog";
import DropIndexDialog from "./components/DropIndexDialog";
import DropTableDialog from "./components/DropTableDialog";
import DropUserDialog from "./components/DropUserDialog";
import ExportDialog from "./components/ExportDialog";
import ImportDialog from "./components/ImportDialog";
import QueryBuilderDialog from "./components/QueryBuilderDialog";
import SchemaCompareDialog from "./components/SchemaCompareDialog";
import TabSystem from "./components/TabSystem";
import TopMenu from "./components/TopMenu";
import UniversalQueryDialog from "./components/UniversalQueryDialog";
import "./styles/main.scss";

function App() {
	const [tabs, setTabs] = useState([
		{
			id: "connection",
			name: "Connection",
			type: "connection",
			closable: false,
		},
	]);
	const [activeTab, setActiveTab] = useState(0);
	const [showExportDialog, setShowExportDialog] = useState(false);
	const [showImportDialog, setShowImportDialog] = useState(false);
	const [showCreateTableDialog, setShowCreateTableDialog] = useState(false);
	const [showDropTableDialog, setShowDropTableDialog] = useState(false);
	const [dropTableName, setDropTableName] = useState("");
	const [showCreateIndexDialog, setShowCreateIndexDialog] = useState(false);
	const [createIndexTableName, setCreateIndexTableName] = useState("");
	const [showDropIndexDialog, setShowDropIndexDialog] = useState(false);
	const [dropIndexName, setDropIndexName] = useState("");
	const [showCreateUserDialog, setShowCreateUserDialog] = useState(false);
	const [showDropUserDialog, setShowDropUserDialog] = useState(false);
	const [dropUserName, setDropUserName] = useState("");
	const [showQueryBuilderDialog, setShowQueryBuilderDialog] = useState(false);
	const [showDataGeneratorDialog, setShowDataGeneratorDialog] = useState(false);
	const [showSchemaCompareDialog, setShowSchemaCompareDialog] = useState(false);
	const [showUniversalQueryDialog, setShowUniversalQueryDialog] =
		useState(false);
	const [showCreateDatabaseDialog, setShowCreateDatabaseDialog] =
		useState(false);
	const [showDropDatabaseDialog, setShowDropDatabaseDialog] = useState(false);
	const [dropDatabaseName, setDropDatabaseName] = useState("");

	const handleTabChange = useCallback((index) => {
		setActiveTab(index);
	}, []);

	const handleTabClose = useCallback(
		(index) => {
			if (tabs[index].closable) {
				const newTabs = tabs.filter((_, i) => i !== index);
				setTabs(newTabs);

				if (activeTab >= newTabs.length) {
					setActiveTab(newTabs.length - 1);
				} else if (activeTab > index) {
					setActiveTab(activeTab - 1);
				}
			}
		},
		[tabs, activeTab],
	);

	const handleConnect = useCallback(
		(connectionData) => {
			const newTab = {
				id: `db-${Date.now()}`,
				name: connectionData.tabName,
				type: "database",
				closable: true,
				connection: connectionData,
			};

			setTabs((prev) => [...prev, newTab]);
			setActiveTab(tabs.length);
		},
		[tabs.length],
	);

	// Menu functions
	const handleNewConnection = () => {
		const newTab = {
			id: `connection-${Date.now()}`,
			name: "New Connection",
			type: "connection",
			closable: true,
		};
		setTabs((prevTabs) => [...prevTabs, newTab]);
		setActiveTab(tabs.length);
	};

	const handleReconnect = () => {
		const currentTab = tabs[activeTab];
		if (currentTab && currentTab.type === "database") {
			// Trigger reconnect by updating the tab
			setTabs((prevTabs) =>
				prevTabs.map((tab, index) =>
					index === activeTab ? { ...tab, reconnect: Date.now() } : tab,
				),
			);
		}
	};

	const handleImport = () => {
		const currentTab = tabs[activeTab];
		if (currentTab && currentTab.type === "database") {
			setShowImportDialog(true);
		} else {
			alert("Please connect to a database first");
		}
	};

	const handleExport = () => {
		const currentTab = tabs[activeTab];
		if (currentTab && currentTab.type === "database") {
			setShowExportDialog(true);
		} else {
			alert("Please connect to a database first");
		}
	};

	const handleCreateTable = () => {
		const currentTab = tabs[activeTab];
		if (currentTab && currentTab.type === "database") {
			setShowCreateTableDialog(true);
		} else {
			alert("Please connect to a database first");
		}
	};

	const handleDropTable = () => {
		const currentTab = tabs[activeTab];
		if (currentTab && currentTab.type === "database") {
			const tableName = prompt("Enter table name to drop:");
			if (tableName?.trim()) {
				setDropTableName(tableName.trim());
				setShowDropTableDialog(true);
			}
		} else {
			alert("Please connect to a database first");
		}
	};

	const handleCreateIndex = () => {
		const currentTab = tabs[activeTab];
		if (currentTab && currentTab.type === "database") {
			const tableName = prompt("Enter table name for the index:");
			if (tableName?.trim()) {
				setCreateIndexTableName(tableName.trim());
				setShowCreateIndexDialog(true);
			}
		} else {
			alert("Please connect to a database first");
		}
	};

	const handleDropIndex = () => {
		const currentTab = tabs[activeTab];
		if (currentTab && currentTab.type === "database") {
			const indexName = prompt("Enter index name to drop:");
			if (indexName?.trim()) {
				setDropIndexName(indexName.trim());
				setShowDropIndexDialog(true);
			}
		} else {
			alert("Please connect to a database first");
		}
	};

	const handleCreateUser = () => {
		const currentTab = tabs[activeTab];
		if (currentTab && currentTab.type === "database") {
			setShowCreateUserDialog(true);
		} else {
			alert("Please connect to a database first");
		}
	};

	const handleDropUser = () => {
		const currentTab = tabs[activeTab];
		if (currentTab && currentTab.type === "database") {
			const userName = prompt("Enter username to drop:");
			if (userName?.trim()) {
				setDropUserName(userName.trim());
				setShowDropUserDialog(true);
			}
		} else {
			alert("Please connect to a database first");
		}
	};

	const handleQueryBuilder = () => {
		const currentTab = tabs[activeTab];
		if (currentTab && currentTab.type === "database") {
			setShowQueryBuilderDialog(true);
		} else {
			alert("Please connect to a database first");
		}
	};

	const handleDataGenerator = () => {
		const currentTab = tabs[activeTab];
		if (currentTab && currentTab.type === "database") {
			setShowDataGeneratorDialog(true);
		} else {
			alert("Please connect to a database first");
		}
	};

	const handleSchemaCompare = () => {
		const currentTab = tabs[activeTab];
		if (currentTab && currentTab.type === "database") {
			setShowSchemaCompareDialog(true);
		} else {
			alert("Please connect to a database first");
		}
	};

	const handleUniversalQuery = () => {
		const currentTab = tabs[activeTab];
		if (currentTab && currentTab.type === "database") {
			setShowUniversalQueryDialog(true);
		} else {
			alert("Please connect to a database first");
		}
	};

	const handleCreateDatabase = () => {
		const currentTab = tabs[activeTab];
		if (currentTab && currentTab.type === "database") {
			setShowCreateDatabaseDialog(true);
		} else {
			alert("Please connect to a database first");
		}
	};

	const handleDropDatabase = () => {
		const currentTab = tabs[activeTab];
		if (currentTab && currentTab.type === "database") {
			const databaseName = prompt("Enter database name to drop:");
			if (databaseName?.trim()) {
				setDropDatabaseName(databaseName.trim());
				setShowDropDatabaseDialog(true);
			}
		} else {
			alert("Please connect to a database first");
		}
	};

	const handleTableOperationSuccess = () => {
		// Trigger refresh of the current database tab
		const currentTab = tabs[activeTab];
		if (currentTab && currentTab.type === "database") {
			setTabs((prevTabs) =>
				prevTabs.map((tab, index) =>
					index === activeTab ? { ...tab, refresh: Date.now() } : tab,
				),
			);
		}
	};

	const renderTabContent = () => {
		const currentTab = tabs[activeTab];

		if (!currentTab) return null;

		switch (currentTab.type) {
			case "connection":
				return (
					<div style={{ display: "flex", height: "100%" }}>
						<div style={{ flex: 1 }}>
							<ConnectionForm onConnect={handleConnect} />
						</div>
						<div
							style={{ width: "300px", borderLeft: "1px solid var(--border)" }}
						>
							<ConnectionManager
								connections={tabs.filter((t) => t.type === "database")}
								onConnect={handleConnect}
							/>
						</div>
					</div>
				);
			case "database":
				return (
					<DatabaseScreen
						connection={currentTab.connection}
						onConnect={handleConnect}
					/>
				);
			default:
				return <div>Unknown tab type</div>;
		}
	};

	return (
		<div id="app">
			<TopMenu
				onNewConnection={handleNewConnection}
				onReconnect={handleReconnect}
				onImport={handleImport}
				onExport={handleExport}
				onCreateTable={handleCreateTable}
				onDropTable={handleDropTable}
				onCreateIndex={handleCreateIndex}
				onDropIndex={handleDropIndex}
				onCreateUser={handleCreateUser}
				onDropUser={handleDropUser}
				onQueryBuilder={handleQueryBuilder}
				onDataGenerator={handleDataGenerator}
				onSchemaCompare={handleSchemaCompare}
				onUniversalQuery={handleUniversalQuery}
				onCreateDatabase={handleCreateDatabase}
				onDropDatabase={handleDropDatabase}
			/>
			<TabSystem
				tabs={tabs}
				activeTab={activeTab}
				onTabChange={handleTabChange}
				onTabClose={handleTabClose}
			/>
			<div class="tab-content active">{renderTabContent()}</div>

			{/* Dialogs */}
			{showExportDialog && (
				<ExportDialog
					isOpen={showExportDialog}
					onClose={() => setShowExportDialog(false)}
					connection={tabs[activeTab]?.connection}
				/>
			)}
			{showImportDialog && (
				<ImportDialog
					isOpen={showImportDialog}
					onClose={() => setShowImportDialog(false)}
					connection={tabs[activeTab]?.connection}
				/>
			)}
			{showCreateTableDialog && (
				<CreateTableDialog
					isOpen={showCreateTableDialog}
					onClose={() => setShowCreateTableDialog(false)}
					connection={tabs[activeTab]?.connection}
					onSuccess={handleTableOperationSuccess}
				/>
			)}
			{showDropTableDialog && (
				<DropTableDialog
					isOpen={showDropTableDialog}
					onClose={() => setShowDropTableDialog(false)}
					connection={tabs[activeTab]?.connection}
					tableName={dropTableName}
					onSuccess={handleTableOperationSuccess}
				/>
			)}
			{showCreateIndexDialog && (
				<CreateIndexDialog
					isOpen={showCreateIndexDialog}
					onClose={() => setShowCreateIndexDialog(false)}
					connection={tabs[activeTab]?.connection}
					tableName={createIndexTableName}
					onSuccess={handleTableOperationSuccess}
				/>
			)}
			{showDropIndexDialog && (
				<DropIndexDialog
					isOpen={showDropIndexDialog}
					onClose={() => setShowDropIndexDialog(false)}
					connection={tabs[activeTab]?.connection}
					indexName={dropIndexName}
					onSuccess={handleTableOperationSuccess}
				/>
			)}
			{showCreateUserDialog && (
				<CreateUserDialog
					isOpen={showCreateUserDialog}
					onClose={() => setShowCreateUserDialog(false)}
					connection={tabs[activeTab]?.connection}
					onSuccess={handleTableOperationSuccess}
				/>
			)}
			{showDropUserDialog && (
				<DropUserDialog
					isOpen={showDropUserDialog}
					onClose={() => setShowDropUserDialog(false)}
					connection={tabs[activeTab]?.connection}
					username={dropUserName}
					onSuccess={handleTableOperationSuccess}
				/>
			)}
			{showQueryBuilderDialog && (
				<QueryBuilderDialog
					isOpen={showQueryBuilderDialog}
					onClose={() => setShowQueryBuilderDialog(false)}
					connection={tabs[activeTab]?.connection}
					onSuccess={handleTableOperationSuccess}
				/>
			)}
			{showDataGeneratorDialog && (
				<DataGeneratorDialog
					isOpen={showDataGeneratorDialog}
					onClose={() => setShowDataGeneratorDialog(false)}
					connection={tabs[activeTab]?.connection}
					onSuccess={handleTableOperationSuccess}
				/>
			)}
			{showSchemaCompareDialog && (
				<SchemaCompareDialog
					isOpen={showSchemaCompareDialog}
					onClose={() => setShowSchemaCompareDialog(false)}
					connection={tabs[activeTab]?.connection}
					onSuccess={handleTableOperationSuccess}
				/>
			)}
			{showUniversalQueryDialog && (
				<UniversalQueryDialog
					isOpen={showUniversalQueryDialog}
					onClose={() => setShowUniversalQueryDialog(false)}
					connection={tabs[activeTab]?.connection}
				/>
			)}
			{showCreateDatabaseDialog && (
				<CreateDatabaseDialog
					isOpen={showCreateDatabaseDialog}
					onClose={() => setShowCreateDatabaseDialog(false)}
					connection={tabs[activeTab]?.connection}
					onSuccess={handleTableOperationSuccess}
				/>
			)}
			{showDropDatabaseDialog && (
				<DropDatabaseDialog
					isOpen={showDropDatabaseDialog}
					onClose={() => setShowDropDatabaseDialog(false)}
					connection={tabs[activeTab]?.connection}
					databaseName={dropDatabaseName}
					onSuccess={handleTableOperationSuccess}
				/>
			)}
		</div>
	);
}

export default App;
