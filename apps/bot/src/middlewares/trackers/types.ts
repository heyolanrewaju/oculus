import { BotContext } from "@/context";

type Step = "idle" | "empty" | "choose" | "list" | "create" | "update";

export interface Session {
  step: Step;
  network?: string | undefined;
  trackerId?: number | undefined;
}

export interface Context extends BotContext { }
