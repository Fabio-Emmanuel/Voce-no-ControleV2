import { CategoriaConfig, Gasto, Receita, FaturaCartao, TransacaoCartao } from './types';

export const Icons: Record<string, string | string[]> = {
  home: "M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z",
  bills: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2",
  plus: "M12 5v14M5 12h14",
  chart: ["M18 20V10", "M12 20V4", "M6 20v-6"],
  history: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
  logout: "M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1",
  edit: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z",
  trash: "M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16",
  check: "M5 13l4 4L19 7",
  wallet: "M3 10h18M3 6h18M3 14h18M3 18h18",
  shield: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
  eye: "M15 12a3 3 0 11-6 0 3 3 0 016 0zM2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z",
  eyeOff: [
    "M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94",
    "M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19",
    "M1 1l22 22"
  ],
  search: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0",
  alert: [
    "M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z",
    "M12 9v4",
    "M12 17h.01"
  ],
  arrowUp: "M5 15l7-7 7 7",
  arrowDown: "M19 9l-7 7-7-7",
  calendar: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
  moradia: "M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z",
  alimentacao: ["M18 8h1a4 4 0 010 8h-1", "M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8z", "M6 1v3M10 1v3M14 1v3"],
  transporte: ["M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v9a2 2 0 01-2 2h-2", "M7 17a2 2 0 100 4 2 2 0 000-4z", "M17 17a2 2 0 100 4 2 2 0 000-4z"],
  saude: ["M22 12h-4l-3 9L9 3l-3 9H2"],
  lazer: "M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  assinaturas: "M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z",
  cartao: "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z",
  investimentos: "M13 7h8m0 0v8m0-8l-8 8-4-4-6 6",
  outros: "M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z",
  upload: "M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12",
  sparkles: ["M12 3l1.912 5.885L20 10.8l-4.756 3.902L16.924 21 12 17.27 7.076 21l1.68-6.298L4 10.8l6.088-1.915L12 3z"],
  fileText: "M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z M14 2v6h6 M16 13H8 M16 17H8 M10 9H8",
  refresh: "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15",
  crown: "M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7zm3 14h14v2H5v-2z",
  lock: ["M19 11H5a2 2 0 00-2 2v7a2 2 0 002 2h14a2 2 0 002-2v-7a2 2 0 00-2-2z", "M7 11V7a5 5 0 0110 0v4"],
  unlock: ["M19 11H5a2 2 0 00-2 2v7a2 2 0 002 2h14a2 2 0 002-2v-7a2 2 0 00-2-2z", "M7 11V7a5 5 0 019.9-1"],
  star: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
  qrcode: ["M3 3h6v6H3V3z", "M15 3h6v6h-6V3z", "M3 15h6v6H3v-6z", "M14 14h3v3h-3v-3z", "M18 18h3v3h-3v-3z", "M18 14h3v2h-3v-2z", "M14 18h2v3h-2v-3z"],
  checkCircle: ["M22 11.08V12a10 10 0 11-5.93-9.14", "M22 4L12 14.01l-3-3"],
  target: ["M12 22a10 10 0 100-20 10 10 0 000 20z", "M12 18a6 6 0 100-12 6 6 0 000 12z", "M12 14a2 2 0 100-4 2 2 0 000 4z"],
  sliders: ["M4 21v-7", "M4 10V3", "M12 21v-9", "M12 8V3", "M20 21v-5", "M20 12V3", "M1 14h6", "M9 8h6", "M17 16h6"],
  flag: "M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zm0 0v6",
};

export const CATEGORIAS: CategoriaConfig[] = [
  { id: "Moradia", label: "Moradia", icon: "moradia" },
  { id: "Alimentação", label: "Alimentação", icon: "alimentacao" },
  { id: "Transporte", label: "Transporte", icon: "transporte" },
  { id: "Saúde", label: "Saúde", icon: "saude" },
  { id: "Lazer", label: "Lazer", icon: "lazer" },
  { id: "Assinaturas", label: "Assinaturas", icon: "assinaturas" },
  { id: "Cartão de Crédito", label: "Cartão de Crédito", icon: "cartao" },
  { id: "Investimentos", label: "Investimentos", icon: "investimentos" },
  { id: "Outros", label: "Outros", icon: "outros" },
];

