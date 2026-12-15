export function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function isEnabledTokenTracker(tracker: { isEnabled: boolean; type: string }) {
  return tracker.isEnabled && tracker.type === "tokens";
}
