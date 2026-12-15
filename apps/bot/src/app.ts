import { Hono } from "hono"
import { WebSocketServer } from "ws"
import { serve, upgradeWebSocket } from "@hono/node-server"

const app = new Hono()

app.get(
  '/ws',
  upgradeWebSocket(() => ({
    onMessage(event, ws) {
      ws.send(event.data as any)
    },
  }))
)

const wss = new WebSocketServer({ noServer: true })

serve({
  port: 4000,
  fetch: app.fetch,
  websocket: {
    server: wss
  },
})
