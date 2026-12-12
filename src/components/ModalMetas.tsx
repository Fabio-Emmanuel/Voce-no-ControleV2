import React, { useState } from 'react';
import { CATEGORIAS, S, fmt, Icons } from '../constants';
import { Icon } from './Icon';
import { Gasto } from '../types';

interface ModalMetasProps {
  isOpen: boolean;
  onClose: () => void;
  metasAtuais: Record<string, number>;
  gastosMes: Gasto[];
  onSalvar: (novasMetas: Record<string, number>) => void;
}

export const ModalMetas: React.FC<ModalMetasProps> = ({
  isOpen,
  onClose,
  metasAtuais,
  gastosMes,
  onSalvar,
}) => {
  const [valores, setValores] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    CATEGORIAS.forEach((c) => {
      init[c.id] = metasAtuais[c.id] ? String(metasAtuais[c.id]) : '';
    });
    return init;
  });

  if (!isOpen) return null;

  // Calcula gastos reais do mês por categoria para referência
  const gastosPorCat: Record<string, number> = {};
  gastosMes.forEach((g) => {
    gastosPorCat[g.categoria] = (gastosPorCat[g.categoria] || 0) + g.valor;
  });

  const handleInputChange = (catId: string, val: string) => {
    setValores((prev) => ({ ...prev, [catId]: val }));
  };

  const handleAddAmount = (catId: string, delta: number) => {
    setValores((prev) => {
      const current = parseFloat(prev[catId] || '0') || 0;
      const next = Math.max(0, current + delta);
      return { ...prev, [catId]: next > 0 ? String(next) : '' };
    });
  };

  const handleSugerirComBaseNosGastos = () => {
    const nov: Record<string, string> = {};
    CATEGORIAS.forEach((c) => {
      const gasto = gastosPorCat[c.id] || 0;
      if (gasto > 0) {
        // Sugere teto ~15% acima do gasto atual arredondado para dezenas
        const sugerido = Math.ceil((gasto * 1.15) / 50) * 50;
        nov[c.id] = String(sugerido);
      } else {
        nov[c.id] = valores[c.id] || '';
      }
    });
    setValores(nov);
  };

  const handleLimparTodas = () => {
    const limpo: Record<string, string> = {};
    CATEGORIAS.forEach((c) => {
      limpo[c.id] = '';
    });
    setValores(limpo);
  };

  const handleSalvar = (e: React.FormEvent) => {
    e.preventDefault();
    const finalMetas: Record<string, number> = {};
    Object.entries(valores).forEach(([catId, strVal]) => {
      const num = parseFloat(strVal.replace(',', '.'));
      if (!isNaN(num) && num > 0) {
        finalMetas[catId] = num;
      }
    });
    onSalvar(finalMetas);
    onClose();
  };

  const totalOrçado = Object.values(valores).reduce((acc, v) => {
    const n = parseFloat(v.replace(',', '.'));
    return acc + (isNaN(n) ? 0 : n);
  }, 0);

  const metasAtivasCount = Object.values(valores).filter((v) => {
    const n = parseFloat(v.replace(',', '.'));
    return !isNaN(n) && n > 0;
  }).length;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        zIndex: 105,
      }}
    >
      <div
        style={{
          background: '#131315',
          border: '1px solid #2a2a2f',
          borderRadius: 22,
          width: '100%',
          maxWidth: 520,
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.8)',
          overflow: 'hidden',
        }}
      >
        {/* Cabeçalho do Modal */}
        <div
          style={{
            padding: '20px 22px 14px',
            borderBottom: '1px solid #222226',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            background: 'linear-gradient(180deg, rgba(255, 184, 0, 0.05) 0%, rgba(0, 0, 0, 0) 100%)',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  background: 'rgba(255, 184, 0, 0.15)',
                  border: '1px solid rgba(255, 184, 0, 0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon d={Icons.target} size={16} color="#ffb800" />
              </div>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#fff' }}>
                Metas & Limites Mensais
              </h2>
              <span
                style={{
                  background: 'linear-gradient(135deg, rgba(255, 184, 0, 0.2) 0%, rgba(255, 140, 0, 0.2) 100%)',
                  border: '1px solid rgba(255, 184, 0, 0.4)',
                  color: '#ffc837',
                  fontSize: 10,
                  fontWeight: 800,
                  padding: '2px 6px',
                  borderRadius: 6,
                }}
              >
                PRO
              </span>
            </div>
            <p style={{ margin: 0, fontSize: 12, color: '#888', lineHeight: 1.4 }}>
              Defina o teto máximo de gastos desejado para cada categoria no mês.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              background: '#222228',
              border: 'none',
              color: '#888',
              width: 32,
              height: 32,
              borderRadius: '50%',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            className="hover:text-white hover:bg-[#33333d] transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Barra de Ações Rápidas */}
        <div
          style={{
            padding: '10px 22px',
            background: '#16161a',
            borderBottom: '1px solid #222226',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 8,
          }}
        >
          <div style={{ fontSize: 12, color: '#aaa' }}>
            <strong style={{ color: S.mint }}>{metasAtivasCount}</strong> metas ativas · Total:{' '}
            <strong style={{ color: '#fff' }}>{fmt(totalOrçado)}</strong>
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              onClick={handleSugerirComBaseNosGastos}
              style={{
                background: 'rgba(0, 229, 160, 0.1)',
                border: '1px solid rgba(0, 229, 160, 0.25)',
                color: S.mint,
                borderRadius: 8,
                padding: '5px 10px',
                fontSize: 11,
                fontWeight: 700,
                cursor: 'pointer',
              }}
              title="Preenche limites automaticamente cerca de 15% acima do seu gasto atual no mês"
              className="hover:bg-[#00e5a0]/20 transition-all"
            >
              💡 Sugerir Metas
            </button>
            <button
              type="button"
              onClick={handleLimparTodas}
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid #333',
                color: '#888',
                borderRadius: 8,
                padding: '5px 8px',
                fontSize: 11,
                cursor: 'pointer',
              }}
              className="hover:text-white hover:bg-white/10 transition-all"
            >
              Limpar
            </button>
          </div>
        </div>

        {/* Lista de Categorias com Inputs */}
        <form onSubmit={handleSalvar} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
          <div
            style={{
              padding: '16px 22px',
              overflowY: 'auto',
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            {CATEGORIAS.map((cat) => {
              const val = valores[cat.id] || '';
              const numVal = parseFloat(val.replace(',', '.')) || 0;
              const gastoAtual = gastosPorCat[cat.id] || 0;
              const hasLimit = numVal > 0;
              const percent = hasLimit ? (gastoAtual / numVal) * 100 : 0;
              const isOver = hasLimit && percent > 100;

              return (
                <div
                  key={cat.id}
                  style={{
                    background: hasLimit ? '#18181d' : '#141416',
                    border: `1px solid ${hasLimit ? (isOver ? 'rgba(255, 77, 77, 0.4)' : 'rgba(0, 229, 160, 0.25)') : '#24242a'}`,
                    borderRadius: 14,
                    padding: '12px 14px',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: 9,
                          background: '#202026',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#fff',
                        }}
                      >
                        <Icon d={Icons[cat.icon] || Icons.outros} size={16} color={hasLimit ? S.mint : '#999'} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 13, color: '#fff' }}>
                          {cat.label}
                        </div>
                        <div style={{ fontSize: 11, color: '#777' }}>
                          Gasto atual: <span style={{ color: gastoAtual > 0 ? '#ddd' : '#666' }}>{fmt(gastoAtual)}</span>
                        </div>
                      </div>
                    </div>

                    {hasLimit && (
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: 10,
                          background: isOver ? 'rgba(255, 77, 77, 0.15)' : percent >= 75 ? 'rgba(255, 184, 0, 0.15)' : 'rgba(0, 229, 160, 0.15)',
                          color: isOver ? '#ff4d4d' : percent >= 75 ? '#ffb800' : S.mint,
                          border: `1px solid ${isOver ? 'rgba(255, 77, 77, 0.3)' : percent >= 75 ? 'rgba(255, 184, 0, 0.3)' : 'rgba(0, 229, 160, 0.3)'}`,
                        }}
                      >
                        {Math.round(percent)}% utilizado
                      </span>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ position: 'relative', flex: 1 }}>
                      <span
                        style={{
                          position: 'absolute',
                          left: 10,
                          top: '50%',
                          transform: 'translateY(-50%)',
                          fontSize: 12,
                          color: '#666',
                          fontWeight: 600,
                        }}
                      >
                        R$
                      </span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="Sem limite definido"
                        value={val}
                        onChange={(e) => handleInputChange(cat.id, e.target.value)}
                        style={{
                          width: '100%',
                          background: '#0d0d0f',
                          border: '1px solid #2e2e36',
                          borderRadius: 8,
                          padding: '8px 10px 8px 32px',
                          color: '#fff',
                          fontSize: 13,
                          fontWeight: 700,
                          outline: 'none',
                        }}
                        className="focus:border-[#00e5a0] transition-colors"
                      />
                    </div>

                    {/* Botões de Ajuste Rápido */}
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button
                        type="button"
                        onClick={() => handleAddAmount(cat.id, 100)}
                        style={{
                          background: '#222228',
                          border: '1px solid #333',
                          color: '#bbb',
                          borderRadius: 6,
                          padding: '6px 8px',
                          fontSize: 11,
                          cursor: 'pointer',
                        }}
                        className="hover:text-white hover:bg-[#2e2e36]"
                        title="Adicionar R$ 100 à meta"
                      >
                        +100
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAddAmount(cat.id, 500)}
                        style={{
                          background: '#222228',
                          border: '1px solid #333',
                          color: '#bbb',
                          borderRadius: 6,
                          padding: '6px 8px',
                          fontSize: 11,
                          cursor: 'pointer',
                        }}
                        className="hover:text-white hover:bg-[#2e2e36]"
                        title="Adicionar R$ 500 à meta"
                      >
                        +500
                      </button>
                      {hasLimit && (
                        <button
                          type="button"
                          onClick={() => handleInputChange(cat.id, '')}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#777',
                            padding: '6px 8px',
                            cursor: 'pointer',
                            fontSize: 12,
                          }}
                          className="hover:text-red-400"
                          title="Remover limite desta categoria"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer com Botões Salvar / Cancelar */}
          <div
            style={{
              padding: '16px 22px',
              borderTop: '1px solid #222226',
              background: '#131315',
              display: 'flex',
              gap: 10,
            }}
          >
            <button
              type="button"
              onClick={onClose}
              style={{
                flex: 1,
                background: '#222228',
                border: '1px solid #333',
                color: '#aaa',
                borderRadius: 12,
                padding: '12px',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
              }}
              className="hover:text-white hover:bg-[#2a2a32] transition-colors"
            >
              Cancelar
            </button>

            <button
              type="submit"
              style={{
                flex: 2,
                ...S.btn(S.mint),
                padding: '12px',
                fontSize: 13,
                fontWeight: 800,
              }}
              className="hover:scale-101 active:scale-99 transition-all"
            >
              <Icon d={Icons.check} size={16} color="#0d0d0d" strokeWidth={2.6} />
              <span>Salvar Metas Mensais</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
