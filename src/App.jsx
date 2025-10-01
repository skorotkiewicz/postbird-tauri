import { useCallback, useState } from "preact/hooks";
import ConnectionForm from "./components/ConnectionForm";
import ConnectionManager from "./components/ConnectionManager";
import DatabaseScreen from "./components/DatabaseScreen";
import ExportDialog from "./components/ExportDialog";
import ImportDialog from "./components/ImportDialog";
import TabSystem from "./components/TabSystem";
import TopMenu from "./components/TopMenu";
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
				return <DatabaseScreen connection={currentTab.connection} />;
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
		</div>
	);
}

export default App;
