import { ClavyTab, SearchResult } from '../types/tab';
import { TabItem } from './TabItem';

interface TabListProps {
  tabs: ClavyTab[];
  searchResults: SearchResult[] | null;
  onSwitch: (tabId: number, windowId: number) => void;
  onClose: (tabId: number) => void;
}

export function TabList({ tabs, searchResults, onSwitch, onClose }: TabListProps) {
  if (searchResults !== null) {
    if (searchResults.length === 0) {
      return (
        <div className="tab-list-empty">
          <p>No matching tabs found</p>
          <p className="tab-list-hint">Try different keywords or check other windows</p>
        </div>
      );
    }

    return (
      <div className="tab-list">
        <div className="tab-list-header">{searchResults.length} result{searchResults.length !== 1 ? 's' : ''}</div>
        {searchResults.map((result) => (
          <TabItem
            key={result.tab.id}
            tab={result.tab}
            onSwitch={onSwitch}
            onClose={onClose}
            highlight={result.matchedOn}
          />
        ))}
      </div>
    );
  }

  if (tabs.length === 0) {
    return (
      <div className="tab-list-empty">
        <p>No tabs open</p>
      </div>
    );
  }

  return (
    <div className="tab-list">
      <div className="tab-list-header">{tabs.length} tab{tabs.length !== 1 ? 's' : ''} open</div>
      {tabs.map((tab) => (
        <TabItem
          key={tab.id}
          tab={tab}
          onSwitch={onSwitch}
          onClose={onClose}
        />
      ))}
    </div>
  );
}
