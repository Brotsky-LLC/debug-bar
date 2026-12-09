/** Pads the bottom of the page so the bar never covers content. */
export const applyBodyPadding = (heightPx: number): void => {
  if (typeof document === "undefined") return;
  document.body.style.paddingBottom = `${heightPx}px`;
};

/** Removes the padding added by {@link applyBodyPadding}. */
export const clearBodyPadding = (): void => {
  if (typeof document === "undefined") return;
  document.body.style.removeProperty("padding-bottom");
};
