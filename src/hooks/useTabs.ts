import { useState, useEffect, useCallback } from 'react';
import { ClavyTab, SearchResult, TabGroup } from '../types/tab';

function sendMessage<T = any>(message: { type: string; payload?: any }): Promise<T> {
  return chrome.runtime.sendMessage(message);
}

export function useTabs() {
  const [tabs, setTabs] = useState<ClavyTab[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const response = await sendMessage<{ tabs: ClavyTab[] }>({ type: 'GET_TABS' });
      setTabs(response.tabs);
    } catch (e) {
      console.error('Failed to get tabs:', e);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const search = useCallback(async (query: string): Promise<{ results: SearchResult[]; intent: any }> => {
    return sendMessage({ type: 'SEARCH', payload: { query } });
  }, []);

  const switchTab = useCallback(async (tabId: number, windowId: number) => {
    await sendMessage({ type: 'SWITCH_TAB', payload: { tabId, windowId } });
    window.close(); // close the popup
  }, []);

  const closeTab = useCallback(async (tabId: number) => {
    await sendMessage({ type: 'CLOSE_TAB', payload: { tabId } });
    refresh();
  }, [refresh]);

  const groupByDomain = useCallback(async () => {
    const response = await sendMessage<{ groups: TabGroup[] }>({ type: 'GROUP_BY_DOMAIN' });
    refresh();
    return response.groups;
  }, [refresh]);

  const groupByTopic = useCallback(async () => {
    const response = await sendMessage<{ groups: TabGroup[] }>({ type: 'GROUP_BY_TOPIC' });
    refresh();
    return response.groups;
  }, [refresh]);

  const ungroupAll = useCallback(async () => {
    await sendMessage({ type: 'UNGROUP_ALL' });
    refresh();
  }, [refresh]);

  return {
    tabs,
    loading,
    refresh,
    search,
    switchTab,
    closeTab,
    groupByDomain,
    groupByTopic,
    ungroupAll,
  };
}
