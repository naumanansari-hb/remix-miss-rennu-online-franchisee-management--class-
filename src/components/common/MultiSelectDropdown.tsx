import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search, X, Check } from 'lucide-react';

export interface DropdownOption {
  id: string;
  label: string;
  sublabel?: string;
}

interface MultiSelectDropdownProps {
  options: DropdownOption[];
  selectedIds: string[];
  onChange: (selectedIds: string[]) => void;
  placeholder?: string;
  isMulti?: boolean;
  disabled?: boolean;
  required?: boolean;
  showSelectAll?: boolean;
  hasError?: boolean;
}

export const MultiSelectDropdown: React.FC<MultiSelectDropdownProps> = ({
  options,
  selectedIds,
  onChange,
  placeholder = '-- Select --',
  isMulti = true,
  disabled = false,
  showSelectAll = true,
  hasError = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredOptions = options.filter((opt) =>
    opt.label.toLowerCase().includes(search.toLowerCase()) ||
    (opt.sublabel && opt.sublabel.toLowerCase().includes(search.toLowerCase()))
  );

  const handleToggle = (id: string) => {
    if (!isMulti) {
      onChange([id]);
      setIsOpen(false);
      return;
    }

    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((item) => item !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  const handleSelectAll = () => {
    if (selectedIds.length === options.length) {
      onChange([]);
    } else {
      onChange(options.map((o) => o.id));
    }
  };

  const handleRemoveSingle = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    onChange(selectedIds.filter((item) => item !== id));
  };

  const handleClearAll = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange([]);
  };

  const selectedOptions = options.filter((o) => selectedIds.includes(o.id));

  return (
    <div className="relative w-full text-[13px]" ref={containerRef}>
      {/* Trigger Box */}
      <div
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={`min-h-[34px] w-full bg-white border ${
          isOpen
            ? 'border-[#0054a6] ring-1 ring-[#0054a6]'
            : hasError
            ? 'border-red-500 ring-1 ring-red-400'
            : 'border-[#ced4da]'
        } rounded-xs px-2.5 py-1 flex items-center justify-between gap-1.5 cursor-pointer select-none transition-colors ${
          disabled ? 'bg-[#f1f5f9] cursor-not-allowed opacity-70' : 'hover:border-[#a0aec0]'
        }`}
      >
        <div className="flex-1 flex flex-wrap items-center gap-1 overflow-hidden">
          {selectedOptions.length === 0 ? (
            <span className="text-[#888888]">{placeholder}</span>
          ) : isMulti ? (
            <div className="flex flex-wrap items-center gap-1.5 max-h-24 overflow-y-auto pr-1 py-0.5">
              {selectedOptions.map((opt) => (
                <span
                  key={opt.id}
                  className="inline-flex items-center gap-1.5 bg-[#eff6ff] text-[#1d4ed8] border border-[#bfdbfe] text-[12px] font-medium px-2 py-0.5 rounded-xs shadow-2xs transition-colors group"
                >
                  <span className="truncate max-w-[180px]">{opt.label}</span>
                  {!disabled && (
                    <button
                      type="button"
                      onClick={(e) => handleRemoveSingle(e, opt.id)}
                      className="text-[#3b82f6] group-hover:text-[#1d4ed8] hover:!text-red-600 rounded p-0.5 hover:bg-red-50 cursor-pointer transition-colors"
                      title={`Remove ${opt.label}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </span>
              ))}
            </div>
          ) : (
            <span className="text-[#1e293b] font-medium truncate">
              {selectedOptions[0]?.label}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0 text-[#6c757d]">
          {selectedOptions.length > 0 && !disabled && (
            <button
              type="button"
              onClick={handleClearAll}
              className="p-0.5 hover:text-red-600 transition-colors cursor-pointer"
              title="Clear selection"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform duration-150 ${
              isOpen ? 'rotate-180 text-[#0054a6]' : ''
            }`}
          />
        </div>
      </div>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute z-50 mt-1 w-full bg-white border border-[#b8c2cc] rounded-xs shadow-lg animate-in fade-in zoom-in-95 duration-100 max-h-60 flex flex-col">
          {/* Search Box */}
          <div className="p-1.5 border-b border-[#e2e8f0] bg-[#f8fafc] flex items-center gap-1.5">
            <Search className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className="w-full text-xs bg-transparent border-none outline-hidden px-1 py-0.5"
              autoFocus
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Select All Toggle for Multi-select */}
          {isMulti && showSelectAll && options.length > 0 && (
            <div className="px-2.5 py-1.5 border-b border-[#e2e8f0] bg-[#f1f5f9] flex items-center justify-between text-[11.5px]">
              <span className="text-gray-500 font-medium">
                {selectedIds.length} of {options.length} selected
              </span>
              <button
                type="button"
                onClick={handleSelectAll}
                className="text-[#0054a6] hover:underline font-semibold cursor-pointer"
              >
                {selectedIds.length === options.length ? 'Deselect All' : 'Select All'}
              </button>
            </div>
          )}

          {/* Options List */}
          <div className="overflow-y-auto max-h-48 py-1">
            {filteredOptions.length === 0 ? (
              <div className="p-3 text-center text-xs text-gray-400">
                No matching options found
              </div>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = selectedIds.includes(opt.id);
                return (
                  <div
                    key={opt.id}
                    onClick={() => handleToggle(opt.id)}
                    className={`px-2.5 py-1.5 flex items-center justify-between cursor-pointer text-[12.5px] transition-colors ${
                      isSelected
                        ? 'bg-[#eaf2fb] text-[#0054a6] font-medium'
                        : 'hover:bg-[#f8fafc] text-[#334155]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {isMulti && (
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {}} // handled by parent div
                          className="w-3.5 h-3.5 rounded-xs text-[#0054a6] focus:ring-0 cursor-pointer"
                        />
                      )}
                      <div className="truncate">
                        <span>{opt.label}</span>
                        {opt.sublabel && (
                          <span className="text-[11px] text-gray-400 block truncate">
                            {opt.sublabel}
                          </span>
                        )}
                      </div>
                    </div>
                    {isSelected && !isMulti && (
                      <Check className="w-3.5 h-3.5 text-[#0054a6] shrink-0" />
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
