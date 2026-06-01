import { useMemo, useState } from "react";
import { submitFintechLead } from "../lib/fintechApi.js";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  company: "",
  profile: "Pessoa Jurídica",
  product: "Crédito estruturado",
  amount: "",
  collateral: "",
  purpose: "",
  city: "",
  state: "RS",
  consent: false
};

export default function FintechLeadWizard({ navigate }) {
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState(null);

  const canSubmit = useMemo(() => {
    return form.name.trim() && form.email.trim() && form.phone.trim() && form.amount.trim() && form.consent;
  }, [form]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!canSubmit) return;

    setSaving(true);
    setResult(null);

    const response = await submitFintechLead({
      ...form,
      source: "fintech_onboarding",
      status: "new"
    });

    setResult(response);
    setSaving(false);

    setTimeout(() => navigate("/fintech/app"), 700);
  }

  return (
    <main className="page-shell compact">
      <header className="topbar">
        <button className="brand" type="button" onClick={() => navigate("/fintech")}>
          <span className="brand-mark">F</span>
          <span>
            <strong>Pré-análise</strong>
            <small>Fintegra Capital / PatroAI</small>
          </span>
        </button>

        <button className="ghost-button" type="button" onClick={() => navigate("/fintech")}>
          Voltar
        </button>
      </header>

      <section className="form-layout">
        <div className="form-intro">
          <p className="eyebrow">Onboarding de crédito</p>
          <h1>Crie a operação com os dados mínimos para triagem.</h1>
          <p>
            O objetivo desta etapa é abrir uma pré-análise, sem promessa de aprovação.
            A estruturação completa depende de documentação, validação cadastral e parceiro financeiro.
          </p>
        </div>

        <form className="lead-form" onSubmit={handleSubmit}>
          <div className="field-grid two">
            <label>
              Nome do responsável *
              <input value={form.name} onChange={(event) => update("name", event.target.value)} placeholder="Daniel Graebin" />
            </label>
            <label>
              E-mail *
              <input type="email" value={form.email} onChange={(event) => update("email", event.target.value)} placeholder="voce@empresa.com" />
            </label>
            <label>
              Telefone / WhatsApp *
              <input value={form.phone} onChange={(event) => update("phone", event.target.value)} placeholder="+55 51 ..." />
            </label>
            <label>
              Empresa
              <input value={form.company} onChange={(event) => update("company", event.target.value)} placeholder="Nome da empresa" />
            </label>
            <label>
              Perfil
              <select value={form.profile} onChange={(event) => update("profile", event.target.value)}>
                <option>Pessoa Jurídica</option>
                <option>Pessoa Física</option>
                <option>Operador / Correspondente</option>
                <option>Instituição Financeira</option>
              </select>
            </label>
            <label>
              Produto
              <select value={form.product} onChange={(event) => update("product", event.target.value)}>
                <option>Crédito estruturado</option>
                <option>Home equity</option>
                <option>Capital de giro</option>
                <option>Securitização</option>
                <option>Outro</option>
              </select>
            </label>
            <label>
              Valor solicitado *
              <input value={form.amount} onChange={(event) => update("amount", event.target.value)} placeholder="R$ 500.000" />
            </label>
            <label>
              Garantia
              <input value={form.collateral} onChange={(event) => update("collateral", event.target.value)} placeholder="Imóvel, recebíveis, aval..." />
            </label>
            <label>
              Cidade
              <input value={form.city} onChange={(event) => update("city", event.target.value)} placeholder="Porto Alegre" />
            </label>
            <label>
              UF
              <input value={form.state} onChange={(event) => update("state", event.target.value)} placeholder="RS" maxLength={2} />
            </label>
          </div>

          <label>
            Finalidade da operação
            <textarea
              value={form.purpose}
              onChange={(event) => update("purpose", event.target.value)}
              placeholder="Descreva em poucas linhas o objetivo do crédito."
              rows={4}
            />
          </label>

          <label className="consent">
            <input
              type="checkbox"
              checked={form.consent}
              onChange={(event) => update("consent", event.target.checked)}
            />
            <span>
              Declaro que tenho autorização para compartilhar estes dados para fins de pré-análise e contato comercial.
            </span>
          </label>

          {result?.warning ? <p className="form-warning">{result.warning}</p> : null}
          {result?.ok ? <p className="form-success">Operação criada. Abrindo console...</p> : null}

          <div className="form-actions">
            <button className="secondary-button" type="button" onClick={() => navigate("/fintech")}>
              Cancelar
            </button>
            <button className="primary-button" type="submit" disabled={!canSubmit || saving}>
              {saving ? "Salvando..." : "Criar operação"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
