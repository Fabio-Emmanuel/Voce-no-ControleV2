import React, { useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, Legend } from 'recharts';
import { Gasto, Receita } from '../types';
import { CATEGORIAS, CATEGORIAS_RECEITA, S, fmt, nomeMes } from '../constants';
import { Icon } from './Icon';
import { Icons } from '../constants';

interface RelatoriosProps {
  gastos: Gasto[];
  receitas?: Receita[];
}

export const Relatorios: React.FC<RelatoriosProps> = ({ gastos, receitas = [] }) => {
  const [periodo, setPeriodo] = useState<"mensal" | "trimestral" | "semestral" | "anual">("mensal");
  const agora = new Date();
  const mesAtual = agora.getMonth() + 1;
  const anoAtual = agora.getFullYear();

  const filtrarGastosPorPeriodo = () => {
    if (periodo === "mensal") {
      return gastos.filter((g) => {
        const [y, m] = (g.data || "").split("-");
        return parseInt(m, 10) === mesAtual && parseInt(y, 10) === anoAtual;
      });
    }
    if (periodo === "trimestral") {
      return gastos.filter((g) => {
        const [y, m] = (g.data || "").split("-");
        const diff = (anoAtual - parseInt(y, 10)) * 12 + (mesAtual - parseInt(m, 10));
        return diff >= 0 && diff < 3;
      });
    }
    if (periodo === "semestral") {
      return gastos.filter((g) => {
        const [y, m] = (g.data || "").split("-");
        const diff = (anoAtual - parseInt(y, 10)) * 12 + (mesAtual - parseInt(m, 10));
        return diff >= 0 && diff < 6;
      });
    }
    return gastos.filter((g) => {
      const [y] = (g.data || "").split("-");
      return parseInt(y, 10) === anoAtual;
    });
  };

  const filtrarReceitasPorPeriodo = () => {
    if (periodo === "mensal") {
      return receitas.filter((r) => {
        const [y, m] = (r.data || "").split("-");
        return parseInt(m, 10) === mesAtual && parseInt(y, 10) === anoAtual;
      });
    }
    if (periodo === "trimestral") {
      return receitas.filter((r) => {
        const [y, m] = (r.data || "").split("-");
        const diff = (anoAtual - parseInt(y, 10)) * 12 + (mesAtual - parseInt(m, 10));
        return diff >= 0 && diff < 3;
      });
    }
    if (periodo === "semestral") {
      return receitas.filter((r) => {
        const [y, m] = (r.data || "").split("-");
        const diff = (anoAtual - parseInt(y, 10)) * 12 + (mesAtual - parseInt(m, 10));
        return diff >= 0 && diff < 6;
      });
    }
    return receitas.filter((r) => {
      const [y] = (r.data || "").split("-");
      return parseInt(y, 10) === anoAtual;
    });
  };

  const gFiltrados = filtrarGastosPorPeriodo();
  const rFiltradas = filtrarReceitasPorPeriodo();

  const totalGastos = gFiltrados.reduce((s, g) => s + g.valor, 0);
  const totalReceitas = rFiltradas.reduce((s, r) => s + r.valor, 0);
  const balancoLiquido = totalReceitas - totalGastos;

  const porCategoriaGastos = CATEGORIAS.map((c) => ({
    name: c.label,
    value: gFiltrados
      .filter((g) => g.categoria === c.id)
      .reduce((s, g) => s + g.valor, 0),
  }))
    .filter((c) => c.value > 0)
    .sort((a, b) => b.value - a.value);

  // Evolução 6 Meses comparando Receitas vs Despesas
  const evolucao6Meses = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(anoAtual, mesAtual - 1 - i, 1);
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const y = String(d.getFullYear());

    const despesasVal = gastos
      .filter((g) => {
        const [gy, gm] = (g.data || "").split("-");
        return gm === m && gy === y;
      })
      .reduce((s, g) => s + g.valor, 0);

    const receitasVal = receitas
      .filter((r) => {
        const [ry, rm] = (r.data || "").split("-");
        return rm === m && ry === y;
      })
      .reduce((s, r) => s + r.valor, 0);

    evolucao6Meses.push({
      name: nomeMes(m),
      Receitas: receitasVal,
      Despesas: despesasVal,
    });
  }

  const COLORS = [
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
    <div style={{ padding: "0 18px" }}>
      <div style={{ padding: "20px 0 14px" }}>
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, letterSpacing: "-0.5px" }}>Relatórios</h1>
        <p style={{ margin: "4px 0 0", color: "#777", fontSize: 13 }}>
          Estatísticas, receitas e evolução dos seus gastos
        </p>
      </div>

      {/* Seletor de Período */}
      <div
        style={{
          display: "flex",
          gap: 4,
          marginBottom: 16,
          background: "#161616",
          borderRadius: 12,
          padding: 4,
          border: "1px solid #262626",
        }}
      >
        {[
          ["mensal", "Mensal"],
          ["trimestral", "Trimestral"],
          ["semestral", "Semestral"],
          ["anual", "Anual"],
        ].map(([k, l]) => (
          <button
            key={k}
            type="button"
            onClick={() => setPeriodo(k as any)}
            style={{
              flex: 1,
              background: periodo === k ? S.mint : "transparent",
              color: periodo === k ? "#0d0d0d" : "#777",
              border: "none",
              borderRadius: 8,
              padding: "8px 4px",
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
              transition: "all .15s",
            }}
          >
            {l}
          </button>
        ))}
      </div>

      {/* 3 Métricas: Receitas, Despesas, Balanço Líquido */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 14 }}>
        <div style={{ ...S.cardDark, marginBottom: 0, padding: "12px 10px" }}>
          <div style={{ fontSize: 9, color: "#888", fontWeight: 700, letterSpacing: 0.5 }}>RECEITAS</div>
          <div style={{ fontSize: 15, fontWeight: 800, color: S.mint, marginTop: 4 }}>
            +{fmt(totalReceitas)}
          </div>
        </div>

        <div style={{ ...S.cardDark, marginBottom: 0, padding: "12px 10px" }}>
          <div style={{ fontSize: 9, color: "#888", fontWeight: 700, letterSpacing: 0.5 }}>DESPESAS</div>
          <div style={{ fontSize: 15, fontWeight: 800, color: "#ff6b6b", marginTop: 4 }}>
            -{fmt(totalGastos)}
          </div>
        </div>

        <div style={{ ...S.cardDark, marginBottom: 0, padding: "12px 10px" }}>
          <div style={{ fontSize: 9, color: "#888", fontWeight: 700, letterSpacing: 0.5 }}>BALANÇO</div>
          <div
            style={{
              fontSize: 15,
              fontWeight: 800,
              color: balancoLiquido >= 0 ? S.mint : "#ff6b6b",
              marginTop: 4,
            }}
          >
            {balancoLiquido >= 0 ? `+${fmt(balancoLiquido)}` : fmt(balancoLiquido)}
          </div>
        </div>
      </div>

      {/* Evolução dos Últimos 6 Meses: Receitas vs Despesas */}
      <div style={S.card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div style={{ fontWeight: 700, fontSize: 14, display: "flex", alignItems: "center", gap: 6 }}>
            <span>📈</span> Receitas vs Despesas (6 meses)
          </div>
          <div style={{ display: "flex", gap: 10, fontSize: 11 }}>
            <span style={{ display: "flex", alignItems: "center", gap: 4, color: S.mint }}>
              <span style={{ width: 8, height: 8, borderRadius: 2, background: S.mint }} /> Receitas
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 4, color: "#ff6b6b" }}>
              <span style={{ width: 8, height: 8, borderRadius: 2, background: "#ff6b6b" }} /> Despesas
            </span>
          </div>
        </div>

        <div style={{ width: "100%", height: 190 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={evolucao6Meses} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <XAxis
                dataKey="name"
                tick={{ fill: "#777", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "#777", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip
                formatter={(v, name) => [fmt(Number(v)), name === "Receitas" ? "Receitas" : "Despesas"]}
                contentStyle={{
                  background: "#1c1c1c",
                  border: "1px solid #333",
                  borderRadius: 8,
                  color: "#fff",
                  fontSize: 12,
                }}
              />
              <Bar dataKey="Receitas" fill={S.mint} radius={[4, 4, 0, 0]} />
              <Bar dataKey="Despesas" fill="#ff6b6b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Distribuição por Categoria de Despesas */}
      {porCategoriaGastos.length > 0 && (
        <div style={S.card}>
          <div style={{ fontWeight: 700, marginBottom: 14, fontSize: 14, display: "flex", alignItems: "center", gap: 6 }}>
            <span>🏷️</span> Gastos por Categoria
          </div>
          <div style={{ width: "100%", height: 180 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={porCategoriaGastos}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  dataKey="value"
                  paddingAngle={3}
                >
                  {porCategoriaGastos.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v) => [fmt(Number(v)), "Gasto"]}
                  contentStyle={{
                    background: "#1c1c1c",
                    border: "1px solid #333",
                    borderRadius: 8,
                    color: "#fff",
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 10 }}>
            {porCategoriaGastos.map((c, i) => {
              const perc = totalGastos > 0 ? Math.round((c.value / totalGastos) * 100) : 0;
              return (
                <div
                  key={c.name}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "4px 0",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: "50%",
                        background: COLORS[i % COLORS.length],
                      }}
                    />
                    <span style={{ fontSize: 13, color: "#ddd" }}>{c.name}</span>
                  </div>
                  <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    <span style={{ fontSize: 12, color: "#777", minWidth: 32, textAlign: "right" }}>
                      {perc}%
                    </span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "#fff" }}>
                      {fmt(c.value)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {gFiltrados.length === 0 && rFiltradas.length === 0 && (
        <div style={{ textAlign: "center", padding: "40px 20px", color: "#666" }}>
          <div style={{ width: 56, height: 56, background: "#161616", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px" }}>
            <Icon d={Icons.chart} size={28} color="#444" />
          </div>
          <p style={{ margin: 0, fontSize: 14 }}>Nenhum dado registrado para o período selecionado.</p>
        </div>
      )}
    </div>
  );
};
