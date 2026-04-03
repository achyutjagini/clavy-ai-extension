import { ClavyTab, SearchResult } from '../types/tab';

/**
 * Fuzzy-ish search across tab titles, URLs, and domains.
 * This is the local keyword matching version — will be upgraded
 * to AI-powered semantic search later.
 */
export function searchTabs(query: string, tabs: ClavyTab[]): SearchResult[] {
  if (!query.trim()) return [];

  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);

  const results: SearchResult[] = tabs
    .map((tab) => {
      let score = 0;
      const matchedOn: ('title' | 'url' | 'domain')[] = [];

      const title = tab.title.toLowerCase();
      const url = tab.url.toLowerCase();
      const domain = tab.domain.toLowerCase();

      for (const term of terms) {
        // Title matches are weighted highest
        if (title.includes(term)) {
          score += 10;
          if (title.startsWith(term)) score += 5;
          if (!matchedOn.includes('title')) matchedOn.push('title');
        }

        // Domain matches
        if (domain.includes(term)) {
          score += 7;
          if (!matchedOn.includes('domain')) matchedOn.push('domain');
        }

        // URL path matches
        if (url.includes(term)) {
          score += 3;
          if (!matchedOn.includes('url')) matchedOn.push('url');
        }
      }

      // Boost recently accessed tabs
      if (tab.lastAccessed) {
        const recency = Date.now() - tab.lastAccessed;
        const minutesAgo = recency / (1000 * 60);
        if (minutesAgo < 5) score += 3;
        else if (minutesAgo < 30) score += 2;
        else if (minutesAgo < 60) score += 1;
      }

      // Boost active tab slightly
      if (tab.active) score += 2;

      return { tab, score, matchedOn };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);

  return results;
}

/**
 * Natural language intent detection (basic version).
 * Later this will use an LLM to understand queries like
 * "that article about React hooks I was reading yesterday"
 */
export function detectIntent(query: string): {
  type: 'search' | 'group' | 'summarize' | 'switch';
  cleanQuery: string;
} {
  const lower = query.toLowerCase().trim();

  if (lower.startsWith('group ') || lower.startsWith('organize ')) {
    return { type: 'group', cleanQuery: lower.replace(/^(group|organize)\s+/i, '') };
  }

  if (lower.startsWith('summarize ') || lower.startsWith('summary ') || lower.startsWith('tldr ')) {
    return { type: 'summarize', cleanQuery: lower.replace(/^(summarize|summary|tldr)\s+/i, '') };
  }

  if (lower.startsWith('go to ') || lower.startsWith('switch to ') || lower.startsWith('open ')) {
    return { type: 'switch', cleanQuery: lower.replace(/^(go to|switch to|open)\s+/i, '') };
  }

  return { type: 'search', cleanQuery: lower };
}
