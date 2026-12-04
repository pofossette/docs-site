import React, { useEffect, useState } from 'react';
import { PanelRightClose, PanelRightOpen } from 'lucide-react';

const COLLAPSED_ATTRIBUTE = 'data-toc-collapsed';
const STORAGE_KEY = 'docs-site-toc-collapsed';

export const RightSidebarToggle: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    setCollapsed(document.documentElement.hasAttribute(COLLAPSED_ATTRIBUTE));
  }, []);

  const toggle = () => {
    const next = !collapsed;
    document.documentElement.toggleAttribute(COLLAPSED_ATTRIBUTE, next);
    setCollapsed(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, String(next));
    } catch {
      // The current page still toggles when storage is unavailable.
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-expanded={!collapsed}
      aria-label={collapsed ? '展开右侧目录' : '收起右侧目录'}
      title={collapsed ? '展开右侧目录' : '收起右侧目录'}
      className="hidden h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[var(--vz-border)] bg-[var(--vz-surface)] text-[var(--vz-ink-muted)] transition-all hover:border-[var(--vz-accent-border)] hover:text-[var(--vz-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--vz-accent-bg)] min-[72rem]:inline-flex"
    >
      {collapsed ? <PanelRightOpen className="h-4 w-4" /> : <PanelRightClose className="h-4 w-4" />}
    </button>
  );
};

export default RightSidebarToggle;
