import { ClavyTab, TabGroup, TabGroupColor } from '../types/tab';

const GROUP_COLORS: TabGroupColor[] = [
  'blue', 'red', 'yellow', 'green', 'pink', 'purple', 'cyan', 'orange',
];

/**
 * Extract domain from a URL
 */
export function extractDomain(url: string): string {
  try {
    const u = new URL(url);
    return u.hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

/**
 * Convert a Chrome tab to our ClavyTab format
 */
export function toClavyTab(tab: chrome.tabs.Tab): ClavyTab {
  return {
    id: tab.id ?? -1,
    windowId: tab.windowId ?? -1,
    title: tab.title ?? 'Untitled',
    url: tab.url ?? '',
    favIconUrl: tab.favIconUrl,
    active: tab.active,
    pinned: tab.pinned,
    groupId: tab.groupId ?? -1,
    lastAccessed: tab.lastAccessed,
    domain: extractDomain(tab.url ?? ''),
  };
}

/**
 * Group tabs by domain automatically
 */
export function groupByDomain(tabs: ClavyTab[]): TabGroup[] {
  const domainMap = new Map<string, ClavyTab[]>();

  for (const tab of tabs) {
    if (!tab.url || tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://')) {
      continue;
    }
    const existing = domainMap.get(tab.domain) ?? [];
    existing.push(tab);
    domainMap.set(tab.domain, existing);
  }

  let colorIdx = 0;
  const groups: TabGroup[] = [];

  // Sort domains by number of tabs (most tabs first)
  const sortedDomains = [...domainMap.entries()].sort((a, b) => b[1].length - a[1].length);

  for (const [domain, domainTabs] of sortedDomains) {
    groups.push({
      id: `domain-${domain}`,
      label: prettifyDomain(domain),
      color: GROUP_COLORS[colorIdx % GROUP_COLORS.length],
      tabs: domainTabs,
      collapsed: false,
    });
    colorIdx++;
  }

  return groups;
}

/**
 * Group tabs by topic using keyword heuristics.
 * This will be upgraded to AI-powered topic clustering later.
 */
export function groupByTopic(tabs: ClavyTab[]): TabGroup[] {
  const topics: Record<string, { keywords: string[]; label: string }> = {
    social: { keywords: ['twitter', 'x.com', 'facebook', 'instagram', 'reddit', 'linkedin', 'tiktok', 'mastodon', 'bluesky'], label: 'Social Media' },
    dev: { keywords: ['github', 'gitlab', 'stackoverflow', 'npm', 'docs', 'api', 'developer', 'code', 'programming'], label: 'Development' },
    docs: { keywords: ['docs.google', 'notion', 'confluence', 'wiki', 'documentation'], label: 'Documents' },
    video: { keywords: ['youtube', 'vimeo', 'twitch', 'netflix', 'disney'], label: 'Video' },
    email: { keywords: ['gmail', 'outlook', 'mail', 'inbox'], label: 'Email' },
    shopping: { keywords: ['amazon', 'ebay', 'etsy', 'shop', 'store', 'buy'], label: 'Shopping' },
    news: { keywords: ['news', 'bbc', 'cnn', 'nytimes', 'reuters', 'techcrunch', 'verge'], label: 'News' },
    research: { keywords: ['scholar', 'arxiv', 'pubmed', 'research', 'paper', 'journal', 'academic'], label: 'Research' },
  };

  const topicGroups = new Map<string, ClavyTab[]>();
  const ungrouped: ClavyTab[] = [];

  for (const tab of tabs) {
    if (!tab.url || tab.url.startsWith('chrome://')) continue;

    const combined = `${tab.title} ${tab.url} ${tab.domain}`.toLowerCase();
    let matched = false;

    for (const [topicId, { keywords }] of Object.entries(topics)) {
      if (keywords.some((kw) => combined.includes(kw))) {
        const existing = topicGroups.get(topicId) ?? [];
        existing.push(tab);
        topicGroups.set(topicId, existing);
        matched = true;
        break;
      }
    }

    if (!matched) ungrouped.push(tab);
  }

  let colorIdx = 0;
  const groups: TabGroup[] = [];

  for (const [topicId, topicTabs] of topicGroups) {
    groups.push({
      id: `topic-${topicId}`,
      label: topics[topicId].label,
      color: GROUP_COLORS[colorIdx % GROUP_COLORS.length],
      tabs: topicTabs,
      collapsed: false,
    });
    colorIdx++;
  }

  if (ungrouped.length > 0) {
    groups.push({
      id: 'topic-other',
      label: 'Other',
      color: 'grey',
      tabs: ungrouped,
      collapsed: false,
    });
  }

  return groups;
}

function prettifyDomain(domain: string): string {
  const parts = domain.split('.');
  const name = parts.length > 1 ? parts[parts.length - 2] : parts[0];
  return name.charAt(0).toUpperCase() + name.slice(1);
}
