import { httpAction } from "./_generated/server";

/**
 * Handle incoming webhooks from Stream Chat.
 * We verify the signature to ensure only Stream can trigger this action.
 */
export const handleStreamWebhook = httpAction(async (ctx, request) => {
  const signature = request.headers.get("x-signature");
  if (!signature) {
    return new Response("Missing signature", { status: 401 });
  }

  const secret = process.env.STREAM_SECRET_KEY;
  if (!secret) {
    console.error("STREAM_SECRET_KEY not set in Convex environment variables");
    return new Response("Internal server error", { status: 500 });
  }

  // Get raw body for signature verification
  const rawBody = await request.text();

  // Verify the signature
  const isValid = await verifyStreamSignature(rawBody, signature, secret);
  if (!isValid) {
    console.warn("Invalid Stream webhook signature received");
    return new Response("Invalid signature", { status: 403 });
  }

  const event = JSON.parse(rawBody);
  console.log("Stream Webhook Event Received:", event.type);

  // Handle different event types
  switch (event.type) {
    case "message.new":
      console.log(`New message from ${event.user.id}: ${event.message.text}`);
      // Add logic here (e.g., push notifications, syncing data)
      break;

    case "user.presence.changed":
      console.log(`User ${event.user.id} presence changed: ${event.user.online}`);
      break;

    default:
      // console.log("Unhandled Stream event type:", event.type);
      break;
  }

  return new Response("OK", { status: 200 });
});

/**
 * Helper to verify HMAC-SHA256 signature from Stream.
 */
async function verifyStreamSignature(body: string, signature: string, secret: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const keyData = encoder.encode(secret);
  const data = encoder.encode(body);

  const key = await crypto.subtle.importKey(
    "raw",
    keyData,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signatureBuffer = hexToBytes(signature);
  const hmac = await crypto.subtle.sign("HMAC", key, data);
  
  return compareBuffers(new Uint8Array(hmac), signatureBuffer);
}

/**
 * Convert hex string to Uint8Array.
 */
function hexToBytes(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.substr(i, 2), 16);
  }
  return bytes;
}

/**
 * Constant-time comparison of two Uint8Arrays to prevent timing attacks.
 */
function compareBuffers(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a[i] ^ b[i];
  }
  return result === 0;
}
