export default function SectionTitle({ number, label, children }: {
  number: string; label: string; children: React.ReactNode;
}) {
  return (
    <header className="chapter-heading">
      <p><span>{number}</span>{label}</p>
      <h2>{children}<em aria-hidden="true">.</em></h2>
    </header>
  );
}
