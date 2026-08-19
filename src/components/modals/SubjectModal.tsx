import React, { useState, useEffect } from 'react';
import { X, BookCopy, Save, Undo } from 'lucide-react';
import { SubjectItem, LevelItem, CentreStatus } from '../../types';
import { MultiSelectDropdown, DropdownOption } from '../common/MultiSelectDropdown';

interface SubjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (
    subjectData: {
      name: string;
      levelId: string;
      levelName: string;
      levelIds?: string[];
      levelNames?: string[];
      status: CentreStatus;
    },
    id?: string
  ) => void;
  levels?: LevelItem[];
  editingItem?: SubjectItem | null;
}

export const SubjectModal: React.FC<SubjectModalProps> = ({
  isOpen,
  onClose,
  onSave,
  levels = [],
  editingItem,
}) => {
  const [name, setName] = useState('');
  const [selectedClassIds, setSelectedClassIds] = useState<string[]>([]);
  const [status, setStatus] = useState<CentreStatus>('Active');
  const [error, setError] = useState('');

  // Primary source is levels, fallback to levels if levels list is empty
  const optionsSource = levels && levels.length > 0 ? levels : levels || [];
  const levelOptions: DropdownOption[] = optionsSource.map((c) => ({
    id: c.id,
    label: c.name,
  }));

  useEffect(() => {
    if (editingItem) {
      setName(editingItem.name);
      const initialIds: string[] = [];
      if (editingItem.levelIds && editingItem.levelIds.length > 0) {
        initialIds.push(...editingItem.levelIds);
      } else if (editingItem.levelIds && editingItem.levelIds.length > 0) {
        initialIds.push(...editingItem.levelIds);
      } else if (editingItem.levelId) {
        initialIds.push(editingItem.levelId);
      } else if (editingItem.levelName) {
        const matched = optionsSource.find(
          (o) => o.name.toLowerCase() === editingItem.levelName.toLowerCase()
        );
        if (matched) initialIds.push(matched.id);
      }
      setSelectedClassIds(Array.from(new Set(initialIds)));
      setStatus(editingItem.status);
      setError('');
    } else {
      setName('');
      setSelectedClassIds([]);
      setStatus('Active');
      setError('');
    }
  }, [editingItem, isOpen, optionsSource]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a subject name.');
      return;
    }
    if (selectedClassIds.length === 0) {
      setError('Please select at least one level.');
      return;
    }

    const matchedOptions = optionsSource.filter((c) => selectedClassIds.includes(c.id));
    const matchedNames = matchedOptions.map((c) => c.name);
    const primaryName = matchedNames.join(', ');

    onSave(
      {
        name: name.trim(),
        levelId: selectedClassIds[0] || '',
        levelName: primaryName || editingItem?.levelName || '',
        levelIds: selectedClassIds,
        levelNames: matchedNames,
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
            <BookCopy className="w-4 h-4" />
            <h3 className="font-semibold text-sm">
              {editingItem ? 'Edit :: Subject' : 'Add :: Subject'}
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
        <form onSubmit={handleSubmit} className="p-4 space-y-3.5 text-[13px]">
          {/* Subject Name */}
          <div>
            <label className="block text-[#334155] font-medium mb-1">
              Subject <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Abacus Mental Arithmetic"
              className="w-full bg-white border border-[#ced4da] px-3 py-1.5 rounded-xs text-[13px] focus:outline-hidden focus:ring-1 focus:ring-[#0054a6]"
              autoFocus
            />
          </div>

          {/* Level Dropdown (Multi-select) */}
          <div>
            <label className="block text-[#334155] font-medium mb-1">
              Level <span className="text-red-500">*</span>
            </label>
            <MultiSelectDropdown
              options={levelOptions}
              selectedIds={selectedClassIds}
              onChange={(ids) => setSelectedClassIds(ids)}
              placeholder="-- Select Level(s) --"
              isMulti={true}
            />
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

          {error && <p className="text-red-600 text-xs">{error}</p>}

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
