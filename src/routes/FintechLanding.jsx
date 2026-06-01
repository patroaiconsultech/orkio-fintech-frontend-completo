import { getBrandName } from "../lib/fintechApi.js";
import AgentCard from "../components/fintech/AgentCard.jsx";

export default function FintechLanding({ navigate }) {
  const brand = getBrandName();

  return (
    <main className="page-shell">
      <header className="topbar">
        <button className="brand" type="button" onClick={() => navigate("/fintech")}>
          <span className="brand-mark">F</span>
          <span>
            <strong>{brand}</strong>
            <small>Powered by PatroAI / Orkio</small>
          </span>
        </button>

        <nav className="topbar-actions">
          <button className="ghost-button" type="button" onClick={() => navigate("/fintech/app")}>
            Console
          </button>
          <button className="primary-button" type="button" onClick={() => navigate("/fintech/onboarding")}>
            Iniciar pré-análise
          </button>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Crédito estruturado com IA aplicada</p>
          <h1>Originação, análise e estruturação de crédito em uma jornada clara.</h1>
          <p className="hero-text">
            Uma vertical fintech para transformar leads em operações qualificadas, conectando clientes,
            operadores e instituições financeiras com governança, compliance e agentes inteligentes.
          </p>

          <div className="hero-actions">
            <button className="primary-button large" type="button" onClick={() => navigate("/fintech/onboarding")}>
              Criar operação
            </button>
            <button className="secondary-button large" type="button" onClick={() => navigate("/fintech/app")}>
              Ver console MVP
            </button>
          </div>
        </div>

        <aside className="hero-card">
          <span className="card-kicker">Esteira MVP</span>
          <h2>Do lead ao parceiro financeiro</h2>
          <ul className="check-list">
            <li>Pré-análise com dados essenciais.</li>
            <li>Pipeline visual da operação.</li>
            <li>Agentes para originação, risco e estruturação.</li>
            <li>Fallback local para não travar o fluxo.</li>
          </ul>
        </aside>
      </section>

      <section className="metric-grid" aria-label="Indicadores de proposta">
        <div className="metric-card">
          <strong>4</strong>
          <span>agentes funcionais</span>
        </div>
        <div className="metric-card">
          <strong>8</strong>
          <span>etapas de pipeline</span>
        </div>
        <div className="metric-card">
          <strong>MVP</strong>
          <span>pronto para validação</span>
        </div>
      </section>

      <section className="agents-grid">
        <AgentCard
          title="Agente de Originação"
          description="Coleta dados, qualifica intenção e organiza a entrada da operação."
          accent="blue"
        />
        <AgentCard
          title="Agente de Risco"
          description="Apoia leitura preliminar de capacidade, garantia e consistência documental."
          accent="green"
        />
        <AgentCard
          title="Agente de Estruturação"
          description="Sugere caminhos para home equity, crédito estruturado e parceiros."
          accent="gold"
        />
        <AgentCard
          title="Agente de Relacionamento"
          description="Acompanha a jornada e orienta próximos passos com clareza."
          accent="purple"
        />
      </section>
    </main>
  );
}
