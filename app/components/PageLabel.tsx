import { getSiteDetails } from "@/app/site-details";

export async function PageLabel({ text, article = false }: { text?: string | null; article?: boolean }) {
  const site = await getSiteDetails();
  return <p className="eyebrow">{text?.trim() || (article ? site.articleLabel : site.pageLabel)}</p>;
}
