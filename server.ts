import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json({ limit: '25mb' }));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Modelos Gemini para tentativa sequencial com fallback em caso de sobrecarga (503/429)
const GEMINI_MODELS = ['gemini-3.8-flash', 'gemini-flash-latest', 'gemini-3.1-flash-lite'];

// Parser heurístico inteligente de contingência para faturas de cartão de crédito brasileiras
function parseFaturaHeuristica(text: string) {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const transacoes: any[] = [];
  let emissor = "Cartão de Crédito";
  let totalFatura = 0;
  let mesReferencia = "Fatura Atual";
  const now = new Date();
  const currentYear = now.getFullYear();

  const lowerText = text.toLowerCase();
  if (lowerText.includes("nubank")) emissor = "Nubank";
  else if (lowerText.includes("itau") || lowerText.includes("itaú")) emissor = "Itaú";
  else if (lowerText.includes("bradesco")) emissor = "Bradesco";
  else if (lowerText.includes("santander")) emissor = "Santander";
  else if (lowerText.includes("inter")) emissor = "Banco Inter";
  else if (lowerText.includes("c6")) emissor = "C6 Bank";

  const monthMap: Record<string, string> = {
    jan: "01", fev: "02", mar: "03", abr: "04", mai: "05", jun: "06",
    jul: "07", ago: "08", set: "09", out: "10", nov: "11", dez: "12"
  };

  for (const line of lines) {
    // Busca por indicação de total
    const totalMatch = line.match(/(?:total|valor\s+total)[^\d]*R?\$?\s*([\d\.,]+)/i);
    if (totalMatch && totalMatch[1]) {
      const val = parseFloat(totalMatch[1].replace(/\./g, '').replace(',', '.'));
      if (!isNaN(val) && val > 0) totalFatura = val;
    }

    // Padrões comuns de linha de fatura brasileira
    // Ex: "14 OUT - MERCADOLIVRE *CADEIRA (02/05) - R$ 199,80"
    // Ex: "03 OUT - PÃO DE AÇÚCAR SUPERMERCADOS - R$ 342,50"
    // Ex: "05/10 Posto Shell Gasolina 180,00"
    const regexPattern = /(?:(\d{1,2})\s*(?:de|\/|-|\s)\s*([a-zA-Z]{3}|\d{1,2}))\s*[-–:]?\s*(.+?)\s*[-–:]?\s*R?\$?\s*([\d\.,]+)$/i;
    const match = line.match(regexPattern);

    if (match) {
      const day = match[1].padStart(2, "0");
      const rawMonth = match[2].toLowerCase();
      let month = monthMap[rawMonth] || rawMonth.padStart(2, "0");
      if (parseInt(month, 10) > 12) month = String(now.getMonth() + 1).padStart(2, "0");

      let rawDesc = match[3].trim();
      const rawVal = match[4].trim();

      // Extrair parcela (ex: "(02/05)", "1/3")
      let parcela: string | null = null;
      const installmentMatch = rawDesc.match(/\(?(\d{1,2}\s*(?:\/|de)\s*\d{1,2})\)?/i);
      if (installmentMatch) {
        parcela = installmentMatch[1].replace(/\s*de\s*/i, '/');
        rawDesc = rawDesc.replace(installmentMatch[0], '').trim();
      }

      const numVal = parseFloat(rawVal.replace(/\./g, '').replace(',', '.'));
      if (isNaN(numVal) || numVal <= 0) continue;

      rawDesc = rawDesc.replace(/^[-–:]\s*/, '').replace(/[-–:]\s*$/, '').trim();
      if (!rawDesc || rawDesc.toLowerCase().includes('pagamento de fatura') || rawDesc.toLowerCase().includes('fatura anterior')) {
        continue;
      }

      const dLower = rawDesc.toLowerCase();
      let categoria = "Outros";
      let detalhe = "Classificado pelo motor inteligente";

      if (/ifood|restaurante|padaria|mercado|p[aã]o de a[cç][uú]car|carrefour|alimento|lanche|burger|pizza|a[cç]a[ií]|caf[eé]|supermercado|muffato|assai|atacad/i.test(dLower)) {
        categoria = "Alimentação";
        detalhe = "Alimentação / Restaurante / Mercado";
      } else if (/uber|99|posto|shell|ipiranga|combust[ií]vel|gasolina|etanol|estacionamento|ped[aá]gio|transporte|metro|passagem|voo|latam|gol|azul/i.test(dLower)) {
        categoria = "Transporte";
        detalhe = "Transporte e combustível";
      } else if (/netflix|spotify|prime|disney|hbo|max|apple|google|youtube|deezer|streaming|globo|chatgpt|openai|claude|assinatura/i.test(dLower)) {
        categoria = "Assinaturas";
        detalhe = "Serviço de streaming / assinatura";
      } else if (/farm[aá]cia|droga|raia|drogasil|pague menos|s[aã]o jo[aã]o|m[eé]dic|consulta|exame|laboratorio|dentista|[oó]tica|hospital|sa[uú]de|academia|smart fit/i.test(dLower)) {
        categoria = "Saúde";
        detalhe = "Saúde e farmácia";
      } else if (/cinema|cinemark|cinepolis|show|ingresso|sympla|eventim|ticket|festa|bar|cervej|pub|choperia|lazer|jogo|steam|playstation/i.test(dLower)) {
        categoria = "Lazer";
        detalhe = "Lazer e entretenimento";
      } else if (/aluguel|condom[ií]nio|enel|cpfl|luz|energia|sabesp|copasa|[aá]gua|gas|claro|vivo|oi|tim|internet|fibra|reforma|leroy|telhanorte/i.test(dLower)) {
        categoria = "Moradia";
        detalhe = "Moradia e contas da casa";
      }

      transacoes.push({
        data: `${currentYear}-${month}-${day}`,
        descricao: rawDesc,
        valor: numVal,
        categoria,
        parcela: parcela || "",
        detalhe,
      });
    }
  }

  if (totalFatura === 0) {
    totalFatura = transacoes.reduce((s, t) => s + t.valor, 0);
  }

  return {
    emissor,
    mesReferencia: `Outubro / ${currentYear}`,
    totalFatura: Number(totalFatura.toFixed(2)),
    transacoes,
    contingencia: true,
  };
}

