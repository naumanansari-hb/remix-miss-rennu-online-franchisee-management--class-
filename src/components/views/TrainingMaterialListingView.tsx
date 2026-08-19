import React, { useState, useMemo } from 'react';
import {
  Plus,
  Trash2,
  Check,
  Ban,
  Columns,
  ExternalLink,
  Search,
  RotateCw,
  Filter,
  ArrowUpDown,
  X,
  Edit,
  FileSpreadsheet,
  FileText,
  Printer,
} from 'lucide-react';
import { StatusWidget } from '../StatusWidget';
import { Pagination } from '../Pagination';
import {
  TrainingMaterialItem,
  GenericTableColumn,
  SortDirection,
  CentreStatus,
  LevelItem,
} from '../../types';

interface TrainingMaterialListingViewProps {
  trainingMaterials: TrainingMaterialItem[];
  levelFilterName?: string | null;
  onClearLevelFilter?: () => void;
  onAddNew: () => void;
  onEditTrainingMaterial: (material: TrainingMaterialItem) => void;
  onBulkDelete: (selectedIds: Set<string>) => void;
  onBulkStatusChange: (selectedIds: Set<string>, status: CentreStatus) => void;
  onRefresh: () => void;
  levels?: LevelItem[];
}

const DEFAULT_COLUMNS: GenericTableColumn<TrainingMaterialItem>[] = [
  { key: 'name', label: 'Training Material Name', visible: true, sortable: true, width: '280px' },
  { key: 'levelNames', label: 'Level', visible: true, sortable: false, width: '180px' },
  { key: 'subjectNames', label: 'Subject', visible: true, sortable: false, width: '170px' },
  { key: 'topicNames', label: 'Topic', visible: true, sortable: false, width: '200px' },
  { key: 'seqNo', label: 'Seq no', visible: true, sortable: true, width: '90px' },
  { key: 'status', label: 'Status', visible: true, sortable: true, width: '100px' },
];

