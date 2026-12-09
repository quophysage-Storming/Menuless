import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useMenuly } from '../store/menulyStore';

interface NameModalProps {
  open: boolean;
  onClose: () => void;
}

export const NameModal: React.FC<NameModalProps> = ({ open, onClose }) => {
  const { config, prefs, updatePrefs, showToast } = useMenuly();
  const [name, setName] = useState(prefs.name);
  const [table, setTable] = useState(prefs.lastTable);

  useEffect(() => {
    if (open) {
      setName(prefs.name);
      setTable(prefs.lastTable);
    }
  }, [open, prefs.name, prefs.lastTable]);

  if (!open) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updatePrefs({ name: name.trim(), lastTable: table.trim() });
    showToast('Profile updated');
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <form
        onSubmit={handleSave}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white rounded-t-[28px] sm:rounded-[28px] p-6 shadow-2xl"
      >
        <div className="w-10 h-1 bg-[#E6E6E6] rounded-full mx-auto mb-3 sm:hidden" />

        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-[#FFD18A] flex items-center justify-center text-xl">
              {config.avatar || '🧔'}
            </div>
            <div>
              <h2 className="text-[18px] font-bold text-[#1B1B1B]">Your details</h2>
              <p className="text-[12px] text-[#8E8E93]">Personalize your menu experience</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full bg-[#F6F6F6] hover:bg-[#ECECEC] flex items-center justify-center text-[#1B1B1B] cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-[13px] font-medium text-[#8E8E93] mb-1.5">
              Your name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ama"
              className="w-full h-11 rounded-xl border border-[#D5D9DC] px-3.5 text-[14px] font-medium text-[#1B1B1B] outline-none focus:border-[#2E6B4E]"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#8E8E93] mb-1.5">
              Table number (optional)
            </label>
            <input
              type="text"
              value={table}
              onChange={(e) => setTable(e.target.value)}
              placeholder="e.g. 5"
              className="w-full h-11 rounded-xl border border-[#D5D9DC] px-3.5 text-[14px] font-medium text-[#1B1B1B] outline-none focus:border-[#2E6B4E]"
            />
          </div>
        </div>

        <button
          type="submit"
          className="mt-6 w-full h-12 rounded-full bg-[#2E6B4E] hover:bg-[#245A40] text-white text-[15px] font-bold cursor-pointer"
        >
          Save
        </button>
      </form>
    </div>
  );
};
