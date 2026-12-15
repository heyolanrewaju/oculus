import { Base } from "./base";

export type NewTokenEvent = "launchpad_new" | "launchpad_graduated" | "dex_new";

export interface NewTokenUpdate {
  c: string;
  ty: NewTokenEvent;
  n: string;
  ta: string;
  tn: string | null;
  tsy: string | null;
  pa: string | null;
  fpa: string | null;
  t: number;
}

const EVENT_TYPES: Array<NewTokenEvent> = ["launchpad_new", "launchpad_graduated", "dex_new"];

export class Tokens extends Base<NewTokenUpdate> {
  private static instance: Tokens;

  constructor() {
    super("OnchainNewToken");
  }

  static getInstance() {
    return (Tokens.instance ??= new Tokens());
  }

  getNewToken(
    networks: Array<string>,
    onUpdate: (update: NewTokenUpdate) => void,
    eventTypes: Array<NewTokenEvent> = EVENT_TYPES,
  ) {
    return this.subscribe(
      { network_ids: networks, event_types: eventTypes, action: "set_filter" },
      onUpdate,
    );
  }
}

export const tokens = Tokens.getInstance();
