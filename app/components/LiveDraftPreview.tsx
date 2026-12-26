"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useIsPresentationTool } from "next-sanity/hooks";

export function LiveDraftPreview() {
  const router = useRouter();
  const isPresentationTool = useIsPresentationTool();
  const [disconnected, setDisconnected] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [exitError, setExitError] = useState(false);
  async function exitPreview() {
    setExiting(true);
    setExitError(false);
    try {
      const response = await fetch("/api/draft-mode/disable", { method: "POST" });
      if (!response.ok) throw new Error(`Exit preview returned HTTP ${response.status}.`);
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- Discard cached draft layouts after clearing the preview cookie.
      window.location.assign("/");
    } catch (error) {
      console.error("Could not exit draft preview:", error instanceof Error ? error.message : "Unknown error");
      setExitError(true);
      setExiting(false);
    }
  }
  useEffect(() => {
    const source = new EventSource("/api/draft-mode/live");
    let refresh: ReturnType<typeof setTimeout> | undefined;
    source.onopen = () => setDisconnected(false);
    source.onmessage = () => {
      clearTimeout(refresh);
      refresh = setTimeout(() => router.refresh(), 250);
    };
    source.onerror = () => setDisconnected(true);
    return () => { clearTimeout(refresh); source.close(); };
  }, [router]);
  return (
    <aside className="draft-preview-bar" aria-label="Draft preview">
      <span>Draft preview — unpublished content</span>
      {disconnected && <span role="status">Live updates disconnected. Retrying…</span>}
      {exitError && <span role="alert">Could not exit preview. Please try again.</span>}
      <button type="button" onClick={() => router.refresh()}>Refresh preview</button>
      {isPresentationTool === false && (
        <button type="button" onClick={exitPreview} disabled={exiting}>{exiting ? "Exiting…" : "Exit preview"}</button>
      )}
    </aside>
  );
}
