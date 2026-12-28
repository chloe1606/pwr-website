import Link from "next/link";

export function CardLink({ href, title, label = "Open" }: { href: string; title: string; label?: string }) {
  return <Link className="card-link" href={href} aria-label={`${label}: ${title}`} />;
}
