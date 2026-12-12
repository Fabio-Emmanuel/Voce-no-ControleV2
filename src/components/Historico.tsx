import React, { useState } from 'react';
import { Gasto } from '../types';
import { Icons, CATEGORIAS, S, fmt, fmtDate, nomeMes } from '../constants';
import { Icon } from './Icon';

interface HistoricoProps {
  gastos: Gasto[];
}

export const Historico: React.FC<HistoricoProps> = ({ gastos }) => {
  const agora = new Date();
  const mesAtual = agora.getMonth() + 1;
  const anoAtual = agora.getFullYear();

  const meses = [];
  for (let i = 1; i <= 12; i++) {
    let m = mesAtual - i;
    let y = anoAtual;
    if (m <= 0) {
      m += 12;
      y -= 1;
    }
    const mStr = String(m).padStart(2, "0");
    const yStr = String(y);
    const lista = gastos.filter((g) => {
      const [gy, gm] = (g.data || "").split("-");
      return gm === mStr && gy === yStr;
    });
    if (lista.length > 0) {
      meses.push({ mes: mStr, ano: yStr, lista });
    }
  }

  const [aberto, setAberto] = useState<string | null>(meses.length > 0 ? `${meses[0].mes}/${meses[0].ano}` : null);

  return (
    <div style={{ padding: "0 18px" }}>
      <div style={{ padding: "20px 0 14px" }}>
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, letterSpacing: "-0.5px" }}>Histórico</h1>
        <p style={{ margin: "4px 0 0", color: "#777", fontSize: 13 }}>
          Gastos e pagamentos dos meses anteriores
        </p>
      </div>

      {meses.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px", color: "#666" }}>
          <div style={{ width: 64, height: 64, background: "#161616", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
            <Icon d={Icons.history} size={32} color="#444" />
          </div>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5 }}>
            Nenhum histórico anterior disponível.<br />
            Conforme os meses avançam, seus registros serão arquivados aqui.
          </p>
        </div>
      ) : (
        meses.map(({ mes, ano, lista }) => {
          const total = lista.reduce((s, g) => s + g.valor, 0);
          const pago = lista.filter((g) => g.pago).reduce((s, g) => s + g.valor, 0);
          const pendente = total - pago;
          const key = `${mes}/${ano}`;
          const open = aberto === key;

          return (
            <div key={key} style={{ ...S.card, marginBottom: 12, border: "1px solid #242424" }}>
              <button
                type="button"
                onClick={() => setAberto(open ? null : key)}
                style={{
                  width: "100%",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: 0,
                  color: "#fff",
                  textAlign: "left",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 17, letterSpacing: "-0.3px" }}>
                      {nomeMes(mes)} {ano}
                    </div>
                    <div style={{ fontSize: 12, color: "#777", marginTop: 2 }}>
                      {lista.length} conta{lista.length > 1 ? "s" : ""}
                    </div>
                  </div>
                  <div style={{ textAlign: "right", display: "flex", alignItems: "center", gap: 12 }}>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: 16 }}>{fmt(total)}</div>
                      <div style={{ fontSize: 11, color: S.mint, fontWeight: 600 }}>
                        {fmt(pago)} pago
                      </div>
                    </div>
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        background: "#222",
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Icon d={open ? Icons.arrowUp : Icons.arrowDown} size={16} color="#aaa" />
                    </div>
                  </div>
                </div>
              </button>

              {open && (
                <div style={{ marginTop: 14, borderTop: "1px solid #262626", paddingTop: 14 }}>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr 1fr",
                      gap: 8,
                      marginBottom: 14,
                    }}
                  >
                    {[
                      ["Total", total, "#fff"],
                      ["Pago", pago, S.mint],
                      ["Pendente", pendente, S.yellow],
                    ].map(([l, v, c]) => (
                      <div
                        key={l as string}
                        style={{
                          background: "#111",
                          borderRadius: 10,
                          padding: "10px 8px",
                          textAlign: "center",
                          border: "1px solid #202020",
                        }}
                      >
                        <div style={{ fontSize: 10, color: "#666", fontWeight: 700 }}>{l}</div>
                        <div style={{ fontSize: 13, fontWeight: 800, color: c as string, marginTop: 2 }}>
                          {fmt(v as number)}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: "flex", flexDirection: "column" }}>
                    {lista
                      .slice()
                      .sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime())
                      .map((g) => {
                        const catIcon =
                          CATEGORIAS.find((c) => c.id === g.categoria)?.icon || "outros";
                        return (
                          <div
                            key={g.id}
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              padding: "10px 0",
                              borderBottom: "1px solid #202020",
                            }}
                          >
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              <div
                                style={{
                                  width: 36,
                                  height: 36,
                                  background: g.pago ? "rgba(0, 229, 160, 0.1)" : "#222",
                                  borderRadius: 10,
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                }}
                              >
                                <Icon
                                  d={Icons[catIcon] || Icons.outros}
                                  size={16}
                                  color={g.pago ? S.mint : "#777"}
                                />
                              </div>
                              <div>
                                <div
                                  style={{
                                    fontSize: 13,
                                    fontWeight: 600,
                                    color: g.pago ? "#888" : "#fff",
                                    textDecoration: g.pago ? "line-through" : "none",
                                  }}
                                >
                                  {g.descricao}
                                </div>
                                <div style={{ fontSize: 11, color: "#666" }}>
                                  {fmtDate(g.data)} • {g.categoria}
                                </div>
                              </div>
                            </div>

                            <div style={{ textAlign: "right" }}>
                              <div
                                style={{
                                  fontWeight: 700,
                                  fontSize: 14,
                                  color: g.pago ? S.mint : "#fff",
                                }}
                              >
                                {fmt(g.valor)}
                              </div>
                              <div
                                style={{
                                  fontSize: 11,
                                  fontWeight: 600,
                                  color: g.pago ? S.mint : S.yellow,
                                }}
                              >
                                {g.pago ? "✓ Pago" : "Pendente"}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
};
