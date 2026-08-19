import React from 'react';
import { X, Columns, Check } from 'lucide-react';
import { InstructorTableColumn } from '../types';

interface InstructorColumnModalProps {
  isOpen: boolean;
  onClose: () => void;
  columns: InstructorTableColumn[];
  onToggleColumn: (key: string) => void;
  onShowAll: () => void;
  onResetDefaults: () => void;
}

export const InstructorColumnModal: React.FC<InstructorColumnModalProps> = ({
  isOpen,
  onClose,
  columns,
  onToggleColumn,
  onShowAll,
  onResetDefaults,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="relative w-full max-w-md bg-white rounded-xs shadow-xl border border-[#b8c2cc] animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-[#0054a6] text-white px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Columns className="w-4 h-4" />
            <h3 className="font-semibold text-sm">Instructor Column Visibility</h3>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-3 text-[12.5px]">
          <div className="flex items-center justify-between pb-2 border-b border-[#e2e8f0]">
            <span className="text-gray-500">Toggle columns to show or hide in the table:</span>
            <div className="flex gap-2">
              <button
                onClick={onShowAll}
                className="text-[#0054a6] hover:underline font-medium cursor-pointer"
              >
                Show All
              </button>
              <span className="text-gray-300">|</span>
              <button
                onClick={onResetDefaults}
                className="text-[#0054a6] hover:underline font-medium cursor-pointer"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="space-y-1.5 max-h-64 overflow-y-auto">
            {columns.map((col) => (
              <label
                key={col.key}
                className="flex items-center justify-between p-2 rounded-xs border border-[#e2e8f0] hover:bg-[#f8fafc] cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={col.visible}
                    onChange={() => onToggleColumn(col.key)}
                    className="w-4 h-4 rounded-xs text-[#0054a6] focus:ring-0 cursor-pointer"
                  />
                  <span className="font-medium text-[#334155]">{col.label}</span>
                </div>
                {col.visible && <Check className="w-3.5 h-3.5 text-[#0054a6]" />}
              </label>
            ))}
          </div>

          <div className="flex justify-end pt-3 border-t border-[#e2e8f0]">
            <button
              onClick={onClose}
              className="px-4 py-1.5 bg-[#0054a6] hover:bg-[#004285] text-white font-medium rounded-xs transition-colors shadow-xs cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
