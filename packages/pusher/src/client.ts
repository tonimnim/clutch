import PusherClient from "pusher-js";

let pusherClientInstance: PusherClient | null = null;

/**
 * Client-side Pusher instance (singleton).
 * Used in React components to subscribe to channels.
 */
export function getPusherClient(): PusherClient {
  if (!pusherClientInstance) {
    pusherClientInstance = new PusherClient(
      process.env.NEXT_PUBLIC_PUSHER_KEY!,
      {
        cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
      }
    );
  }
  return pusherClientInstance;
}