export const TrainingMaterialListingView: React.FC<TrainingMaterialListingViewProps> = ({
  trainingMaterials,
  levelFilterName,
  onClearLevelFilter,
  onAddNew,
  onEditTrainingMaterial,
  onBulkDelete,
  onBulkStatusChange,
  onRefresh,
  levels = [],
}) => {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Helper to dynamically resolve up-to-date Level names
  const getTrainingMaterialLevels = (item: TrainingMaterialItem): string => {
    const names: string[] = [];
    const allLevels = levels && levels.length > 0 ? levels : levels || [];

    // 1. Try matching IDs
    const ids = [...(item.levelIds || [])];
    ids.forEach((id) => {
      const match = allLevels.find((l) => l.id === id);
      if (match && !names.includes(match.name)) {
        names.push(match.name);
      }
    });

    // 2. Try matching stored raw names if IDs were not matched
    const rawNames = [...(item.levelNames || [])];
    rawNames.forEach((rn) => {
      const match = allLevels.find(
        (l) => l.name.toLowerCase() === rn.toLowerCase()
      );
      const finalName = match ? match.name : rn;
      if (finalName && !names.includes(finalName)) {
        names.push(finalName);
      }
    });

    if (names.length > 0) return names.join(', ');
    return '—';
  };

  // Search & Filter state
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchField, setSearchField] = useState<
    'name' | 'levelNames' | 'subjectNames' | 'topicNames' | 'all'
  >('name');
  const [statusFilter, setStatusFilter] = useState<CentreStatus | 'All'>('All');

  // Sorting
  const [sortField, setSortField] = useState<keyof TrainingMaterialItem | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);

  // Column visibility & export modals
  const [columns, setColumns] =
    useState<GenericTableColumn<TrainingMaterialItem>[]>(DEFAULT_COLUMNS);
  const [columnsModalOpen, setColumnsModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);

  // Status counts
  const statusCounts = useMemo(() => {
    let source = trainingMaterials;
    if (levelFilterName) {
      source = source.filter((item) => {
        const levelStr = getTrainingMaterialLevels(item).toLowerCase();
        return (
          levelStr.includes(levelFilterName.toLowerCase()) ||
          item.levelNames?.some((l) => l.toLowerCase() === levelFilterName.toLowerCase()) ||
          item.levelNames?.some((c) => c.toLowerCase() === levelFilterName.toLowerCase())
        );
      });
    }
    const active = source.filter((item) => item.status === 'Active').length;
    const inactive = source.filter((item) => item.status === 'Inactive').length;
    const pending = source.filter((item) => item.status === 'Pending').length;
    return { active, inactive, pending };
  }, [trainingMaterials, levelFilterName, levels, levels]);

  // Filtered & Sorted
  const filteredMaterials = useMemo(() => {
    let result = [...trainingMaterials];

    // Pre-filter by level if navigated from Level view
    if (levelFilterName) {
      result = result.filter((item) => {
        const levelStr = getTrainingMaterialLevels(item).toLowerCase();
        return (
          levelStr.includes(levelFilterName.toLowerCase()) ||
          item.levelNames?.some((l) => l.toLowerCase() === levelFilterName.toLowerCase()) ||
          item.levelNames?.some((c) => c.toLowerCase() === levelFilterName.toLowerCase())
        );
      });
    }

    if (statusFilter !== 'All') {
      result = result.filter((item) => item.status === statusFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((item) => {
        if (searchField === 'name') return item.name.toLowerCase().includes(q);
        if (searchField === 'levelNames') {
          const levelStr = getTrainingMaterialLevels(item).toLowerCase();
          return (
            levelStr.includes(q) ||
            item.levelNames?.some((l) => l.toLowerCase().includes(q)) ||
            item.levelNames?.some((c) => c.toLowerCase().includes(q))
          );
        }
        if (searchField === 'subjectNames')
          return item.subjectNames?.some((s) => s.toLowerCase().includes(q));
        if (searchField === 'topicNames')
          return item.topicNames?.some((t) => t.toLowerCase().includes(q));
        const levelStr = getTrainingMaterialLevels(item).toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          levelStr.includes(q) ||
          item.levelNames?.some((l) => l.toLowerCase().includes(q)) ||
          item.levelNames?.some((c) => c.toLowerCase().includes(q)) ||
          item.subjectNames?.some((s) => s.toLowerCase().includes(q)) ||
          item.topicNames?.some((t) => t.toLowerCase().includes(q))
        );
      });
    }

    if (sortField) {
      result.sort((a, b) => {
        const aVal = a[sortField];
        const bVal = b[sortField];

        if (typeof aVal === 'number' && typeof bVal === 'number') {
          return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
        }
        if (typeof aVal === 'string' && typeof bVal === 'string') {
          return sortDirection === 'asc'
            ? aVal.localeCompare(bVal)
            : bVal.localeCompare(aVal);
        }
        return 0;
      });
    }

    return result;
  }, [
    trainingMaterials,
    levelFilterName,
    statusFilter,
    searchQuery,
    searchField,
    sortField,
    sortDirection,
  ]);

  // Paginated
  const paginatedMaterials = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredMaterials.slice(start, start + itemsPerPage);
  }, [filteredMaterials, currentPage, itemsPerPage]);

  const handleToggleSelectAll = () => {
    if (paginatedMaterials.every((i) => selectedIds.has(i.id))) {
      const newSelected = new Set(selectedIds);
      paginatedMaterials.forEach((i) => newSelected.delete(i.id));
      setSelectedIds(newSelected);
    } else {
      const newSelected = new Set(selectedIds);
      paginatedMaterials.forEach((i) => newSelected.add(i.id));
      setSelectedIds(newSelected);
    }
  };

  const handleToggleSelectRow = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleSort = (field: keyof TrainingMaterialItem) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Export handlers
  const handleExportCSV = () => {
    const headers = [
      'Training Material Name',
      'Level',
      'Subject',
      'Topic',
      'Seq No',
      'Status',
    ];
    const rows = filteredMaterials.map((item) => [
      `"${item.name.replace(/"/g, '""')}"`,
      `"${getTrainingMaterialLevels(item).replace(/"/g, '""')}"`,
      `"${(item.subjectNames || []).join(', ').replace(/"/g, '""')}"`,
      `"${(item.topicNames || []).join(', ').replace(/"/g, '""')}"`,
      item.seqNo,
      `"${item.status}"`,
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute(
      'download',
      `training_materials_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setExportModalOpen(false);
  };

  const handleExportJSON = () => {
    const exportData = filteredMaterials.map((item) => ({
      id: item.id,
      name: item.name,
      level: getTrainingMaterialLevels(item),
      subjects: item.subjectNames,
      topics: item.topicNames,
      seqNo: item.seqNo,
      status: item.status,
    }));
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify(exportData, null, 2));
    const link = document.createElement('a');
    link.setAttribute('href', dataStr);
    link.setAttribute(
      'download',
      `training_materials_${new Date().toISOString().slice(0, 10)}.json`
    );
    document.body.appendChild(link);
    link.click();
    link.remove();
    setExportModalOpen(false);
  };

  return (
    <div className="space-y-3 animate-in fade-in duration-150">
      {/* Title with optional Active Filter Tag */}
      <div className="flex items-center gap-3">
        <div className="text-[#004f9e] font-bold text-[16.5px] tracking-tight">
          Listing :: Training Material
        </div>
        {levelFilterName && (
          <div className="inline-flex items-center gap-1.5 bg-[#e0edfa] border border-[#b8d4f2] text-[#0054a6] text-xs px-2.5 py-1 rounded-full font-medium">
            <span>
              Filtered by Level: <strong>{levelFilterName}</strong>
            </span>
            {onClearLevelFilter && (
              <button
                onClick={onClearLevelFilter}
                className="hover:text-red-600 cursor-pointer p-0.5"
                title="Clear level filter"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-col lg:flex-row items-start gap-3.5">
        {/* Status Widget */}
        <StatusWidget
          counts={statusCounts}
          currentStatusFilter={statusFilter}
          onFilterStatus={(s) => {
            setStatusFilter(s);
            setCurrentPage(1);
          }}
        />

        {/* Main Content Area */}
        <div className="flex-1 w-full space-y-2.5 min-w-0">
          {/* Action Toolbar */}
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
              <div className="flex flex-wrap items-center gap-1.5">
                {/* Add New */}
                <button
                  onClick={onAddNew}
                  className="flex items-center gap-1 bg-[#0054a6] hover:bg-[#004285] text-white font-medium px-2.5 py-1 rounded-xs transition-colors shadow-2xs cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Add New</span>
                </button>

                {/* Delete */}
                <button
                  onClick={() => {
                    onBulkDelete(selectedIds);
                  }}
                  className={`flex items-center gap-1 border border-[#d9534f] text-[#d9534f] px-2.5 py-1 rounded-xs transition-colors cursor-pointer ${
                    selectedIds.size === 0
                      ? 'opacity-70 bg-white hover:bg-red-50'
                      : 'hover:bg-red-50 bg-white font-medium shadow-2xs'
                  }`}
                  title={selectedIds.size > 0 ? `Delete (${selectedIds.size}) selected` : 'Select rows using checkboxes or click to delete'}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                  {selectedIds.size > 0 && (
                    <span className="text-[11px] font-semibold">
                      ({selectedIds.size})
                    </span>
                  )}
                </button>

                {/* Active */}
                <button
                  onClick={() => {
                    onBulkStatusChange(selectedIds, 'Active');
                    setSelectedIds(new Set());
                  }}
                  disabled={selectedIds.size === 0}
                  className={`flex items-center gap-1 border border-[#0275d8] text-[#0275d8] px-2.5 py-1 rounded-xs transition-colors ${
                    selectedIds.size === 0
                      ? 'opacity-60 cursor-not-allowed bg-white'
                      : 'hover:bg-blue-50 cursor-pointer bg-white'
                  }`}
                >
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Active</span>
                </button>

                {/* Inactive */}
                <button
                  onClick={() => {
                    onBulkStatusChange(selectedIds, 'Inactive');
                    setSelectedIds(new Set());
                  }}
                  disabled={selectedIds.size === 0}
                  className={`flex items-center gap-1 border border-[#004085] text-[#004085] px-2.5 py-1 rounded-xs transition-colors ${
                    selectedIds.size === 0
                      ? 'opacity-60 cursor-not-allowed bg-white'
                      : 'hover:bg-slate-50 cursor-pointer bg-white'
                  }`}
                >
                  <Ban className="w-3.5 h-3.5" />
                  <span>Inactive</span>
                </button>

                {/* Columns */}
                <button
                  onClick={() => setColumnsModalOpen(true)}
                  className="p-1.5 border border-[#ced4da] bg-white hover:bg-gray-50 text-[#495057] rounded-xs cursor-pointer"
                  title="Columns"
                >
                  <Columns className="w-3.5 h-3.5" />
                </button>

                {/* Export */}
                <button
                  onClick={() => setExportModalOpen(true)}
                  className="p-1.5 border border-[#ced4da] bg-white hover:bg-gray-50 text-[#495057] rounded-xs cursor-pointer"
                  title="Export"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>

                {/* Search Toggle */}
                <button
                  onClick={() => setSearchOpen(!searchOpen)}
                  className={`p-1.5 rounded-xs cursor-pointer ${
                    searchOpen
                      ? 'bg-[#003870] text-white'
                      : 'bg-[#0054a6] hover:bg-[#004285] text-white'
                  }`}
                  title="Search"
                >
                  <Search className="w-3.5 h-3.5" />
                </button>

                {/* Refresh */}
                <button
                  onClick={onRefresh}
                  className="p-1.5 border border-[#ced4da] bg-white hover:bg-gray-50 text-[#495057] rounded-xs cursor-pointer"
                  title="Refresh"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Reset filter */}
              <div className="flex items-center gap-1.5 ml-auto">
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('All');
                    setCurrentPage(1);
                    if (onClearLevelFilter) onClearLevelFilter();
                  }}
                  className="p-1.5 border border-[#0275d8] bg-white hover:bg-blue-50 text-[#0275d8] rounded-xs cursor-pointer"
                  title="Reset Filter"
                >
                  <Filter className="w-3.5 h-3.5" />
                </button>

                <div className="relative inline-flex items-center">
                  <select
                    value={searchField}
                    onChange={(e) => setSearchField(e.target.value as any)}
                    className="appearance-none bg-white border border-[#ced4da] pl-2.5 pr-6 py-1 text-[12.5px] rounded-xs focus:outline-hidden focus:ring-1 focus:ring-[#0054a6] cursor-pointer"
                  >
                    <option value="name">Training Material Name</option>
                    <option value="levelNames">Level</option>
                    <option value="subjectNames">Subject</option>
                    <option value="topicNames">Topic</option>
                    <option value="all">All Fields</option>
                  </select>
                  <ArrowUpDown className="w-3 h-3 text-[#6c757d] absolute right-1.5 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Search Input Bar */}
            {searchOpen && (
              <div className="flex items-center gap-2 bg-[#eaf2fb] border border-[#b8d4f2] p-2 rounded-xs animate-in fade-in duration-150">
                <Search className="w-4 h-4 text-[#0054a6] shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder={`Search training material by ${searchField}...`}
                  className="flex-1 bg-white border border-[#ced4da] px-2.5 py-1 text-[12.5px] rounded-xs focus:outline-hidden focus:ring-1 focus:ring-[#0054a6]"
                  autoFocus
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="text-[#6c757d] hover:text-[#333] p-1 text-xs cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Table */}
          <div className="bg-white border border-[#b8c2cc] shadow-2xs overflow-hidden rounded-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead>
                  <tr className="bg-[#f0f4f8] border-b border-[#b8c2cc] text-[#2c3e50] font-semibold text-[12.5px]">
                    <th className="py-2 px-3 w-10 text-center border-r border-[#dbe1e8]">
                      <input
                        type="checkbox"
                        checked={
                          paginatedMaterials.length > 0 &&
                          paginatedMaterials.every((i) => selectedIds.has(i.id))
                        }
                        onChange={handleToggleSelectAll}
                        className="w-4 h-4 rounded-xs text-[#0054a6] focus:ring-0 cursor-pointer"
                      />
                    </th>
                    {columns.find((c) => c.key === 'name')?.visible && (
                      <th
                        onClick={() => handleSort('name')}
                        className="py-2 px-3 border-r border-[#dbe1e8] cursor-pointer select-none hover:bg-[#e4ebf2]"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span>Training Material Name</span>
                          <ArrowUpDown className="w-3.5 h-3.5 text-gray-500" />
                        </div>
                      </th>
                    )}
                    {columns.find((c) => c.key === 'levelNames')?.visible && (
                      <th className="py-2 px-3 border-r border-[#dbe1e8]">
                        <span>Level</span>
                      </th>
                    )}
                    {columns.find((c) => c.key === 'subjectNames')?.visible && (
                      <th className="py-2 px-3 border-r border-[#dbe1e8]">
                        <span>Subject</span>
                      </th>
                    )}
                    {columns.find((c) => c.key === 'topicNames')?.visible && (
                      <th className="py-2 px-3 border-r border-[#dbe1e8]">
                        <span>Topic</span>
                      </th>
                    )}
                    {columns.find((c) => c.key === 'seqNo')?.visible && (
                      <th
                        onClick={() => handleSort('seqNo')}
                        className="py-2 px-3 border-r border-[#dbe1e8] cursor-pointer select-none hover:bg-[#e4ebf2] w-20 text-center"
                      >
                        <div className="flex items-center justify-center gap-1">
                          <span>Seq no</span>
                          <ArrowUpDown className="w-3.5 h-3.5 text-gray-500" />
                        </div>
                      </th>
                    )}
                    {columns.find((c) => c.key === 'status')?.visible && (
                      <th
                        onClick={() => handleSort('status')}
                        className="py-2 px-3 border-r border-[#dbe1e8] cursor-pointer select-none hover:bg-[#e4ebf2] w-24 text-center"
                      >
                        <div className="flex items-center justify-center gap-1">
                          <span>Status</span>
                          <ArrowUpDown className="w-3.5 h-3.5 text-gray-500" />
                        </div>
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e8edf2]">
                  {paginatedMaterials.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-gray-500">
                        No training materials found.
                      </td>
                    </tr>
                  ) : (
                    paginatedMaterials.map((item, idx) => {
                      const isSelected = selectedIds.has(item.id);

                      return (
                        <tr
                          key={item.id}
                          className={`transition-colors ${
                            isSelected
                              ? 'bg-[#eaf2fb]'
                              : idx % 2 === 0
                              ? 'bg-white hover:bg-[#f8fafc]'
                              : 'bg-[#fafbfc] hover:bg-[#f8fafc]'
                          }`}
                        >
                          <td className="py-2 px-3 text-center border-r border-[#e8edf2]">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => handleToggleSelectRow(item.id)}
                              className="w-4 h-4 rounded-xs text-[#0054a6] focus:ring-0 cursor-pointer"
                            />
                          </td>
                          {columns.find((c) => c.key === 'name')?.visible && (
                            <td className="py-2 px-3 border-r border-[#e8edf2]">
                              <button
                                onClick={() => onEditTrainingMaterial(item)}
                                className="text-[#0054a6] hover:underline font-semibold flex items-center gap-1.5 cursor-pointer text-left"
                                title="Click to view and edit details"
                              >
                                <span>{item.name}</span>
                                <Edit className="w-3 h-3 opacity-60 hover:opacity-100" />
                              </button>
                            </td>
                          )}
                          {columns.find((c) => c.key === 'levelNames')?.visible && (
                            <td className="py-2 px-3 border-r border-[#e8edf2] text-[#475569]">
                              {getTrainingMaterialLevels(item)}
                            </td>
                          )}
                          {columns.find((c) => c.key === 'subjectNames')?.visible && (
                            <td className="py-2 px-3 border-r border-[#e8edf2] text-[#475569]">
                              {item.subjectNames && item.subjectNames.length > 0 ? (
                                item.subjectNames.join(', ')
                              ) : (
                                <span className="text-gray-400">-</span>
                              )}
                            </td>
                          )}
                          {columns.find((c) => c.key === 'topicNames')?.visible && (
                            <td className="py-2 px-3 border-r border-[#e8edf2] text-[#475569]">
                              {item.topicNames && item.topicNames.length > 0 ? (
                                item.topicNames.join(', ')
                              ) : (
                                <span className="text-gray-400">-</span>
                              )}
                            </td>
                          )}
                          {columns.find((c) => c.key === 'seqNo')?.visible && (
                            <td className="py-2 px-3 border-r border-[#e8edf2] text-center font-mono text-[12.5px] text-[#475569]">
                              {item.seqNo}
                            </td>
                          )}
                          {columns.find((c) => c.key === 'status')?.visible && (
                            <td className="py-2 px-3 border-r border-[#e8edf2] text-center">
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-xs text-[11px] font-semibold border ${
                                  item.status === 'Active'
                                    ? 'bg-[#eafaf1] text-[#27ae60] border-[#a9dfbf]'
                                    : item.status === 'Pending'
                                    ? 'bg-[#fef9e7] text-[#f39c12] border-[#f9e79f]'
                                    : 'bg-[#fdedec] text-[#e74c3c] border-[#f5b7b1]'
                                }`}
                              >
                                {item.status}
                              </span>
                            </td>
                          )}
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Table Footer with Pagination */}
            <div className="bg-[#f8fafc] border-t border-[#dbe1e8] p-2.5 flex flex-wrap items-center justify-between gap-3 text-[12.5px]">
              <div className="flex items-center gap-2 text-gray-600">
                <span>Showing</span>
                <select
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="bg-white border border-[#ced4da] px-2 py-0.5 rounded-xs text-[12px] focus:outline-hidden focus:ring-1 focus:ring-[#0054a6] cursor-pointer"
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
                <span>records per page</span>
                <span className="text-gray-400">|</span>
                <span>
                  Total <strong>{filteredMaterials.length}</strong> record
                  {filteredMaterials.length === 1 ? '' : 's'}
                </span>
              </div>

              <Pagination
                currentPage={currentPage}
                totalItems={filteredMaterials.length}
                itemsPerPage={itemsPerPage}
                onPageChange={(page) => setCurrentPage(page)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Column Visibility Modal */}
      {columnsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xs border border-gray-300 shadow-xl max-w-sm w-full p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-gray-200 pb-2">
              <h3 className="font-bold text-sm text-[#004f9e]">
                Customize Table Columns
              </h3>
              <button
                onClick={() => setColumnsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {columns.map((col) => (
                <label
                  key={String(col.key)}
                  className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer hover:bg-gray-50 p-1.5 rounded"
                >
                  <input
                    type="checkbox"
                    checked={col.visible}
                    onChange={() => {
                      setColumns((prev) =>
                        prev.map((c) =>
                          c.key === col.key ? { ...c, visible: !c.visible } : c
                        )
                      );
                    }}
                    className="rounded text-[#0054a6] focus:ring-0 cursor-pointer"
                  />
                  <span>{col.label}</span>
                </label>
              ))}
            </div>

            <div className="border-t border-gray-200 pt-2 flex justify-between gap-2">
              <button
                onClick={() => {
                  setColumns((prev) => prev.map((c) => ({ ...c, visible: true })));
                }}
                className="text-xs text-[#0054a6] hover:underline font-medium cursor-pointer"
              >
                Show All
              </button>
              <button
                onClick={() => setColumnsModalOpen(false)}
                className="bg-[#0054a6] hover:bg-[#003e7a] text-white text-xs font-semibold px-3 py-1.5 rounded-xs transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Export Modal */}
      {exportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xs border border-gray-300 shadow-xl max-w-sm w-full p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-gray-200 pb-2">
              <h3 className="font-bold text-sm text-[#004f9e]">
                Export Training Materials
              </h3>
              <button
                onClick={() => setExportModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 pt-1 text-xs">
              <button
                onClick={handleExportCSV}
                className="w-full flex items-center gap-2.5 p-2.5 rounded border border-gray-200 hover:bg-blue-50 text-gray-800 transition-colors cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4 text-green-600" />
                <div className="text-left">
                  <div className="font-semibold">Export to CSV</div>
                  <div className="text-[11px] text-gray-500">
                    Comma-separated spreadsheet format
                  </div>
                </div>
              </button>

              <button
                onClick={handleExportJSON}
                className="w-full flex items-center gap-2.5 p-2.5 rounded border border-gray-200 hover:bg-blue-50 text-gray-800 transition-colors cursor-pointer"
              >
                <FileText className="w-4 h-4 text-amber-600" />
                <div className="text-left">
                  <div className="font-semibold">Export to JSON</div>
                  <div className="text-[11px] text-gray-500">
                    Structured data representation
                  </div>
                </div>
              </button>

              <button
                onClick={() => {
                  setExportModalOpen(false);
                  window.print();
                }}
                className="w-full flex items-center gap-2.5 p-2.5 rounded border border-gray-200 hover:bg-blue-50 text-gray-800 transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4 text-blue-600" />
                <div className="text-left">
                  <div className="font-semibold">Print Table</div>
                  <div className="text-[11px] text-gray-500">
                    Send to printer or save as PDF
                  </div>
                </div>
              </button>
            </div>

            <div className="border-t border-gray-200 pt-2 flex justify-end">
              <button
                onClick={() => setExportModalOpen(false)}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold px-3 py-1.5 rounded-xs transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