export const CATEGORIAS_RECEITA: CategoriaConfig[] = [
  { id: "Salário", label: "Salário", icon: "wallet" },
  { id: "Freelance", label: "Freelance", icon: "edit" },
  { id: "Investimentos", label: "Investimentos", icon: "investimentos" },
  { id: "Vendas", label: "Vendas", icon: "cartao" },
  { id: "Reembolso", label: "Reembolso", icon: "refresh" },
  { id: "Outros", label: "Outros", icon: "outros" },
];

export const METODOS = ["Pix", "Débito", "Crédito", "Boleto", "Transferência", "Dinheiro"];

export const fmt = (v: number | string | undefined | null) =>
  Number(v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const fmtDate = (d: string) => {
  if (!d) return "";
  const parts = d.split("-");
  if (parts.length < 3) return d;
  const [y, m, day] = parts;
  return `${day}/${m}/${y}`;
};

export const today = () => new Date().toISOString().split("T")[0];

export const mesAno = (d: string) => {
  if (!d) return "";
  const parts = d.split("-");
  if (parts.length < 2) return "";
  const [y, m] = parts;
  return `${m}/${y}`;
};

export const nomeMes = (m: string | number) => {
  const index = typeof m === "string" ? parseInt(m, 10) - 1 : m - 1;
  const meses = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
  return meses[index] || "";
};

export const loadStorage = <T>(key: string, def: T): T => {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : def;
  } catch {
    return def;
  }
};

export const saveStorage = <T>(key: string, val: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {}
};

