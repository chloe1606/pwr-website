import { draftMode } from "next/headers";
import { getPreviewClient } from "@/sanity/lib/preview";

export async function GET(request: Request) {
  if (!(await draftMode()).isEnabled) return new Response("Draft preview is not enabled.", { status: 401 });
  const client = getPreviewClient();
  const encoder = new TextEncoder();
  let subscription: { unsubscribe(): void } | undefined;
  let closed = false;
  let cleanup = () => {};
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const close = () => {
        if (closed) return;
        cleanup();
        controller.close();
      };
      cleanup = () => {
        closed = true;
        subscription?.unsubscribe();
        request.signal.removeEventListener("abort", close);
      };
      request.signal.addEventListener("abort", close);
      if (request.signal.aborted) { close(); return; }
      controller.enqueue(encoder.encode(": connected\n\n"));
      subscription = client.live.events({ includeDrafts: true }).subscribe({
        next(event) {
          if (!closed && ["message", "restart", "reconnect"].includes(event.type)) {
            controller.enqueue(encoder.encode("data: change\n\n"));
          }
        },
        error(error: unknown) {
          console.error("Draft preview connection failed:", error instanceof Error ? error.message : "Unknown error");
          if (!closed) controller.enqueue(encoder.encode("event: error\ndata: unavailable\n\n"));
          close();
        },
        complete: close,
      });
      if (closed) subscription.unsubscribe();
    },
    cancel() { cleanup(); },
  });
  return new Response(stream, { headers: {
    "Content-Type": "text/event-stream",
    "Cache-Control": "private, no-store, no-transform",
    "X-Accel-Buffering": "no",
  } });
}
