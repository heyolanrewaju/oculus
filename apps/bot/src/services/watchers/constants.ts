import type { NewTokenEvent } from "../coingecko/ws";

export type SupportedTrackerEvent = "dex_new" | "launchpad_graduated";

export const SUPPORTED_EVENTS: Array<SupportedTrackerEvent> = ["dex_new", "launchpad_graduated"];

export const DEFAULT_TRACKER_EVENTS: SupportedTrackerEvent[] = ["dex_new"];

export const MAX_TRACKED_CHAINS = 2;

const LEGACY_EVENT_MAP: Record<string, SupportedTrackerEvent> = {
  dex: "dex_new",
  graduated: "launchpad_graduated",
};

export function normalizeTrackerEvents(events: string[]): SupportedTrackerEvent[] {
  const result = new Set<SupportedTrackerEvent>();

  for (const event of events) {
    const mapped = LEGACY_EVENT_MAP[event] ?? event;
    if (SUPPORTED_EVENTS.includes(mapped as SupportedTrackerEvent)) {
      result.add(mapped as SupportedTrackerEvent);
    }
  }

  return [...result];
}

export const EVENT_TITLES: Partial<Record<NewTokenEvent, string>> = {
  launchpad_graduated: "🎓 Graduated to DEX",
  dex_new: "🆕 New Token on DEX",
};

export function isSupportedEvent(event: string): event is SupportedTrackerEvent {
  return SUPPORTED_EVENTS.includes(event as SupportedTrackerEvent);
}
