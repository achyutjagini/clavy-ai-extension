interface GroupActionsProps {
  onGroupByDomain: () => void;
  onGroupByTopic: () => void;
  onUngroup: () => void;
}

export function GroupActions({ onGroupByDomain, onGroupByTopic, onUngroup }: GroupActionsProps) {
  return (
    <div className="group-actions">
      <button className="group-btn" onClick={onGroupByDomain} title="Group tabs by website">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
        </svg>
        By Site
      </button>
      <button className="group-btn" onClick={onGroupByTopic} title="Group tabs by topic">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 2L2 7l10 5 10-5-10-5z" />
          <path d="m2 17 10 5 10-5" />
          <path d="m2 12 10 5 10-5" />
        </svg>
        By Topic
      </button>
      <button className="group-btn group-btn--secondary" onClick={onUngroup} title="Remove all tab groups">
        Ungroup
      </button>
    </div>
  );
}
