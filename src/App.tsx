/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Gasto, Receita, User, FaturaCartao } from './types';
import { Icons, S, loadStorage, saveStorage, generateDemoData, generateDemoFaturaCartao } from './constants';
import { Icon } from './components/Icon';
import { AuthScreen } from './components/AuthScreen';
import { Inicio } from './components/Inicio';
import { Contas } from './components/Contas';
import { CartaoCredito } from './components/CartaoCredito';
import { CartaoPaywall } from './components/CartaoPaywall';
import { PlanoModal } from './components/PlanoModal';
import { Relatorios } from './components/Relatorios';
import { Historico } from './components/Historico';
import { ModalGasto } from './components/ModalGasto';
import { ConfirmModal } from './components/ConfirmModal';

export default function App() {
  const [user, setUser] = useState<User | null>(() => loadStorage<User | null>("vnc_session", null));
  const [aba, setAba] = useState<string>("inicio");
  const [modal, setModal] = useState<null | { tipo: "despesa" | "receita"; item: Gasto | Receita | null }>(null);
  const [gastos, setGastos] = useState<Gasto[]>([]);
  const [receitas, setReceitas] = useState<Receita[]>([]);
  const [saldoInicial, setSaldoInicial] = useState<number>(0);
  const [faturaCartao, setFaturaCartao] = useState<FaturaCartao | null>(null);
  const [metas, setMetas] = useState<Record<string, number>>({});
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  const key = user ? `vnc_gastos_${user.email}` : null;
  const keyReceitas = user ? `vnc_receitas_${user.email}` : null;
  const keySaldo = user ? `vnc_saldo_${user.email}` : null;
  const keyCartao = user ? `vnc_cartao_${user.email}` : null;
  const keyMetas = user ? `vnc_metas_${user.email}` : null;

  // Carregar dados do usuário
  useEffect(() => {
    if (key && keyReceitas && keySaldo && keyCartao && keyMetas) {
      const storedGastos = loadStorage<Gasto[] | null>(key, null);
      const storedReceitas = loadStorage<Receita[] | null>(keyReceitas, null);
      const storedSaldo = loadStorage<number | null>(keySaldo, null);
      const storedCartao = loadStorage<FaturaCartao | null>(keyCartao, null);
      const storedMetas = loadStorage<Record<string, number> | null>(keyMetas, null);

      const defaultMetas: Record<string, number> = {
        "Alimentação": 900,
        "Moradia": 2200,
        "Transporte": 400,
        "Saúde": 300,
        "Lazer": 350,
      };

      if (storedGastos === null && storedSaldo === null) {
        const demo = generateDemoData();
        const demoCartao = generateDemoFaturaCartao();
        setGastos(demo.gastos);
        setReceitas(demo.receitas);
        setSaldoInicial(demo.saldoInicial);
        setFaturaCartao(demoCartao);
        setMetas(defaultMetas);
        saveStorage(key, demo.gastos);
        saveStorage(keyReceitas, demo.receitas);
        saveStorage(keySaldo, demo.saldoInicial);
        saveStorage(keyCartao, demoCartao);
        saveStorage(keyMetas, defaultMetas);
      } else {
        setGastos(storedGastos || []);
        setReceitas(storedReceitas || []);
        setSaldoInicial(storedSaldo ?? 0);
        setFaturaCartao(storedCartao || generateDemoFaturaCartao());
        setMetas(storedMetas || defaultMetas);
      }
    }
  }, [key, keyReceitas, keySaldo, keyCartao, keyMetas]);

  // Persistir gastos
  useEffect(() => {
    if (key && gastos) {
      saveStorage(key, gastos);
    }
  }, [gastos, key]);

  // Persistir receitas
  useEffect(() => {
    if (keyReceitas && receitas) {
      saveStorage(keyReceitas, receitas);
    }
  }, [receitas, keyReceitas]);

  // Persistir saldo
  useEffect(() => {
    if (keySaldo && saldoInicial !== undefined) {
      saveStorage(keySaldo, saldoInicial);
    }
  }, [saldoInicial, keySaldo]);

  // Persistir fatura do cartão
  useEffect(() => {
    if (keyCartao && faturaCartao) {
      saveStorage(keyCartao, faturaCartao);
    }
  }, [faturaCartao, keyCartao]);

  // Persistir metas mensais
  useEffect(() => {
    if (keyMetas && metas && Object.keys(metas).length > 0) {
      saveStorage(keyMetas, metas);
    }
  }, [metas, keyMetas]);

  const handleLogin = (u: User) => {
    saveStorage("vnc_session", u);
    setUser(u);
  };

  const handleLogout = () => {
    saveStorage("vnc_session", null);
    setUser(null);
    setGastos([]);
    setReceitas([]);
    setSaldoInicial(0);
    setFaturaCartao(null);
    setMetas({});
    setShowLogoutConfirm(false);
  };

  const handleResetDemoData = () => {
    if (key && keyReceitas && keySaldo && keyCartao && keyMetas) {
      const demo = generateDemoData();
      const demoCartao = generateDemoFaturaCartao();
      const defaultMetas: Record<string, number> = {
        "Alimentação": 900,
        "Moradia": 2200,
        "Transporte": 400,
        "Saúde": 300,
        "Lazer": 350,
      };
      setGastos(demo.gastos);
      setReceitas(demo.receitas);
      setSaldoInicial(demo.saldoInicial);
      setFaturaCartao(demoCartao);
      setMetas(defaultMetas);
      saveStorage(key, demo.gastos);
      saveStorage(keyReceitas, demo.receitas);
      saveStorage(keySaldo, demo.saldoInicial);
      saveStorage(keyCartao, demoCartao);
      saveStorage(keyMetas, defaultMetas);
    }
    setShowResetConfirm(false);
  };

  const handleSalvarMetas = useCallback((novasMetas: Record<string, number>) => {
    setMetas(novasMetas);
    if (keyMetas) {
      saveStorage(keyMetas, novasMetas);
    }
  }, [keyMetas]);

  const handleUpgradeSuccess = useCallback((tipoPlano: 'mensal' | 'anual', metodoPagamento: 'pix' | 'cartao') => {
    setUser((prev) => {
      if (!prev) return null;
      const updated: User = {
        ...prev,
        plano: 'pro',
        assinaturaAtiva: true,
        tipoPlano,
        metodoPagamento,
        dataAssinatura: new Date().toISOString(),
      };
      saveStorage("vnc_session", updated);

      const users = loadStorage<Record<string, any>>("vnc_users", {});
      if (users[prev.email]) {
        users[prev.email] = {
          ...users[prev.email],
          plano: 'pro',
          assinaturaAtiva: true,
          tipoPlano,
          metodoPagamento,
          dataAssinatura: new Date().toISOString(),
        };
        saveStorage("vnc_users", users);
      }
      return updated;
    });

    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 5000);
  }, []);

  const handleDowngradeToFree = useCallback(() => {
    setUser((prev) => {
      if (!prev) return null;
      const updated: User = {
        ...prev,
        plano: 'free',
        assinaturaAtiva: false,
      };
      saveStorage("vnc_session", updated);
      const users = loadStorage<Record<string, any>>("vnc_users", {});
      if (users[prev.email]) {
        users[prev.email] = {
          ...users[prev.email],
          plano: 'free',
          assinaturaAtiva: false,
        };
        saveStorage("vnc_users", users);
      }
      return updated;
    });
  }, []);

  // Salvar gasto
  const handleSaveGasto = useCallback((g: Gasto) => {
    setGastos((prev) => {
      const existe = prev.some((x) => String(x.id) === String(g.id));
      return existe
        ? prev.map((x) => (String(x.id) === String(g.id) ? g : x))
        : [g, ...prev];
    });
    setModal(null);
  }, []);

  // Salvar receita
  const handleSaveReceita = useCallback((r: Receita) => {
    setReceitas((prev) => {
      const existe = prev.some((x) => String(x.id) === String(r.id));
      return existe
        ? prev.map((x) => (String(x.id) === String(r.id) ? r : x))
        : [r, ...prev];
    });
    setModal(null);
  }, []);

  const handleAdicionarAoContas = useCallback((novosGastos: Gasto[]) => {
    setGastos((prev) => [...novosGastos, ...prev]);
  }, []);

  const handleDeleteGasto = useCallback((id: string | number) => {
    setGastos((prev) => prev.filter((g) => String(g.id) !== String(id)));
  }, []);

  const handleDeleteReceita = useCallback((id: string | number) => {
    setReceitas((prev) => prev.filter((r) => String(r.id) !== String(id)));
  }, []);

  const handleTogglePago = useCallback((id: string | number) => {
    setGastos((prev) =>
      prev.map((g) =>
        String(g.id) === String(id) ? { ...g, pago: !g.pago } : g
      )
    );
  }, []);

  const handleToggleRecurso = useCallback((id: string | number) => {
    setGastos((prev) =>
      prev.map((g) =>
        String(g.id) === String(id) ? { ...g, temRecurso: !g.temRecurso } : g
      )
    );
  }, []);

  const handleToggleRecebido = useCallback((id: string | number) => {
    setReceitas((prev) =>
      prev.map((r) =>
        String(r.id) === String(id) ? { ...r, recebido: !r.recebido } : r
      )
    );
  }, []);

  // Total de pagamentos realizados no mês
  const totalPago = gastos
    .filter((g) => {
      const agora = new Date();
      const [y, m] = (g.data || "").split("-");
      return (
        g.pago &&
        parseInt(m, 10) === agora.getMonth() + 1 &&
        parseInt(y, 10) === agora.getFullYear()
      );
    })
    .reduce((s, g) => s + g.valor, 0);

  // Total de receitas já recebidas no mês
  const totalRecebido = receitas
    .filter((r) => {
      const agora = new Date();
      const [y, m] = (r.data || "").split("-");
      return (
        r.recebido &&
        parseInt(m, 10) === agora.getMonth() + 1 &&
        parseInt(y, 10) === agora.getFullYear()
      );
    })
    .reduce((s, r) => s + r.valor, 0);

  // Saldo disponível atual = Saldo Base + Receitas Recebidas - Despesas Pagas
  const saldo = saldoInicial + totalRecebido - totalPago;

  const pendentes = gastos.filter((g) => {
    const agora = new Date();
    const [y, m] = (g.data || "").split("-");
    return (
      !g.pago &&
      parseInt(m, 10) === agora.getMonth() + 1 &&
      parseInt(y, 10) === agora.getFullYear()
    );
  }).length;

  if (!user) {
    return <AuthScreen onLogin={handleLogin} />;
  }

  const isUserPro = Boolean(user.plano === 'pro' && user.assinaturaAtiva);

  const navItems = [
    { id: "inicio", label: "Início", icon: Icons.home, badge: 0, isProTag: false },
    { id: "contas", label: "Contas", icon: Icons.bills, badge: pendentes, isProTag: false },
    { id: "cartao", label: "Cartão", icon: Icons.cartao, badge: 0, isProTag: !isUserPro },
    { id: "historico", label: "Histórico", icon: Icons.history, badge: 0, isProTag: false },
    { id: "relatorios", label: "Relatórios", icon: Icons.chart, badge: 0, isProTag: false },
  ];

  const firstName = user.nome ? user.nome.split(" ")[0] : "Usuário";

  return (
    <div className="min-h-screen bg-[#070707] flex justify-center text-white antialiased">
      <div style={S.app} className="w-full">
        {/* Header Superior */}
        <header
          style={{
            background: "#121212",
            borderBottom: "1px solid #1f1f1f",
            padding: "12px 18px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            position: "sticky",
            top: 0,
            zIndex: 50,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 34,
                height: 34,
                background: S.mintDim,
                borderRadius: 10,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "1px solid rgba(0, 229, 160, 0.25)",
              }}
            >
              <Icon d={Icons.shield} color={S.mint} size={18} strokeWidth={2.2} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 15, color: S.mint, letterSpacing: "-0.2px" }}>
                Você no Controle
              </div>
              <div style={{ fontSize: 11, color: "#777" }}>
                Olá, {firstName} 👋
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            {/* Botão de Status / Assinatura PRO */}
            {isUserPro ? (
              <button
                type="button"
                onClick={() => setShowPlanModal(true)}
                title="Assinatura PRO ativa - Clique para ver detalhes"
                style={{
                  background: "linear-gradient(135deg, rgba(255, 184, 0, 0.18) 0%, rgba(0, 229, 160, 0.12) 100%)",
                  border: "1px solid rgba(255, 184, 0, 0.4)",
                  borderRadius: 8,
                  padding: "6px 10px",
                  color: "#ffc837",
                  cursor: "pointer",
                  fontSize: 11,
                  fontWeight: 800,
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                }}
                className="hover:scale-102 active:scale-98 transition-all"
              >
                <Icon d={Icons.crown} size={13} color="#ffc837" />
                <span>PRO</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowPlanModal(true)}
                title="Desbloquear recursos exclusivos PRO"
                style={{
                  background: "linear-gradient(135deg, #ffb800 0%, #ff8c00 100%)",
                  border: "none",
                  borderRadius: 8,
                  padding: "6px 10px",
                  color: "#0a0a0a",
                  cursor: "pointer",
                  fontSize: 11,
                  fontWeight: 900,
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                  boxShadow: "0 2px 8px rgba(255, 184, 0, 0.3)",
                }}
                className="hover:scale-102 active:scale-98 transition-all"
              >
                <Icon d={Icons.crown} size={13} color="#000" />
                <span>Seja PRO</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowResetConfirm(true)}
              title="Carregar dados de demonstração"
              style={{
                background: "#1a1a1a",
                border: "1px solid #2a2a2a",
                borderRadius: 8,
                padding: "7px 9px",
                color: "#777",
                cursor: "pointer",
                fontSize: 11,
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                gap: 4,
              }}
              className="hover:text-white hover:border-[#444] transition-colors"
            >
              <span>🔄</span> Demo
            </button>

            <button
              type="button"
              onClick={() => setShowLogoutConfirm(true)}
              style={{
                background: "#1a1a1a",
                border: "1px solid #2a2a2a",
                borderRadius: 8,
                padding: "7px 11px",
                color: "#888",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 5,
                fontSize: 12,
                fontWeight: 600,
              }}
              className="hover:text-[#ff4d4d] hover:border-red-900/40 transition-colors"
            >
              <Icon d={Icons.logout} size={13} color="currentColor" />
              <span>Sair</span>
            </button>
          </div>
        </header>

        {/* Conteúdo da Aba Ativa */}
        <main style={{ paddingBottom: 24 }}>
          {aba === "inicio" && (
            <Inicio
              gastos={gastos}
              receitas={receitas}
              saldo={saldo}
              saldoInicial={saldoInicial}
              onEditSaldo={setSaldoInicial}
              onNav={setAba}
              onOpenNovo={(tipo) => setModal({ tipo, item: null })}
              isUserPro={isUserPro}
              metas={metas}
              onSalvarMetas={handleSalvarMetas}
              onOpenPlanModal={() => setShowPlanModal(true)}
            />
          )}

          {aba === "contas" && (
            <Contas
              gastos={gastos}
              receitas={receitas}
              onTogglePago={handleTogglePago}
              onToggleRecurso={handleToggleRecurso}
              onToggleRecebido={handleToggleRecebido}
              onEditGasto={(g) => setModal({ tipo: "despesa", item: g })}
              onEditReceita={(r) => setModal({ tipo: "receita", item: r })}
              onDeleteGasto={handleDeleteGasto}
              onDeleteReceita={handleDeleteReceita}
            />
          )}

          {aba === "cartao" && (
            isUserPro ? (
              <CartaoCredito
                fatura={faturaCartao}
                onSalvarFatura={setFaturaCartao}
                onAdicionarAoContas={handleAdicionarAoContas}
                onOpenPlanModal={() => setShowPlanModal(true)}
              />
            ) : (
              <CartaoPaywall
                userName={user.nome}
                onUpgradeSuccess={handleUpgradeSuccess}
              />
            )
          )}

          {aba === "historico" && <Historico gastos={gastos} />}

          {aba === "relatorios" && <Relatorios gastos={gastos} receitas={receitas} />}
        </main>

        {/* Botão Flutuante Adicionar Lançamento (FAB) */}
        <button
          type="button"
          onClick={() => setModal({ tipo: "despesa", item: null })}
          title="Adicionar Novo Lançamento"
          style={{
            position: "fixed",
            bottom: 86,
            right: "calc(50% - 220px + 16px)",
            width: 52,
            height: 52,
            background: S.mint,
            border: "none",
            borderRadius: "50%",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 6px 20px rgba(0, 229, 160, 0.4)",
            zIndex: 99,
            transition: "transform 0.15s ease, box-shadow 0.15s ease",
          }}
          className="hover:scale-105 active:scale-95"
        >
          <Icon d={Icons.plus} color="#0d0d0d" size={26} strokeWidth={2.8} />
        </button>

        {/* Barra de Navegação Inferior */}
        <nav style={S.navBar}>
          {navItems.map((item) => {
            const isActive = aba === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setAba(item.id)}
                style={S.navItem(isActive)}
                className="hover:opacity-90 active:scale-95"
              >
                <div style={{ position: "relative", display: "inline-block" }}>
                  <Icon
                    d={item.icon}
                    size={20}
                    color={isActive ? S.mint : "#666"}
                    strokeWidth={isActive ? 2.2 : 1.75}
                  />
                  {item.badge > 0 && (
                    <div
                      style={{
                        position: "absolute",
                        top: -5,
                        right: -8,
                        background: "#ff4d4d",
                        borderRadius: "50%",
                        minWidth: 16,
                        height: 16,
                        padding: "0 4px",
                        fontSize: 9,
                        fontWeight: 800,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#fff",
                        border: "2px solid #111",
                      }}
                    >
                      {item.badge > 9 ? "9+" : item.badge}
                    </div>
                  )}
                  {item.isProTag && (
                    <div
                      style={{
                        position: "absolute",
                        top: -6,
                        right: -13,
                        background: "linear-gradient(135deg, #ffb800 0%, #ff8c00 100%)",
                        borderRadius: 5,
                        padding: "1px 4px",
                        fontSize: 8,
                        fontWeight: 900,
                        display: "flex",
                        alignItems: "center",
                        color: "#0a0a0a",
                        boxShadow: "0 2px 6px rgba(255, 184, 0, 0.4)",
                        letterSpacing: "0.2px",
                      }}
                    >
                      PRO
                    </div>
                  )}
                </div>
                <span style={{ fontSize: 10 }}>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Modal de Gerenciamento / Assinatura do Plano PRO */}
        <PlanoModal
          isOpen={showPlanModal}
          user={user}
          onClose={() => setShowPlanModal(false)}
          onUpgrade={handleUpgradeSuccess}
          onDowngradeToFree={handleDowngradeToFree}
        />

        {/* Toast Notificação de Assinatura Desbloqueada */}
        {showSuccessToast && (
          <div
            style={{
              position: "fixed",
              top: 24,
              left: "50%",
              transform: "translateX(-50%)",
              background: "linear-gradient(135deg, #0d281e 0%, #081a13 100%)",
              border: "1px solid #00e5a0",
              borderRadius: 14,
              padding: "14px 20px",
              color: "#ffffff",
              boxShadow: "0 10px 30px rgba(0, 229, 160, 0.35)",
              zIndex: 150,
              display: "flex",
              alignItems: "center",
              gap: 12,
              fontSize: 13,
              fontWeight: 700,
              maxWidth: 420,
              width: "calc(100% - 32px)",
            }}
          >
            <span style={{ fontSize: 22 }}>👑</span>
            <div style={{ flex: 1 }}>
              <div style={{ color: S.mint, fontSize: 14, fontWeight: 800 }}>Parabéns!</div>
              <div style={{ fontSize: 12, color: "#ccc" }}>Recurso de Cartão de Crédito com IA Desbloqueado!</div>
            </div>
            <button
              type="button"
              onClick={() => setShowSuccessToast(false)}
              style={{
                background: "none",
                border: "none",
                color: "#888",
                cursor: "pointer",
                padding: "4px",
                fontSize: 14,
              }}
              className="hover:text-white"
            >
              ✕
            </button>
          </div>
        )}

        {/* Modal de Criação / Edição de Despesa ou Receita */}
        {modal !== null && (
          <ModalGasto
            item={modal.item}
            tipoInicial={modal.tipo}
            onSaveGasto={handleSaveGasto}
            onSaveReceita={handleSaveReceita}
            onClose={() => setModal(null)}
          />
        )}

        {/* Modal de Confirmação de Logout */}
        <ConfirmModal
          isOpen={showLogoutConfirm}
          title="Encerrar Sessão"
          message="Deseja realmente sair da sua conta no Você no Controle?"
          confirmText="Sim, sair"
          cancelText="Cancelar"
          onConfirm={handleLogout}
          onCancel={() => setShowLogoutConfirm(false)}
        />

        {/* Modal de Confirmação de Restauração de Demonstração */}
        <ConfirmModal
          isOpen={showResetConfirm}
          title="Recarregar Dados de Teste?"
          message="Isso irá redefinir despesas, receitas, faturas de cartão e saldo para a lista de demonstração."
          confirmText="Recarregar Dados"
          cancelText="Cancelar"
          onConfirm={handleResetDemoData}
          onCancel={() => setShowResetConfirm(false)}
        />
      </div>
    </div>
  );
}
