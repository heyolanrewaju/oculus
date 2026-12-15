import WebSocket from "ws";
import { env, logger } from "@oculus/shared";

const URL = "wss://stream.coingecko.com/v1";

function summarizeError(err: unknown) {
  const error = err as {
    code?: string | number;
    message?: string;
    aggregateErrors?: Array<{
      code?: string | number;
      message?: string;
      address?: string;
      port?: number;
    }>;
  };

  if (Array.isArray(error.aggregateErrors)) {
    const attempts = new Set<string>();
    for (const inner of error.aggregateErrors) {
      if (inner.address != null) {
        attempts.add(`${inner.code ?? "ERR"} ${String(inner.address)}:${inner.port ?? ""}`);
      } else {
        attempts.add(`${inner.code ?? "ERR"} ${inner.message ?? ""}`.trim());
      }
    }
    return { code: error.code, attempts: [...attempts] };
  }

  return { code: error.code, message: error.message };
}

export abstract class Base<TUpdate> {
  protected constructor(private readonly channel: string) {}

  protected subscribe(
    data: Record<string, unknown>,
    onUpdate: (update: TUpdate) => void,
  ): () => void {
    const identifier = JSON.stringify({ channel: this.channel });
    const payload = JSON.stringify({
      command: "message",
      identifier,
      data: JSON.stringify(data),
    });

    let socket: WebSocket | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let retries = 0;
    let stopped = false;

    const connect = () => {
      socket = new WebSocket(URL, {
        headers: { "x-cg-pro-api-key": env.COINGECKO_PRO_API_KEY },
      });

      socket.on("open", () => {
        retries = 0;
        socket?.send(JSON.stringify({ command: "subscribe", identifier }));
      });

      socket.on("message", (raw) => {
        const text = Array.isArray(raw)
          ? Buffer.concat(raw).toString()
          : raw instanceof ArrayBuffer
            ? Buffer.from(raw).toString()
            : raw.toString();
        let message: Record<string, unknown>;
        try {
          message = JSON.parse(text);
        } catch (err) {
          logger.error({ err, channel: this.channel }, "coingecko ws invalid message");
          return;
        }

        if (message.type === "confirm_subscription") {
          socket?.send(payload);
          return;
        }
        if (message.type === "ping") {
          socket?.send(JSON.stringify({ type: "pong", message: message.message }));
          return;
        }
        if (message.type || message.code) return;

        try {
          onUpdate(message as TUpdate);
        } catch (err) {
          logger.error({ err, channel: this.channel }, "coingecko ws handler failed");
        }
      });

      socket.on("error", (err) => {
        if (stopped) return;
        logger[retries === 0 ? "error" : "warn"](
          { channel: this.channel, attempt: retries + 1, ...summarizeError(err) },
          "coingecko ws error",
        );
      });

      socket.on("close", () => {
        if (stopped) return;
        timer = setTimeout(connect, Math.min(1000 * 2 ** retries++, 30_000));
      });
    };

    connect();

    return () => {
      stopped = true;
      clearTimeout(timer);
      socket?.close();
    };
  }
}
