import { useState, useCallback, useRef } from 'react';
import { SearchBar } from '../components/SearchBar';
import { TabList } from '../components/TabList';
import { GroupActions } from '../components/GroupActions';
import { useTabs } from '../hooks/useTabs';
import { SearchResult } from '../types/tab';

export function App() {
  const { tabs, loading, search, switchTab, closeTab, groupByDomain, groupByTopic, ungroupAll } = useTabs();
  const [searchResults, setSearchResults] = useState<SearchResult[] | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  const handleSearch = useCallback(
    (query: string) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);

      if (!query.trim()) {
        setSearchResults(null);
        setStatusMessage(null);
        return;
      }

      debounceRef.current = setTimeout(async () => {
        const { results, intent } = await search(query);
        setSearchResults(results);

        if (intent.type === 'switch' && results.length > 0) {
          setStatusMessage(`Switched to: ${results[0].tab.title}`);
        } else if (intent.type === 'summarize') {
          setStatusMessage('AI summarization coming soon!');
        } else if (intent.type === 'group') {
          setStatusMessage('Use the group buttons below to organize tabs');
        } else {
          setStatusMessage(null);
        }
      }, 150);
    },
    [search]
  );

  const handleGroupByDomain = async () => {
    setStatusMessage('Grouping tabs by site...');
    await groupByDomain();
    setStatusMessage('Tabs grouped by site!');
    setTimeout(() => setStatusMessage(null), 2000);
  };

  const handleGroupByTopic = async () => {
    setStatusMessage('Grouping tabs by topic...');
    await groupByTopic();
    setStatusMessage('Tabs grouped by topic!');
    setTimeout(() => setStatusMessage(null), 2000);
  };

  const handleUngroup = async () => {
    await ungroupAll();
    setStatusMessage('All groups removed');
    setTimeout(() => setStatusMessage(null), 2000);
  };

  return (
    <div className="clavy-app">
      <header className="clavy-header">
        <div className="clavy-logo">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 6h16M4 12h16M4 18h7" />
          </svg>
          <span className="clavy-title">Clavy</span>
        </div>
        <span className="clavy-tagline">Smart Tab Manager</span>
      </header>

      <SearchBar
        onSearch={handleSearch}
        placeholder="Search tabs or type a command..."
      />

      {statusMessage && (
        <div className="status-message">{statusMessage}</div>
      )}

      <GroupActions
        onGroupByDomain={handleGroupByDomain}
        onGroupByTopic={handleGroupByTopic}
        onUngroup={handleUngroup}
      />

      {loading ? (
        <div className="loading">Loading tabs...</div>
      ) : (
        <TabList
          tabs={tabs}
          searchResults={searchResults}
          onSwitch={switchTab}
          onClose={closeTab}
        />
      )}

      <footer className="clavy-footer">
        <span>Ctrl+Shift+K to open</span>
        <span>·</span>
        <span>clavy.ai</span>
      </footer>
    </div>
  );
}
