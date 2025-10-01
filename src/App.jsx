import { useCallback, useState } from "preact/hooks";
import ConnectionForm from "./components/ConnectionForm";
import ConnectionManager from "./components/ConnectionManager";
import DatabaseScreen from "./components/DatabaseScreen";
import TabSystem from "./components/TabSystem";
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
			<TabSystem
				tabs={tabs}
				activeTab={activeTab}
				onTabChange={handleTabChange}
				onTabClose={handleTabClose}
			/>
			<div class="tab-content active">{renderTabContent()}</div>
		</div>
	);
}

export default App;
