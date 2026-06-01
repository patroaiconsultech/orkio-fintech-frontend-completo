const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
const LEAD_KEY = "fintegra.currentLead.v1";
const PIPELINE_KEY = "fintegra.pipelineState.v1";
const CHAT_KEY = "fintegra.chatHistory.v1";

function safeJsonParse(value, fallback) {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export function getApiBaseUrl() {
  return API_BASE_URL;
}

export function getBrandName() {
  return import.meta.env.VITE_FINTECH_BRAND_NAME || "Fintegra Capital";
}

export function saveLeadLocal(lead) {
  const normalized = {
    id: lead.id || `lead_${Date.now()}`,
    createdAt: lead.createdAt || new Date().toISOString(),
    status: lead.status || "new",
    ...lead
  };
  localStorage.setItem(LEAD_KEY, JSON.stringify(normalized));
  return normalized;
}

export function getLeadLocal() {
  return safeJsonParse(localStorage.getItem(LEAD_KEY), null);
}

export function clearLeadLocal() {
  localStorage.removeItem(LEAD_KEY);
  localStorage.removeItem(PIPELINE_KEY);
  localStorage.removeItem(CHAT_KEY);
}

export function getPipelineState() {
  return safeJsonParse(localStorage.getItem(PIPELINE_KEY), {
    status: "new",
    updatedAt: new Date().toISOString()
  });
}

export function savePipelineState(state) {
  const normalized = {
    ...getPipelineState(),
    ...state,
    updatedAt: new Date().toISOString()
  };
  localStorage.setItem(PIPELINE_KEY, JSON.stringify(normalized));
  return normalized;
}

export function getChatHistory() {
  return safeJsonParse(localStorage.getItem(CHAT_KEY), [
    {
      role: "assistant",
      content:
        "Efatà. Estou pronto para estruturar sua operação de crédito com segurança, clareza e governança. Comece me dizendo o objetivo da operação."
    }
  ]);
}

export function saveChatHistory(history) {
  localStorage.setItem(CHAT_KEY, JSON.stringify(history.slice(-40)));
}

async function apiFetch(path, options = {}) {
  if (!API_BASE_URL) {
    throw new Error("VITE_API_BASE_URL não configurada.");
  }

  const token =
    localStorage.getItem("orkio_token") ||
    localStorage.getItem("access_token") ||
    localStorage.getItem("token");

  const headers = {
    "content-type": "application/json",
    ...(options.headers || {})
  };

  if (token) {
    headers.authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers
  });

  const contentType = response.headers.get("content-type") || "";

  if (!response.ok) {
    let details = "";
    try {
      details = contentType.includes("application/json")
        ? JSON.stringify(await response.json())
        : await response.text();
    } catch {
      details = response.statusText;
    }
    throw new Error(`API ${response.status}: ${details || response.statusText}`);
  }

  if (contentType.includes("application/json")) {
    return response.json();
  }

  return response.text();
}

export async function submitFintechLead(lead) {
  const normalized = saveLeadLocal(lead);

  const payload = {
    name: normalized.name,
    email: normalized.email,
    phone: normalized.phone,
    company: normalized.company || normalized.name,
    message: [
      "Lead Fintegra Capital / PatroAI",
      `Perfil: ${normalized.profile}`,
      `Produto: ${normalized.product}`,
      `Valor solicitado: ${normalized.amount}`,
      `Garantia: ${normalized.collateral || "não informada"}`,
      `Finalidade: ${normalized.purpose || "não informada"}`,
      `Cidade/UF: ${normalized.city || ""}/${normalized.state || ""}`
    ].join("\n"),
    source: "fintech_frontend_mvp",
    tenant: import.meta.env.VITE_FINTECH_DEFAULT_TENANT || "public"
  };

  // Tentativas tolerantes: o MVP não pode travar se o endpoint dedicado ainda não existir.
  const attempts = [
    { path: "/api/fintech/leads", payload: normalized },
    { path: "/api/enterprise/leads", payload },
    { path: "/enterprise/leads", payload }
  ];

  let lastError = null;
  for (const attempt of attempts) {
    try {
      const result = await apiFetch(attempt.path, {
        method: "POST",
        body: JSON.stringify(attempt.payload)
      });
      return { ok: true, lead: normalized, remote: result, syncedPath: attempt.path };
    } catch (err) {
      lastError = err;
    }
  }

  return {
    ok: true,
    lead: normalized,
    remote: null,
    localOnly: true,
    warning: lastError?.message || "Lead salvo localmente."
  };
}

