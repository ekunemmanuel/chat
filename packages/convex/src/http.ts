import { httpRouter } from "convex/server";
import { handleStreamWebhook } from "./stream_webhooks";
import { auth } from "./auth";

const http = httpRouter();

/**
 * Handle incoming events from Stream Chat.
 * Configuration:
 * 1. Go to Stream Dashboard -> Chat -> Webhook Control.
 * 2. URL: https://<your-convex-deployment>.convex.site/stream-webhook
 */
http.route({
  path: "/stream",
  method: "POST",
  handler: handleStreamWebhook,
});

auth.addHttpRoutes(http);
export default http;
