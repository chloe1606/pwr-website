import { draftMode } from "next/headers";
import { VisualEditing } from "next-sanity/visual-editing";
import { SanityLive, revalidateSanityTags } from "@/sanity/lib/live";
import { LiveDraftPreview } from "./LiveDraftPreview";

export async function PreviewMode() {
  return (await draftMode()).isEnabled
    ? <><LiveDraftPreview /><VisualEditing /></>
    : <SanityLive includeDrafts={false} action={revalidateSanityTags} />;
}
