export function SearchForm({ id, className = "", defaultValue = "" }: {
  id: string;
  className?: string;
  defaultValue?: string;
}) {
  return (
    <form action="/search" method="get" role="search" className={`search-form ${className}`}>
      <label className="search-label" htmlFor={id}>Search the website</label>
      <input id={id} type="search" name="q" placeholder="Search..." defaultValue={defaultValue} maxLength={120} required />
      <button type="submit" aria-label="Search">
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m16 16 4 4" />
        </svg>
      </button>
    </form>
  );
}
