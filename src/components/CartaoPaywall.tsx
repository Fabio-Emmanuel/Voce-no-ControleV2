import React, { useState } from 'react';
import { Icons, S, fmt } from '../constants';
import { Icon } from './Icon';

interface CartaoPaywallProps {
  userName?: string;
  onUpgradeSuccess: (plano: 'mensal' | 'anual', metodo: 'pix' | 'cartao') => void;
}

export const CartaoPaywall: React.FC<CartaoPaywallProps> = ({
  userName,
  onUpgradeSuccess,
}) => {
  const [ciclo, setCiclo] = useState<'anual' | 'mensal'>('anual');
  const [showCheckout, setShowCheckout] = useState(false);
  const [metodoPagamento, setMetodoPagamento] = useState<'pix' | 'cartao'>('pix');
  const [cupom, setCupom] = useState('');
  const [cupomAplicado, setCupomAplicado] = useState(false);
  const [cupomErro, setCupomErro] = useState('');
  
  // Cartão Form State
  const [numCartao, setNumCartao] = useState('');
  const [nomeTitular, setNomeTitular] = useState(userName || '');
  const [validade, setValidade] = useState('');
  const [cvv, setCvv] = useState('');
  const [parcelas, setParcelas] = useState('1');

  // Checkout Status
  const [isProcessing, setIsProcessing] = useState(false);
  const [processStep, setProcessStep] = useState('');
  const [pixCopiado, setPixCopiado] = useState(false);

  // Preços
  const precoBaseMensal = 19.90;
  const precoBaseAnualMes = 14.90;
  const precoBaseAnualTotal = 178.80;

  const descontoCupom = cupomAplicado ? 0.20 : 0; // 20% com cupom
  
  const precoFinalMensal = precoBaseMensal * (1 - descontoCupom);
  const precoFinalAnualTotal = precoBaseAnualTotal * (1 - descontoCupom);
  const precoFinalAnualMes = precoFinalAnualTotal / 12;

  const handleAplicarCupom = () => {
    setCupomErro('');
    const code = cupom.trim().toUpperCase();
    if (code === 'PROMO20' || code === 'CONTROLE' || code === 'VIP') {
      setCupomAplicado(true);
    } else {
      setCupomErro('Cupom inválido. Experimente: PROMO20');
    }
  };

  const handleSimularPix = () => {
    setIsProcessing(true);
    setProcessStep('Aguardando confirmação do Pix no Banco Central...');
    setTimeout(() => {
      setProcessStep('Pagamento Pix identificado! Emitindo assinatura PRO...');
      setTimeout(() => {
        setIsProcessing(false);
        onUpgradeSuccess(ciclo, 'pix');
      }, 1000);
    }, 1500);
  };

  const handlePagarCartao = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setProcessStep('Comunicando com a operadora de cartão...');
    setTimeout(() => {
      setProcessStep('Transação autorizada com sucesso! Ativando plano PRO...');
      setTimeout(() => {
        setIsProcessing(false);
        onUpgradeSuccess(ciclo, 'cartao');
      }, 1200);
    }, 1200);
  };

  const pixCode = `00020126580014br.gov.bcb.pix0136vocenocontrole-pro-pix-key-${Date.now()}520400005303986540${(ciclo === 'anual' ? precoFinalAnualTotal : precoFinalMensal).toFixed(2)}5802BR5920VOCE NO CONTROLE SA6009SAO PAULO62070503***6304E8A2`;

  const handleCopiarPix = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(pixCode);
      setPixCopiado(true);
      setTimeout(() => setPixCopiado(false), 3000);
    }
  };

  return (
    <div style={{ padding: "16px 14px 40px" }} className="max-w-2xl mx-auto">
      {/* Top Banner de Destaque */}
      <div
        style={{
          background: "linear-gradient(135deg, rgba(255, 184, 0, 0.15) 0%, rgba(0, 229, 160, 0.12) 100%)",
          border: "1px solid rgba(255, 184, 0, 0.35)",
          borderRadius: 18,
          padding: "24px 20px",
          textAlign: "center",
          position: "relative",
          overflow: "hidden",
          boxShadow: "0 10px 30px rgba(0, 0, 0, 0.5)",
        }}
        className="mb-6"
      >
        <div
          style={{
            position: "absolute",
            top: -20,
            right: -20,
            width: 110,
            height: 110,
            background: "radial-gradient(circle, rgba(255,184,0,0.2) 0%, transparent 70%)",
            borderRadius: "50%",
            pointerEvents: "none",
          }}
        />

        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            background: "rgba(255, 184, 0, 0.18)",
            border: "1px solid rgba(255, 184, 0, 0.4)",
            borderRadius: 20,
            padding: "5px 14px",
            color: "#ffc837",
            fontSize: 12,
            fontWeight: 800,
            letterSpacing: "0.5px",
            textTransform: "uppercase",
            marginBottom: 12,
          }}
        >
          <Icon d={Icons.crown} size={15} color="#ffc837" strokeWidth={2} />
          <span>Recurso Exclusivo PRO</span>
        </div>

        <h1
          style={{
            fontSize: 22,
            fontWeight: 800,
            color: "#ffffff",
            marginBottom: 8,
            lineHeight: 1.25,
            letterSpacing: "-0.3px",
          }}
        >
          Gestão de Cartão de Crédito com <span style={{ color: S.mint }}>Inteligência Artificial</span>
        </h1>

        <p style={{ fontSize: 13, color: "#aaa", lineHeight: 1.5, maxWidth: 480, margin: "0 auto 18px" }}>
          Economize horas todo mês: importe a fatura em PDF do seu cartão e nossa IA extrai, separa e categoriza cada despesa automaticamente.
        </p>

        {/* Mock Preview Card */}
        <div
          style={{
            background: "#161616",
            border: "1px solid #282828",
            borderRadius: 14,
            padding: "14px 16px",
            maxWidth: 440,
            margin: "0 auto 18px",
            textAlign: "left",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  background: "rgba(0, 229, 160, 0.15)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon d={Icons.sparkles} size={15} color={S.mint} />
              </div>
              <span style={{ fontSize: 12, fontWeight: 700, color: "#eee" }}>
                Exemplo: Fatura Nubank / Itaú / Bradesco
              </span>
            </div>
            <span
              style={{
                fontSize: 10,
                color: "#ffb800",
                background: "rgba(255, 184, 0, 0.12)",
                padding: "2px 8px",
                borderRadius: 6,
                fontWeight: 700,
              }}
            >
              Leitor Gemini 3.8
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 6, opacity: 0.85 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, background: "#1e1e1e", padding: "6px 10px", borderRadius: 6 }}>
              <span style={{ color: "#bbb" }}>Supermercado Pão de Açúcar</span>
              <span style={{ color: S.mint, fontWeight: 700 }}>R$ 342,50 (Alimentação)</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, background: "#1e1e1e", padding: "6px 10px", borderRadius: 6 }}>
              <span style={{ color: "#bbb" }}>Mercado Livre (02/05)</span>
              <span style={{ color: S.mint, fontWeight: 700 }}>R$ 199,80 (Outros)</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, background: "#1e1e1e", padding: "6px 10px", borderRadius: 6 }}>
              <span style={{ color: "#bbb" }}>Netflix Assinatura Mensal</span>
              <span style={{ color: S.mint, fontWeight: 700 }}>R$ 55,90 (Assinaturas)</span>
            </div>
          </div>

          {/* Overlay de Bloqueio */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "rgba(10, 10, 10, 0.75)",
              backdropFilter: "blur(2px)",
              borderRadius: 14,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 4,
            }}
          >
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: "50%",
                background: "rgba(255, 184, 0, 0.2)",
                border: "1px solid rgba(255, 184, 0, 0.5)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon d={Icons.lock} size={18} color="#ffb800" />
            </div>
            <span style={{ fontSize: 12, fontWeight: 700, color: "#fff" }}>
              Desbloqueie para ler suas próprias faturas
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowCheckout(true);
            setTimeout(() => {
              const el = document.getElementById('checkout-anchor');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }, 100);
          }}
          style={{
            ...S.btn(S.mint),
            maxWidth: 380,
            margin: "0 auto",
            fontSize: 15,
            fontWeight: 800,
            padding: "14px 24px",
            boxShadow: "0 6px 20px rgba(0, 229, 160, 0.4)",
          }}
          className="hover:scale-102 active:scale-98 transition-all"
        >
          <Icon d={Icons.crown} size={20} color="#0d0d0d" />
          <span>Desbloquear Recurso de Cartão</span>
        </button>
      </div>

      {/* Grid de Benefícios do Recurso */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
        <div style={{ background: "#141414", border: "1px solid #222", borderRadius: 12, padding: "14px 16px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <div style={{ color: S.mint }}>📄</div>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: "#fff" }}>Importação Direta de PDF</h3>
          </div>
          <p style={{ fontSize: 12, color: "#888", lineHeight: 1.4 }}>
            Compatível com faturas de qualquer banco do Brasil (Nubank, Itaú, Bradesco, Santander, Inter, C6, etc.).
          </p>
        </div>

        <div style={{ background: "#141414", border: "1px solid #222", borderRadius: 12, padding: "14px 16px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <div style={{ color: "#ffb800" }}>🧠</div>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: "#fff" }}>Classificação Inteligente</h3>
          </div>
          <p style={{ fontSize: 12, color: "#888", lineHeight: 1.4 }}>
            A IA descobre se o gasto foi alimentação, farmácia, transporte, lazer ou moradia sem você precisar digitar nada.
          </p>
        </div>

        <div style={{ background: "#141414", border: "1px solid #222", borderRadius: 12, padding: "14px 16px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <div style={{ color: "#4da6ff" }}>🔢</div>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: "#fff" }}>Rastreamento de Parcelas</h3>
          </div>
          <p style={{ fontSize: 12, color: "#888", lineHeight: 1.4 }}>
            Identifica quais compras foram parceladas (ex: 3 de 10) e calcula os comprometimentos do seu orçamento.
          </p>
        </div>

        <div style={{ background: "#141414", border: "1px solid #222", borderRadius: 12, padding: "14px 16px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <div style={{ color: "#b366ff" }}>⚡</div>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: "#fff" }}>Lançamento em 1 Clique</h3>
          </div>
          <p style={{ fontSize: 12, color: "#888", lineHeight: 1.4 }}>
            Envie a fatura completa ou selecione compras individuais para entrar diretamente no seu contas a pagar.
          </p>
        </div>
      </div>

      {/* Comparativo Gratuito vs PRO */}
      <div style={{ background: "#121212", border: "1px solid #1f1f1f", borderRadius: 14, padding: "16px", marginBottom: 20 }}>
        <h3 style={{ fontSize: 13, fontWeight: 700, color: "#aaa", textTransform: "uppercase", letterSpacing: 1, marginBottom: 12, textAlign: "center" }}>
          Comparativo de Acesso
        </h3>
        
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", background: "#181818", borderRadius: 8, fontSize: 12 }}>
            <span style={{ color: "#ccc" }}>Controle de Contas a Pagar</span>
            <span style={{ color: S.mint, fontWeight: 700 }}>Liberado no Gratuito</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", background: "#181818", borderRadius: 8, fontSize: 12 }}>
            <span style={{ color: "#ccc" }}>Cadastro de Receitas & Saldo</span>
            <span style={{ color: S.mint, fontWeight: 700 }}>Liberado no Gratuito</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", background: "#181818", borderRadius: 8, fontSize: 12 }}>
            <span style={{ color: "#ccc" }}>Relatórios e Gráficos Gerais</span>
            <span style={{ color: S.mint, fontWeight: 700 }}>Liberado no Gratuito</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", background: "rgba(255, 184, 0, 0.08)", border: "1px solid rgba(255, 184, 0, 0.25)", borderRadius: 8, fontSize: 12 }}>
            <span style={{ color: "#fff", fontWeight: 700, display: "flex", alignItems: "center", gap: 6 }}>
              <Icon d={Icons.crown} size={14} color="#ffb800" />
              Importação & Análise de Faturas por IA
            </span>
            <span style={{ color: "#ffc837", fontWeight: 800 }}>Exclusivo PRO 🔒</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", background: "rgba(255, 184, 0, 0.08)", border: "1px solid rgba(255, 184, 0, 0.25)", borderRadius: 8, fontSize: 12 }}>
            <span style={{ color: "#fff", fontWeight: 700, display: "flex", alignItems: "center", gap: 6 }}>
              <Icon d={Icons.crown} size={14} color="#ffb800" />
              Metas Mensais & Limites por Categoria
            </span>
            <span style={{ color: "#ffc837", fontWeight: 800 }}>Exclusivo PRO 🔒</span>
          </div>
        </div>
      </div>

      {/* Seletor de Planos e Checkout */}
      <div id="checkout-anchor" style={{ background: "#131313", border: "1px solid #262626", borderRadius: 16, padding: "20px 18px", boxShadow: "0 8px 30px rgba(0,0,0,0.4)" }}>
        <div style={{ textAlign: "center", marginBottom: 18 }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: "#fff", marginBottom: 4 }}>
            Escolha seu Plano de Acesso
          </h2>
          <p style={{ fontSize: 12, color: "#777" }}>
            Cancele a qualquer momento • 7 dias de garantia incondicional
          </p>
        </div>

        {/* Toggle Anual / Mensal */}
        <div style={{ display: "flex", gap: 10, marginBottom: 18 }}>
          <button
            type="button"
            onClick={() => setCiclo('anual')}
            style={{
              flex: 1,
              background: ciclo === 'anual' ? 'rgba(0, 229, 160, 0.1)' : '#181818',
              border: ciclo === 'anual' ? `2px solid ${S.mint}` : '1px solid #282828',
              borderRadius: 12,
              padding: "14px 10px",
              textAlign: "left",
              cursor: "pointer",
              position: "relative",
            }}
          >
            <div style={{ position: "absolute", top: -8, right: 10, background: S.mint, color: "#0d0d0d", fontSize: 9, fontWeight: 900, padding: "2px 6px", borderRadius: 4 }}>
              ECONOMIZE 25%
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, color: ciclo === 'anual' ? S.mint : '#fff', marginBottom: 2 }}>
              Plano Anual
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
              <span style={{ fontSize: 18, fontWeight: 900, color: "#fff" }}>
                R$ {precoFinalAnualMes.toFixed(2).replace('.', ',')}
              </span>
              <span style={{ fontSize: 10, color: "#888" }}>/mês</span>
            </div>
            <div style={{ fontSize: 10, color: "#666", marginTop: 4 }}>
              R$ {precoFinalAnualTotal.toFixed(2).replace('.', ',')} cobrado anualmente
            </div>
          </button>

          <button
            type="button"
            onClick={() => setCiclo('mensal')}
            style={{
              flex: 1,
              background: ciclo === 'mensal' ? 'rgba(0, 229, 160, 0.1)' : '#181818',
              border: ciclo === 'mensal' ? `2px solid ${S.mint}` : '1px solid #282828',
              borderRadius: 12,
              padding: "14px 10px",
              textAlign: "left",
              cursor: "pointer",
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 700, color: ciclo === 'mensal' ? S.mint : '#fff', marginBottom: 2 }}>
              Plano Mensal
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
              <span style={{ fontSize: 18, fontWeight: 900, color: "#fff" }}>
                R$ {precoFinalMensal.toFixed(2).replace('.', ',')}
              </span>
              <span style={{ fontSize: 10, color: "#888" }}>/mês</span>
            </div>
            <div style={{ fontSize: 10, color: "#666", marginTop: 4 }}>
              Sem fidelidade, renovação mensal
            </div>
          </button>
        </div>

        {/* Cupom de Desconto */}
        <div style={{ marginBottom: 18 }}>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              type="text"
              placeholder="Tem um cupom? (Ex: PROMO20)"
              value={cupom}
              onChange={(e) => setCupom(e.target.value)}
              disabled={cupomAplicado}
              style={{
                ...S.input,
                fontSize: 12,
                textTransform: "uppercase",
                flex: 1,
              }}
            />
            <button
              type="button"
              onClick={handleAplicarCupom}
              disabled={cupomAplicado || !cupom.trim()}
              style={{
                background: cupomAplicado ? "rgba(0, 229, 160, 0.2)" : "#222",
                border: "1px solid #333",
                borderRadius: 10,
                padding: "0 14px",
                color: cupomAplicado ? S.mint : "#fff",
                fontSize: 12,
                fontWeight: 700,
                cursor: cupomAplicado ? "default" : "pointer",
              }}
            >
              {cupomAplicado ? "✓ Aplicado" : "Aplicar"}
            </button>
          </div>
          {cupomErro && (
            <div style={{ fontSize: 11, color: "#ff4d4d", marginTop: 4 }}>{cupomErro}</div>
          )}
          {cupomAplicado && (
            <div style={{ fontSize: 11, color: S.mint, marginTop: 4, fontWeight: 600 }}>
              🎉 Cupom aplicado com sucesso! 20% de desconto concedido.
            </div>
          )}
        </div>

        {/* Escolha do Método de Pagamento */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#aaa", marginBottom: 8 }}>
            Forma de Pagamento:
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              onClick={() => setMetodoPagamento('pix')}
              style={{
                flex: 1,
                background: metodoPagamento === 'pix' ? 'rgba(0, 229, 160, 0.12)' : '#1a1a1a',
                border: metodoPagamento === 'pix' ? `1px solid ${S.mint}` : '1px solid #333',
                borderRadius: 10,
                padding: "10px",
                color: metodoPagamento === 'pix' ? S.mint : '#ccc',
                fontWeight: 700,
                fontSize: 13,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                cursor: "pointer",
              }}
            >
              <Icon d={Icons.qrcode} size={16} />
              <span>Pix Instantâneo</span>
            </button>

            <button
              type="button"
              onClick={() => setMetodoPagamento('cartao')}
              style={{
                flex: 1,
                background: metodoPagamento === 'cartao' ? 'rgba(0, 229, 160, 0.12)' : '#1a1a1a',
                border: metodoPagamento === 'cartao' ? `1px solid ${S.mint}` : '1px solid #333',
                borderRadius: 10,
                padding: "10px",
                color: metodoPagamento === 'cartao' ? S.mint : '#ccc',
                fontWeight: 700,
                fontSize: 13,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                cursor: "pointer",
              }}
            >
              <Icon d={Icons.cartao} size={16} />
              <span>Cartão de Crédito</span>
            </button>
          </div>
        </div>

        {/* Formulário / Tela do Método Selecionado */}
        {metodoPagamento === 'pix' ? (
          <div style={{ background: "#171717", border: "1px solid #262626", borderRadius: 12, padding: "16px", textAlign: "center", marginBottom: 18 }}>
            <div style={{ display: "inline-block", background: "#fff", padding: "10px", borderRadius: 10, marginBottom: 12 }}>
              {/* QR Code Simulado SVG */}
              <svg width="130" height="130" viewBox="0 0 130 130">
                <rect width="130" height="130" fill="#ffffff" />
                {/* Cantos de Localização */}
                <rect x="10" y="10" width="30" height="30" fill="#000" />
                <rect x="16" y="16" width="18" height="18" fill="#fff" />
                <rect x="20" y="20" width="10" height="10" fill="#000" />

                <rect x="90" y="10" width="30" height="30" fill="#000" />
                <rect x="96" y="16" width="18" height="18" fill="#fff" />
                <rect x="100" y="20" width="10" height="10" fill="#000" />

                <rect x="10" y="90" width="30" height="30" fill="#000" />
                <rect x="16" y="96" width="18" height="18" fill="#fff" />
                <rect x="20" y="100" width="10" height="10" fill="#000" />

                {/* Padrões Internos */}
                <rect x="50" y="15" width="8" height="8" fill="#000" />
                <rect x="65" y="15" width="8" height="8" fill="#000" />
                <rect x="50" y="30" width="8" height="8" fill="#000" />
                <rect x="65" y="30" width="15" height="8" fill="#000" />
                
                <rect x="15" y="50" width="8" height="8" fill="#000" />
                <rect x="30" y="50" width="15" height="8" fill="#000" />
                <rect x="55" y="50" width="20" height="8" fill="#000" />
                <rect x="85" y="50" width="8" height="8" fill="#000" />
                <rect x="105" y="50" width="12" height="8" fill="#000" />

                <rect x="15" y="70" width="15" height="8" fill="#000" />
                <rect x="40" y="65" width="8" height="15" fill="#000" />
                <rect x="60" y="70" width="15" height="8" fill="#000" />
                <rect x="85" y="65" width="15" height="15" fill="#000" />
                <rect x="105" y="70" width="10" height="8" fill="#000" />

                <rect x="50" y="90" width="8" height="8" fill="#000" />
                <rect x="65" y="90" width="15" height="8" fill="#000" />
                <rect x="90" y="90" width="8" height="15" fill="#000" />
                <rect x="105" y="95" width="12" height="8" fill="#000" />
                <rect x="50" y="105" width="25" height="8" fill="#000" />
                <rect x="85" y="110" width="8" height="8" fill="#000" />
                <rect x="100" y="110" width="15" height="8" fill="#000" />
              </svg>
            </div>

            <div style={{ fontSize: 13, fontWeight: 700, color: "#fff", marginBottom: 4 }}>
              Total: R$ {(ciclo === 'anual' ? precoFinalAnualTotal : precoFinalMensal).toFixed(2).replace('.', ',')}
            </div>
            <div style={{ fontSize: 11, color: "#888", marginBottom: 12 }}>
              Abra o app do seu banco e escaneie o QR Code ou use o Pix Copia e Cola
            </div>

            <div style={{ display: "flex", gap: 8, maxWidth: 380, margin: "0 auto 14px" }}>
              <input
                type="text"
                readOnly
                value={pixCode}
                style={{
                  ...S.input,
                  fontSize: 11,
                  fontFamily: "monospace",
                  color: "#aaa",
                  background: "#111",
                }}
              />
              <button
                type="button"
                onClick={handleCopiarPix}
                style={{
                  background: pixCopiado ? S.mint : "#2a2a2a",
                  color: pixCopiado ? "#0d0d0d" : "#fff",
                  border: "1px solid #444",
                  borderRadius: 10,
                  padding: "0 14px",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                {pixCopiado ? "Copiado!" : "Copiar"}
              </button>
            </div>

            <button
              type="button"
              onClick={handleSimularPix}
              disabled={isProcessing}
              style={{
                ...S.btn(S.mint),
                fontSize: 14,
                fontWeight: 800,
                padding: "12px 18px",
              }}
              className="hover:scale-101 active:scale-99"
            >
              {isProcessing ? (
                <>
                  <Icon d={Icons.refresh} size={16} className="animate-spin" />
                  <span>{processStep || 'Verificando...'}</span>
                </>
              ) : (
                <>
                  <Icon d={Icons.check} size={18} color="#0d0d0d" strokeWidth={2.5} />
                  <span>Já realizei o Pix (Confirmar Pagamento)</span>
                </>
              )}
            </button>
          </div>
        ) : (
          <form onSubmit={handlePagarCartao} style={{ background: "#171717", border: "1px solid #262626", borderRadius: 12, padding: "16px", marginBottom: 18 }}>
            <div style={{ marginBottom: 10 }}>
              <label style={S.label}>Número do Cartão</label>
              <input
                type="text"
                required
                placeholder="4532 •••• •••• 8890"
                value={numCartao}
                onChange={(e) => setNumCartao(e.target.value)}
                style={S.input}
              />
            </div>

            <div style={{ marginBottom: 10 }}>
              <label style={S.label}>Nome no Cartão</label>
              <input
                type="text"
                required
                placeholder="NOME COMO ESTÁ NO CARTÃO"
                value={nomeTitular}
                onChange={(e) => setNomeTitular(e.target.value.toUpperCase())}
                style={S.input}
              />
            </div>

            <div style={{ display: "flex", gap: 10, marginBottom: 10 }}>
              <div style={{ flex: 1 }}>
                <label style={S.label}>Validade (MM/AA)</label>
                <input
                  type="text"
                  required
                  placeholder="12/29"
                  maxLength={5}
                  value={validade}
                  onChange={(e) => setValidade(e.target.value)}
                  style={S.input}
                />
              </div>

              <div style={{ flex: 1 }}>
                <label style={S.label}>CVV</label>
                <input
                  type="text"
                  required
                  placeholder="123"
                  maxLength={4}
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value)}
                  style={S.input}
                />
              </div>
            </div>

            <div style={{ marginBottom: 14 }}>
              <label style={S.label}>Parcelas</label>
              <select
                value={parcelas}
                onChange={(e) => setParcelas(e.target.value)}
                style={{ ...S.input, cursor: 'pointer' }}
              >
                <option value="1">1x de R$ {(ciclo === 'anual' ? precoFinalAnualTotal : precoFinalMensal).toFixed(2).replace('.', ',')} (sem juros)</option>
                {ciclo === 'anual' && (
                  <>
                    <option value="2">2x de R$ {(precoFinalAnualTotal / 2).toFixed(2).replace('.', ',')} (sem juros)</option>
                    <option value="3">3x de R$ {(precoFinalAnualTotal / 3).toFixed(2).replace('.', ',')} (sem juros)</option>
                    <option value="6">6x de R$ {(precoFinalAnualTotal / 6).toFixed(2).replace('.', ',')} (sem juros)</option>
                    <option value="12">12x de R$ {(precoFinalAnualTotal / 12).toFixed(2).replace('.', ',')} (sem juros)</option>
                  </>
                )}
              </select>
            </div>

            <button
              type="submit"
              disabled={isProcessing}
              style={{
                ...S.btn(S.mint),
                fontSize: 14,
                fontWeight: 800,
                padding: "13px 20px",
              }}
              className="hover:scale-101 active:scale-99"
            >
              {isProcessing ? (
                <>
                  <Icon d={Icons.refresh} size={16} className="animate-spin" />
                  <span>{processStep || 'Processando...'}</span>
                </>
              ) : (
                <>
                  <Icon d={Icons.shield} size={18} color="#0d0d0d" strokeWidth={2.2} />
                  <span>Confirmar Assinatura PRO • R$ {(ciclo === 'anual' ? precoFinalAnualTotal : precoFinalMensal).toFixed(2).replace('.', ',')}</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* Botão de Ativação Rápida para Demonstração e Testes */}
        <div style={{ borderTop: "1px dashed #262626", paddingTop: 14, textAlign: "center" }}>
          <div style={{ fontSize: 11, color: "#666", marginBottom: 6 }}>
            Ambiente de Teste & Avaliação:
          </div>
          <button
            type="button"
            onClick={() => onUpgradeSuccess(ciclo, metodoPagamento)}
            style={{
              background: "none",
              border: "1px dashed rgba(0, 229, 160, 0.4)",
              color: S.mint,
              borderRadius: 8,
              padding: "6px 14px",
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
            }}
            className="hover:bg-[#00e5a0]/10 transition-colors"
          >
            ⚡ Simular Pagamento Aprovado e Ativar PRO Imediatamente
          </button>
        </div>
      </div>
    </div>
  );
};
