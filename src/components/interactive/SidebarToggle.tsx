import React, { useEffect, useState } from 'react';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';

const COLLAPSED_ATTRIBUTE = 'data-sidebar-collapsed';
const STORAGE_KEY = 'docs-site-sidebar-collapsed';

export const SidebarToggle: React.FC = () => {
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
      aria-controls="starlight__sidebar"
      aria-expanded={!collapsed}
      aria-label={collapsed ? '展开左侧导航' : '收起左侧导航'}
      title={collapsed ? '展开左侧导航' : '收起左侧导航'}
      className="hidden h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[var(--vz-border)] bg-[var(--vz-surface)] text-[var(--vz-ink-muted)] transition-all hover:border-[var(--vz-accent-border)] hover:text-[var(--vz-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--vz-accent-bg)] min-[50rem]:inline-flex"
    >
      {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
    </button>
  );
};

export default SidebarToggle;
