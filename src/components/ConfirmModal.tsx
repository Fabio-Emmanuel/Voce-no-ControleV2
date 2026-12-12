import React from 'react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  message,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  danger = false,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="bg-[#181818] border border-[#2a2a2a] rounded-2xl w-full max-w-sm p-6 shadow-2xl text-white">
        <h3 className="text-lg font-bold mb-2">{title}</h3>
        <p className="text-sm text-[#a0a0a0] mb-6 leading-relaxed">{message}</p>
        <div className="flex gap-3 justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold text-[#888] bg-[#222] hover:bg-[#2c2c2c] transition-colors cursor-pointer"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
              danger
                ? "bg-[#ff4d4d] hover:bg-[#ff3333] text-white shadow-lg shadow-red-900/30"
                : "bg-[#00e5a0] hover:bg-[#00c98c] text-black shadow-lg shadow-emerald-950/30"
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};
