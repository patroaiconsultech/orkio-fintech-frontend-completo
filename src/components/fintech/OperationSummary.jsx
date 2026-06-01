function formatCurrency(value) {
  if (!value) return "Não informado";
  const numeric = Number(String(value).replace(/\D/g, ""));
  if (!numeric) return value;
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0
  }).format(numeric);
}

export default function OperationSummary({ lead, pipeline }) {
  if (!lead) {
    return (
      <section className="panel panel-warning">
        <h2>Nenhuma operação criada</h2>
        <p>Preencha a pré-análise para iniciar a jornada de crédito.</p>
      </section>
    );
  }

  return (
    <section className="panel">
      <div className="section-heading">
        <p>Resumo</p>
        <h2>Operação em análise</h2>
      </div>

      <div className="summary-grid">
        <div>
          <span>Cliente</span>
          <strong>{lead.name || "Não informado"}</strong>
        </div>
        <div>
          <span>Perfil</span>
          <strong>{lead.profile || "Não informado"}</strong>
        </div>
        <div>
          <span>Produto</span>
          <strong>{lead.product || "Não informado"}</strong>
        </div>
        <div>
          <span>Valor</span>
          <strong>{formatCurrency(lead.amount)}</strong>
        </div>
        <div>
          <span>Garantia</span>
          <strong>{lead.collateral || "Não informado"}</strong>
        </div>
        <div>
          <span>Status</span>
          <strong>{pipeline?.status || "new"}</strong>
        </div>
      </div>
    </section>
  );
}
