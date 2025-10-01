const TabSystem = ({ tabs, activeTab, onTabChange, onTabClose }) => {
	return (
		<div class="tabs-container">
			{tabs.map((tab, index) => (
				<div
					key={tab.id}
					class={`tab ${activeTab === index ? "active" : ""}`}
					onClick={() => onTabChange(index)}
					onKeyDown={(e) => {
						if (e.key === "Enter" || e.key === " ") {
							e.preventDefault();
							onTabChange(index);
						}
					}}
					role="tab"
					tabIndex={0}
				>
					<span>{tab.name}</span>
					{tab.closable && (
						<button
							type="button"
							class="close-btn"
							onClick={(e) => {
								e.stopPropagation();
								onTabClose(index);
							}}
						>
							×
						</button>
					)}
				</div>
			))}
		</div>
	);
};

export default TabSystem;