// Endpoint de análise e classificação de faturas de cartão de crédito com IA e fallback
app.post('/api/fatura/analisar', async (req, res) => {
  const userPlan = (req.headers['x-user-plan'] as string) || req.body.userPlan;
  if (userPlan === 'free') {
    return res.status(403).json({
      success: false,
      error: 'RECURSO_BLOQUEADO',
      message: 'O recurso de importação e classificação de faturas com IA é exclusivo para assinantes do plano PRO. Realize o upgrade para ter acesso.',
    });
  }

  const { fileBase64, mimeType, textContent } = req.body;

  if (!fileBase64 && !textContent) {
    return res.status(400).json({
      success: false,
      error: 'É necessário fornecer um arquivo PDF (em base64) ou o texto da fatura.',
    });
  }

  if (!process.env.GEMINI_API_KEY) {
    // Se não houver chave no ambiente, usa o parser heurístico local se houver texto
    if (textContent) {
      const fallbackResult = parseFaturaHeuristica(textContent);
      return res.json({
        success: true,
        data: fallbackResult,
        notice: 'Processado com o motor local inteligente.',
      });
    }
    return res.status(500).json({
      success: false,
      error: 'Chave de API do Gemini não configurada no ambiente.',
    });
  }

  const parts: any[] = [];

  if (fileBase64) {
    const cleanBase64 = fileBase64.includes(',')
      ? fileBase64.split(',')[1]
      : fileBase64;

    parts.push({
      inlineData: {
        data: cleanBase64,
        mimeType: mimeType || 'application/pdf',
      },
    });
  }

  const instructionPrompt = `Você é um assistente financeiro altamente preciso especializado em conciliação e classificação de faturas de cartão de crédito (Nubank, Itaú, Bradesco, Santander, Inter, C6, XP, etc.).

Sua tarefa é analisar o documento/fatura fornecido, separar cada compra individual e categorizá-la.

Regras importantes:
1. Extraia cada compra/lançamento individual da fatura.
2. Desconsidere 'Pagamento de fatura', 'Estorno de fatura anterior' ou lançamentos de pagamento recebido, a menos que sejam despesas ou compras reais.
3. Se houver tarifas ou juros, classifique na categoria 'Cartão de Crédito'.
4. Categoria OBRIGATÓRIA: cada compra deve ser classificada estritamente em uma das 9 categorias do app:
   - 'Moradia' (aluguel, condomínio, luz, água, internet, gás, reformas)
   - 'Alimentação' (supermercado, padaria, iFood, restaurantes, lanchonetes, delivery, cafeteria)
   - 'Transporte' (combustível, Uber, 99, pedágio, passagens, estacionamento, oficina)
   - 'Saúde' (farmácia, consultas, exames, dentista, ótica, academia, suplementos)
   - 'Lazer' (cinema, viagens, passeios, bares, ingressos, festas, jogos, compras supérfluas)
   - 'Assinaturas' (Netflix, Spotify, Prime, Disney, Claude, ChatGPT, iCloud, Google One, TV a cabo)
   - 'Cartão de Crédito' (anuidade, juros, tarifas bancárias do cartão)
   - 'Investimentos' (aportes, corretoras, cripto)
   - 'Outros' (roupas, presentes, eletrônicos em geral, despesas não enquadradas)
5. 'data': Formato AAAA-MM-DD. Se a fatura mostrar apenas dia/mês (ex: 14 OUT), utilize o ano da fatura ou o ano corrente (2026).
6. 'valor': Número decimal positivo em Reais (BRL).
7. 'parcela': Se a compra for parcelada (ex: '02/05', 'Parcela 1 de 3'), extraia como string '2/5' ou '1/3'. Se à vista, deixe string vazia ou null.
8. 'descricao': Nome limpo e legível do estabelecimento comercial.
9. 'totalFatura': Calcule ou extraia a soma total dos gastos identificados.

${textContent ? `\nTexto adicional extraído da fatura:\n${textContent}` : ''}`;

  parts.push({ text: instructionPrompt });

  const schemaConfig = {
    responseMimeType: 'application/json',
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        emissor: {
          type: Type.STRING,
          description: 'Nome do banco emissor ou bandeira do cartão (ex: Nubank Mastercard, Itaú Visa)',
        },
        mesReferencia: {
          type: Type.STRING,
          description: 'Mês e ano da fatura (ex: Outubro / 2026)',
        },
        totalFatura: {
          type: Type.NUMBER,
          description: 'Soma total dos lançamentos ou total da fatura em R$',
        },
        transacoes: {
          type: Type.ARRAY,
          description: 'Lista de compras individuais extraídas da fatura',
          items: {
            type: Type.OBJECT,
            properties: {
              data: {
                type: Type.STRING,
                description: 'Data da compra no formato YYYY-MM-DD',
              },
              descricao: {
                type: Type.STRING,
                description: 'Nome do estabelecimento ou descrição limpa',
              },
              valor: {
                type: Type.NUMBER,
                description: 'Valor da compra em reais',
              },
              categoria: {
                type: Type.STRING,
                description:
                  'Uma das categorias: Moradia, Alimentação, Transporte, Saúde, Lazer, Assinaturas, Cartão de Crédito, Investimentos, Outros',
              },
              parcela: {
                type: Type.STRING,
                description: 'Indicação de parcela (ex: 2/3) ou vazio',
              },
              detalhe: {
                type: Type.STRING,
                description: 'Justificativa breve da classificação',
              },
            },
            required: ['data', 'descricao', 'valor', 'categoria'],
          },
        },
      },
      required: ['totalFatura', 'transacoes'],
    },
  };

  let lastError: any = null;

  // Tentativa com fallback sequencial entre modelos
  for (const modelName of GEMINI_MODELS) {
    for (let tentativa = 1; tentativa <= 2; tentativa++) {
      try {
        console.log(`[IA Fatura] Tentando modelo ${modelName} (tentativa ${tentativa})...`);
        const response = await ai.models.generateContent({
          model: modelName,
          contents: parts,
          config: schemaConfig,
        });

        const outputText = response.text;
        if (outputText) {
          const parsedData = JSON.parse(outputText);
          console.log(`[IA Fatura] Sucesso com o modelo ${modelName}!`);
          return res.json({
            success: true,
            data: parsedData,
          });
        }
      } catch (err: any) {
        lastError = err;
        const errMsg = err?.message || '';
        const isDemandIssue =
          errMsg.includes('503') ||
          errMsg.includes('high demand') ||
          errMsg.includes('429') ||
          errMsg.includes('UNAVAILABLE') ||
          errMsg.includes('RESOURCE_EXHAUSTED');

        console.warn(`[IA Fatura] Erro no modelo ${modelName} (tentativa ${tentativa}): ${errMsg.slice(0, 150)}`);

        if (isDemandIssue && tentativa < 2) {
          // Pausa curta antes de tentar novamente o mesmo modelo
          await new Promise((r) => setTimeout(r, 1200));
        } else {
          // Passa para o próximo modelo da lista
          break;
        }
      }
    }
  }

  // Se todos os modelos Gemini falharem devido a alta demanda (503/429) e tivermos texto da fatura
  if (textContent) {
    console.log('[IA Fatura] Aplicando parser heurístico inteligente local como contingência...');
    const localResult = parseFaturaHeuristica(textContent);
    if (localResult.transacoes.length > 0) {
      return res.json({
        success: true,
        data: localResult,
        notice: 'Os servidores da IA estão temporariamente sobrecarregados (503). O processamento foi concluído pelo motor local com sucesso!',
      });
    }
  }

  // Mensagem amigável sem expor JSON bruto do Google
  let friendlyMessage = 'O serviço de Inteligência Artificial está temporariamente com alta demanda nos servidores. Por favor, tente novamente em instantes.';
  if (lastError?.message) {
    try {
      const parsedErr = JSON.parse(lastError.message);
      if (parsedErr?.error?.message) {
        friendlyMessage = `Instabilidade temporária nos servidores da IA (${parsedErr.error.code || 503}): ${parsedErr.error.message}`;
      }
    } catch {
      friendlyMessage = `Instabilidade momentânea da IA: ${lastError.message.slice(0, 200)}`;
    }
  }

  return res.status(503).json({
    success: false,
    error: friendlyMessage,
    canRetry: true,
  });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Você no Controle] Servidor iniciado na porta ${PORT}`);
  });
}

startServer();
