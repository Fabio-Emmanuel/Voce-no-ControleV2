import React, { useState } from 'react';
import { Gasto, Receita } from '../types';
import { Icons, CATEGORIAS, CATEGORIAS_RECEITA, S, fmt, fmtDate, nomeMes } from '../constants';
import { Icon } from './Icon';
import { MetasMensais } from './MetasMensais';

interface InicioProps {
  gastos: Gasto[];
  receitas: Receita[];
  saldo: number;
  saldoInicial: number;
  onEditSaldo: (novoSaldo: number) => void;
  onNav: (aba: string) => void;
  onOpenNovo: (tipo: "despesa" | "receita") => void;
  isUserPro: boolean;
  metas: Record<string, number>;
  onSalvarMetas: (novasMetas: Record<string, number>) => void;
  onOpenPlanModal: () => void;
}

export const Inicio: React.FC<InicioProps> = ({
  gastos,
  receitas,
  saldo,
  saldoInicial,
  onEditSaldo,
  onNav,
  onOpenNovo,
  isUserPro,
  metas,
  onSalvarMetas,
  onOpenPlanModal,
}) => {
  const agora = new Date();
  const mesAtual = String(agora.getMonth() + 1).padStart(2, "0");
  const anoAtual = String(agora.getFullYear());

  // Filtro do mês corrente
  const gastosMes = gastos.filter((g) => {
    const [y, m] = (g.data || "").split("-");
    return m === mesAtual && y === anoAtual;
  });

  const receitasMes = receitas.filter((r) => {
    const [y, m] = (r.data || "").split("-");
    return m === mesAtual && y === anoAtual;
  });

  const totalGastosMes = gastosMes.reduce((s, g) => s + g.valor, 0);
  const totalPago = gastosMes.filter((g) => g.pago).reduce((s, g) => s + g.valor, 0);
  const totalPendente = gastosMes.filter((g) => !g.pago).reduce((s, g) => s + g.valor, 0);

  const totalReceitasMes = receitasMes.reduce((s, r) => s + r.valor, 0);
  const totalRecebido = receitasMes.filter((r) => r.recebido).reduce((s, r) => s + r.valor, 0);
  const totalAReceber = receitasMes.filter((r) => !r.recebido).reduce((s, r) => s + r.valor, 0);

  const balancoMensal = totalReceitasMes - totalGastosMes;
  const saldoPrevisto = saldoInicial + totalReceitasMes - totalGastosMes;

  // Próximos vencimentos de contas e previsões de receitas (próximos 7 dias)
  const proximosGastos = gastos
    .filter((g) => {
      if (g.pago) return false;
      const diff =
        (new Date(g.data + "T00:00:00").getTime() - agora.getTime()) / 86400000;
      return diff >= -0.5 && diff <= 10;
    })
    .map((g) => ({ ...g, itemTipo: "gasto" as const }));

  const proximasReceitas = receitas
    .filter((r) => {
      if (r.recebido) return false;
      const diff =
        (new Date(r.data + "T00:00:00").getTime() - agora.getTime()) / 86400000;
      return diff >= -0.5 && diff <= 10;
    })
    .map((r) => ({ ...r, itemTipo: "receita" as const }));

  const proximosGeral = [...proximosGastos, ...proximasReceitas]
    .sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime())
    .slice(0, 5);

  const [editSaldo, setEditSaldo] = useState(false);
  const [novoSaldo, setNovoSaldo] = useState("");

  const handleSalvarSaldo = () => {
    const parsed = parseFloat(novoSaldo);
    onEditSaldo(isNaN(parsed) ? 0 : parsed);
    setEditSaldo(false);
  };

  return (
    <div style={{ padding: "0 18px" }}>
      {/* Cabeçalho */}
      <div style={{ padding: "20px 0 14px", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, letterSpacing: "-0.5px" }}>Início</h1>
          <p style={{ margin: "4px 0 0", color: "#777", fontSize: 13 }}>
            Visão geral de {nomeMes(mesAtual)} {anoAtual}
          </p>
        </div>
      </div>

      {/* Card Principal: Saldo Disponível em Conta */}
      <div
        style={{
          ...S.card,
          background: "linear-gradient(135deg, #13241b 0%, #0d151c 60%, #171822 100%)",
          border: "1px solid rgba(0, 229, 160, 0.25)",
          marginBottom: 14,
          boxShadow: "0 8px 24px rgba(0, 0, 0, 0.5)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <span style={S.label}>SALDO DISPONÍVEL ATUAL</span>
          <span
            style={{
              fontSize: 10,
              fontWeight: 700,
              padding: "2px 8px",
              borderRadius: 12,
              background: saldo >= 0 ? "rgba(0, 229, 160, 0.15)" : "rgba(255, 77, 77, 0.2)",
              color: saldo >= 0 ? S.mint : "#ff4d4d",
              border: `1px solid ${saldo >= 0 ? "rgba(0, 229, 160, 0.3)" : "rgba(255, 77, 77, 0.4)"}`,
            }}
          >
            {saldo >= 0 ? "Positivo" : "Negativo"}
          </span>
        </div>

        {editSaldo ? (
          <div style={{ display: "flex", gap: 8, alignItems: "center", margin: "6px 0 10px" }}>
            <input
              autoFocus
              style={{ ...S.input, fontSize: 22, fontWeight: 800, flex: 1, color: S.mint }}
              type="number"
              step="0.01"
              placeholder="0,00"
              value={novoSaldo}
              onChange={(e) => setNovoSaldo(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSalvarSaldo();
                if (e.key === "Escape") setEditSaldo(false);
              }}
            />
            <button
              type="button"
              style={S.btnSm(S.mint, "#0d0d0d")}
              onClick={handleSalvarSaldo}
            >
              <Icon d={Icons.check} size={16} color="#0d0d0d" strokeWidth={2.5} />
            </button>
          </div>
        ) : (
          <div
            onClick={() => {
              setNovoSaldo(String(saldoInicial || 0));
              setEditSaldo(true);
            }}
            style={{ cursor: "pointer", margin: "4px 0" }}
            title="Clique para editar o saldo base em conta"
          >
            <div style={{ fontSize: 32, fontWeight: 800, color: S.mint, letterSpacing: "-0.5px" }}>
              {fmt(saldo)}
            </div>

            {/* Detalhamento do cálculo do saldo */}
            <div style={{ fontSize: 11, color: "#999", marginTop: 6, display: "flex", flexWrap: "wrap", gap: "6px 12px" }}>
              <span>Base: <strong style={{ color: "#ddd" }}>{fmt(saldoInicial)}</strong></span>
              {totalRecebido > 0 && (
                <span style={{ color: S.mint }}>
                  + {fmt(totalRecebido)} recebidos
                </span>
              )}
              {totalPago > 0 && (
                <span style={{ color: "#ff6b6b" }}>
                  - {fmt(totalPago)} pagos
                </span>
              )}
            </div>
          </div>
        )}

        {/* Botões de Ação Rápida: + Receita / + Despesa */}
        <div style={{ display: "flex", gap: 8, marginTop: 14, paddingTop: 12, borderTop: "1px solid rgba(255, 255, 255, 0.08)" }}>
          <button
            type="button"
            onClick={() => onOpenNovo("receita")}
            style={{
              flex: 1,
              background: "rgba(0, 229, 160, 0.15)",
              border: "1px solid rgba(0, 229, 160, 0.35)",
              borderRadius: 10,
              padding: "9px 12px",
              color: S.mint,
              fontWeight: 700,
              fontSize: 12,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              transition: "all .15s",
            }}
            className="hover:bg-[#00e5a0]/25"
          >
            <span style={{ fontSize: 14 }}>💰</span>
            <span>+ Adicionar Receita</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenNovo("despesa")}
            style={{
              flex: 1,
              background: "rgba(255, 255, 255, 0.06)",
              border: "1px solid rgba(255, 255, 255, 0.12)",
              borderRadius: 10,
              padding: "9px 12px",
              color: "#e0e0e0",
              fontWeight: 700,
              fontSize: 12,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              transition: "all .15s",
            }}
            className="hover:border-white/30"
          >
            <span style={{ fontSize: 14 }}>💸</span>
            <span>- Adicionar Gasto</span>
          </button>
        </div>
      </div>

      {/* Grid de 4 Métricas Financeiras */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
        <div style={{ ...S.cardDark, marginBottom: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 10, color: "#888", fontWeight: 700, letterSpacing: 0.5 }}>RECEITAS DO MÊS</span>
            <span style={{ color: S.mint, fontSize: 11 }}>↗</span>
          </div>
          <div style={{ fontSize: 19, fontWeight: 800, color: S.mint, marginTop: 4 }}>
            +{fmt(totalReceitasMes)}
          </div>
          <div style={{ fontSize: 11, color: "#666", marginTop: 2 }}>
            {totalAReceber > 0 ? `${fmt(totalAReceber)} a receber` : `${receitasMes.length} entradas`}
          </div>
        </div>

        <div style={{ ...S.cardDark, marginBottom: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 10, color: "#888", fontWeight: 700, letterSpacing: 0.5 }}>DESPESAS DO MÊS</span>
            <span style={{ color: "#ff6b6b", fontSize: 11 }}>↘</span>
          </div>
          <div style={{ fontSize: 19, fontWeight: 800, color: "#fff", marginTop: 4 }}>
            -{fmt(totalGastosMes)}
          </div>
          <div style={{ fontSize: 11, color: "#666", marginTop: 2 }}>
            {totalPendente > 0 ? `${fmt(totalPendente)} pendente` : "Tudo liquidado"}
          </div>
        </div>

        <div style={{ ...S.cardDark, marginBottom: 0 }}>
          <span style={{ fontSize: 10, color: "#888", fontWeight: 700, letterSpacing: 0.5 }}>BALANÇO MENSAL</span>
          <div
            style={{
              fontSize: 19,
              fontWeight: 800,
              color: balancoMensal >= 0 ? S.mint : "#ff6b6b",
              marginTop: 4,
            }}
          >
            {balancoMensal >= 0 ? `+${fmt(balancoMensal)}` : fmt(balancoMensal)}
          </div>
          <div style={{ fontSize: 11, color: "#666", marginTop: 2 }}>
            {balancoMensal >= 0 ? "Economia prevista" : "Déficit previsto"}
          </div>
        </div>

        <div style={{ ...S.cardDark, marginBottom: 0 }}>
          <span style={{ fontSize: 10, color: "#888", fontWeight: 700, letterSpacing: 0.5 }}>PREVISÃO FINAL</span>
          <div
            style={{
              fontSize: 19,
              fontWeight: 800,
              color: saldoPrevisto >= 0 ? "#fff" : "#ff4d4d",
              marginTop: 4,
            }}
          >
            {fmt(saldoPrevisto)}
          </div>
          <div style={{ fontSize: 11, color: "#666", marginTop: 2 }}>
            Saldo no fim do mês
          </div>
        </div>
      </div>

      {/* Módulo de Metas Mensais por Categoria (Recurso PRO) */}
      <MetasMensais
        gastosMes={gastosMes}
        metas={metas}
        onSalvarMetas={onSalvarMetas}
        isUserPro={isUserPro}
        onOpenPlanModal={onOpenPlanModal}
      />

      {/* Próximos Vencimentos e Recebimentos */}
      {proximosGeral.length > 0 && (
        <div style={S.card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <span style={{ fontWeight: 700, fontSize: 14, display: "flex", alignItems: "center", gap: 6 }}>
              <span>🗓️</span> Próximos Vencimentos & Entradas
            </span>
            <button
              type="button"
              onClick={() => onNav("contas")}
              style={{
                background: "none",
                border: "none",
                color: S.mint,
                fontSize: 12,
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              Ver todas →
            </button>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {proximosGeral.map((item) => {
              const isReceita = item.itemTipo === "receita";
              const diff = Math.ceil(
                (new Date(item.data + "T00:00:00").getTime() - new Date().getTime()) / 86400000
              );
              const isToday = diff === 0;
              const isPast = diff < 0;

              const catIcon = isReceita
                ? CATEGORIAS_RECEITA.find((c) => c.id === item.categoria)?.icon || "wallet"
                : CATEGORIAS.find((c) => c.id === item.categoria)?.icon || "outros";

              return (
                <div
                  key={`${item.itemTipo}-${item.id}`}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "10px 0",
                    borderBottom: "1px solid #242424",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div
                      style={{
                        width: 38,
                        height: 38,
                        background: isReceita ? "rgba(0, 229, 160, 0.15)" : "#222",
                        borderRadius: 10,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <Icon
                        d={Icons[catIcon] || Icons.outros}
                        size={17}
                        color={isReceita ? S.mint : "#999"}
                      />
                    </div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: "#fff", display: "flex", alignItems: "center", gap: 6 }}>
                        <span>{item.descricao}</span>
                        {isReceita && (
                          <span
                            style={{
                              background: "rgba(0, 229, 160, 0.12)",
                              color: S.mint,
                              fontSize: 9,
                              fontWeight: 800,
                              padding: "1px 5px",
                              borderRadius: 4,
                            }}
                          >
                            RECEITA
                          </span>
                        )}
                      </div>
                      <div
                        style={{
                          fontSize: 11,
                          fontWeight: 500,
                          color: isToday || isPast ? (isReceita ? S.mint : "#ff4d4d") : "#888",
                        }}
                      >
                        {isPast
                          ? "Data ultrapassada"
                          : isToday
                          ? isReceita
                            ? "Recebe hoje!"
                            : "Vence hoje!"
                          : `${isReceita ? "Recebe" : "Vence"} em ${diff} dia${diff > 1 ? "s" : ""}`}
                      </div>
                    </div>
                  </div>

                  <div style={{ textAlign: "right" }}>
                    <div
                      style={{
                        fontWeight: 800,
                        fontSize: 14,
                        color: isReceita ? S.mint : "#fff",
                      }}
                    >
                      {isReceita ? `+${fmt(item.valor)}` : fmt(item.valor)}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 600,
                        color: isReceita ? S.mint : isPast || isToday ? "#ff4d4d" : S.yellow,
                      }}
                    >
                      {isReceita ? "A receber" : "Pendente"}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {gastosMes.length === 0 && receitasMes.length === 0 && (
        <div style={{ textAlign: "center", padding: "48px 20px", color: "#666" }}>
          <div style={{ width: 64, height: 64, background: "#161616", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
            <Icon d={Icons.bills} size={32} color="#444" />
          </div>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5 }}>
            Nenhum lançamento registrado neste mês.<br />
            Toque nos botões acima ou no <strong style={{ color: S.mint }}>+</strong> para adicionar despesas e receitas.
          </p>
        </div>
      )}
    </div>
  );
};