// Generates rich sample data based on current date
export const generateDemoData = (): { gastos: Gasto[]; receitas: Receita[]; saldoInicial: number } => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth(); // 0-indexed

  const pad = (n: number) => String(n).padStart(2, "0");
  const makeDate = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;

  const gastos: Gasto[] = [
    // Current month bills
    {
      id: "demo-1",
      descricao: "Aluguel & Condomínio",
      valor: 1850.00,
      categoria: "Moradia",
      metodo: "Boleto",
      data: makeDate(year, month, 5),
      pago: true,
      temRecurso: true,
      obs: "Pago pontualmente com desconto"
    },
    {
      id: "demo-2",
      descricao: "Supermercado Mensal",
      valor: 780.50,
      categoria: "Alimentação",
      metodo: "Débito",
      data: makeDate(year, month, 8),
      pago: true,
      temRecurso: true,
      obs: "Compras do mês"
    },
    {
      id: "demo-3",
      descricao: "Fatura Cartão Nubank",
      valor: 1240.30,
      categoria: "Cartão de Crédito",
      metodo: "Pix",
      data: makeDate(year, month, 15),
      pago: false,
      temRecurso: true,
      obs: "Vencimento próximo"
    },
    {
      id: "demo-4",
      descricao: "Energia Elétrica (Enel)",
      valor: 185.40,
      categoria: "Moradia",
      metodo: "Pix",
      data: makeDate(year, month, 18),
      pago: false,
      temRecurso: false,
      obs: "Código copiado no app"
    },
    {
      id: "demo-5",
      descricao: "Internet Fibra 500MB",
      valor: 119.90,
      categoria: "Moradia",
      metodo: "Pix",
      data: makeDate(year, month, 22),
      pago: false,
      temRecurso: false,
      obs: "Débito automático não configurado"
    },
    {
      id: "demo-6",
      descricao: "Netflix & Spotify",
      valor: 79.80,
      categoria: "Assinaturas",
      metodo: "Crédito",
      data: makeDate(year, month, 25),
      pago: false,
      temRecurso: true,
      obs: "Cobrança automática no cartão"
    },
    {
      id: "demo-7",
      descricao: "Combustível & Shell Box",
      valor: 220.00,
      categoria: "Transporte",
      metodo: "Pix",
      data: makeDate(year, month, 12),
      pago: true,
      temRecurso: true,
      obs: "Abastecimento com desconto"
    },
    {
      id: "demo-8",
      descricao: "Farmácia & Suplementos",
      valor: 145.00,
      categoria: "Saúde",
      metodo: "Débito",
      data: makeDate(year, month, 10),
      pago: true,
      temRecurso: true
    },
    {
      id: "demo-9",
      descricao: "Aporte Tesouro Selic",
      valor: 500.00,
      categoria: "Investimentos",
      metodo: "Transferência",
      data: makeDate(year, month, 6),
      pago: true,
      temRecurso: true,
      obs: "Reserva de emergência"
    },
    // Past Month 1
    {
      id: "demo-p1-1",
      descricao: "Aluguel & Condomínio",
      valor: 1850.00,
      categoria: "Moradia",
      metodo: "Boleto",
      data: makeDate(month === 0 ? year - 1 : year, (month - 1 + 12) % 12, 5),
      pago: true,
      temRecurso: true
    },
    {
      id: "demo-p1-2",
      descricao: "Fatura Cartão Nubank",
      valor: 1410.00,
      categoria: "Cartão de Crédito",
      metodo: "Pix",
      data: makeDate(month === 0 ? year - 1 : year, (month - 1 + 12) % 12, 15),
      pago: true,
      temRecurso: true
    },
    {
      id: "demo-p1-3",
      descricao: "Supermercado",
      valor: 850.00,
      categoria: "Alimentação",
      metodo: "Débito",
      data: makeDate(month === 0 ? year - 1 : year, (month - 1 + 12) % 12, 10),
      pago: true,
      temRecurso: true
    },
    {
      id: "demo-p1-4",
      descricao: "Energia Elétrica",
      valor: 195.00,
      categoria: "Moradia",
      metodo: "Pix",
      data: makeDate(month === 0 ? year - 1 : year, (month - 1 + 12) % 12, 18),
      pago: true,
      temRecurso: true
    },
    // Past Month 2
    {
      id: "demo-p2-1",
      descricao: "Aluguel & Condomínio",
      valor: 1850.00,
      categoria: "Moradia",
      metodo: "Boleto",
      data: makeDate(month <= 1 ? year - 1 : year, (month - 2 + 12) % 12, 5),
      pago: true,
      temRecurso: true
    },
    {
      id: "demo-p2-2",
      descricao: "Fatura Cartão",
      valor: 1180.00,
      categoria: "Cartão de Crédito",
      metodo: "Pix",
      data: makeDate(month <= 1 ? year - 1 : year, (month - 2 + 12) % 12, 15),
      pago: true,
      temRecurso: true
    },
    {
      id: "demo-p2-3",
      descricao: "Revisão Automóvel",
      valor: 640.00,
      categoria: "Transporte",
      metodo: "Crédito",
      data: makeDate(month <= 1 ? year - 1 : year, (month - 2 + 12) % 12, 20),
      pago: true,
      temRecurso: true
    },
    // Past Month 3
    {
      id: "demo-p3-1",
      descricao: "Aluguel & Condomínio",
      valor: 1850.00,
      categoria: "Moradia",
      metodo: "Boleto",
      data: makeDate(month <= 2 ? year - 1 : year, (month - 3 + 12) % 12, 5),
      pago: true,
      temRecurso: true
    },
    {
      id: "demo-p3-2",
      descricao: "Viagem Fim de Semana",
      valor: 750.00,
      categoria: "Lazer",
      metodo: "Pix",
      data: makeDate(month <= 2 ? year - 1 : year, (month - 3 + 12) % 12, 14),
      pago: true,
      temRecurso: true
    }
  ];

  const receitas: Receita[] = [
    {
      id: "rec-demo-1",
      descricao: "Salário Principal",
      valor: 5800.00,
      categoria: "Salário",
      metodo: "Transferência",
      data: makeDate(year, month, 5),
      recebido: true,
      obs: "Depósito em conta corrente"
    },
    {
      id: "rec-demo-2",
      descricao: "Projeto Freelance Design",
      valor: 1450.00,
      categoria: "Freelance",
      metodo: "Pix",
      data: makeDate(year, month, 12),
      recebido: true,
      obs: "Pagamento 2ª parcela"
    },
    {
      id: "rec-demo-3",
      descricao: "Rendimento Fundos / Dividendos",
      valor: 215.40,
      categoria: "Investimentos",
      metodo: "Transferência",
      data: makeDate(year, month, 18),
      recebido: false,
      obs: "Previsão de crédito na corretora"
    },
    {
      id: "rec-demo-4",
      descricao: "Reembolso Despesas Viagem",
      valor: 350.00,
      categoria: "Reembolso",
      metodo: "Pix",
      data: makeDate(year, month, 25),
      recebido: false,
      obs: "Aguardando aprovação do financeiro"
    }
  ];

  return {
    gastos,
    receitas,
    saldoInicial: 4200.00
  };
};

