export interface ClavyTab {
  id: number;
  windowId: number;
  title: string;
  url: string;
  favIconUrl?: string;
  active: boolean;
  pinned: boolean;
  groupId: number;
  lastAccessed?: number;
  domain: string;
}

export interface TabGroup {
  id: string;
  label: string;
  color: TabGroupColor;
  tabs: ClavyTab[];
  collapsed: boolean;
}

export type TabGroupColor =
  | 'grey'
  | 'blue'
  | 'red'
  | 'yellow'
  | 'green'
  | 'pink'
  | 'purple'
  | 'cyan'
  | 'orange';

export interface SearchResult {
  tab: ClavyTab;
  score: number;
  matchedOn: ('title' | 'url' | 'domain')[];
}

export interface TabSummary {
  tabId: number;
  summary: string;
  keywords: string[];
  generatedAt: number;
}
