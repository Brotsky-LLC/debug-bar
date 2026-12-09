import { describe, expect, test } from "bun:test";
import {
  applyBodyPadding,
  clampHeight,
  clearBodyPadding,
  defaultHeight,
  definePanel,
  formatShortcut,
  getVisiblePanels,
  matchesShortcut,
  parseStoredHeight,
  resolveActivePanelId,
} from "../src";

const key = (k: string, mods: Partial<Record<"ctrlKey" | "shiftKey" | "altKey" | "metaKey", boolean>> = {}) => ({
  key: k,
  ctrlKey: false,
  shiftKey: false,
  altKey: false,
  metaKey: false,
  ...mods,
});

describe("height", () => {
  test("clamps between 200px and 90% of the window", () => {
    expect(clampHeight(50, 1000)).toBe(200);
    expect(clampHeight(950, 1000)).toBe(900);
    expect(clampHeight(412.4, 1000)).toBe(412);
    expect(defaultHeight(1000)).toBe(400);
  });

  test("parses stored heights", () => {
    expect(parseStoredHeight(null)).toBeNull();
    expect(parseStoredHeight("abc")).toBeNull();
    expect(parseStoredHeight("320")).toBe(320);
  });
});

describe("panels", () => {
  const a = definePanel({ id: "a", title: "A", render: () => null });
  const b = definePanel({ id: "b", title: "B", render: () => null, visible: (ctx) => ctx.env !== "production" });

  test("filters by each panel's visible check", () => {
    expect(getVisiblePanels([a, b], { env: "production" }).map((p) => p.id)).toEqual(["a"]);
    expect(getVisiblePanels([a, b], { env: "preview" }).map((p) => p.id)).toEqual(["a", "b"]);
  });

  test("falls back to the first visible panel", () => {
    expect(resolveActivePanelId([a, b], "b")).toBe("b");
    expect(resolveActivePanelId([a], "b")).toBe("a");
    expect(resolveActivePanelId([], "b")).toBeNull();
  });
});

describe("shortcut", () => {
  test("matches modifiers exactly", () => {
    expect(matchesShortcut(key("D", { ctrlKey: true, shiftKey: true }), "ctrl+shift+d")).toBe(true);
    expect(matchesShortcut(key("d", { ctrlKey: true }), "ctrl+shift+d")).toBe(false);
    expect(matchesShortcut(key("k", { metaKey: true }), "cmd+k")).toBe(true);
    expect(matchesShortcut(key("d", { ctrlKey: true, shiftKey: true, altKey: true }), "ctrl+shift+d")).toBe(false);
  });

  test("formats a label", () => {
    expect(formatShortcut("ctrl+shift+d")).toBe("Ctrl+Shift+D");
  });
});

describe("body padding", () => {
  test("applies and clears", () => {
    applyBodyPadding(280);
    expect(document.body.style.paddingBottom).toBe("280px");
    clearBodyPadding();
    expect(document.body.style.paddingBottom).toBe("");
  });
});