export const S = {
  app: {
    background: "#0d0d0d",
    minHeight: "100vh",
    color: "#fff",
    fontFamily: "'Inter', -apple-system, sans-serif",
    maxWidth: 440,
    margin: "0 auto",
    position: "relative" as const,
    paddingBottom: 85,
    boxShadow: "0 0 50px rgba(0, 0, 0, 0.8)",
  },
  card: {
    background: "#1a1a1a",
    borderRadius: 16,
    padding: "16px 20px",
    marginBottom: 12,
  },
  cardDark: {
    background: "#111",
    borderRadius: 16,
    padding: "16px 20px",
    marginBottom: 12,
    border: "1px solid #222",
  },
  mint: "#00e5a0",
  mintDim: "rgba(0, 229, 160, 0.12)",
  red: "#ff4d4d",
  yellow: "#f5a623",
  input: {
    background: "#111",
    border: "1px solid #2a2a2a",
    borderRadius: 12,
    padding: "14px 16px",
    color: "#fff",
    width: "100%",
    fontSize: 15,
    outline: "none",
    boxSizing: "border-box" as const,
  },
  btn: (bg: string, color = "#0d0d0d") => ({
    background: bg,
    color,
    border: "none",
    borderRadius: 12,
    padding: "14px 20px",
    fontSize: 15,
    fontWeight: 700,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    width: "100%",
    transition: "transform 0.1s ease, filter 0.15s ease",
  }),
  btnSm: (bg: string, color = "#fff") => ({
    background: bg,
    color,
    border: "none",
    borderRadius: 8,
    padding: "7px 12px",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: 5,
    transition: "background 0.15s ease",
  }),
  label: {
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: 1,
    color: "#777",
    textTransform: "uppercase" as const,
    marginBottom: 8,
    display: "block",
  },
  navBar: {
    position: "fixed" as const,
    bottom: 0,
    left: "50%",
    transform: "translateX(-50%)",
    width: "100%",
    maxWidth: 440,
    background: "#111111ee",
    backdropFilter: "blur(12px)",
    borderTop: "1px solid #222",
    display: "flex",
    zIndex: 100,
  },
  navItem: (active: boolean) => ({
    flex: 1,
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    justifyContent: "center",
    padding: "10px 0",
    cursor: "pointer",
    color: active ? "#00e5a0" : "#666",
    fontSize: 11,
    fontWeight: 600,
    gap: 4,
    border: "none",
    background: "none",
    transition: "color 0.15s ease",
  }),
};

