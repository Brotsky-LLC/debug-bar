import type { ComponentType, ReactNode } from "react";

/** What a panel's `visible` check can look at. */
export interface DebugBarPanelContext {
  /** The host's environment name, e.g. "development", "preview" or "production". */
  env?: string;
  /** Anything else the host passes through `context` on `<DebugBar>`. */
  [key: string]: unknown;
}

/** One tab of the debug bar. */
export interface DebugBarPanel {
  /** Stable id, used as the tab value and React key. */
  id: string;
  /** Tab label. */
  title: string;
  /** Renders the panel body. Only the active panel renders. */
  render: () => ReactNode;
  /** Hide the panel when this returns false. Defaults to always visible. */
  visible?: (context: DebugBarPanelContext) => boolean;
}

/** Props passed to a custom tab button (see `components.TabButton`). */
export interface DebugBarTabButtonProps {
  panel: DebugBarPanel;
  selected: boolean;
  onSelect: () => void;
  /** Spread these onto the button for correct tab semantics. */
  buttonProps: {
    id: string;
    role: "tab";
    "aria-selected": boolean;
    "aria-controls": string;
    tabIndex: number;
    onKeyDown: (event: { key: string; preventDefault: () => void }) => void;
  };
}

/** Optional components that let the bar render with the host's design system. */
export interface DebugBarComponents {
  TabButton?: ComponentType<DebugBarTabButtonProps>;
  CloseButton?: ComponentType<{ onClick: () => void; "aria-label": string }>;
}

/** Optional extra class names for each part of the bar. */
export interface DebugBarClassNames {
  root?: string;
  header?: string;
  tabs?: string;
  panel?: string;
}
