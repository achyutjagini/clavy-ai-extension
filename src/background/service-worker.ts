import { toClavyTab, groupByDomain, groupByTopic } from '../utils/tabs';
import { searchTabs, detectIntent } from '../utils/search';
import { ClavyTab } from '../types/tab';

/**
 * Clavy Background Service Worker
 * Handles tab tracking, grouping commands, and search from the popup.
 */

// Cache of current tabs
let tabCache: ClavyTab[] = [];

// Refresh the tab cache
async function refreshTabCache(): Promise<ClavyTab[]> {
  const chromeTabs = await chrome.tabs.query({});
  tabCache = chromeTabs.map(toClavyTab);
  return tabCache;
}

// Listen for messages from the popup
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  handleMessage(message).then(sendResponse);
  return true; // keep the message channel open for async response
});

async function handleMessage(message: { type: string; payload?: any }): Promise<any> {
  switch (message.type) {
    case 'GET_TABS': {
      const tabs = await refreshTabCache();
      return { tabs };
    }

    case 'SEARCH': {
      const tabs = await refreshTabCache();
      const intent = detectIntent(message.payload.query);
      const results = searchTabs(intent.cleanQuery, tabs);

      if (intent.type === 'switch' && results.length > 0) {
        // Auto-switch to the top result
        const topTab = results[0].tab;
        await chrome.tabs.update(topTab.id, { active: true });
        await chrome.windows.update(topTab.windowId, { focused: true });
      }

      return { results, intent };
    }

    case 'GROUP_BY_DOMAIN': {
      const tabs = await refreshTabCache();
      const groups = groupByDomain(tabs);
      await applyGroupsToChrome(groups);
      return { groups };
    }

    case 'GROUP_BY_TOPIC': {
      const tabs = await refreshTabCache();
      const groups = groupByTopic(tabs);
      await applyGroupsToChrome(groups);
      return { groups };
    }

    case 'UNGROUP_ALL': {
      const tabs = await chrome.tabs.query({});
      for (const tab of tabs) {
        if (tab.id && tab.groupId !== -1) {
          await chrome.tabs.ungroup(tab.id);
        }
      }
      return { success: true };
    }

    case 'SWITCH_TAB': {
      const { tabId, windowId } = message.payload;
      await chrome.tabs.update(tabId, { active: true });
      await chrome.windows.update(windowId, { focused: true });
      return { success: true };
    }

    case 'CLOSE_TAB': {
      await chrome.tabs.remove(message.payload.tabId);
      return { success: true };
    }

    case 'SUMMARIZE': {
      // Placeholder — will integrate with AI API later
      return {
        summary: 'AI summarization coming soon! This will use your configured LLM to generate a concise summary of the tab content.',
        keywords: [],
      };
    }

    default:
      return { error: 'Unknown message type' };
  }
}

/**
 * Apply tab groups to Chrome using the tabGroups API
 */
async function applyGroupsToChrome(groups: ReturnType<typeof groupByDomain>) {
  // First ungroup everything
  const allTabs = await chrome.tabs.query({});
  for (const tab of allTabs) {
    if (tab.id && tab.groupId !== -1) {
      try {
        await chrome.tabs.ungroup(tab.id);
      } catch {
        // Tab might have been closed
      }
    }
  }

  // Create new groups
  for (const group of groups) {
    if (group.tabs.length === 0) continue;

    const tabIds = group.tabs.map((t) => t.id).filter((id) => id > 0);
    if (tabIds.length === 0) continue;

    try {
      const groupId = await chrome.tabs.group({ tabIds });
      await chrome.tabGroups.update(groupId, {
        title: group.label,
        color: group.color as chrome.tabGroups.ColorEnum,
        collapsed: group.collapsed,
      });
    } catch (e) {
      console.error(`Failed to create group "${group.label}":`, e);
    }
  }
}

// Refresh cache when tabs change
chrome.tabs.onCreated.addListener(() => refreshTabCache());
chrome.tabs.onRemoved.addListener(() => refreshTabCache());
chrome.tabs.onUpdated.addListener(() => refreshTabCache());
chrome.tabs.onActivated.addListener(() => refreshTabCache());

// Initial cache
refreshTabCache();