export const SAMPLE_INVOICE_TEXT = `NUBANK PAGAMENTOS S.A.
FATURA DO CARTÃO DE CRÉDITO
Titular: Fábio Emmanuel
Vencimento: 20/10/2026
Valor total da fatura: R$ 1.464,70

TRANSAÇÕES:
03 OUT - PÃO DE AÇÚCAR SUPERMERCADOS - R$ 342,50
05 OUT - POSTO SHELL GASOLINA - R$ 180,00
07 OUT - NETFLIX.COM MENSALIDADE - R$ 55,90
09 OUT - IFOOD *RESTAURANTE JAPONES - R$ 128,40
11 OUT - DROGA RAIA FARMÁCIA - R$ 94,20
12 OUT - CINEMARK BRASIL - R$ 84,00
14 OUT - MERCADOLIVRE *CADEIRA (02/05) - R$ 199,80
15 OUT - SPOTIFY FAMILY - R$ 34,90
16 OUT - UBER *TRIP SÃO PAULO - R$ 45,00
17 OUT - AMAZON.COM.BR LIVROS (01/02) - R$ 300,00`;

export const generateDemoFaturaCartao = (): FaturaCartao => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const pad = (n: number) => String(n).padStart(2, "0");
  const makeDate = (d: number) => `${year}-${pad(month + 1)}-${pad(d)}`;

  return {
    id: "fatura-demo-1",
    emissor: "Nubank Mastercard Black",
    mesReferencia: `${nomeMes(month + 1)} / ${year}`,
    dataVencimento: makeDate(20),
    totalFatura: 1464.70,
    importadaEm: new Date().toISOString(),
    transacoes: [
      {
        id: "cc-1",
        data: makeDate(3),
        descricao: "Pão de Açúcar Supermercados",
        valor: 342.50,
        categoria: "Alimentação",
        parcela: null,
        detalhe: "Supermercado e compras para o lar",
        selecionado: true,
      },
      {
        id: "cc-2",
        data: makeDate(5),
        descricao: "Posto Shell Gasolina",
        valor: 180.00,
        categoria: "Transporte",
        parcela: null,
        detalhe: "Combustível para o carro",
        selecionado: true,
      },
      {
        id: "cc-3",
        data: makeDate(7),
        descricao: "Netflix.com Mensalidade",
        valor: 55.90,
        categoria: "Assinaturas",
        parcela: null,
        detalhe: "Streaming de séries e filmes",
        selecionado: true,
      },
      {
        id: "cc-4",
        data: makeDate(9),
        descricao: "iFood *Restaurante Japonês",
        valor: 128.40,
        categoria: "Alimentação",
        parcela: null,
        detalhe: "Alimentação / delivery",
        selecionado: true,
      },
      {
        id: "cc-5",
        data: makeDate(11),
        descricao: "Droga Raia Farmácia",
        valor: 94.20,
        categoria: "Saúde",
        parcela: null,
        detalhe: "Medicamentos e produtos de saúde",
        selecionado: true,
      },
      {
        id: "cc-6",
        data: makeDate(12),
        descricao: "Cinemark Brasil",
        valor: 84.00,
        categoria: "Lazer",
        parcela: null,
        detalhe: "Cinema e entretenimento",
        selecionado: true,
      },
      {
        id: "cc-7",
        data: makeDate(14),
        descricao: "MercadoLivre *Cadeira Home Office",
        valor: 199.80,
        categoria: "Moradia",
        parcela: "2/5",
        detalhe: "Mobiliário e conforto para casa",
        selecionado: true,
      },
      {
        id: "cc-8",
        data: makeDate(15),
        descricao: "Spotify Family",
        valor: 34.90,
        categoria: "Assinaturas",
        parcela: null,
        detalhe: "Assinatura streaming de áudio",
        selecionado: true,
      },
      {
        id: "cc-9",
        data: makeDate(16),
        descricao: "Uber *Trip Viagem",
        valor: 45.00,
        categoria: "Transporte",
        parcela: null,
        detalhe: "Deslocamento urbano",
        selecionado: true,
      },
      {
        id: "cc-10",
        data: makeDate(17),
        descricao: "Amazon.com.br Livros",
        valor: 300.00,
        categoria: "Outros",
        parcela: "1/2",
        detalhe: "Livros e aperfeiçoamento",
        selecionado: true,
      },
    ],
  };
};

