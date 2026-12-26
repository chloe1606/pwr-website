import { sanityFetch } from "@/sanity/lib/live";
import { clubContactsQuery } from "@/sanity/lib/queries";

function emailHref(email: string, subject?: string) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("A published club contact has an invalid email address.");
  return `mailto:${encodeURIComponent(email)}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;
}

export async function getClubContacts() {
  const { data } = await sanityFetch({ query: clubContactsQuery, perspective: "published", stega: false });
  if (!data?.membershipEmail || !data.membershipRole || !data.trialEmailSubject) {
    throw new Error("The published Club contacts document is missing its membership contact or trial-run email subject.");
  }
  return { ...data, membershipHref: emailHref(data.membershipEmail), trialHref: emailHref(data.membershipEmail, data.trialEmailSubject) };
}

export async function MembershipContact() {
  const contacts = await getClubContacts();
  return <a href={contacts.membershipHref} aria-label={`${contacts.membershipRole}: ${contacts.membershipEmail}`}>{contacts.membershipEmail}</a>;
}

export async function FooterContacts() {
  const contacts = await getClubContacts();
  return (
    <>
      <a href={contacts.membershipHref} aria-label={`${contacts.membershipRole}: ${contacts.membershipEmail}`}>{contacts.membershipEmail}</a>
      {contacts.additionalContacts?.map((contact) => (
        <a href={emailHref(contact.email)} key={contact._key}>
          {contact.role}{contact.name ? ` (${contact.name})` : ""}: {contact.email}
        </a>
      ))}
    </>
  );
}
