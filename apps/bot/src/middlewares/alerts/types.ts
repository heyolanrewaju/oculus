import { BotContext } from "@/context";

type Step = "idle" | "empty" | "choose" | "list" | "create" | "update";

export interface Session {
  step: Step;
  chainId?: number | undefined;
  alertId?: number | undefined;
  promptId?: number | undefined;
  field?: "minimum" | "maximum";
  listMessageId?: number | undefined;
}

export interface Context extends BotContext { }
