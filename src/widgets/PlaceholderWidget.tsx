/** Empty tile for a source that isn't connected yet. Replace with a real widget per source. */
export function PlaceholderWidget({ title, hint }: { title: string; hint: string }) {
  return (
    <section className="tile placeholder" aria-label={title}>
      <h2>{title}</h2>
      <p className="muted">{hint}</p>
    </section>
  );
}
