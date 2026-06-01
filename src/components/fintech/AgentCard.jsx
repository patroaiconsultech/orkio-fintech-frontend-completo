export default function AgentCard({ title, description, status = "Pronto", accent = "blue" }) {
  return (
    <article className={`agent-card accent-${accent}`}>
      <div className="agent-card__top">
        <span className="agent-card__status">{status}</span>
        <span className="agent-card__pulse" aria-hidden="true" />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
    </article>
  );
}
