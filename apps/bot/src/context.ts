import type { Context, SessionFlavor } from "grammy";
import type { Session as AlertsSession } from "@/middlewares/alerts/types";
import type { Session as TrackersSession } from "@/middlewares/trackers/types";

export type RootSession = {
  alerts: AlertsSession;
  trackers: TrackersSession;
};

export interface BotContext extends Context, SessionFlavor<RootSession> {
  user: {
    id: number;
    isMuted?: boolean;
  };
}
