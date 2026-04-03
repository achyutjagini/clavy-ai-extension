# Clavy AI Extension

A Chrome extension (Manifest V3) for intelligent tab management — search, group, and navigate tabs using natural language commands.

## Tech Stack

- **React 19** + **TypeScript 6** (strict mode)
- **Vite 8** for bundling (two entry points: popup + service worker)
- **Chrome Extension APIs**: tabs, tabGroups, activeWindow, storage, favicon
- Path alias: `@/*` → `src/*`

## Project Structure

```
src/
├── background/service-worker.ts   # Chrome background worker (all Chrome API calls)
├── popup/                         # React UI (380×400-580px popup)
│   ├── App.tsx                    # Root component
│   ├── index.tsx                  # React entry point
│   └── styles.css                 # Dark theme styles (CSS variables)
├── components/
│   ├── SearchBar.tsx              # Search input
│   ├── TabList.tsx                # Tab list container
│   ├── TabItem.tsx                # Single tab row
│   └── GroupActions.tsx          # Group/ungroup buttons
├── hooks/useTabs.ts               # Main hook — all tab state + messaging
├── types/tab.ts                   # Shared interfaces (ClavyTab, TabGroup, SearchResult, etc.)
└── utils/
    ├── tabs.ts                    # groupByDomain, groupByTopic, extractDomain
    └── search.ts                  # searchTabs (scoring), detectIntent
public/
├── manifest.json                  # MV3 manifest
└── icons/                         # 16, 48, 128px PNGs
dist/                              # Build output (load this in Chrome)
```

## Commands

```bash
npm run dev          # Watch mode (rebuilds on save, no TS check)
npm run build        # Full build: tsc + vite (use before packaging)
npm run build:fast   # Vite only, skips TypeScript check
```

After any build, load/reload `dist/` as an unpacked extension in Chrome.

## Architecture

**Two-process model:**

1. **Background service worker** — owns all Chrome API interactions. Maintains a tab cache, refreshes it on chrome.tabs events. Handles messages: `GET_TABS`, `SEARCH`, `GROUP_BY_DOMAIN`, `GROUP_BY_TOPIC`, `UNGROUP_ALL`, `SWITCH_TAB`, `CLOSE_TAB`, `SUMMARIZE`.

2. **Popup (React)** — communicates exclusively via `chrome.runtime.sendMessage()`. Never calls Chrome APIs directly — always goes through the service worker.

**Message flow:**
```
Popup → chrome.runtime.sendMessage(type, payload) → Service Worker → response
```

## Key Patterns

- **Search scoring**: title match (+10/+15), domain (+7), URL (+3), recency boost (+1–3), active tab (+2)
- **Intent detection**: natural language prefixes ("go to", "group", "summarize") → routes to different handlers
- **Debounced search**: 150ms delay in `useTabs.ts`
- **Topic grouping**: keyword heuristics — social, dev, docs, video, email, shopping, news, research

## Coding Standards

- Strict TypeScript — no `any`, no implicit types
- All Chrome API calls belong in `service-worker.ts`, not in components or hooks
- New tab operations → add a message handler in service worker + call via `useTabs.ts`
- Use `ClavyTab` (not raw `chrome.tabs.Tab`) throughout the UI layer
- CSS variables for all colors/sizing — defined at `:root` in `styles.css`

## Future Work (Placeholders)

- `SUMMARIZE` handler in service-worker.ts is stubbed — ready for LLM integration
- `TabSummary` type exists in `types/tab.ts` but unused
- AI-based topic clustering planned to replace keyword heuristics in `utils/tabs.ts`

## Packaging

```bash
npm run build
# Then zip dist/ → clavy-extension-vX.Y.Z.zip for Chrome Web Store
```

Keyboard shortcut: `Cmd+Shift+K` (Mac) / `Ctrl+Shift+K` (Windows/Linux)
