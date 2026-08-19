import React, { useState, useEffect } from 'react';
import { X, Presentation, Save, Undo } from 'lucide-react';
import { LevelItem, CentreStatus } from '../../types';

interface ClassModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (classData: Omit<LevelItem, 'id' | 'seqNo' | 'createdAt'>, id?: string) => void;
  editingItem?: LevelItem | null;
}

export const ClassModal: React.FC<ClassModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingItem,
}) => {
  const [name, setName] = useState('');
  const [status, setStatus] = useState<CentreStatus>('Active');
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingItem) {
      setName(editingItem.name);
      setStatus(editingItem.status);
      setError('');
    } else {
      setName('');
      setStatus('Active');
      setError('');
    }
  }, [editingItem, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a level name.');
      return;
    }

    onSave(
      {
        name: name.trim(),
        status,
      },
      editingItem?.id
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="relative w-full max-w-md bg-white rounded-xs shadow-xl border border-[#b8c2cc] animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-[#0054a6] text-white px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Presentation className="w-4 h-4" />
            <h3 className="font-semibold text-sm">
              {editingItem ? 'Edit :: Level' : 'Add :: Level'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4 text-[13px]">
          {/* Level Name */}
          <div>
            <label className="block text-[#334155] font-medium mb-1">
              Level <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. After School Level 1, Pre-Kindergarten"
              className="w-full bg-white border border-[#ced4da] px-3 py-1.5 rounded-xs text-[13px] focus:outline-hidden focus:ring-1 focus:ring-[#0054a6]"
              autoFocus
            />
            {error && <p className="text-red-600 text-xs mt-1">{error}</p>}
          </div>

          {/* Status */}
          <div>
            <label className="block text-[#334155] font-medium mb-1">
              Status <span className="text-red-500">*</span>
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as CentreStatus)}
              className="w-full bg-white border border-[#ced4da] px-3 py-1.5 rounded-xs text-[13px] focus:outline-hidden focus:ring-1 focus:ring-[#0054a6] cursor-pointer"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#e2e8f0]">
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-1.5 px-3.5 py-1.5 border border-[#0054a6] text-[#0054a6] hover:bg-blue-50 font-medium rounded-xs transition-colors cursor-pointer text-xs"
            >
              <Undo className="w-3.5 h-3.5" />
              <span>Discard</span>
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-4 py-1.5 bg-[#0054a6] hover:bg-[#004285] text-white font-medium rounded-xs transition-colors shadow-xs cursor-pointer text-xs"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
