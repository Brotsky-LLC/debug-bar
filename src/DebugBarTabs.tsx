import { useId } from "react";
import type { DebugBarComponents, DebugBarPanel, DebugBarTabButtonProps } from "./types";

const cn = (...classes: Array<string | false | null | undefined>): string =>
  classes.filter(Boolean).join(" ");

const DefaultTabButton = ({ panel, selected, onSelect, buttonProps }: DebugBarTabButtonProps) => (
  <button
    type="button"
    {...buttonProps}
    onClick={onSelect}
    className={cn(
      "whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium",
      selected ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
    )}
  >
    {panel.title}
  </button>
);

export interface DebugBarTabsProps {
  panels: DebugBarPanel[];
  activeId: string | null;
  onSelect: (id: string) => void;
  components?: DebugBarComponents;
  className?: string;
  panelClassName?: string;
}

/** Tab strip plus the active panel, with arrow-key navigation between tabs. */
export const DebugBarTabs = ({
  panels,
  activeId,
  onSelect,
  components,
  className,
  panelClassName,
}: DebugBarTabsProps) => {
  const baseId = useId();
  const TabButton = components?.TabButton ?? DefaultTabButton;
  const active = panels.find((panel) => panel.id === activeId) ?? null;
  const tabId = (id: string) => `${baseId}-tab-${id}`;
  const panelId = (id: string) => `${baseId}-panel-${id}`;

  const focusTab = (index: number) => {
    const next = panels[(index + panels.length) % panels.length];
    if (!next) return;
    onSelect(next.id);
    if (typeof document !== "undefined") document.getElementById(tabId(next.id))?.focus();
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div
        role="tablist"
        aria-label="Debug tools"
        className={cn("flex gap-1 overflow-x-auto rounded-lg bg-muted p-1", className)}
      >
        {panels.map((panel, index) => {
          const selected = panel.id === active?.id;
          return (
            <TabButton
              key={panel.id}
              panel={panel}
              selected={selected}
              onSelect={() => onSelect(panel.id)}
              buttonProps={{
                id: tabId(panel.id),
                role: "tab",
                "aria-selected": selected,
                "aria-controls": panelId(panel.id),
                tabIndex: selected ? 0 : -1,
                onKeyDown: (event) => {
                  if (event.key === "ArrowRight") {
                    event.preventDefault();
                    focusTab(index + 1);
                  } else if (event.key === "ArrowLeft") {
                    event.preventDefault();
                    focusTab(index - 1);
                  } else if (event.key === "Home") {
                    event.preventDefault();
                    focusTab(0);
                  } else if (event.key === "End") {
                    event.preventDefault();
                    focusTab(panels.length - 1);
                  }
                },
              }}
            />
          );
        })}
      </div>
      {active && (
        <div
          role="tabpanel"
          id={panelId(active.id)}
          aria-labelledby={tabId(active.id)}
          className={cn("min-h-0 flex-1", panelClassName)}
        >
          {active.render()}
        </div>
      )}
    </div>
  );
};