function buildPrompt(message, lead, pipeline) {
  const leadSummary = lead
    ? `Lead: ${lead.name || "sem nome"} | ${lead.profile || "perfil não informado"} | ${lead.product || "produto não informado"} | valor ${lead.amount || "não informado"} | garantia ${lead.collateral || "não informada"}`
    : "Lead ainda não preenchido.";

  return [
    "Você é o agente de originação e estruturação da Fintegra Capital / PatroAI.",
    "Atue em português do Brasil, com clareza, prudência e foco operacional.",
    "Não prometa aprovação de crédito. Oriente próximos passos, documentos e riscos.",
    leadSummary,
    `Status da operação: ${pipeline?.status || "new"}.`,
    `Mensagem do usuário: ${message}`
  ].join("\n");
}

export async function askFintechAssistant(message, { onToken } = {}) {
  const lead = getLeadLocal();
  const pipeline = getPipelineState();
  const prompt = buildPrompt(message, lead, pipeline);

  if (!API_BASE_URL) {
    return fallbackAssistant(message, lead, pipeline);
  }

  const token =
    localStorage.getItem("orkio_token") ||
    localStorage.getItem("access_token") ||
    localStorage.getItem("token");

  try {
    const response = await fetch(`${API_BASE_URL}/api/chat/stream`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(token ? { authorization: `Bearer ${token}` } : {})
      },
      body: JSON.stringify({
        message: prompt,
        tenant: import.meta.env.VITE_FINTECH_DEFAULT_TENANT || "public",
        mode: "fintech",
        source: "fintech_frontend_mvp"
      })
    });

    if (!response.ok || !response.body) {
      throw new Error(`Stream indisponível: ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let full = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const parts = buffer.split("\n\n");
      buffer = parts.pop() || "";

      for (const part of parts) {
        const dataLine = part
          .split("\n")
          .find((line) => line.startsWith("data:"));

        if (!dataLine) continue;

        const raw = dataLine.replace(/^data:\s*/, "").trim();
        if (!raw || raw === "[DONE]") continue;

        try {
          const event = JSON.parse(raw);
          const tokenText =
            event.token ||
            event.chunk ||
            event.delta ||
            event.content ||
            event.message ||
            "";

          if (tokenText) {
            full += tokenText;
            onToken?.(tokenText);
          }
        } catch {
          full += raw;
          onToken?.(raw);
        }
      }
    }

    return full || fallbackAssistant(message, lead, pipeline);
  } catch {
    return fallbackAssistant(message, lead, pipeline);
  }
}

export function fallbackAssistant(message, lead, pipeline) {
  const lower = String(message || "").toLowerCase();

  if (!lead) {
    return "Ainda não encontrei um lead salvo. O próximo passo seguro é preencher a pré-análise em /fintech/onboarding para criarmos a operação.";
  }

  if (lower.includes("document") || lower.includes("comprovante") || lower.includes("matrícula")) {
    return "Para avançar com segurança, organize documentos de identificação, comprovante de renda/faturamento, comprovante de endereço, documentos do imóvel ou garantia e autorização para análise cadastral. Não envie dados sensíveis por canais inseguros.";
  }

  if (lower.includes("risco") || lower.includes("score")) {
    return "A análise preliminar deve observar capacidade de pagamento, qualidade da garantia, finalidade do crédito, histórico cadastral e consistência documental. Nesta etapa, o correto é tratar como pré-análise, sem promessa de aprovação.";
  }

  if (lower.includes("status") || lower.includes("andamento")) {
    return `A operação está em status '${pipeline?.status || "new"}'. O próximo passo recomendado é completar os dados essenciais e avançar para documentos.`;
  }

  return `Com base no lead de ${lead.name}, o caminho mínimo é: validar dados cadastrais, confirmar valor e finalidade, qualificar garantia, coletar documentos e só então estruturar a proposta para parceiro financeiro.`;
}
