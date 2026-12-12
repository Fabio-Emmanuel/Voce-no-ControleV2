import React, { useState } from 'react';
import { Gasto } from '../types';
import { CATEGORIAS, S, fmt, Icons } from '../constants';
import { Icon } from './Icon';
import { ModalMetas } from './ModalMetas';

interface MetasMensaisProps {
  gastosMes: Gasto[];
  metas: Record<string, number>;
  onSalvarMetas: (novasMetas: Record<string, number>) => void;
  isUserPro: boolean;
  onOpenPlanModal: () => void;
}

export const MetasMensais: React.FC<MetasMensaisProps> = ({
  gastosMes,
  metas,
  onSalvarMetas,
  isUserPro,
  onOpenPlanModal,
}) => {
  const [showConfigModal, setShowConfigModal] = useState(false);

  // Calcula gastos acumulados no mês por categoria
  const gastosPorCat: Record<string, number> = {};
  gastosMes.forEach((g) => {
    gastosPorCat[g.categoria] = (gastosPorCat[g.categoria] || 0) + g.valor;
  });

  // Lista de categorias que possuem meta configurada (> 0)
  const categoriasComMeta = CATEGORIAS.filter((c) => (metas[c.id] || 0) > 0);

  // Totais orçados e gastos nas categorias monitoradas
  const totalOrçado = categoriasComMeta.reduce((acc, c) => acc + (metas[c.id] || 0), 0);
  const totalGastoMonitorado = categoriasComMeta.reduce((acc, c) => acc + (gastosPorCat[c.id] || 0), 0);
  const percentualGeral = totalOrçado > 0 ? (totalGastoMonitorado / totalOrçado) * 100 : 0;
  const saldoRestanteGeral = totalOrçado - totalGastoMonitorado;

  // Se o usuário NÃO for PRO, exibimos o cartão teaser com bloqueio elegante
  if (!isUserPro) {
    return (
      <div
        style={{
          ...S.card,
          background: 'linear-gradient(135deg, rgba(255, 184, 0, 0.06) 0%, #111114 60%, rgba(20, 20, 26, 0.95) 100%)',
          border: '1px solid rgba(255, 184, 0, 0.35)',
          marginBottom: 16,
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.45)',
        }}
      >
        {/* Fundo decorativo sutil */}
        <div
          style={{
            position: 'absolute',
            top: -40,
            right: -40,
            width: 140,
            height: 140,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255, 184, 0, 0.12) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        {/* Cabeçalho do Card Bloqueado */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 9,
                background: 'rgba(255, 184, 0, 0.15)',
                border: '1px solid rgba(255, 184, 0, 0.4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon d={Icons.target} size={17} color="#ffb800" />
            </div>
            <div>
              <span style={{ fontWeight: 800, fontSize: 15, color: '#fff', letterSpacing: '-0.3px' }}>
                Metas Mensais por Categoria
              </span>
            </div>
          </div>

          <span
            style={{
              background: 'linear-gradient(135deg, rgba(255, 184, 0, 0.25) 0%, rgba(255, 140, 0, 0.25) 100%)',
              border: '1px solid rgba(255, 184, 0, 0.5)',
              color: '#ffc837',
              fontSize: 10,
              fontWeight: 800,
              padding: '3px 8px',
              borderRadius: 8,
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Icon d={Icons.lock} size={11} color="#ffc837" />
            <span>EXCLUSIVO PRO</span>
          </span>
        </div>

        <p style={{ fontSize: 12, color: '#aaa', margin: '0 0 14px', lineHeight: 1.5 }}>
          Defina limites máximos de gastos para <strong style={{ color: '#ddd' }}>Alimentação, Moradia, Transporte</strong> e outras categorias. Monitore em tempo real através de barras de progresso visuais e receba avisos ao se aproximar do limite.
        </p>

        {/* Demonstração visual estilizada (Mock Preview) com leve efeito de blur */}
        <div
          style={{
            background: 'rgba(0, 0, 0, 0.45)',
            border: '1px solid #232328',
            borderRadius: 14,
            padding: '14px',
            marginBottom: 14,
            position: 'relative',
          }}
        >
          {/* Overlay de bloqueio */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, rgba(17, 17, 20, 0.2) 0%, rgba(17, 17, 20, 0.75) 100%)',
              backdropFilter: 'blur(2px)',
              borderRadius: 14,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 2,
            }}
          >
            <button
              type="button"
              onClick={onOpenPlanModal}
              style={{
                background: 'linear-gradient(135deg, #ffb800 0%, #ff8c00 100%)',
                border: 'none',
                color: '#0d0d0d',
                borderRadius: 10,
                padding: '9px 16px',
                fontSize: 12,
                fontWeight: 900,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                boxShadow: '0 4px 15px rgba(255, 184, 0, 0.4)',
              }}
              className="hover:scale-103 active:scale-97 transition-all"
            >
              <Icon d={Icons.crown} size={14} color="#0d0d0d" />
              <span>Desbloquear Metas com PRO</span>
            </button>
          </div>

          {/* Barras de Exemplo de Preview */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, opacity: 0.65 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4, color: '#ccc' }}>
                <span>🍔 Alimentação</span>
                <span><strong>R$ 680,00</strong> de R$ 900,00 (75%)</span>
              </div>
              <div style={{ height: 6, background: '#25252b', borderRadius: 4, overflow: 'hidden' }}>
                <div style={{ width: '75%', height: '100%', background: S.mint, borderRadius: 4 }} />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4, color: '#ccc' }}>
                <span>🚗 Transporte</span>
                <span><strong>R$ 380,00</strong> de R$ 400,00 (95%)</span>
              </div>
              <div style={{ height: 6, background: '#25252b', borderRadius: 4, overflow: 'hidden' }}>
                <div style={{ width: '95%', height: '100%', background: '#ffb800', borderRadius: 4 }} />
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 11, color: '#888' }}>
            Apenas R$ 14,90/mês no plano anual
          </span>
          <button
            type="button"
            onClick={onOpenPlanModal}
            style={{
              background: 'none',
              border: 'none',
              color: '#ffc837',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}
            className="hover:underline"
          >
            <span>Ver detalhes do plano</span>
            <span>→</span>
          </button>
        </div>
      </div>
    );
  }

  // Se o usuário É PRO:
  return (
    <div
      style={{
        ...S.card,
        background: '#121216',
        border: '1px solid rgba(255, 184, 0, 0.25)',
        marginBottom: 16,
        boxShadow: '0 6px 24px rgba(0, 0, 0, 0.45)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Cabeçalho do Módulo PRO */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              background: 'rgba(255, 184, 0, 0.15)',
              border: '1px solid rgba(255, 184, 0, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon d={Icons.target} size={18} color="#ffb800" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontWeight: 800, fontSize: 15, color: '#fff', letterSpacing: '-0.2px' }}>
                Metas Mensais
              </span>
              <span
                style={{
                  background: 'rgba(255, 184, 0, 0.15)',
                  color: '#ffc837',
                  fontSize: 9,
                  fontWeight: 800,
                  padding: '2px 5px',
                  borderRadius: 4,
                  border: '1px solid rgba(255, 184, 0, 0.3)',
                }}
              >
                PRO
              </span>
            </div>
            <div style={{ fontSize: 11, color: '#777' }}>
              {categoriasComMeta.length > 0
                ? `${categoriasComMeta.length} ${categoriasComMeta.length === 1 ? 'categoria monitorada' : 'categorias monitoradas'}`
                : 'Nenhum teto configurado'}
            </div>
          </div>
        </div>

        {/* Botão de Ajustar / Configurar Limites */}
        <button
          type="button"
          onClick={() => setShowConfigModal(true)}
          style={{
            background: 'rgba(255, 184, 0, 0.12)',
            border: '1px solid rgba(255, 184, 0, 0.35)',
            borderRadius: 10,
            padding: '7px 12px',
            color: '#ffc837',
            fontSize: 12,
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            transition: 'all 0.15s ease',
          }}
          className="hover:bg-[#ffb800]/25 active:scale-98"
        >
          <Icon d={Icons.sliders} size={13} color="#ffc837" />
          <span>{categoriasComMeta.length > 0 ? 'Ajustar Metas' : '+ Definir Metas'}</span>
        </button>
      </div>

      {/* Visão Geral Consolidada (se houver metas ativas) */}
      {categoriasComMeta.length > 0 ? (
        <>
          {/* Card Resumo do Orçamento Geral */}
          <div
            style={{
              background: '#17171d',
              border: '1px solid #282832',
              borderRadius: 12,
              padding: '12px 14px',
              marginBottom: 14,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 8 }}>
              <div>
                <span style={{ fontSize: 10, color: '#888', fontWeight: 700, letterSpacing: 0.5 }}>
                  TOTAL GASTO NAS METAS
                </span>
                <div style={{ fontSize: 17, fontWeight: 800, color: '#fff', marginTop: 2 }}>
                  {fmt(totalGastoMonitorado)}{' '}
                  <span style={{ fontSize: 12, color: '#777', fontWeight: 500 }}>
                    de {fmt(totalOrçado)}
                  </span>
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 800,
                    padding: '2px 8px',
                    borderRadius: 10,
                    background:
                      percentualGeral > 100
                        ? 'rgba(255, 77, 77, 0.18)'
                        : percentualGeral >= 80
                        ? 'rgba(255, 184, 0, 0.18)'
                        : 'rgba(0, 229, 160, 0.18)',
                    color:
                      percentualGeral > 100
                        ? '#ff4d4d'
                        : percentualGeral >= 80
                        ? '#ffb800'
                        : S.mint,
                  }}
                >
                  {Math.round(percentualGeral)}% do teto
                </span>
                <div style={{ fontSize: 10, color: saldoRestanteGeral >= 0 ? '#aaa' : '#ff7777', marginTop: 3 }}>
                  {saldoRestanteGeral >= 0 ? `Resta ${fmt(saldoRestanteGeral)}` : `Estourado em ${fmt(Math.abs(saldoRestanteGeral))}`}
                </div>
              </div>
            </div>

            {/* Barra de Progresso Geral */}
            <div
              style={{
                height: 8,
                background: '#24242d',
                borderRadius: 99,
                overflow: 'hidden',
                position: 'relative',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${Math.min(percentualGeral, 100)}%`,
                  background:
                    percentualGeral > 100
                      ? 'linear-gradient(90deg, #ff8c00 0%, #ff4d4d 100%)'
                      : percentualGeral >= 80
                      ? 'linear-gradient(90deg, #ffb800 0%, #ff8c00 100%)'
                      : 'linear-gradient(90deg, #00d290 0%, #00e5a0 100%)',
                  borderRadius: 99,
                  transition: 'width 0.4s ease',
                  boxShadow:
                    percentualGeral > 100
                      ? '0 0 10px rgba(255, 77, 77, 0.5)'
                      : percentualGeral >= 80
                      ? '0 0 8px rgba(255, 184, 0, 0.4)'
                      : '0 0 8px rgba(0, 229, 160, 0.3)',
                }}
              />
            </div>
          </div>

          {/* Lista de Barras de Progresso por Categoria */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {categoriasComMeta.map((cat) => {
              const limite = metas[cat.id] || 0;
              const gasto = gastosPorCat[cat.id] || 0;
              const pct = limite > 0 ? (gasto / limite) * 100 : 0;
              const sobra = limite - gasto;
              const estourado = sobra < 0;
              const alerta = !estourado && pct >= 75;

              // Cor da barra de progresso
              const barColor = estourado
                ? '#ff4d4d'
                : alerta
                ? '#ffb800'
                : S.mint;

              return (
                <div
                  key={cat.id}
                  style={{
                    background: '#17171c',
                    border: `1px solid ${estourado ? 'rgba(255, 77, 77, 0.3)' : '#23232a'}`,
                    borderRadius: 12,
                    padding: '12px 14px',
                    transition: 'border-color 0.15s ease',
                  }}
                >
                  {/* Linha Superior: Categoria & Valores */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                      <div
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 8,
                          background: '#22222a',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Icon d={Icons[cat.icon] || Icons.outros} size={15} color={barColor} />
                      </div>
                      <div>
                        <span style={{ fontWeight: 700, fontSize: 13, color: '#fff' }}>
                          {cat.label}
                        </span>
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontWeight: 800, fontSize: 13, color: '#fff' }}>
                        {fmt(gasto)}
                      </span>{' '}
                      <span style={{ fontSize: 11, color: '#777' }}>
                        / {fmt(limite)}
                      </span>
                    </div>
                  </div>

                  {/* Barra de Progresso Visual */}
                  <div
                    style={{
                      height: 7,
                      background: '#23232c',
                      borderRadius: 99,
                      overflow: 'hidden',
                      marginBottom: 6,
                    }}
                  >
                    <div
                      style={{
                        height: '100%',
                        width: `${Math.min(pct, 100)}%`,
                        background: barColor,
                        borderRadius: 99,
                        transition: 'width 0.3s ease',
                      }}
                    />
                  </div>

                  {/* Status Informativo / Rodapé da Categoria */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11 }}>
                    <span
                      style={{
                        color: barColor,
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      {estourado ? (
                        <span>⚠️ Limite ultrapassado em {fmt(Math.abs(sobra))}</span>
                      ) : alerta ? (
                        <span>⚡ Restam {fmt(sobra)} (Atenção ao limite)</span>
                      ) : (
                        <span style={{ color: '#999' }}>Resta gastar {fmt(sobra)}</span>
                      )}
                    </span>

                    <span
                      style={{
                        fontWeight: 700,
                        color: barColor,
                        fontSize: 10,
                        background: `${barColor}15`,
                        padding: '1px 6px',
                        borderRadius: 4,
                      }}
                    >
                      {Math.round(pct)}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        /* Estado Vazio para Usuário PRO que ainda não cadastrou metas */
        <div
          style={{
            background: 'rgba(255, 184, 0, 0.04)',
            border: '1px dashed rgba(255, 184, 0, 0.3)',
            borderRadius: 14,
            padding: '22px 18px',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: 'rgba(255, 184, 0, 0.12)',
              border: '1px solid rgba(255, 184, 0, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 12px',
            }}
          >
            <Icon d={Icons.target} size={22} color="#ffb800" />
          </div>

          <h3 style={{ margin: '0 0 6px', fontSize: 15, fontWeight: 700, color: '#fff' }}>
            Nenhuma meta definida para este mês
          </h3>
          <p style={{ margin: '0 0 16px', fontSize: 12, color: '#888', lineHeight: 1.5, maxWidth: 360, marginLeft: 'auto', marginRight: 'auto' }}>
            Defina limites de gastos para Alimentação, Moradia, Transporte e muito mais. Acompanhe visualmente o quanto já foi utilizado em tempo real!
          </p>

          <button
            type="button"
            onClick={() => setShowConfigModal(true)}
            style={{
              ...S.btn(S.mint),
              padding: '10px 18px',
              fontSize: 13,
              fontWeight: 800,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
            className="hover:scale-102 active:scale-98 transition-all"
          >
            <Icon d={Icons.plus} size={15} color="#0d0d0d" strokeWidth={3} />
            <span>Definir Minhas Metas</span>
          </button>
        </div>
      )}

      {/* Modal de Configuração das Metas */}
      <ModalMetas
        isOpen={showConfigModal}
        onClose={() => setShowConfigModal(false)}
        metasAtuais={metas}
        gastosMes={gastosMes}
        onSalvar={onSalvarMetas}
      />
    </div>
  );
};
