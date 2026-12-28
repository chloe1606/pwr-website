import { draftMode } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return new Response("Preview can only be exited from this website.", { status: 403 });
  }
  (await draftMode()).disable();
  const response = NextResponse.redirect(new URL("/", request.url), 303);
  response.headers.set("Cache-Control", "no-store");
  return response;
}
