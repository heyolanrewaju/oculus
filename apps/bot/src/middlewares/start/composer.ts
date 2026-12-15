import { BotContext } from "@/context";
import { Composer } from "grammy";
// import { open } from "./views";

interface StartContext extends BotContext { }

const start = new Composer<StartContext>();

export default start;
