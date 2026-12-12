export interface Gasto {
  id: string | number;
  descricao: string;
  valor: number;
  categoria: string;
  metodo: string;
  data: string; // YYYY-MM-DD
  pago: boolean;
  temRecurso: boolean;
  obs?: string;
}

export interface Receita {
  id: string | number;
  descricao: string;
  valor: number;
  categoria: string;
  metodo: string;
  data: string; // YYYY-MM-DD
  recebido: boolean;
  obs?: string;
}

export interface User {
  email: string;
  nome: string;
  plano?: 'free' | 'pro';
  assinaturaAtiva?: boolean;
  dataAssinatura?: string;
  tipoPlano?: 'mensal' | 'anual';
  metodoPagamento?: 'pix' | 'cartao';
}

export interface CategoriaConfig {
  id: string;
  label: string;
  icon: string;
}

export interface TransacaoCartao {
  id: string | number;
  data: string; // YYYY-MM-DD
  descricao: string;
  valor: number;
  categoria: string;
  parcela?: string | null;
  detalhe?: string;
  selecionado?: boolean;
}

export interface FaturaCartao {
  id: string;
  emissor: string;
  mesReferencia: string;
  dataVencimento?: string;
  totalFatura: number;
  transacoes: TransacaoCartao[];
  importadaEm: string;
}

export interface MetaCategoria {
  categoria: string;
  limite: number;
}

