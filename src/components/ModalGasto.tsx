import React, { useState } from 'react';
import { Gasto, Receita } from '../types';
import { Icons, CATEGORIAS, CATEGORIAS_RECEITA, METODOS, S, today } from '../constants';
import { Icon } from './Icon';

interface ModalGastoProps {
  item?: Gasto | Receita | null;
  tipoInicial?: "despesa" | "receita";
  onSaveGasto: (gasto: Gasto) => void;
  onSaveReceita: (receita: Receita) => void;
  onClose: () => void;
}

export const ModalGasto: React.FC<ModalGastoProps> = ({
  item,
  tipoInicial = "despesa",
  onSaveGasto,
  onSaveReceita,
  onClose,
}) => {
  const isEditingReceita = item && "recebido" in item;
  const [tipo, setTipo] = useState<"despesa" | "receita">(
    isEditingReceita ? "receita" : item ? "despesa" : tipoInicial
  );

  // Form State
  const [descricao, setDescricao] = useState(item?.descricao || "");
  const [valor, setValor] = useState<string | number>(item?.valor ?? "");
  const [data, setData] = useState(item?.data || today());
  const [metodo, setMetodo] = useState(item?.metodo || "Pix");
  const [obs, setObs] = useState(item?.obs || "");

  // Campos específicos de despesa
  const [categoriaDespesa, setCategoriaDespesa] = useState(
    !isEditingReceita && item ? item.categoria : "Moradia"
  );
  const [pago, setPago] = useState(!isEditingReceita && item ? item.pago : false);
  const [temRecurso, setTemRecurso] = useState(!isEditingReceita && item ? item.temRecurso : false);

  // Campos específicos de receita
  const [categoriaReceita, setCategoriaReceita] = useState(
    isEditingReceita && item ? item.categoria : "Salário"
  );
  const [recebido, setRecebido] = useState(isEditingReceita && item ? item.recebido : true);

  const [erro, setErro] = useState("");

  const handleSave = () => {
    if (!descricao.trim()) {
      setErro(`Informe a descrição da ${tipo === "despesa" ? "despesa" : "receita"}.`);
      return;
    }
    const numValor = parseFloat(String(valor));
    if (isNaN(numValor) || numValor <= 0) {
      setErro("Informe um valor numérico válido (ex: 250.00).");
      return;
    }
    if (!data) {
      setErro("Informe a data.");
      return;
    }

    if (tipo === "despesa") {
      onSaveGasto({
        id: item?.id || `gasto-${Date.now()}`,
        descricao: descricao.trim(),
        valor: numValor,
        categoria: categoriaDespesa,
        metodo,
        data,
        pago,
        temRecurso,
        obs: obs.trim(),
      });
    } else {
      onSaveReceita({
        id: item?.id || `receita-${Date.now()}`,
        descricao: descricao.trim(),
        valor: numValor,
        categoria: categoriaReceita,
        metodo,
        data,
        recebido,
        obs: obs.trim(),
      });
    }
  };

  const isEditing = Boolean(item);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0, 0, 0, 0.8)",
        zIndex: 200,
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          background: "#161616",
          borderRadius: "24px 24px 0 0",
          width: "100%",
          maxWidth: 440,
          maxHeight: "92vh",
          overflowY: "auto",
          padding: "22px 20px 40px",
          borderTop: "1px solid #2a2a2a",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800 }}>
            {isEditing
              ? `✏️ Editar ${tipo === "despesa" ? "Despesa" : "Receita"}`
              : tipo === "despesa"
              ? "💸 Nova Despesa (Saída)"
              : "💰 Nova Receita (Entrada)"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "#222",
              border: "1px solid #333",
              borderRadius: 10,
              color: "#aaa",
              width: 30,
              height: 30,
              cursor: "pointer",
              fontSize: 16,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            ×
          </button>
        </div>

        {/* Toggle Despesa vs Receita (se não estiver em modo de edição restrito) */}
        {!isEditing && (
          <div
            style={{
              display: "flex",
              background: "#111",
              borderRadius: 12,
              padding: 4,
              marginBottom: 16,
              border: "1px solid #262626",
            }}
          >
            <button
              type="button"
              onClick={() => {
                setTipo("despesa");
                setErro("");
              }}
              style={{
                flex: 1,
                padding: "9px",
                borderRadius: 10,
                border: "none",
                background: tipo === "despesa" ? "rgba(255, 77, 77, 0.2)" : "transparent",
                color: tipo === "despesa" ? "#ff6b6b" : "#777",
                fontWeight: 700,
                fontSize: 13,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                transition: "all .15s",
              }}
            >
              <span>💸</span> Despesa (Saída)
            </button>
            <button
              type="button"
              onClick={() => {
                setTipo("receita");
                setErro("");
              }}
              style={{
                flex: 1,
                padding: "9px",
                borderRadius: 10,
                border: "none",
                background: tipo === "receita" ? "rgba(0, 229, 160, 0.2)" : "transparent",
                color: tipo === "receita" ? S.mint : "#777",
                fontWeight: 700,
                fontSize: 13,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                transition: "all .15s",
              }}
            >
              <span>💰</span> Receita (Entrada)
            </button>
          </div>
        )}

        {/* Descrição */}
        <label style={S.label}>
          {tipo === "despesa" ? "Descrição da Conta / Gasto" : "Origem / Descrição da Receita"}
        </label>
        <input
          style={{ ...S.input, marginBottom: 14 }}
          placeholder={tipo === "despesa" ? "Ex: Aluguel, Supermercado..." : "Ex: Salário, Freelance, Rendimentos..."}
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
        />

        {/* Valor */}
        <label style={S.label}>Valor (R$)</label>
        <input
          style={{
            ...S.input,
            marginBottom: 14,
            fontSize: 22,
            fontWeight: 800,
            color: tipo === "despesa" ? "#ff6b6b" : S.mint,
          }}
          type="number"
          step="0.01"
          placeholder="0,00"
          value={valor}
          onChange={(e) => setValor(e.target.value)}
        />

        {/* Categorias */}
        <label style={S.label}>Categoria</label>
        {tipo === "despesa" ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 16 }}>
            {CATEGORIAS.map((c) => {
              const isSelected = categoriaDespesa === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategoriaDespesa(c.id)}
                  style={{
                    background: isSelected ? "rgba(255, 77, 77, 0.15)" : "#111",
                    border: `1.5px solid ${isSelected ? "#ff6b6b" : "#262626"}`,
                    borderRadius: 12,
                    padding: "10px 6px",
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 6,
                    color: isSelected ? "#ff6b6b" : "#888",
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                >
                  <Icon d={Icons[c.icon] || Icons.outros} color={isSelected ? "#ff6b6b" : "#666"} size={20} />
                  <span style={{ textAlign: "center", lineHeight: 1.2 }}>{c.label}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 16 }}>
            {CATEGORIAS_RECEITA.map((c) => {
              const isSelected = categoriaReceita === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategoriaReceita(c.id)}
                  style={{
                    background: isSelected ? "rgba(0, 229, 160, 0.15)" : "#111",
                    border: `1.5px solid ${isSelected ? S.mint : "#262626"}`,
                    borderRadius: 12,
                    padding: "10px 6px",
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 6,
                    color: isSelected ? S.mint : "#888",
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                >
                  <Icon d={Icons[c.icon] || Icons.wallet} color={isSelected ? S.mint : "#666"} size={20} />
                  <span style={{ textAlign: "center", lineHeight: 1.2 }}>{c.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Data */}
        <label style={S.label}>
          {tipo === "despesa" ? "Data de Vencimento" : "Data de Recebimento / Previsão"}
        </label>
        <input
          style={{ ...S.input, marginBottom: 14, colorScheme: "dark" }}
          type="date"
          value={data}
          onChange={(e) => setData(e.target.value)}
        />

        {/* Método */}
        <label style={S.label}>
          {tipo === "despesa" ? "Método de Pagamento" : "Forma de Recebimento"}
        </label>
        <select
          style={{ ...S.input, marginBottom: 14 }}
          value={metodo}
          onChange={(e) => setMetodo(e.target.value)}
        >
          {METODOS.map((m) => (
            <option key={m} value={m} style={{ background: "#111", color: "#fff" }}>
              {m}
            </option>
          ))}
        </select>

        {/* Observação */}
        <label style={S.label}>Observação (opcional)</label>
        <textarea
          style={{ ...S.input, marginBottom: 16, minHeight: 60, resize: "vertical" }}
          placeholder="Detalhes ou anotações adicionais..."
          value={obs}
          onChange={(e) => setObs(e.target.value)}
        />

        {/* Toggles específicos */}
        {tipo === "despesa" ? (
          <>
            <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
              <button
                type="button"
                onClick={() => setTemRecurso(!temRecurso)}
                style={{
                  flex: 1,
                  background: temRecurso ? "rgba(0, 229, 160, 0.15)" : "#111",
                  border: `1.5px solid ${temRecurso ? S.mint : "#2a2a2a"}`,
                  borderRadius: 12,
                  padding: "12px 8px",
                  cursor: "pointer",
                  color: temRecurso ? S.mint : "#777",
                  fontSize: 13,
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                }}
              >
                <Icon d={Icons.wallet} color={temRecurso ? S.mint : "#666"} size={16} />
                {temRecurso ? "Tenho Recurso ✓" : "Tenho Recurso"}
              </button>

              <button
                type="button"
                onClick={() => setPago(!pago)}
                style={{
                  flex: 1,
                  background: pago ? "rgba(0, 229, 160, 0.15)" : "#111",
                  border: `1.5px solid ${pago ? S.mint : "#2a2a2a"}`,
                  borderRadius: 12,
                  padding: "12px 8px",
                  cursor: "pointer",
                  color: pago ? S.mint : "#777",
                  fontSize: 13,
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                }}
              >
                <Icon d={Icons.check} color={pago ? S.mint : "#666"} size={16} />
                {pago ? "Já Pago ✓" : "Já Pago"}
              </button>
            </div>
            {pago && (
              <div
                style={{
                  background: "rgba(0, 229, 160, 0.1)",
                  border: "1px solid rgba(0, 229, 160, 0.25)",
                  borderRadius: 10,
                  padding: "10px 14px",
                  color: S.mint,
                  fontSize: 13,
                  marginBottom: 16,
                }}
              >
                💡 Este valor será abatido do seu saldo disponível em conta.
              </div>
            )}
          </>
        ) : (
          <div style={{ marginBottom: 16 }}>
            <button
              type="button"
              onClick={() => setRecebido(!recebido)}
              style={{
                width: "100%",
                background: recebido ? "rgba(0, 229, 160, 0.15)" : "#111",
                border: `1.5px solid ${recebido ? S.mint : "#2a2a2a"}`,
                borderRadius: 12,
                padding: "12px 14px",
                cursor: "pointer",
                color: recebido ? S.mint : "#777",
                fontSize: 13,
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              <Icon d={Icons.check} color={recebido ? S.mint : "#666"} size={18} strokeWidth={2.5} />
              {recebido ? "Valor já recebido na conta (Soma ao saldo disponível)" : "A receber futuramente (Previsão)"}
            </button>
          </div>
        )}

        {erro && (
          <div
            style={{
              background: "rgba(255, 77, 77, 0.15)",
              border: "1px solid rgba(255, 77, 77, 0.3)",
              borderRadius: 10,
              padding: "10px 14px",
              color: "#ff4d4d",
              fontSize: 13,
              marginBottom: 16,
            }}
          >
            {erro}
          </div>
        )}

        <button
          type="button"
          style={S.btn(tipo === "despesa" ? S.mint : S.mint, "#0d0d0d")}
          onClick={handleSave}
        >
          <Icon d={Icons.check} color="#0d0d0d" size={18} strokeWidth={2.5} />
          {tipo === "despesa" ? "Salvar Despesa" : "Salvar Receita"}
        </button>
      </div>
    </div>
  );
};
