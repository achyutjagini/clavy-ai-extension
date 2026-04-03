import { ClavyTab } from '../types/tab';

interface TabItemProps {
  tab: ClavyTab;
  onSwitch: (tabId: number, windowId: number) => void;
  onClose: (tabId: number) => void;
  highlight?: ('title' | 'url' | 'domain')[];
}

export function TabItem({ tab, onSwitch, onClose, highlight }: TabItemProps) {
  const faviconUrl = tab.favIconUrl || `chrome-extension://${chrome.runtime.id}/icons/icon-16.png`;

  return (
    <div
      className={`tab-item ${tab.active ? 'tab-item--active' : ''}`}
      onClick={() => onSwitch(tab.id, tab.windowId)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onSwitch(tab.id, tab.windowId);
      }}
    >
      <img
        className="tab-favicon"
        src={faviconUrl}
        alt=""
        width={16}
        height={16}
        onError={(e) => {
          (e.target as HTMLImageElement).style.display = 'none';
        }}
      />
      <div className="tab-info">
        <div className={`tab-title ${highlight?.includes('title') ? 'tab-title--highlight' : ''}`}>
          {tab.title}
        </div>
        <div className={`tab-url ${highlight?.includes('domain') ? 'tab-url--highlight' : ''}`}>
          {tab.domain}
        </div>
      </div>
      {tab.active && <span className="tab-active-badge">Active</span>}
      <button
        className="tab-close"
        onClick={(e) => {
          e.stopPropagation();
          onClose(tab.id);
        }}
        title="Close tab"
      >
        &times;
      </button>
    </div>
  );
}
