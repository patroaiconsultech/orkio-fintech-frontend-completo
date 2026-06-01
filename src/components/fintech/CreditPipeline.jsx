const steps = [
  { id: "new", label: "Novo lead" },
  { id: "pre_analysis", label: "Pré-análise" },
  { id: "documents", label: "Documentos" },
  { id: "risk", label: "Risco" },
  { id: "structuring", label: "Estruturação" },
  { id: "partner", label: "Parceiro" },
  { id: "negotiation", label: "Negociação" },
  { id: "done", label: "Concluído" }
];

export default function CreditPipeline({ value = "new", onChange }) {
  const currentIndex = Math.max(0, steps.findIndex((step) => step.id === value));

  return (
    <section className="panel">
      <div className="section-heading">
        <p>Esteira operacional</p>
        <h2>Pipeline da operação</h2>
      </div>

      <div className="pipeline">
        {steps.map((step, index) => {
          const active = index <= currentIndex;
          const current = step.id === value;

          return (
            <button
              key={step.id}
              className={`pipeline-step ${active ? "is-active" : ""} ${current ? "is-current" : ""}`}
              onClick={() => onChange?.(step.id)}
              type="button"
            >
              <span className="pipeline-step__dot">{index + 1}</span>
              <span>{step.label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
