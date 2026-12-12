import React, { useState } from 'react';
import { Gasto, Receita } from '../types';
import { Icons, CATEGORIAS, CATEGORIAS_RECEITA, S, fmt, fmtDate } from '../constants';
import { Icon } from './Icon';
import { ConfirmModal } from './ConfirmModal';

interface ContasProps {
  gastos: Gasto[];
  receitas: Receita[];
  onTogglePago: (id: string | number) => void;
  onToggleRecurso: (id: string | number) => void;
  onToggleRecebido: (id: string | number) => void;
  onEditGasto: (gasto: Gasto) => void;
  onEditReceita: (receita: Receita) => void;
  onDeleteGasto: (id: string | number) => void;
  onDeleteReceita: (id: string | number) => void;
}

export const Contas: React.FC<ContasProps> = ({
  gastos,
  receitas,
  onTogglePago,
  onToggleRecurso,
  onToggleRecebido,
  onEditGasto,
  onEditReceita,
  onDeleteGasto,
  onDeleteReceita,
}) => {
  const [tipoVisualizacao, setTipoVisualizacao] = useState<"todos" | "despesas" | "receitas">("todos");
  const [busca, setBusca] = useState("");
  const [filtroStatus, setFiltroStatus] = useState<string>("todos");
  const [itemParaExcluir, setItemParaExcluir] = useState<{ tipo: "gasto" | "receita"; item: Gasto | Receita } | null>(null);

  const agora = new Date();
  const mesAtual = String(agora.getMonth() + 1).padStart(2, "0");
  const anoAtual = String(agora.getFullYear());

  // Filtrar apenas mês atual
  const gastosMes = gastos.filter((g) => {
    const [y, m] = (g.data || "").split("-");
    return m === mesAtual && y === anoAtual;
  });

  const receitasMes = receitas.filter((r) => {
    const [y, m] = (r.data || "").split("-");
    return m === mesAtual && y === anoAtual;
  });

  const totalDespesas = gastosMes.reduce((s, g) => s + g.valor, 0);
  const totalReceitas = receitasMes.reduce((s, r) => s + r.valor, 0);
  const totalPendente = gastosMes.filter((g) => !g.pago).reduce((s, g) => s + g.valor, 0);
  const totalPago = gastosMes.filter((g) => g.pago).reduce((s, g) => s + g.valor, 0);
  const totalRecebido = receitasMes.filter((r) => r.recebido).reduce((s, r) => s + r.valor, 0);
  const totalAReceber = receitasMes.filter((r) => !r.recebido).reduce((s, r) => s + r.valor, 0);

  // Unificar lançamentos para listagem
  const listaGastosFormatada = gastosMes.map((g) => ({ ...g, itemTipo: "gasto" as const }));
  const listaReceitasFormatada = receitasMes.map((r) => ({ ...r, itemTipo: "receita" as const }));

  let listaUnificada: (
    | (Gasto & { itemTipo: "gasto" })
    | (Receita & { itemTipo: "receita" })
  )[] = [];

  if (tipoVisualizacao === "todos") {
    listaUnificada = [...listaGastosFormatada, ...listaReceitasFormatada];
  } else if (tipoVisualizacao === "despesas") {
    listaUnificada = listaGastosFormatada;
  } else {
    listaUnificada = listaReceitasFormatada;
  }

  const filtrados = listaUnificada
    .filter((item) => {
      const matchBusca =
        (item.descricao || "").toLowerCase().includes(busca.toLowerCase()) ||
        (item.categoria || "").toLowerCase().includes(busca.toLowerCase()) ||
        (item.metodo || "").toLowerCase().includes(busca.toLowerCase());

      if (!matchBusca) return false;

      if (filtroStatus === "pendente") {
        if (item.itemTipo === "gasto") return !item.pago;
        return !item.recebido;
      }
      if (filtroStatus === "liquidado") {
        if (item.itemTipo === "gasto") return item.pago;
        return item.recebido;
      }
      if (filtroStatus === "recurso") {
        if (item.itemTipo === "gasto") return item.temRecurso;
        return false;
      }

      return true;
    })
    .sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime());

  return (
    <div style={{ padding: "0 18px" }}>
      {/* Cabeçalho */}
      <div style={{ padding: "20px 0 14px" }}>
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, letterSpacing: "-0.5px" }}>
          Contas & Lançamentos
        </h1>
        <p style={{ margin: "4px 0 0", color: "#777", fontSize: 13 }}>
          Gerencie despesas a pagar e receitas a receber
        </p>
      </div>

      {/* Tabs Tipo: Todos / Despesas / Receitas */}
      <div
        style={{
          display: "flex",
          background: "#161616",
          borderRadius: 12,
          padding: 4,
          marginBottom: 14,
          border: "1px solid #262626",
        }}
      >
        {[
          { id: "todos", label: `Todos (${gastosMes.length + receitasMes.length})` },
          { id: "despesas", label: `Despesas (${gastosMes.length})` },
          { id: "receitas", label: `Receitas (${receitasMes.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTipoVisualizacao(t.id as any);
              setFiltroStatus("todos");
            }}
            style={{
              flex: 1,
              padding: "8px 6px",
              borderRadius: 8,
              border: "none",
              background: tipoVisualizacao === t.id ? (t.id === "receitas" ? "rgba(0, 229, 160, 0.2)" : t.id === "despesas" ? "rgba(255, 77, 77, 0.2)" : S.mint) : "transparent",
              color: tipoVisualizacao === t.id ? (t.id === "todos" ? "#0d0d0d" : t.id === "receitas" ? S.mint : "#ff6b6b") : "#777",
              fontWeight: 700,
              fontSize: 12,
              cursor: "pointer",
              transition: "all .15s",
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Resumo de Indicadores */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 14 }}>
        <div
          style={{
            background: "#121212",
            borderRadius: 12,
            padding: "10px 8px",
            border: "1px solid #222",
          }}
        >
          <div style={{ fontSize: 9, color: "#777", fontWeight: 700, letterSpacing: 0.5 }}>
            ENTRADAS (MÊS)
          </div>
          <div style={{ fontSize: 13, fontWeight: 800, color: S.mint, marginTop: 2 }}>
            +{fmt(totalReceitas)}
          </div>
          <div style={{ fontSize: 10, color: "#666" }}>
            {fmt(totalRecebido)} rec.
          </div>
        </div>

        <div
          style={{
            background: "#121212",
            borderRadius: 12,
            padding: "10px 8px",
            border: "1px solid #222",
          }}
        >
          <div style={{ fontSize: 9, color: "#777", fontWeight: 700, letterSpacing: 0.5 }}>
            SAÍDAS (MÊS)
          </div>
          <div style={{ fontSize: 13, fontWeight: 800, color: "#ff6b6b", marginTop: 2 }}>
            -{fmt(totalDespesas)}
          </div>
          <div style={{ fontSize: 10, color: "#666" }}>
            {fmt(totalPago)} pago
          </div>
        </div>

        <div
          style={{
            background: "#121212",
            borderRadius: 12,
            padding: "10px 8px",
            border: "1px solid #222",
          }}
        >
          <div style={{ fontSize: 9, color: "#777", fontWeight: 700, letterSpacing: 0.5 }}>
            A LIQUIDAR
          </div>
          <div style={{ fontSize: 13, fontWeight: 800, color: S.yellow, marginTop: 2 }}>
            {fmt(totalPendente)}
          </div>
          <div style={{ fontSize: 10, color: "#666" }}>
            {totalAReceber > 0 ? `+${fmt(totalAReceber)} a rec.` : "Contas pend."}
          </div>
        </div>
      </div>

      {/* Busca */}
      <div style={{ position: "relative", marginBottom: 10 }}>
        <div style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", display: "flex", alignItems: "center" }}>
          <Icon d={Icons.search} size={15} color="#666" />
        </div>
        <input
          style={{ ...S.input, paddingLeft: 38, padding: "10px 14px 10px 38px", fontSize: 13 }}
          placeholder="Buscar por descrição, categoria ou método..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        {busca && (
          <button
            type="button"
            onClick={() => setBusca("")}
            style={{
              position: "absolute",
              right: 12,
              top: "50%",
              transform: "translateY(-50%)",
              background: "#222",
              border: "none",
              borderRadius: "50%",
              width: 18,
              height: 18,
              color: "#aaa",
              cursor: "pointer",
              fontSize: 12,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            ×
          </button>
        )}
      </div>

      {/* Filtros em Pills */}
      <div style={{ display: "flex", gap: 6, marginBottom: 14, overflowX: "auto", paddingBottom: 4 }}>
        {[
          { id: "todos", label: "Todos" },
          { id: "pendente", label: "Pendentes / A Receber" },
          { id: "liquidado", label: "Pagos / Recebidos" },
          ...(tipoVisualizacao !== "receitas" ? [{ id: "recurso", label: "Com Recurso" }] : []),
        ].map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFiltroStatus(f.id)}
            style={{
              background: filtroStatus === f.id ? S.mint : "#181818",
              color: filtroStatus === f.id ? "#0d0d0d" : "#888",
              border: "1px solid " + (filtroStatus === f.id ? S.mint : "#2a2a2a"),
              borderRadius: 20,
              padding: "6px 12px",
              fontSize: 11,
              fontWeight: 700,
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Lista de Contas e Receitas */}
      {filtrados.length === 0 ? (
        <div style={{ textAlign: "center", padding: "48px 20px", color: "#666" }}>
          <div style={{ width: 56, height: 56, background: "#161616", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px" }}>
            <Icon d={Icons.bills} size={28} color="#444" />
          </div>
          <p style={{ margin: 0, fontSize: 14 }}>Nenhum lançamento encontrado para os filtros selecionados.</p>
        </div>
      ) : (
        filtrados.map((item) => {
          const isReceita = item.itemTipo === "receita";
          const isLiquidado = isReceita ? item.recebido : item.pago;
          const isVencido =
            !isLiquidado &&
            new Date(item.data + "T00:00:00").getTime() < agora.setHours(0, 0, 0, 0);

          const catIcon = isReceita
            ? CATEGORIAS_RECEITA.find((c) => c.id === item.categoria)?.icon || "wallet"
            : CATEGORIAS.find((c) => c.id === item.categoria)?.icon || "outros";

          return (
            <div
              key={`${item.itemTipo}-${item.id}`}
              style={{
                background: "#161616",
                borderRadius: 16,
                padding: "14px 16px",
                marginBottom: 12,
                border: `1px solid ${
                  isReceita
                    ? isLiquidado
                      ? "rgba(0, 229, 160, 0.3)"
                      : "rgba(0, 229, 160, 0.15)"
                    : isLiquidado
                    ? "rgba(0, 229, 160, 0.2)"
                    : isVencido
                    ? "rgba(255, 77, 77, 0.3)"
                    : "#262626"
                }`,
                position: "relative",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      background: isReceita
                        ? "rgba(0, 229, 160, 0.15)"
                        : isLiquidado
                        ? "rgba(0, 229, 160, 0.12)"
                        : "#222",
                      borderRadius: 12,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Icon
                      d={Icons[catIcon] || Icons.outros}
                      size={20}
                      color={isReceita || isLiquidado ? S.mint : "#999"}
                    />
                  </div>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span
                        style={{
                          fontWeight: 700,
                          fontSize: 15,
                          textDecoration: isLiquidado ? "line-through" : "none",
                          color: isLiquidado ? "#888" : "#fff",
                        }}
                      >
                        {item.descricao}
                      </span>
                      {isReceita && (
                        <span
                          style={{
                            background: "rgba(0, 229, 160, 0.15)",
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
                    <div style={{ fontSize: 12, color: "#777", marginTop: 2 }}>
                      {item.categoria} • <span style={{ color: "#aaa" }}>{item.metodo}</span>
                    </div>
                  </div>
                </div>

                <div style={{ textAlign: "right" }}>
                  <div
                    style={{
                      fontWeight: 800,
                      fontSize: 16,
                      color: isReceita ? S.mint : isLiquidado ? S.mint : "#fff",
                    }}
                  >
                    {isReceita ? `+${fmt(item.valor)}` : fmt(item.valor)}
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      marginTop: 2,
                      color: isReceita
                        ? isLiquidado
                          ? S.mint
                          : S.yellow
                        : isVencido
                        ? "#ff4d4d"
                        : isLiquidado
                        ? S.mint
                        : "#888",
                    }}
                  >
                    {isReceita
                      ? isLiquidado
                        ? "Recebido ✓"
                        : `Previsto: ${fmtDate(item.data)}`
                      : isVencido
                      ? "⚠️ Vencido"
                      : isLiquidado
                      ? "Pago"
                      : fmtDate(item.data)}
                  </div>
                </div>
              </div>

              {item.obs && (
                <div
                  style={{
                    fontSize: 12,
                    color: "#888",
                    fontStyle: "italic",
                    marginBottom: 10,
                    paddingLeft: 46,
                    lineHeight: 1.4,
                  }}
                >
                  📝 {item.obs}
                </div>
              )}

              {/* Botões de Ação */}
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", paddingTop: 4, borderTop: "1px solid #202020" }}>
                {isReceita ? (
                  <button
                    type="button"
                    onClick={() => onToggleRecebido(item.id)}
                    style={{
                      ...S.btnSm(
                        (item as Receita).recebido ? "rgba(0, 229, 160, 0.2)" : "#222",
                        (item as Receita).recebido ? S.mint : "#888"
                      ),
                      border: `1px solid ${
                        (item as Receita).recebido ? "rgba(0, 229, 160, 0.4)" : "#333"
                      }`,
                      borderRadius: 8,
                    }}
                  >
                    <Icon d={Icons.check} size={13} color={(item as Receita).recebido ? S.mint : "#888"} strokeWidth={2.2} />
                    {(item as Receita).recebido ? "Recebido ✓" : "Marcar Recebido"}
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => onToggleRecurso(item.id)}
                      style={{
                        ...S.btnSm(
                          (item as Gasto).temRecurso ? "rgba(0, 229, 160, 0.15)" : "#222",
                          (item as Gasto).temRecurso ? S.mint : "#888"
                        ),
                        border: `1px solid ${
                          (item as Gasto).temRecurso ? "rgba(0, 229, 160, 0.3)" : "#333"
                        }`,
                        borderRadius: 8,
                      }}
                    >
                      <Icon d={Icons.wallet} size={13} color={(item as Gasto).temRecurso ? S.mint : "#888"} />
                      {(item as Gasto).temRecurso ? "Reservado" : "Reservar"}
                    </button>

                    <button
                      type="button"
                      onClick={() => onTogglePago(item.id)}
                      style={{
                        ...S.btnSm(
                          (item as Gasto).pago ? "rgba(0, 229, 160, 0.2)" : "#222",
                          (item as Gasto).pago ? S.mint : "#888"
                        ),
                        border: `1px solid ${
                          (item as Gasto).pago ? "rgba(0, 229, 160, 0.4)" : "#333"
                        }`,
                        borderRadius: 8,
                      }}
                    >
                      <Icon d={Icons.check} size={13} color={(item as Gasto).pago ? S.mint : "#888"} strokeWidth={2.2} />
                      {(item as Gasto).pago ? "Pago ✓" : "Pagar"}
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (isReceita) {
                      onEditReceita(item as Receita);
                    } else {
                      onEditGasto(item as Gasto);
                    }
                  }}
                  style={{
                    ...S.btnSm("#222", "#bbb"),
                    border: "1px solid #333",
                    borderRadius: 8,
                  }}
                >
                  <Icon d={Icons.edit} size={13} color="#bbb" />
                  Editar
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setItemParaExcluir({
                      tipo: isReceita ? "receita" : "gasto",
                      item,
                    })
                  }
                  style={{
                    ...S.btnSm("rgba(255, 77, 77, 0.1)", "#ff4d4d"),
                    border: "1px solid rgba(255, 77, 77, 0.25)",
                    borderRadius: 8,
                    marginLeft: "auto",
                  }}
                >
                  <Icon d={Icons.trash} size={13} color="#ff4d4d" />
                  Excluir
                </button>
              </div>
            </div>
          );
        })
      )}

      {/* Modal de Confirmação de Exclusão */}
      <ConfirmModal
        isOpen={Boolean(itemParaExcluir)}
        title={itemParaExcluir?.tipo === "receita" ? "Excluir Receita?" : "Excluir Conta?"}
        message={`Deseja realmente remover permanentemente "${itemParaExcluir?.item.descricao}" no valor de ${fmt(itemParaExcluir?.item.valor)}?`}
        confirmText="Sim, excluir"
        cancelText="Voltar"
        danger
        onConfirm={() => {
          if (itemParaExcluir) {
            if (itemParaExcluir.tipo === "receita") {
              onDeleteReceita(itemParaExcluir.item.id);
            } else {
              onDeleteGasto(itemParaExcluir.item.id);
            }
            setItemParaExcluir(null);
          }
        }}
        onCancel={() => setItemParaExcluir(null)}
      />
    </div>
  );
};
