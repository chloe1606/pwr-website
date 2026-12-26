import "server-only";
import { client } from "./client";

export function getPreviewClient() {
  const token = process.env.SANITY_API_READ_TOKEN;
  if (!token) throw new Error("Draft preview requires the server-only SANITY_API_READ_TOKEN.");
  return client.withConfig({ token, useCdn: false, perspective: "drafts", stega: false });
}
