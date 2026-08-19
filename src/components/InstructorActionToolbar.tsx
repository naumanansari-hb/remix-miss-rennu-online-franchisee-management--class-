import React from 'react';
import {
  Plus,
  Trash2,
  Check,
  Ban,
  Clock,
  Columns,
  ExternalLink,
  Search,
  RotateCw,
  Filter,
  Eye,
  ArrowUpDown,
  X,
} from 'lucide-react';
import { Instructor } from '../types';

interface InstructorActionToolbarProps {
  selectedCount: number;
  onAddNew: () => void;
  onBulkDelete: () => void;
  onBulkStatusChange: (status: 'Active' | 'Inactive' | 'Pending') => void;
  onOpenColumnsModal: () => void;
  onOpenExportModal: () => void;
  onRefresh: () => void;
  searchOpen: boolean;
  onToggleSearch: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  searchField: keyof Instructor | 'all';
  onSearchFieldChange: (field: keyof Instructor | 'all') => void;
  onResetFilters: () => void;
  onToggleColumnVisibilityAll: () => void;
}

export const InstructorActionToolbar: React.FC<InstructorActionToolbarProps> = ({
  selectedCount,
  onAddNew,
  onBulkDelete,
  onBulkStatusChange,
  onOpenColumnsModal,
  onOpenExportModal,
  onRefresh,
  searchOpen,
  onToggleSearch,
  searchQuery,
  onSearchChange,
  searchField,
  onSearchFieldChange,
  onResetFilters,
  onToggleColumnVisibilityAll,
}) => {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
        {/* Left Action Buttons Group */}
        <div className="flex flex-wrap items-center gap-1.5">
          {/* + Add New */}
          <button
            onClick={onAddNew}
            className="flex items-center gap-1 bg-[#0054a6] hover:bg-[#004285] text-white font-medium px-2.5 py-1 rounded-xs transition-colors shadow-2xs cursor-pointer"
            title="Add New Instructor"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Add New</span>
          </button>

          {/* Delete */}
          <button
            onClick={onBulkDelete}
            className={`flex items-center gap-1 border border-[#d9534f] text-[#d9534f] px-2.5 py-1 rounded-xs transition-colors cursor-pointer ${
              selectedCount === 0
                ? 'opacity-70 bg-white hover:bg-red-50'
                : 'hover:bg-red-50 bg-white font-medium shadow-2xs'
            }`}
            title={selectedCount > 0 ? `Delete (${selectedCount}) selected` : 'Select rows using checkboxes or click to delete'}
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete</span>
            {selectedCount > 0 && <span className="text-[11px] font-semibold">({selectedCount})</span>}
          </button>

          {/* Active */}
          <button
            onClick={() => onBulkStatusChange('Active')}
            disabled={selectedCount === 0}
            className={`flex items-center gap-1 border border-[#0275d8] text-[#0275d8] px-2.5 py-1 rounded-xs transition-colors ${
              selectedCount === 0
                ? 'opacity-60 cursor-not-allowed bg-white'
                : 'hover:bg-blue-50 cursor-pointer bg-white'
            }`}
            title={selectedCount > 0 ? `Set (${selectedCount}) Active` : 'Select rows to set Active'}
          >
            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Active</span>
          </button>

          {/* Inactive */}
          <button
            onClick={() => onBulkStatusChange('Inactive')}
            disabled={selectedCount === 0}
            className={`flex items-center gap-1 border border-[#004085] text-[#004085] px-2.5 py-1 rounded-xs transition-colors ${
              selectedCount === 0
                ? 'opacity-60 cursor-not-allowed bg-white'
                : 'hover:bg-slate-50 cursor-pointer bg-white'
            }`}
            title={selectedCount > 0 ? `Set (${selectedCount}) Inactive` : 'Select rows to set Inactive'}
          >
            <Ban className="w-3.5 h-3.5" />
            <span>Inactive</span>
          </button>

          {/* Columns Visibility Icon */}
          <button
            onClick={onOpenColumnsModal}
            className="p-1.5 border border-[#ced4da] bg-white hover:bg-gray-50 text-[#495057] rounded-xs transition-colors cursor-pointer"
            title="Select Columns"
          >
            <Columns className="w-3.5 h-3.5" />
          </button>

          {/* Export / Pop-out Icon */}
          <button
            onClick={onOpenExportModal}
            className="p-1.5 border border-[#ced4da] bg-white hover:bg-gray-50 text-[#495057] rounded-xs transition-colors cursor-pointer"
            title="Export / Download Data"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>

          {/* Search Toggle Icon Button */}
          <button
            onClick={onToggleSearch}
            className={`p-1.5 rounded-xs transition-colors cursor-pointer ${
              searchOpen
                ? 'bg-[#003870] text-white shadow-inner'
                : 'bg-[#0054a6] hover:bg-[#004285] text-white'
            }`}
            title="Toggle Search Box"
          >
            <Search className="w-3.5 h-3.5" />
          </button>

          {/* Refresh Icon */}
          <button
            onClick={onRefresh}
            className="p-1.5 border border-[#ced4da] bg-white hover:bg-gray-50 text-[#495057] rounded-xs transition-colors cursor-pointer"
            title="Refresh Table Data"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Right Filter & Column Tools */}
        <div className="flex items-center gap-1.5 ml-auto">
          {/* Filter Funnel Icon */}
          <button
            onClick={onResetFilters}
            className="p-1.5 border border-[#0275d8] bg-white hover:bg-blue-50 text-[#0275d8] rounded-xs transition-colors cursor-pointer"
            title="Reset Filters"
          >
            <Filter className="w-3.5 h-3.5" />
          </button>

          {/* Search Field Dropdown */}
          <div className="relative inline-flex items-center">
            <select
              value={searchField}
              onChange={(e) => onSearchFieldChange(e.target.value as keyof Instructor | 'all')}
              className="appearance-none bg-white border border-[#ced4da] hover:border-[#a0aec0] text-[#495057] pl-2.5 pr-6 py-1 text-[12.5px] rounded-xs focus:outline-hidden focus:ring-1 focus:ring-[#0054a6] cursor-pointer"
            >
              <option value="fullName">Instructor Name</option>
              <option value="email">Instructor Email</option>
              <option value="username">Username</option>
              <option value="franchiseName">Franchise Name</option>
              <option value="franchiseEmail">Franchise Email</option>
              <option value="level">Level</option>
              <option value="phoneNumber">Phone Number</option>
              <option value="status">Status</option>
              <option value="all">All Fields</option>
            </select>
            <ArrowUpDown className="w-3 h-3 text-[#6c757d] absolute right-1.5 pointer-events-none" />
          </div>

          {/* Eye Icon for Quick Column Visibility */}
          <button
            onClick={onToggleColumnVisibilityAll}
            className="p-1.5 border border-[#ced4da] bg-white hover:bg-gray-50 text-[#495057] rounded-xs transition-colors cursor-pointer"
            title="Toggle All Columns"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Expanded Search Bar when Search Icon is Clicked */}
      {searchOpen && (
        <div className="flex items-center gap-2 bg-[#eaf2fb] border border-[#b8d4f2] p-2 rounded-xs animate-in fade-in duration-150">
          <Search className="w-4 h-4 text-[#0054a6] shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={`Search instructors by ${
              searchField === 'fullName'
                ? 'Instructor Name'
                : searchField === 'franchiseName'
                ? 'Franchise Name'
                : searchField === 'franchiseEmail'
                ? 'Franchise Email'
                : searchField === 'all'
                ? 'any field'
                : String(searchField)
            }...`}
            className="flex-1 bg-white border border-[#ced4da] px-2.5 py-1 text-[12.5px] rounded-xs focus:outline-hidden focus:ring-1 focus:ring-[#0054a6]"
            autoFocus
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="text-[#6c757d] hover:text-[#333] p-1 text-xs cursor-pointer"
              title="Clear Search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
