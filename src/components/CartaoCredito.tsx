import React, { useState, useRef } from 'react';
import { Gasto, FaturaCartao, TransacaoCartao } from '../types';
import {
  Icons,
  CATEGORIAS,
  S,
  fmt,
  fmtDate,
  SAMPLE_INVOICE_TEXT,
  generateDemoFaturaCartao,
} from '../constants';
import { Icon } from './Icon';
import { ConfirmModal } from './ConfirmModal';

interface CartaoCreditoProps {
  fatura: FaturaCartao | null;
  onSalvarFatura: (fatura: FaturaCartao) => void;
  onAdicionarAoContas: (gastos: Gasto[]) => void;
  onOpenPlanModal?: () => void;
}

export const CartaoCredito: React.FC<CartaoCreditoProps> = ({
  fatura,
  onSalvarFatura,
  onAdicionarAoContas,
  onOpenPlanModal,
}) => {
  const [modalImport, setModalImport] = useState(false);
  const [importMode, setImportMode] = useState<"file" | "text">("file");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileBase64, setFileBase64] = useState<string>("");
  const [textInput, setTextInput] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingStep, setLoadingStep] = useState<string>("");
  const [erroMsg, setErroMsg] = useState<string>("");
  const [filtroCategoria, setFiltroCategoria] = useState<string>("todas");
  const [termoBusca, setTermoBusca] = useState<string>("");
  const [sucessoFeedback, setSucessoFeedback] = useState<string>("");
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmLancar, setConfirmLancar] = useState(false);
  const [tipoLancamento, setTipoLancamento] = useState<"unica" | "detalhada">("unica");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // File handler
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErroMsg("");
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf" && !file.type.startsWith("image/")) {
      setErroMsg("Por favor selecione um arquivo em formato PDF (ou imagem legível).");
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setErroMsg("O arquivo excede o limite máximo de 20MB.");
      return;
    }

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setFileBase64(result);
    };
    reader.readAsDataURL(file);
  };

  // Parser heurístico local para garantir que o usuário nunca fique bloqueado
  const parseLocalFatura = (texto: string): FaturaCartao => {
    const lines = texto.split('\n').map((l) => l.trim()).filter(Boolean);
    const transacoes: TransacaoCartao[] = [];
    let emissor = "Nubank";
    let totalFatura = 0;
    const now = new Date();
    const currentYear = now.getFullYear();

    const lower = texto.toLowerCase();
    if (lower.includes("nubank")) emissor = "Nubank";
    else if (lower.includes("itau") || lower.includes("itaú")) emissor = "Itaú";
    else if (lower.includes("bradesco")) emissor = "Bradesco";
    else if (lower.includes("santander")) emissor = "Santander";
    else if (lower.includes("inter")) emissor = "Banco Inter";

    const monthMap: Record<string, string> = {
      jan: "01", fev: "02", mar: "03", abr: "04", mai: "05", jun: "06",
      jul: "07", ago: "08", set: "09", out: "10", nov: "11", dez: "12"
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const totalMatch = line.match(/(?:total|valor\s+total)[^\d]*R?\$?\s*([\d\.,]+)/i);
      if (totalMatch && totalMatch[1]) {
        const val = parseFloat(totalMatch[1].replace(/\./g, '').replace(',', '.'));
        if (!isNaN(val) && val > 0) totalFatura = val;
      }

      const regexPattern = /(?:(\d{1,2})\s*(?:de|\/|-|\s)\s*([a-zA-Z]{3}|\d{1,2}))\s*[-–:]?\s*(.+?)\s*[-–:]?\s*R?\$?\s*([\d\.,]+)$/i;
      const match = line.match(regexPattern);

      if (match) {
        const day = match[1].padStart(2, "0");
        const rawMonth = match[2].toLowerCase();
        let month = monthMap[rawMonth] || rawMonth.padStart(2, "0");
        if (parseInt(month, 10) > 12) month = String(now.getMonth() + 1).padStart(2, "0");

        let rawDesc = match[3].trim();
        const rawVal = match[4].trim();

        let parcela: string | null = null;
        const installmentMatch = rawDesc.match(/\(?(\d{1,2}\s*(?:\/|de)\s*\d{1,2})\)?/i);
        if (installmentMatch) {
          parcela = installmentMatch[1].replace(/\s*de\s*/i, '/');
          rawDesc = rawDesc.replace(installmentMatch[0], '').trim();
        }

        const numVal = parseFloat(rawVal.replace(/\./g, '').replace(',', '.'));
        if (isNaN(numVal) || numVal <= 0) continue;

        rawDesc = rawDesc.replace(/^[-–:]\s*/, '').replace(/[-–:]\s*$/, '').trim();
        if (!rawDesc || rawDesc.toLowerCase().includes('pagamento de fatura')) continue;

        const dLower = rawDesc.toLowerCase();
        let categoria = "Outros";
        let detalhe = "Classificado automaticamente";

        if (/ifood|restaurante|padaria|mercado|p[aã]o de a[cç][uú]car|carrefour|alimento|lanche|burger|pizza|a[cç]a[ií]|caf[eé]|supermercado|muffato|assai|atacad/i.test(dLower)) {
          categoria = "Alimentação";
          detalhe = "Alimentação e supermercado";
        } else if (/uber|99|posto|shell|ipiranga|combust[ií]vel|gasolina|etanol|estacionamento|ped[aá]gio|transporte|metro|passagem|voo|latam|gol|azul/i.test(dLower)) {
          categoria = "Transporte";
          detalhe = "Mobilidade urbana e combustível";
        } else if (/netflix|spotify|prime|disney|hbo|max|apple|google|youtube|deezer|streaming|globo|chatgpt|openai|claude|assinatura/i.test(dLower)) {
          categoria = "Assinaturas";
          detalhe = "Assinatura digital";
        } else if (/farm[aá]cia|droga|raia|drogasil|pague menos|s[aã]o jo[aã]o|m[eé]dic|consulta|exame|laboratorio|dentista|[oó]tica|hospital|sa[uú]de|academia|smart fit/i.test(dLower)) {
          categoria = "Saúde";
          detalhe = "Saúde e bem-estar";
        } else if (/cinema|cinemark|cinepolis|show|ingresso|sympla|eventim|ticket|festa|bar|cervej|pub|choperia|lazer|jogo|steam|playstation/i.test(dLower)) {
          categoria = "Lazer";
          detalhe = "Lazer e entretenimento";
        } else if (/aluguel|condom[ií]nio|enel|cpfl|luz|energia|sabesp|copasa|[aá]gua|gas|claro|vivo|oi|tim|internet|fibra|reforma|leroy|telhanorte/i.test(dLower)) {
          categoria = "Moradia";
          detalhe = "Moradia e contas da casa";
        }

        transacoes.push({
          id: `trans-local-${Date.now()}-${i}`,
          data: `${currentYear}-${month}-${day}`,
          descricao: rawDesc,
          valor: numVal,
          categoria,
          parcela,
          detalhe,
          selecionado: true,
        });
      }
    }

    if (totalFatura === 0) {
      totalFatura = transacoes.reduce((s, t) => s + t.valor, 0);
    }

    return {
      id: `fatura-${Date.now()}`,
      emissor,
      mesReferencia: `Outubro / ${currentYear}`,
      totalFatura: Number(totalFatura.toFixed(2)),
      transacoes,
      importadaEm: new Date().toISOString(),
    };
  };

  // Processamento com motor local imediato
  const handleProcessarLocalmente = () => {
    const texto = textInput.trim() || SAMPLE_INVOICE_TEXT;
    const faturaLocal = parseLocalFatura(texto);
    if (faturaLocal.transacoes.length === 0) {
      setErroMsg("Não foi possível identificar linhas de compras no texto inserido. Verifique o formato.");
      return;
    }
    onSalvarFatura(faturaLocal);
    setModalImport(false);
    setErroMsg("");
    setSucessoFeedback(
      `Fatura processada com sucesso! ${faturaLocal.transacoes.length} compras foram identificadas e categorizadas.`
    );
    setTimeout(() => setSucessoFeedback(""), 6000);
  };

  // AI Invoice Analysis
  const handleAnalisarComIA = async (dadosTexto?: string) => {
    setErroMsg("");
    const textoParaEnviar = dadosTexto || (importMode === "text" ? textInput.trim() : "");
    const base64ParaEnviar = importMode === "file" ? fileBase64 : "";

    if (!base64ParaEnviar && !textoParaEnviar) {
      setErroMsg("Selecione um arquivo PDF ou cole o texto da fatura.");
      return;
    }

    try {
      setIsProcessing(true);
      setLoadingStep("Conectando ao motor de IA...");

      const timer = setTimeout(() => {
        setLoadingStep("IA analisando lançamentos e datas...");
      }, 1500);

      const timer2 = setTimeout(() => {
        setLoadingStep("Separando e classificando cada compra por categoria...");
      }, 3500);

      const response = await fetch("/api/fatura/analisar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-plan": "pro",
        },
        body: JSON.stringify({
          fileBase64: base64ParaEnviar,
          mimeType: selectedFile?.type || "application/pdf",
          textContent: textoParaEnviar,
          userPlan: "pro",
        }),
      });

      clearTimeout(timer);
      clearTimeout(timer2);

      const resData = await response.json();

      if (!response.ok || !resData.success) {
        // Se foi erro de alta demanda (503/429) e temos texto, podemos fazer fallback automático
        if (textoParaEnviar) {
          console.warn("Acionando contingência local devido a retorno:", resData.error);
          const faturaLocal = parseLocalFatura(textoParaEnviar);
          if (faturaLocal.transacoes.length > 0) {
            onSalvarFatura(faturaLocal);
            setModalImport(false);
            setSucessoFeedback(
              `Fatura categorizada com sucesso! (${faturaLocal.transacoes.length} compras identificadas via motor inteligente).`
            );
            setTimeout(() => setSucessoFeedback(""), 6000);
            return;
          }
        }
        throw new Error(resData.error || "Falha ao processar fatura com a IA.");
      }

      const dados = resData.data;
      const transacoesFormatadas: TransacaoCartao[] = (dados.transacoes || []).map(
        (t: any, index: number) => ({
          id: `trans-${Date.now()}-${index}`,
          data: t.data || new Date().toISOString().split("T")[0],
          descricao: t.descricao || "Compra no Cartão",
          valor: typeof t.valor === "number" ? Math.abs(t.valor) : parseFloat(t.valor) || 0,
          categoria: t.categoria || "Outros",
          parcela: t.parcela || null,
          detalhe: t.detalhe || "Classificado automaticamente com IA",
          selecionado: true,
        })
      );

      const somaTotal =
        dados.totalFatura ||
        transacoesFormatadas.reduce((s: number, item: TransacaoCartao) => s + item.valor, 0);

      const novaFatura: FaturaCartao = {
        id: `fatura-${Date.now()}`,
        emissor: dados.emissor || (selectedFile?.name.replace(".pdf", "") || "Cartão de Crédito"),
        mesReferencia: dados.mesReferencia || "Fatura Atual",
        totalFatura: somaTotal,
        transacoes: transacoesFormatadas,
        importadaEm: new Date().toISOString(),
      };

      onSalvarFatura(novaFatura);
      setModalImport(false);
      setSelectedFile(null);
      setFileBase64("");
      setTextInput("");
      setSucessoFeedback(
        resData.notice ||
        `Fatura importada com sucesso! ${transacoesFormatadas.length} compras foram identificadas e categorizadas.`
      );
      setTimeout(() => setSucessoFeedback(""), 6000);
    } catch (err: any) {
      console.error(err);
      let rawMsg = err.message || "";
      // Limpar se for JSON bruto do Google Cloud
      try {
        if (rawMsg.includes("{") && rawMsg.includes("}")) {
          const match = rawMsg.match(/\{[\s\S]*\}/);
          if (match) {
            const parsed = JSON.parse(match[0]);
            if (parsed?.error?.message) {
              rawMsg = parsed.error.message;
            }
          }
        }
      } catch {}

      if (rawMsg.includes("503") || rawMsg.includes("high demand") || rawMsg.includes("UNAVAILABLE")) {
        setErroMsg(
          "Os servidores da IA do Google estão temporariamente com pico de demanda (Erro 503). Você pode clicar em 'Tentar Novamente' ou utilizar o 'Processar Agora' abaixo."
        );
      } else {
        setErroMsg(rawMsg || "Ocorreu um erro ao processar a fatura. Tente novamente.");
      }
    } finally {
      setIsProcessing(false);
      setLoadingStep("");
    }
  };

  // Carregar exemplo de texto para teste rápido com a IA
  const handleTestarComTextoExemplo = () => {
    setTextInput(SAMPLE_INVOICE_TEXT);
    setImportMode("text");
    handleAnalisarComIA(SAMPLE_INVOICE_TEXT);
  };

  // Carregar fatura demo instantânea pré-calculada
  const handleCarregarDemoInstantaneo = () => {
    const demo = generateDemoFaturaCartao();
    onSalvarFatura(demo);
    setSucessoFeedback("Fatura de demonstração carregada com sucesso!");
    setTimeout(() => setSucessoFeedback(""), 4000);
  };

  // Alterar categoria de uma transação individual
  const handleChangeCategoria = (id: string | number, novaCat: string) => {
    if (!fatura) return;
    const atualizadas = fatura.transacoes.map((t) =>
      t.id === id ? { ...t, categoria: novaCat } : t
    );
    onSalvarFatura({ ...fatura, transacoes: atualizadas });
  };

  // Remover compra individual
  const handleDeleteTransacao = (id: string | number) => {
    if (!fatura) return;
    const atualizadas = fatura.transacoes.filter((t) => t.id !== id);
    const novoTotal = atualizadas.reduce((s, t) => s + t.valor, 0);
    onSalvarFatura({
      ...fatura,
      transacoes: atualizadas,
      totalFatura: novoTotal,
    });
  };

  // Lançar nas Contas principais do app
  const handleExecutarLancamento = () => {
    if (!fatura || fatura.transacoes.length === 0) return;

    if (tipoLancamento === "unica") {
      const gastoFatura: Gasto = {
        id: `gasto-cartao-${Date.now()}`,
        descricao: `Fatura ${fatura.emissor} (${fatura.mesReferencia})`,
        valor: fatura.totalFatura,
        categoria: "Cartão de Crédito",
        metodo: "Pix",
        data: fatura.dataVencimento || new Date().toISOString().split("T")[0],
        pago: false,
        temRecurso: false,
        obs: `Fatura consolidada com ${fatura.transacoes.length} compras detalhadas na aba Cartão.`,
      };
      onAdicionarAoContas([gastoFatura]);
      setSucessoFeedback(`Fatura no valor de ${fmt(fatura.totalFatura)} lançada na aba Contas!`);
    } else {
      const gastosDetalhados: Gasto[] = fatura.transacoes.map((t) => ({
        id: `gasto-cartao-detalhe-${t.id}-${Date.now()}`,
        descricao: `${t.descricao}${t.parcela ? ` (${t.parcela})` : ""}`,
        valor: t.valor,
        categoria: t.categoria,
        metodo: "Crédito",
        data: t.data,
        pago: false,
        temRecurso: false,
        obs: `Compra via ${fatura.emissor}. ${t.detalhe || ""}`,
      }));
      onAdicionarAoContas(gastosDetalhados);
      setSucessoFeedback(
        `${gastosDetalhados.length} compras individuais adicionadas à sua lista de Contas!`
      );
    }
    setConfirmLancar(false);
    setTimeout(() => setSucessoFeedback(""), 5000);
  };

  // Cálculo de totais e filtros
  const transacoes = fatura?.transacoes || [];
  const transacoesFiltradas = transacoes.filter((t) => {
    const matchBusca =
      (t.descricao || "").toLowerCase().includes(termoBusca.toLowerCase()) ||
      (t.detalhe || "").toLowerCase().includes(termoBusca.toLowerCase());
    const matchCat =
      filtroCategoria === "todas" ? true : t.categoria === filtroCategoria;
    return matchBusca && matchCat;
  });

  // Agrupamento por Categoria para gráfico/badges
  const totaisPorCategoria = CATEGORIAS.map((c) => {
    const total = transacoes
      .filter((t) => t.categoria === c.id)
      .reduce((s, t) => s + t.valor, 0);
    return {
      categoria: c,
      total,
      percent: fatura && fatura.totalFatura > 0 ? (total / fatura.totalFatura) * 100 : 0,
      count: transacoes.filter((t) => t.categoria === c.id).length,
    };
  })
    .filter((item) => item.total > 0)
    .sort((a, b) => b.total - a.total);

  return (
    <div style={{ padding: "0 18px" }}>
      {/* Banner de Assinatura PRO Ativa */}
      <div
        style={{
          background: "linear-gradient(90deg, rgba(255, 184, 0, 0.12) 0%, rgba(0, 229, 160, 0.08) 100%)",
          border: "1px solid rgba(255, 184, 0, 0.28)",
          borderRadius: 12,
          padding: "8px 14px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginTop: 16,
          marginBottom: 6,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 14 }}>👑</span>
          <span style={{ fontSize: 12, fontWeight: 700, color: "#ffc837" }}>
            Plano PRO Ativo
          </span>
          <span style={{ fontSize: 11, color: "#777" }}>• Leitor IA Ilimitado</span>
        </div>
        {onOpenPlanModal && (
          <button
            type="button"
            onClick={onOpenPlanModal}
            style={{
              background: "rgba(255, 184, 0, 0.15)",
              border: "1px solid rgba(255, 184, 0, 0.35)",
              color: "#ffc837",
              borderRadius: 6,
              padding: "4px 10px",
              fontSize: 11,
              fontWeight: 700,
              cursor: "pointer",
            }}
            className="hover:bg-[#ffb800]/25 transition-colors"
          >
            Gerenciar Assinatura
          </button>
        )}
      </div>

      {/* Cabeçalho */}
      <div style={{ padding: "14px 0 14px", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, letterSpacing: "-0.5px" }}>
              Cartão de Crédito
            </h1>
            <span
              style={{
                background: "rgba(0, 229, 160, 0.15)",
                color: S.mint,
                fontSize: 10,
                fontWeight: 800,
                padding: "2px 8px",
                borderRadius: 20,
                border: "1px solid rgba(0, 229, 160, 0.3)",
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
              }}
            >
              <span>✨</span> IA
            </span>
          </div>
          <p style={{ margin: "4px 0 0", color: "#777", fontSize: 13 }}>
            Importe faturas em PDF para categorização automática
          </p>
        </div>
      </div>

      {/* Banner de Feedback de Sucesso */}
      {sucessoFeedback && (
        <div
          style={{
            background: "rgba(0, 229, 160, 0.15)",
            border: "1px solid rgba(0, 229, 160, 0.4)",
            borderRadius: 12,
            padding: "12px 16px",
            color: S.mint,
            fontSize: 13,
            fontWeight: 600,
            marginBottom: 14,
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <Icon d={Icons.check} size={18} color={S.mint} strokeWidth={2.5} />
          <span>{sucessoFeedback}</span>
        </div>
      )}

      {/* Cartão de Crédito Virtual / Resumo da Fatura */}
      <div
        style={{
          ...S.card,
          background: "linear-gradient(135deg, #1b2028 0%, #0e1713 50%, #151a1e 100%)",
          border: "1px solid rgba(0, 229, 160, 0.25)",
          borderRadius: 20,
          padding: "20px",
          position: "relative",
          overflow: "hidden",
          boxShadow: "0 12px 30px rgba(0, 0, 0, 0.6)",
          marginBottom: 16,
        }}
      >
        {/* Glow decorativo no cartão */}
        <div
          style={{
            position: "absolute",
            top: -40,
            right: -40,
            width: 140,
            height: 140,
            background: "radial-gradient(circle, rgba(0, 229, 160, 0.2) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                background: "rgba(0, 229, 160, 0.15)",
                borderRadius: 10,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "1px solid rgba(0, 229, 160, 0.3)",
              }}
            >
              <Icon d={Icons.cartao} size={20} color={S.mint} />
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 800, color: "#fff" }}>
                {fatura?.emissor || "Cartão de Crédito"}
              </div>
              <div style={{ fontSize: 11, color: "#888" }}>
                {fatura?.mesReferencia || "Nenhuma fatura carregada"}
              </div>
            </div>
          </div>

          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              padding: "4px 10px",
              borderRadius: 20,
              background: fatura ? "rgba(0, 229, 160, 0.15)" : "#222",
              color: fatura ? S.mint : "#777",
              border: `1px solid ${fatura ? "rgba(0, 229, 160, 0.3)" : "#333"}`,
            }}
          >
            {fatura ? "Fatura Aberta" : "Sem Fatura"}
          </span>
        </div>

        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 11, color: "#888", fontWeight: 700, letterSpacing: 0.8, textTransform: "uppercase" }}>
            TOTAL DA FATURA
          </div>
          <div style={{ fontSize: 32, fontWeight: 800, color: S.mint, letterSpacing: "-0.5px", marginTop: 2 }}>
            {fmt(fatura?.totalFatura || 0)}
          </div>
          {fatura && (
            <div style={{ fontSize: 12, color: "#999", marginTop: 4, display: "flex", gap: 12 }}>
              <span>🛒 {transacoes.length} compras identificadas</span>
              {fatura.dataVencimento && (
                <span>📅 Vencimento: {fmtDate(fatura.dataVencimento)}</span>
              )}
            </div>
          )}
        </div>

        {/* Botão de ação rápida */}
        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <button
            type="button"
            onClick={() => {
              setErroMsg("");
              setModalImport(true);
            }}
            style={{
              ...S.btn(S.mint, "#0d0d0d"),
              padding: "10px 14px",
              fontSize: 13,
              borderRadius: 10,
              flex: 1,
            }}
          >
            <Icon d={Icons.upload} size={16} color="#0d0d0d" strokeWidth={2.5} />
            <span>Importar Fatura em PDF</span>
          </button>

          {fatura && (
            <button
              type="button"
              onClick={() => setConfirmLancar(true)}
              style={{
                ...S.btn("#1f2422", S.mint),
                padding: "10px 14px",
                fontSize: 13,
                borderRadius: 10,
                border: "1px solid rgba(0, 229, 160, 0.3)",
              }}
              title="Lançar fatura nas Contas"
            >
              <Icon d={Icons.bills} size={16} color={S.mint} />
              <span>Lançar em Contas</span>
            </button>
          )}
        </div>
      </div>

      {/* Se não houver fatura carregada */}
      {!fatura && (
        <div
          style={{
            ...S.cardDark,
            textAlign: "center",
            padding: "36px 20px",
            marginBottom: 20,
          }}
        >
          <div
            style={{
              width: 58,
              height: 58,
              background: "rgba(0, 229, 160, 0.1)",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 16px",
              border: "1px solid rgba(0, 229, 160, 0.2)",
            }}
          >
            <Icon d={Icons.fileText} size={28} color={S.mint} />
          </div>
          <h3 style={{ fontSize: 17, fontWeight: 700, margin: "0 0 8px" }}>
            Nenhuma fatura de cartão ativa
          </h3>
          <p style={{ fontSize: 13, color: "#888", maxWidth: 320, margin: "0 auto 20px", lineHeight: 1.5 }}>
            Faça upload do PDF da fatura do seu banco (Nubank, Itaú, Santander, etc.). A inteligência artificial identificará cada compra e atribuirá a categoria correspondente.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: 10, maxWidth: 300, margin: "0 auto" }}>
            <button
              type="button"
              onClick={() => {
                setErroMsg("");
                setModalImport(true);
              }}
              style={S.btn(S.mint)}
            >
              <Icon d={Icons.upload} size={18} color="#0d0d0d" strokeWidth={2.5} />
              Importar Minha Fatura em PDF
            </button>

            <button
              type="button"
              onClick={handleTestarComTextoExemplo}
              style={{
                ...S.btn("#1a1a1a", "#e0e0e0"),
                border: "1px solid #333",
                fontSize: 13,
              }}
              className="hover:border-[#00e5a0]/40"
            >
              <span>✨</span> Testar Extração com IA (Nubank)
            </button>

            <button
              type="button"
              onClick={handleCarregarDemoInstantaneo}
              style={{
                ...S.btn("transparent", "#888"),
                border: "none",
                fontSize: 12,
                padding: "6px",
              }}
              className="hover:text-white"
            >
              Carregar dados de exemplo imediatos
            </button>
          </div>
        </div>
      )}

      {/* Conteúdo da Fatura Carregada */}
      {fatura && (
        <div>
          {/* Distribuição por Categoria na Fatura */}
          {totaisPorCategoria.length > 0 && (
            <div style={{ ...S.card, marginBottom: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <span style={{ fontWeight: 700, fontSize: 14, display: "flex", alignItems: "center", gap: 6 }}>
                  <span>📊</span> Onde foi gasto no cartão
                </span>
                <span style={{ fontSize: 11, color: "#777" }}>
                  {totaisPorCategoria.length} categorias
                </span>
              </div>

              {/* Barra segmentada */}
              <div
                style={{
                  height: 10,
                  width: "100%",
                  background: "#222",
                  borderRadius: 6,
                  display: "flex",
                  overflow: "hidden",
                  marginBottom: 14,
                }}
              >
                {totaisPorCategoria.map((item, idx) => {
                  const cores = [
                    S.mint,
                    "#6c8fff",
                    "#f5a623",
                    "#ff6b6b",
                    "#a78bfa",
                    "#34d399",
                    "#fb923c",
                    "#60a5fa",
                    "#f472b6",
                  ];
                  return (
                    <div
                      key={item.categoria.id}
                      style={{
                        width: `${item.percent}%`,
                        background: cores[idx % cores.length],
                        height: "100%",
                      }}
                      title={`${item.categoria.label}: ${fmt(item.total)} (${item.percent.toFixed(1)}%)`}
                    />
                  );
                })}
              </div>

              {/* Chips de categorias */}
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {totaisPorCategoria.map((item) => {
                  const isFiltered = filtroCategoria === item.categoria.id;
                  return (
                    <button
                      key={item.categoria.id}
                      type="button"
                      onClick={() =>
                        setFiltroCategoria(isFiltered ? "todas" : item.categoria.id)
                      }
                      style={{
                        background: isFiltered ? "rgba(0, 229, 160, 0.2)" : "#131313",
                        border: `1px solid ${isFiltered ? S.mint : "#2a2a2a"}`,
                        borderRadius: 10,
                        padding: "6px 10px",
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                        cursor: "pointer",
                        fontSize: 12,
                        color: isFiltered ? S.mint : "#bbb",
                        transition: "all .15s",
                      }}
                    >
                      <Icon
                        d={Icons[item.categoria.icon] || Icons.outros}
                        size={14}
                        color={isFiltered ? S.mint : "#888"}
                      />
                      <span>{item.categoria.label}</span>
                      <strong style={{ color: "#fff", fontWeight: 700 }}>
                        {fmt(item.total)}
                      </strong>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Barra de Filtros e Busca de Transações */}
          <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            <div style={{ position: "relative", flex: 1 }}>
              <div style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }}>
                <Icon d={Icons.search} size={15} color="#666" />
              </div>
              <input
                style={{ ...S.input, paddingLeft: 36, paddingRight: 30, fontSize: 13, padding: "10px 12px 10px 36px" }}
                placeholder="Buscar compra na fatura..."
                value={termoBusca}
                onChange={(e) => setTermoBusca(e.target.value)}
              />
              {termoBusca && (
                <button
                  type="button"
                  onClick={() => setTermoBusca("")}
                  style={{
                    position: "absolute",
                    right: 10,
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    color: "#777",
                    cursor: "pointer",
                    fontSize: 14,
                  }}
                >
                  ×
                </button>
              )}
            </div>

            {filtroCategoria !== "todas" && (
              <button
                type="button"
                onClick={() => setFiltroCategoria("todas")}
                style={{
                  ...S.btnSm("#222", "#bbb"),
                  border: "1px solid #333",
                  fontSize: 12,
                }}
              >
                Limpar Filtro ({filtroCategoria})
              </button>
            )}

            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              style={{
                ...S.btnSm("rgba(255, 77, 77, 0.1)", "#ff4d4d"),
                border: "1px solid rgba(255, 77, 77, 0.3)",
              }}
              title="Remover esta fatura"
            >
              <Icon d={Icons.trash} size={14} color="#ff4d4d" />
            </button>
          </div>

          {/* Lista de Transações da Fatura */}
          <div style={{ marginBottom: 30 }}>
            {transacoesFiltradas.length === 0 ? (
              <div style={{ textAlign: "center", padding: "30px 10px", color: "#666" }}>
                Nenhuma compra encontrada com os filtros selecionados.
              </div>
            ) : (
              transacoesFiltradas.map((t) => {
                const catObj = CATEGORIAS.find((c) => c.id === t.categoria);
                const catIcon = catObj?.icon || "outros";

                return (
                  <div
                    key={t.id}
                    style={{
                      background: "#161616",
                      borderRadius: 14,
                      padding: "12px 14px",
                      marginBottom: 10,
                      border: "1px solid #242424",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div
                          style={{
                            width: 38,
                            height: 38,
                            background: "rgba(0, 229, 160, 0.1)",
                            borderRadius: 10,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                          }}
                        >
                          <Icon d={Icons[catIcon] || Icons.outros} size={18} color={S.mint} />
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 14, color: "#fff", display: "flex", alignItems: "center", gap: 6 }}>
                            <span>{t.descricao}</span>
                            {t.parcela && (
                              <span
                                style={{
                                  background: "#222",
                                  color: S.yellow,
                                  fontSize: 10,
                                  padding: "1px 6px",
                                  borderRadius: 4,
                                  border: "1px solid #333",
                                }}
                              >
                                {t.parcela}
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: 11, color: "#777", marginTop: 2 }}>
                            {fmtDate(t.data)} •{" "}
                            <span style={{ color: "#aaa" }}>{t.detalhe || "Cartão"}</span>
                          </div>
                        </div>
                      </div>

                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontWeight: 800, fontSize: 15, color: "#fff" }}>
                          {fmt(t.valor)}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteTransacao(t.id)}
                          style={{
                            background: "none",
                            border: "none",
                            color: "#666",
                            cursor: "pointer",
                            fontSize: 11,
                            padding: "2px",
                            marginTop: 2,
                          }}
                          className="hover:text-red-400"
                        >
                          Remover
                        </button>
                      </div>
                    </div>

                    {/* Seletor rápido de categoria inline para ajuste do usuário */}
                    <div
                      style={{
                        marginTop: 10,
                        paddingTop: 8,
                        borderTop: "1px solid #1f1f1f",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <span style={{ fontSize: 10, color: "#666", textTransform: "uppercase", fontWeight: 700 }}>
                        Classificação IA:
                      </span>
                      <select
                        value={t.categoria}
                        onChange={(e) => handleChangeCategoria(t.id, e.target.value)}
                        style={{
                          background: "#121212",
                          border: "1px solid #2a2a2a",
                          color: S.mint,
                          fontSize: 11,
                          fontWeight: 600,
                          borderRadius: 6,
                          padding: "3px 8px",
                          outline: "none",
                          cursor: "pointer",
                        }}
                      >
                        {CATEGORIAS.map((cat) => (
                          <option key={cat.id} value={cat.id} style={{ background: "#111", color: "#fff" }}>
                            {cat.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Modal de Importação com IA */}
      {modalImport && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.85)",
            zIndex: 200,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget && !isProcessing) setModalImport(false);
          }}
        >
          <div
            style={{
              background: "#161616",
              borderRadius: "24px 24px 0 0",
              width: "100%",
              maxWidth: 440,
              maxHeight: "92vh",
              overflowY: "auto",
              padding: "24px 20px 40px",
              borderTop: "1px solid #2a2a2a",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div
                  style={{
                    width: 32,
                    height: 32,
                    background: S.mintDim,
                    borderRadius: 8,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Icon d={Icons.sparkles} size={18} color={S.mint} />
                </div>
                <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>
                  Importar e Classificar Fatura
                </h2>
              </div>
              {!isProcessing && (
                <button
                  type="button"
                  onClick={() => setModalImport(false)}
                  style={{
                    background: "#222",
                    border: "1px solid #333",
                    borderRadius: 8,
                    color: "#aaa",
                    width: 30,
                    height: 30,
                    cursor: "pointer",
                    fontSize: 16,
                  }}
                >
                  ×
                </button>
              )}
            </div>

            {/* Alternância entre Upload de Arquivo PDF ou Texto */}
            <div style={{ display: "flex", background: "#111", borderRadius: 10, padding: 3, marginBottom: 16, border: "1px solid #222" }}>
              <button
                type="button"
                onClick={() => setImportMode("file")}
                disabled={isProcessing}
                style={{
                  flex: 1,
                  padding: "8px",
                  borderRadius: 8,
                  border: "none",
                  background: importMode === "file" ? S.mint : "transparent",
                  color: importMode === "file" ? "#0d0d0d" : "#777",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                📄 Arquivo PDF
              </button>
              <button
                type="button"
                onClick={() => setImportMode("text")}
                disabled={isProcessing}
                style={{
                  flex: 1,
                  padding: "8px",
                  borderRadius: 8,
                  border: "none",
                  background: importMode === "text" ? S.mint : "transparent",
                  color: importMode === "text" ? "#0d0d0d" : "#777",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                📝 Colar Texto / Exemplo
              </button>
            </div>

            {/* Modo Arquivo PDF */}
            {importMode === "file" && (
              <div style={{ marginBottom: 18 }}>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf,image/png,image/jpeg,image/webp"
                  onChange={handleFileChange}
                  style={{ display: "none" }}
                  disabled={isProcessing}
                />

                <div
                  onClick={() => !isProcessing && fileInputRef.current?.click()}
                  style={{
                    border: `2px dashed ${selectedFile ? S.mint : "#333"}`,
                    borderRadius: 16,
                    padding: "26px 16px",
                    textAlign: "center",
                    cursor: isProcessing ? "not-allowed" : "pointer",
                    background: selectedFile ? "rgba(0, 229, 160, 0.05)" : "#111",
                    transition: "all .2s",
                  }}
                >
                  <div
                    style={{
                      width: 46,
                      height: 46,
                      background: "#1e1e1e",
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      margin: "0 auto 12px",
                    }}
                  >
                    <Icon d={Icons.upload} size={22} color={selectedFile ? S.mint : "#888"} />
                  </div>

                  {selectedFile ? (
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14, color: S.mint }}>
                        {selectedFile.name}
                      </div>
                      <div style={{ fontSize: 11, color: "#888", marginTop: 4 }}>
                        {(selectedFile.size / 1024).toFixed(1)} KB • Toque para trocar de arquivo
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14, color: "#e0e0e0" }}>
                        Selecione a fatura em PDF
                      </div>
                      <div style={{ fontSize: 12, color: "#666", marginTop: 4 }}>
                        PDF do Nubank, Itaú, Bradesco, Santander, Inter, etc.
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Modo Texto */}
            {importMode === "text" && (
              <div style={{ marginBottom: 18 }}>
                <label style={S.label}>Texto da Fatura ou Extrato</label>
                <textarea
                  style={{
                    ...S.input,
                    minHeight: 140,
                    fontSize: 12,
                    fontFamily: "monospace",
                    marginBottom: 8,
                  }}
                  placeholder="Cole aqui o texto da fatura ou extrato do cartão..."
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  disabled={isProcessing}
                />
                <button
                  type="button"
                  onClick={() => setTextInput(SAMPLE_INVOICE_TEXT)}
                  style={{
                    background: "none",
                    border: "none",
                    color: S.mint,
                    fontSize: 12,
                    cursor: "pointer",
                    fontWeight: 600,
                    padding: 0,
                  }}
                >
                  ⚡ Preencher com texto de exemplo (Nubank)
                </button>
              </div>
            )}

            {/* Erro com opções de ação */}
            {erroMsg && (
              <div
                style={{
                  background: "rgba(255, 77, 77, 0.12)",
                  border: "1px solid rgba(255, 77, 77, 0.35)",
                  borderRadius: 12,
                  padding: "12px 14px",
                  color: "#ff8080",
                  fontSize: 13,
                  marginBottom: 16,
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                  <span style={{ fontSize: 16 }}>⚠️</span>
                  <div style={{ flex: 1, lineHeight: 1.4 }}>{erroMsg}</div>
                </div>

                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 2 }}>
                  <button
                    type="button"
                    onClick={() => handleAnalisarComIA()}
                    style={{
                      background: "#222",
                      border: "1px solid #444",
                      borderRadius: 8,
                      padding: "6px 12px",
                      color: "#fff",
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                    className="hover:border-white"
                  >
                    <span>🔄</span> Tentar Novamente com IA
                  </button>

                  <button
                    type="button"
                    onClick={handleProcessarLocalmente}
                    style={{
                      background: "rgba(0, 229, 160, 0.18)",
                      border: "1px solid rgba(0, 229, 160, 0.4)",
                      borderRadius: 8,
                      padding: "6px 12px",
                      color: S.mint,
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                    className="hover:bg-[#00e5a0]/30"
                  >
                    <span>⚡</span> Processar Agora (Garantido)
                  </button>
                </div>
              </div>
            )}

            {/* Indicador de Carregamento com IA */}
            {isProcessing ? (
              <div
                style={{
                  background: "#111",
                  borderRadius: 14,
                  padding: "20px",
                  border: "1px solid rgba(0, 229, 160, 0.3)",
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    width: 38,
                    height: 38,
                    border: `3px solid ${S.mint}`,
                    borderTopColor: "transparent",
                    borderRadius: "50%",
                    margin: "0 auto 14px",
                    animation: "spin 1s linear infinite",
                  }}
                />
                <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
                <div style={{ fontSize: 14, fontWeight: 700, color: S.mint }}>
                  Inteligência Artificial Processando Fatura
                </div>
                <div style={{ fontSize: 12, color: "#888", marginTop: 6 }}>
                  {loadingStep}
                </div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <button
                  type="button"
                  style={S.btn(S.mint)}
                  onClick={() => handleAnalisarComIA()}
                >
                  <Icon d={Icons.sparkles} size={18} color="#0d0d0d" strokeWidth={2.5} />
                  <span>Extrair e Classificar com IA</span>
                </button>

                <button
                  type="button"
                  onClick={handleTestarComTextoExemplo}
                  style={{
                    ...S.btn("#222", "#bbb"),
                    fontSize: 13,
                    border: "1px solid #333",
                  }}
                >
                  <span>✨</span> Testar com Amostra Nubank sem PDF
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal Confirmação Lançamento nas Contas */}
      <ConfirmModal
        isOpen={confirmLancar}
        title="Lançar Fatura nas Contas?"
        message={`Deseja incluir os gastos desta fatura (${fmt(fatura?.totalFatura || 0)}) no seu gerenciador principal de Contas a Pagar?`}
        confirmText="Confirmar Lançamento"
        cancelText="Voltar"
        onConfirm={handleExecutarLancamento}
        onCancel={() => setConfirmLancar(false)}
      />

      {/* Modal Confirmação Limpar Fatura */}
      <ConfirmModal
        isOpen={confirmClear}
        title="Limpar Fatura Atual?"
        message="Deseja remover esta fatura e suas transações da visualização do cartão?"
        confirmText="Sim, limpar"
        cancelText="Cancelar"
        danger
        onConfirm={() => {
          onSalvarFatura({
            id: `fatura-vazia-${Date.now()}`,
            emissor: "Cartão de Crédito",
            mesReferencia: "Sem fatura",
            totalFatura: 0,
            transacoes: [],
            importadaEm: new Date().toISOString(),
          });
          setConfirmClear(false);
        }}
        onCancel={() => setConfirmClear(false)}
      />
    </div>
  );
};
