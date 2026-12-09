import type { DebugBarPanel, DebugBarPanelContext } from "./types";

/** The panels whose `visible` check passes, in the order given. */
export const getVisiblePanels = (
  panels: readonly DebugBarPanel[],
  context: DebugBarPanelContext
): DebugBarPanel[] => panels.filter((panel) => panel.visible?.(context) ?? true);

/**
 * The id of the tab to show: the requested one when it is still visible,
 * otherwise the first visible panel, otherwise null.
 */
export const resolveActivePanelId = (
  visible: readonly DebugBarPanel[],
  requested: string | null
): string | null => {
  if (requested && visible.some((panel) => panel.id === requested)) return requested;
  return visible[0]?.id ?? null;
};
