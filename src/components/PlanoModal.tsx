import React, { useState } from 'react';
import { User } from '../types';
import { Icons, S } from '../constants';
import { Icon } from './Icon';

interface PlanoModalProps {
  isOpen: boolean;
  user: User;
  onClose: () => void;
  onUpgrade: (ciclo: 'mensal' | 'anual', metodo: 'pix' | 'cartao') => void;
  onDowngradeToFree: () => void;
}

export const PlanoModal: React.FC<PlanoModalProps> = ({
  isOpen,
  user,
  onClose,
  onUpgrade,
  onDowngradeToFree,
}) => {
  const [ciclo, setCiclo] = useState<'anual' | 'mensal'>('anual');
  const [metodo, setMetodo] = useState<'pix' | 'cartao'>('pix');
  const isPro = user.plano === 'pro' && user.assinaturaAtiva;

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
        backdropFilter: 'blur(5px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        zIndex: 100,
      }}
    >
      <div
        style={{
          background: '#141414',
          border: '1px solid #2b2b2b',
          borderRadius: 20,
          width: '100%',
          maxWidth: 480,
          maxHeight: '90vh',
          overflowY: 'auto',
          padding: 24,
          position: 'relative',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.7)',
        }}
      >
        {/* Fechar Modal */}
        <button
          type="button"
          onClick={onClose}
          style={{
            position: 'absolute',
            top: 16,
            right: 16,
            background: '#222',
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
          className="hover:text-white hover:bg-[#333] transition-colors"
        >
          ✕
        </button>

        {isPro ? (
          <div>
            {/* Banner PRO Ativo */}
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, rgba(255, 184, 0, 0.2) 0%, rgba(0, 229, 160, 0.2) 100%)',
                  border: '2px solid rgba(255, 184, 0, 0.5)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 12px',
                }}
              >
                <Icon d={Icons.crown} size={28} color="#ffb800" />
              </div>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: '#fff', marginBottom: 4 }}>
                Sua Assinatura PRO está Ativa
              </h2>
              <p style={{ fontSize: 13, color: '#aaa' }}>
                Você tem acesso ilimitado à Leitura de Faturas de Cartão por IA.
              </p>
            </div>

            {/* Detalhes da Assinatura */}
            <div style={{ background: '#1c1c1c', border: '1px solid #2e2e2e', borderRadius: 12, padding: 16, marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 13 }}>
                <span style={{ color: '#888' }}>Status do Plano:</span>
                <span style={{ color: S.mint, fontWeight: 700 }}>● Ativo e Regular</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 13 }}>
                <span style={{ color: '#888' }}>Ciclo Atual:</span>
                <span style={{ color: '#fff', fontWeight: 600 }}>
                  {user.tipoPlano === 'anual' ? 'Plano Anual (R$ 14,90/mês)' : 'Plano Mensal (R$ 19,90/mês)'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 13 }}>
                <span style={{ color: '#888' }}>Método de Pagamento:</span>
                <span style={{ color: '#fff', fontWeight: 600 }}>
                  {user.metodoPagamento === 'cartao' ? 'Cartão de Crédito' : 'Pix Instantâneo'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span style={{ color: '#888' }}>Ativado em:</span>
                <span style={{ color: '#aaa' }}>
                  {user.dataAssinatura ? new Date(user.dataAssinatura).toLocaleDateString('pt-BR') : 'Hoje'}
                </span>
              </div>
            </div>

            {/* Vantagens Ativas */}
            <div style={{ marginBottom: 24 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#777', textTransform: 'uppercase', marginBottom: 10 }}>
                Recursos Liberados:
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#eee' }}>
                  <span style={{ color: S.mint }}>✓</span> Leitor de Fatura PDF com IA Gemini
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#eee' }}>
                  <span style={{ color: S.mint }}>✓</span> Metas Mensais & Limites por Categoria com barras de progresso
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#eee' }}>
                  <span style={{ color: S.mint }}>✓</span> Separação e categorização automática de compras
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#eee' }}>
                  <span style={{ color: S.mint }}>✓</span> Detecção de parcelas de cartão de crédito
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#eee' }}>
                  <span style={{ color: S.mint }}>✓</span> Suporte a múltiplos cartões e bancos
                </div>
              </div>
            </div>

            {/* Ações de Teste */}
            <div style={{ borderTop: '1px solid #222', paddingTop: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button
                type="button"
                onClick={() => {
                  onDowngradeToFree();
                  onClose();
                }}
                style={{
                  background: '#201818',
                  border: '1px solid #4a2222',
                  color: '#ff7777',
                  borderRadius: 10,
                  padding: '10px 16px',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
                className="hover:bg-red-950/40 transition-colors"
              >
                🔄 Voltar para Modo Gratuito (Testar Bloqueio do Cartão)
              </button>

              <button
                type="button"
                onClick={onClose}
                style={{
                  background: '#222',
                  border: '1px solid #333',
                  color: '#fff',
                  borderRadius: 10,
                  padding: '10px 16px',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Concluir
              </button>
            </div>
          </div>
        ) : (
          <div>
            {/* Header de Assinatura */}
            <div style={{ textAlign: 'center', marginBottom: 18 }}>
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: '50%',
                  background: 'rgba(255, 184, 0, 0.15)',
                  border: '1px solid rgba(255, 184, 0, 0.4)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 10px',
                }}
              >
                <Icon d={Icons.crown} size={26} color="#ffb800" />
              </div>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: '#fff', marginBottom: 4 }}>
                Seja Membro PRO
              </h2>
              <p style={{ fontSize: 13, color: '#aaa', lineHeight: 1.4 }}>
                Desbloqueie o leitor de faturas por IA e o Módulo de Metas Mensais por Categoria com barras de progresso.
              </p>
            </div>

            {/* Ciclos */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              <button
                type="button"
                onClick={() => setCiclo('anual')}
                style={{
                  flex: 1,
                  background: ciclo === 'anual' ? 'rgba(0, 229, 160, 0.1)' : '#1a1a1a',
                  border: ciclo === 'anual' ? `2px solid ${S.mint}` : '1px solid #2e2e2e',
                  borderRadius: 12,
                  padding: '12px 10px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  position: 'relative',
                }}
              >
                <div style={{ position: 'absolute', top: -7, right: 8, background: S.mint, color: '#000', fontSize: 8, fontWeight: 900, padding: '1px 5px', borderRadius: 4 }}>
                  25% OFF
                </div>
                <div style={{ fontSize: 12, fontWeight: 700, color: ciclo === 'anual' ? S.mint : '#fff' }}>
                  Plano Anual
                </div>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#fff' }}>
                  R$ 14,90 <span style={{ fontSize: 10, color: '#888' }}>/mês</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setCiclo('mensal')}
                style={{
                  flex: 1,
                  background: ciclo === 'mensal' ? 'rgba(0, 229, 160, 0.1)' : '#1a1a1a',
                  border: ciclo === 'mensal' ? `2px solid ${S.mint}` : '1px solid #2e2e2e',
                  borderRadius: 12,
                  padding: '12px 10px',
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 700, color: ciclo === 'mensal' ? S.mint : '#fff' }}>
                  Plano Mensal
                </div>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#fff' }}>
                  R$ 19,90 <span style={{ fontSize: 10, color: '#888' }}>/mês</span>
                </div>
              </button>
            </div>

            {/* Método */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
              <button
                type="button"
                onClick={() => setMetodo('pix')}
                style={{
                  flex: 1,
                  background: metodo === 'pix' ? '#222' : '#181818',
                  border: metodo === 'pix' ? `1px solid ${S.mint}` : '1px solid #333',
                  borderRadius: 8,
                  padding: '8px',
                  fontSize: 12,
                  fontWeight: 600,
                  color: metodo === 'pix' ? S.mint : '#888',
                  cursor: 'pointer',
                }}
              >
                ⚡ Pix Instantâneo
              </button>
              <button
                type="button"
                onClick={() => setMetodo('cartao')}
                style={{
                  flex: 1,
                  background: metodo === 'cartao' ? '#222' : '#181818',
                  border: metodo === 'cartao' ? `1px solid ${S.mint}` : '1px solid #333',
                  borderRadius: 8,
                  padding: '8px',
                  fontSize: 12,
                  fontWeight: 600,
                  color: metodo === 'cartao' ? S.mint : '#888',
                  cursor: 'pointer',
                }}
              >
                💳 Cartão de Crédito
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onUpgrade(ciclo, metodo);
                onClose();
              }}
              style={{
                ...S.btn(S.mint),
                fontSize: 15,
                fontWeight: 800,
                padding: '14px 20px',
                marginBottom: 12,
              }}
              className="hover:scale-102 active:scale-98"
            >
              <Icon d={Icons.crown} size={18} color="#0d0d0d" />
              <span>Assinar Agora • {ciclo === 'anual' ? 'R$ 178,80/ano' : 'R$ 19,90/mês'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              style={{
                background: 'none',
                border: 'none',
                color: '#777',
                fontSize: 12,
                cursor: 'pointer',
                width: '100%',
                padding: '6px',
              }}
              className="hover:text-white"
            >
              Agora não, continuar no plano gratuito
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
