import React, { useEffect, useState } from 'react';
import { useMenuly } from '../store/menulyStore';

interface NameModalProps {
  open: boolean;
  onClose: () => void;
}

export const NameModal: React.FC<NameModalProps> = ({ open, onClose }) => {
  const { prefs, updatePrefs } = useMenuly();
  const [name, setName] = useState(prefs.name);

  useEffect(() => {
    if (open) {
      setName(prefs.name);
    }
  }, [open, prefs.name]);

  if (!open) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updatePrefs({ name: name.trim() });
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-5"
    >
      <form
        onSubmit={handleSave}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm bg-white rounded-[28px] p-6 shadow-2xl"
      >
        <h2 className="text-[19px] font-bold text-[#1B1B1B]">What should we call you?</h2>
        <p className="mt-1.5 text-[13px] text-[#8E8E93]">
          We use it for your greeting and on your orders.
        </p>

        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          autoFocus
          className="mt-3.5 w-full h-[52px] rounded-[14px] border border-[#D5D9DC] px-4 text-[15px] font-medium text-[#1B1B1B] placeholder:text-[#9A9A9A] outline-none focus:border-[#2E6B4E]"
        />

        <div className="mt-4.5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="h-[50px] rounded-[28px] bg-[#F6F6F6] hover:bg-[#ECECEC] text-[#1B1B1B] text-[15px] font-bold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-[50px] rounded-[28px] bg-[#2E6B4E] hover:bg-[#245A40] text-white text-[15px] font-bold cursor-pointer"
          >
            Save
          </button>
        </div>
      </form>
    </div>
  );
};
