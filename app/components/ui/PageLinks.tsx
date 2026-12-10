import { ButtonLink } from './Button';

export function PageLinks({ label, page, previous, next }: { label: string; page: number; previous?: string; next?: string }) {
  if (!previous && !next) return null;
  return (
    <nav aria-label={label} className="mt-6 flex flex-wrap items-center justify-center gap-3">
      {previous && <ButtonLink href={previous}>Previous</ButtonLink>}
      <span className="text-sm font-medium text-text-secondary" aria-current="page">Page {page}</span>
      {next && <ButtonLink href={next}>Next</ButtonLink>}
    </nav>
  );
}
