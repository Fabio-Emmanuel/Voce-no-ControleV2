import React, { useState } from 'react';
import { User } from '../types';
import { Icons, S, loadStorage, saveStorage, generateDemoData } from '../constants';
import { Icon } from './Icon';

interface AuthScreenProps {
  onLogin: (user: User) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin }) => {
  const [mode, setMode] = useState<"login" | "cadastro" | "recuperar">("login");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [nome, setNome] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmaNovaSenha, setConfirmaNovaSenha] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [showNovaPwd, setShowNovaPwd] = useState(false);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [etapaRecuperacao, setEtapaRecuperacao] = useState<"identificar" | "redefinir">("identificar");
  const [usuarioRecuperando, setUsuarioRecuperando] = useState<{ email: string; nome: string } | null>(null);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErro("");
    setSucesso("");
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setErro("Informe seu e-mail.");
      return;
    }

    const users = loadStorage<Record<string, {
      senha: string;
      nome: string;
      plano?: 'free' | 'pro';
      assinaturaAtiva?: boolean;
      dataAssinatura?: string;
      tipoPlano?: 'mensal' | 'anual';
      metodoPagamento?: 'pix' | 'cartao';
    }>>("vnc_users", {
      "demo@vocenocontrole.app": { senha: "123", nome: "Fábio Emmanuel", plano: "free", assinaturaAtiva: false }
    });

    if (mode === "login") {
      if (!senha) {
        setErro("Informe sua senha.");
        return;
      }
      if (!users[cleanEmail] || users[cleanEmail].senha !== senha) {
        setErro("E-mail ou senha incorretos.");
        return;
      }
      const u = users[cleanEmail];
      onLogin({
        email: cleanEmail,
        nome: u.nome,
        plano: u.plano || 'free',
        assinaturaAtiva: u.assinaturaAtiva || false,
        dataAssinatura: u.dataAssinatura,
        tipoPlano: u.tipoPlano,
        metodoPagamento: u.metodoPagamento,
      });
    } else if (mode === "cadastro") {
      if (!senha) {
        setErro("Defina uma senha.");
        return;
      }
      if (!nome.trim()) {
        setErro("Informe seu nome.");
        return;
      }
      if (users[cleanEmail]) {
        setErro("Este e-mail já está cadastrado. Tente entrar ou recuperar sua senha.");
        return;
      }
      users[cleanEmail] = {
        senha,
        nome: nome.trim(),
        plano: 'free',
        assinaturaAtiva: false,
      };
      saveStorage("vnc_users", users);
      onLogin({
        email: cleanEmail,
        nome: nome.trim(),
        plano: 'free',
        assinaturaAtiva: false,
      });
    }
  };

  // Etapa 1 da recuperação: Localizar conta pelo e-mail
  const handleVerificarEmailRecuperacao = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErro("");
    setSucesso("");
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setErro("Informe o e-mail cadastrado.");
      return;
    }

    const users = loadStorage<Record<string, { senha: string; nome: string }>>("vnc_users", {
      "demo@vocenocontrole.app": { senha: "123", nome: "Fábio Emmanuel" }
    });

    if (!users[cleanEmail]) {
      setErro("Nenhuma conta encontrada com este e-mail. Verifique a digitação ou crie uma nova conta.");
      return;
    }

    setUsuarioRecuperando({
      email: cleanEmail,
      nome: users[cleanEmail].nome || "Usuário",
    });
    setEtapaRecuperacao("redefinir");
  };

  // Etapa 2 da recuperação: Salvar nova senha
  const handleRedefinirSenha = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErro("");
    setSucesso("");

    if (!usuarioRecuperando) return;

    if (!novaSenha || novaSenha.length < 3) {
      setErro("A nova senha deve ter pelo menos 3 caracteres.");
      return;
    }

    if (novaSenha !== confirmaNovaSenha) {
      setErro("As senhas digitadas não coincidem.");
      return;
    }

    const users = loadStorage<Record<string, { senha: string; nome: string }>>("vnc_users", {
      "demo@vocenocontrole.app": { senha: "123", nome: "Fábio Emmanuel" }
    });

    users[usuarioRecuperando.email] = {
      senha: novaSenha,
      nome: usuarioRecuperando.nome,
    };
    saveStorage("vnc_users", users);

    setSucesso("Senha redefinida com sucesso! Você já pode entrar.");
    setMode("login");
    setSenha("");
    setNovaSenha("");
    setConfirmaNovaSenha("");
    setEtapaRecuperacao("identificar");
    setUsuarioRecuperando(null);
  };

  const handleDemoLogin = () => {
    const users = loadStorage<Record<string, any>>("vnc_users", {});
    const savedDemo = users["demo@vocenocontrole.app"];

    const demoUser: User = {
      email: "demo@vocenocontrole.app",
      nome: savedDemo?.nome || "Fábio Emmanuel",
      plano: savedDemo?.plano || "free",
      assinaturaAtiva: savedDemo?.assinaturaAtiva || false,
      dataAssinatura: savedDemo?.dataAssinatura,
      tipoPlano: savedDemo?.tipoPlano,
      metodoPagamento: savedDemo?.metodoPagamento,
    };

    const key = `vnc_gastos_${demoUser.email}`;
    const keyReceitas = `vnc_receitas_${demoUser.email}`;
    const keySaldo = `vnc_saldo_${demoUser.email}`;
    const existingGastos = loadStorage(key, null);

    if (!existingGastos) {
      const demo = generateDemoData();
      saveStorage(key, demo.gastos);
      saveStorage(keyReceitas, demo.receitas);
      saveStorage(keySaldo, demo.saldoInicial);
    }

    onLogin(demoUser);
  };

  return (
    <div style={{ ...S.app, display: "flex", flexDirection: "column", justifyContent: "center", padding: "40px 24px", minHeight: "100vh" }}>
      {/* Logotipo e Apresentação */}
      <div style={{ textAlign: "center", marginBottom: 30 }}>
        <div style={{ width: 68, height: 68, background: S.mintDim, borderRadius: 20, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", border: "1px solid rgba(0, 229, 160, 0.2)" }}>
          <Icon d={Icons.shield} color={S.mint} size={36} />
        </div>
        <h1 style={{ fontSize: 28, fontWeight: 800, margin: 0, letterSpacing: "-0.5px" }}>
          Você no <span style={{ color: S.mint }}>Controle</span>
        </h1>
        <p style={{ color: "#777", marginTop: 8, fontSize: 14 }}>
          {mode === "recuperar"
            ? "Recuperação de acesso da sua conta"
            : "Suas finanças organizadas, claras e sob seu domínio."}
        </p>
      </div>

      {/* Tabs Login vs Cadastro (visíveis quando não está recuperando senha) */}
      {mode !== "recuperar" && (
        <div style={{ display: "flex", background: "#181818", borderRadius: 14, padding: 4, marginBottom: 22, border: "1px solid #282828" }}>
          {(["login", "cadastro"] as const).map(m => (
            <button
              key={m}
              type="button"
              onClick={() => { setMode(m); setErro(""); setSucesso(""); }}
              style={{
                flex: 1,
                padding: "10px",
                border: "none",
                borderRadius: 10,
                background: mode === m ? S.mint : "transparent",
                color: mode === m ? "#0d0d0d" : "#777",
                fontWeight: 700,
                cursor: "pointer",
                fontSize: 14,
                transition: "all .2s"
              }}
            >
              {m === "login" ? "Entrar" : "Criar Conta"}
            </button>
          ))}
        </div>
      )}

      {/* Mensagem de Sucesso */}
      {sucesso && (
        <div style={{ background: "rgba(0, 229, 160, 0.12)", border: "1px solid rgba(0, 229, 160, 0.3)", borderRadius: 12, padding: "12px 14px", color: S.mint, fontSize: 13, marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
          <Icon d={Icons.check} size={16} color={S.mint} strokeWidth={2.5} />
          <span>{sucesso}</span>
        </div>
      )}

      {/* Formulário de Login / Cadastro */}
      {mode !== "recuperar" && (
        <form onSubmit={handleSubmit}>
          {mode === "cadastro" && (
            <div style={{ marginBottom: 14 }}>
              <label style={S.label}>Nome</label>
              <input
                style={S.input}
                placeholder="Seu nome completo"
                value={nome}
                onChange={e => setNome(e.target.value)}
              />
            </div>
          )}

          <div style={{ marginBottom: 14 }}>
            <label style={S.label}>E-mail</label>
            <input
              style={S.input}
              type="email"
              placeholder="seu@email.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>

          <div style={{ marginBottom: 12, position: "relative" }}>
            <label style={S.label}>Senha</label>
            <input
              style={{ ...S.input, paddingRight: 44 }}
              type={showPwd ? "text" : "password"}
              placeholder="••••••••"
              value={senha}
              onChange={e => setSenha(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowPwd(!showPwd)}
              style={{ position: "absolute", right: 14, top: 38, background: "none", border: "none", cursor: "pointer", color: "#666" }}
            >
              <Icon d={showPwd ? Icons.eyeOff : Icons.eye} size={18} />
            </button>
          </div>

          {/* Link: Esqueceu a Senha */}
          {mode === "login" && (
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 18 }}>
              <button
                type="button"
                onClick={() => {
                  setMode("recuperar");
                  setErro("");
                  setSucesso("");
                  setEtapaRecuperacao("identificar");
                }}
                style={{
                  background: "none",
                  border: "none",
                  color: S.mint,
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                  padding: 0,
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                }}
                className="hover:underline"
              >
                <span>🔑</span>
                <span>Esqueceu sua senha?</span>
              </button>
            </div>
          )}

          {erro && (
            <div style={{ background: "rgba(255, 77, 77, 0.12)", border: "1px solid rgba(255, 77, 77, 0.3)", borderRadius: 10, padding: "10px 14px", color: "#ff4d4d", fontSize: 13, marginBottom: 16 }}>
              {erro}
            </div>
          )}

          <button type="submit" style={S.btn(S.mint)}>
            <Icon d={mode === "login" ? Icons.shield : Icons.plus} size={18} color="#0d0d0d" strokeWidth={2.2} />
            {mode === "login" ? "Entrar no App" : "Criar Minha Conta"}
          </button>
        </form>
      )}

      {/* Modo de Recuperação de Senha */}
      {mode === "recuperar" && (
        <div style={{ background: "#151515", border: "1px solid #282828", borderRadius: 16, padding: "22px 18px", marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
            <div style={{ width: 34, height: 34, background: "rgba(0, 229, 160, 0.15)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon d={Icons.wallet} size={18} color={S.mint} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 16, color: "#fff" }}>
                {etapaRecuperacao === "identificar" ? "Recuperar Minha Senha" : "Definir Nova Senha"}
              </div>
              <div style={{ fontSize: 11, color: "#888" }}>
                {etapaRecuperacao === "identificar"
                  ? "Localize sua conta cadastrada"
                  : `Redefinindo para: ${usuarioRecuperando?.nome}`}
              </div>
            </div>
          </div>

          {etapaRecuperacao === "identificar" ? (
            <form onSubmit={handleVerificarEmailRecuperacao}>
              <div style={{ marginBottom: 16 }}>
                <label style={S.label}>E-mail cadastrado</label>
                <input
                  style={S.input}
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  autoFocus
                />
                <span style={{ fontSize: 11, color: "#666", marginTop: 4, display: "block" }}>
                  Digite o e-mail que você utilizou ao criar sua conta.
                </span>
              </div>

              {erro && (
                <div style={{ background: "rgba(255, 77, 77, 0.12)", border: "1px solid rgba(255, 77, 77, 0.3)", borderRadius: 10, padding: "10px 14px", color: "#ff4d4d", fontSize: 13, marginBottom: 16 }}>
                  {erro}
                </div>
              )}

              <button type="submit" style={S.btn(S.mint)}>
                <Icon d={Icons.check} size={18} color="#0d0d0d" strokeWidth={2.2} />
                Continuar
              </button>
            </form>
          ) : (
            <form onSubmit={handleRedefinirSenha}>
              <div style={{ background: "rgba(0, 229, 160, 0.08)", border: "1px solid rgba(0, 229, 160, 0.2)", borderRadius: 10, padding: "10px 12px", marginBottom: 14 }}>
                <span style={{ fontSize: 12, color: S.mint, fontWeight: 600 }}>
                  Conta localizada: <strong>{usuarioRecuperando?.email}</strong>
                </span>
              </div>

              <div style={{ marginBottom: 14, position: "relative" }}>
                <label style={S.label}>Nova Senha</label>
                <input
                  style={{ ...S.input, paddingRight: 44 }}
                  type={showNovaPwd ? "text" : "password"}
                  placeholder="Digite sua nova senha"
                  value={novaSenha}
                  onChange={e => setNovaSenha(e.target.value)}
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowNovaPwd(!showNovaPwd)}
                  style={{ position: "absolute", right: 14, top: 38, background: "none", border: "none", cursor: "pointer", color: "#666" }}
                >
                  <Icon d={showNovaPwd ? Icons.eyeOff : Icons.eye} size={18} />
                </button>
              </div>

              <div style={{ marginBottom: 18 }}>
                <label style={S.label}>Confirmar Nova Senha</label>
                <input
                  style={S.input}
                  type={showNovaPwd ? "text" : "password"}
                  placeholder="Repita a nova senha"
                  value={confirmaNovaSenha}
                  onChange={e => setConfirmaNovaSenha(e.target.value)}
                />
              </div>

              {erro && (
                <div style={{ background: "rgba(255, 77, 77, 0.12)", border: "1px solid rgba(255, 77, 77, 0.3)", borderRadius: 10, padding: "10px 14px", color: "#ff4d4d", fontSize: 13, marginBottom: 16 }}>
                  {erro}
                </div>
              )}

              <button type="submit" style={S.btn(S.mint)}>
                <Icon d={Icons.check} size={18} color="#0d0d0d" strokeWidth={2.2} />
                Salvar Nova Senha
              </button>
            </form>
          )}

          <div style={{ marginTop: 16, textAlign: "center" }}>
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setErro("");
                setSucesso("");
                setEtapaRecuperacao("identificar");
              }}
              style={{
                background: "none",
                border: "none",
                color: "#888",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
                padding: "6px",
              }}
              className="hover:text-white transition-colors"
            >
              ← Voltar para o Login
            </button>
          </div>
        </div>
      )}

      {/* Divisor e Modo Demonstração */}
      <div style={{ display: "flex", alignItems: "center", margin: "22px 0 18px", gap: 12 }}>
        <div style={{ flex: 1, height: 1, background: "#222" }} />
        <span style={{ fontSize: 12, color: "#555", textTransform: "uppercase", letterSpacing: 1 }}>ou</span>
        <div style={{ flex: 1, height: 1, background: "#222" }} />
      </div>

      <button
        type="button"
        onClick={handleDemoLogin}
        style={{
          ...S.btn("#1a1a1a", "#e0e0e0"),
          border: "1px solid #333",
          fontSize: 14,
        }}
        className="hover:border-[#00e5a0]/50 hover:text-white"
      >
        <span style={{ fontSize: 16 }}>⚡</span>
        Visualizar com Dados de Exemplo
      </button>
    </div>
  );
};
