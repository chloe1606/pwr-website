import { defineEnableDraftMode } from "next-sanity/draft-mode";
import { getPreviewClient } from "@/sanity/lib/preview";

export async function GET(request: Request) {
  return defineEnableDraftMode({ client: getPreviewClient(), secureDevMode: true }).GET(request);
}
