import { useEffect, useMemo, useState } from "react";
import AgentCard from "../components/fintech/AgentCard.jsx";
import CreditPipeline from "../components/fintech/CreditPipeline.jsx";
import OperationSummary from "../components/fintech/OperationSummary.jsx";
import {
  askFintechAssistant,
  clearLeadLocal,
  getApiBaseUrl,
  getChatHistory,
  getLeadLocal,
  getPipelineState,
  saveChatHistory,
  savePipelineState
} from "../lib/fintechApi.js";

export default function FintechConsole({ navigate }) {
  const [lead, setLead] = useState(null);
  const [pipeline, setPipeline] = useState(getPipelineState());
  const [messages, setMessages] = useState(getChatHistory());
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);

  useEffect(() => {
    setLead(getLeadLocal());
  }, []);

  const apiBase = getApiBaseUrl();

  const readiness = useMemo(() => {
    const checks = [
      Boolean(lead?.name),
      Boolean(lead?.email),
      Boolean(lead?.phone),
      Boolean(lead?.amount),
      Boolean(lead?.consent)
    ];
    const done = checks.filter(Boolean).length;
    return Math.round((done / checks.length) * 100);
  }, [lead]);

  function updateStatus(status) {
    const next = savePipelineState({ status });
    setPipeline(next);
  }

  async function sendMessage(event) {
    event?.preventDefault?.();
    const text = input.trim();
    if (!text || thinking) return;

    const nextMessages = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    saveChatHistory(nextMessages);
    setInput("");
    setThinking(true);

    let assistantText = "";
    const pending = [...nextMessages, { role: "assistant", content: "" }];
    setMessages(pending);

    const finalText = await askFintechAssistant(text, {
      onToken: (token) => {
        assistantText += token;
        setMessages([...nextMessages, { role: "assistant", content: assistantText }]);
      }
    });

    const completed = [...nextMessages, { role: "assistant", content: assistantText || finalText }];
    setMessages(completed);
    saveChatHistory(completed);
    setThinking(false);
  }

  function resetOperation() {
    clearLeadLocal();
    setLead(null);
    setPipeline(getPipelineState());
    setMessages(getChatHistory());
    navigate("/fintech/onboarding");
  }

  return (
    <main className="page-shell console-shell">
      <header className="topbar">
        <button className="brand" type="button" onClick={() => navigate("/fintech")}>
          <span className="brand-mark">F</span>
          <span>
            <strong>Console Fintegra</strong>
            <small>{apiBase ? "API conectada por env" : "Modo local/fallback"}</small>
          </span>
        </button>

        <nav className="topbar-actions">
          <button className="ghost-button" type="button" onClick={() => navigate("/fintech/onboarding")}>
            Novo lead
          </button>
          <button className="secondary-button" type="button" onClick={resetOperation}>
            Reiniciar operação
          </button>
        </nav>
      </header>

      <section className="console-grid">
        <div className="console-main">
          <OperationSummary lead={lead} pipeline={pipeline} />

          <section className="panel">
            <div className="section-heading">
              <p>Qualificação</p>
              <h2>Prontidão da pré-análise</h2>
            </div>
            <div className="progress">
              <span style={{ width: `${readiness}%` }} />
            </div>
            <p className="muted">{readiness}% dos dados mínimos preenchidos.</p>
          </section>

          <CreditPipeline value={pipeline.status} onChange={updateStatus} />

          <section className="agents-grid compact-agents">
            <AgentCard
              title="Originação"
              description="Organiza a entrada do lead e próximos dados necessários."
              status={lead ? "Ativo" : "Aguardando lead"}
              accent="blue"
            />
            <AgentCard
              title="Risco"
              description="Apoia leitura preliminar de perfil, garantia e documentação."
              status="Prévia"
              accent="green"
            />
            <AgentCard
              title="Estruturação"
              description="Prepara alternativas para parceiros financeiros."
              status="Pronto"
              accent="gold"
            />
          </section>
        </div>

        <aside className="chat-panel">
          <div className="section-heading">
            <p>Agente operacional</p>
            <h2>Chat da operação</h2>
          </div>

          <div className="chat-messages">
            {messages.map((message, index) => (
              <div key={`${message.role}-${index}`} className={`chat-bubble ${message.role}`}>
                {message.content || (thinking && index === messages.length - 1 ? "Analisando..." : "")}
              </div>
            ))}
          </div>

          <form className="chat-input" onSubmit={sendMessage}>
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Pergunte sobre documentos, risco ou próximo passo..."
            />
            <button className="primary-button" type="submit" disabled={!input.trim() || thinking}>
              Enviar
            </button>
          </form>
        </aside>
      </section>
    </main>
  );
}
