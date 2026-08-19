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
  FileVideo,
  FileCode,
} from 'lucide-react';
import { StatusWidget } from '../StatusWidget';
import { Pagination } from '../Pagination';
import { LessonItem, GenericTableColumn, SortDirection, CentreStatus } from '../../types';

interface LessonListingViewProps {
  lessons: LessonItem[];
  levelFilterName?: string | null;
  onClearLevelFilter?: () => void;
  onAddNew: () => void;
  onEditLesson: (lesson: LessonItem) => void;
  onBulkDelete: (selectedIds: Set<string>) => void;
  onBulkStatusChange: (selectedIds: Set<string>, status: CentreStatus) => void;
  onRefresh: () => void;
}

const DEFAULT_COLUMNS: GenericTableColumn<LessonItem>[] = [
  { key: 'name', label: 'Lesson', visible: true, sortable: true, width: '250px' },
  { key: 'levelNames', label: 'Level', visible: true, sortable: false, width: '150px' },
  { key: 'subjectNames', label: 'Subject', visible: true, sortable: false, width: '160px' },
  { key: 'topicNames', label: 'Topic', visible: true, sortable: false, width: '180px' },
  { key: 'monthsSelected', label: 'Months', visible: true, sortable: false, width: '180px' },
  { key: 'seqNo', label: 'Seq no', visible: true, sortable: true, width: '85px' },
  { key: 'status', label: 'Status', visible: true, sortable: true, width: '95px' },
];

export const LessonListingView: React.FC<LessonListingViewProps> = ({
  lessons,
  levelFilterName,
  onClearLevelFilter,
  onAddNew,
  onEditLesson,
  onBulkDelete,
  onBulkStatusChange,
  onRefresh,
}) => {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Search & Filter state
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchField, setSearchField] = useState<'name' | 'topicNames' | 'levelNames' | 'monthsSelected' | 'all'>('name');
  const [statusFilter, setStatusFilter] = useState<CentreStatus | 'All'>('All');

  // Sorting
  const [sortField, setSortField] = useState<keyof LessonItem | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);

  // Column visibility & export modals
  const [columns, setColumns] = useState<GenericTableColumn<LessonItem>[]>(DEFAULT_COLUMNS);
  const [columnsModalOpen, setColumnsModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);

  // Status counts
  const statusCounts = useMemo(() => {
    let source = lessons;
    if (levelFilterName) {
      source = source.filter(
        (l) =>
          l.levelNames?.includes(levelFilterName) ||
          l.levelNames?.includes(levelFilterName)
      );
    }
    const active = source.filter((l) => l.status === 'Active').length;
    const inactive = source.filter((l) => l.status === 'Inactive').length;
    const pending = source.filter((l) => l.status === 'Pending').length;
    return { active, inactive, pending };
  }, [lessons, levelFilterName]);

  // Filtered & Sorted
  const filteredLessons = useMemo(() => {
    let result = [...lessons];

    // Pre-filter by level if navigated with filter
    if (levelFilterName) {
      result = result.filter(
        (item) =>
          item.levelNames?.includes(levelFilterName) ||
          item.levelNames?.includes(levelFilterName)
      );
    }

    if (statusFilter !== 'All') {
      result = result.filter((item) => item.status === statusFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((item) => {
        if (searchField === 'name') return item.name.toLowerCase().includes(q);
        if (searchField === 'topicNames')
          return item.topicNames?.some((t) => t.toLowerCase().includes(q));
        if (searchField === 'levelNames')
          return item.levelNames?.some((c) => c.toLowerCase().includes(q));
        if (searchField === 'monthsSelected')
          return item.monthsSelected?.some((m) => m.toLowerCase().includes(q));
        return (
          item.name.toLowerCase().includes(q) ||
          item.topicNames?.some((t) => t.toLowerCase().includes(q)) ||
          item.levelNames?.some((c) => c.toLowerCase().includes(q)) ||
          item.monthsSelected?.some((m) => m.toLowerCase().includes(q))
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
  }, [lessons, levelFilterName, statusFilter, searchQuery, searchField, sortField, sortDirection]);

  // Paginated
  const paginatedLessons = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredLessons.slice(start, start + itemsPerPage);
  }, [filteredLessons, currentPage, itemsPerPage]);

  const handleToggleSelectAll = () => {
    if (paginatedLessons.every((i) => selectedIds.has(i.id))) {
      const newSelected = new Set(selectedIds);
      paginatedLessons.forEach((i) => newSelected.delete(i.id));
      setSelectedIds(newSelected);
    } else {
      const newSelected = new Set(selectedIds);
      paginatedLessons.forEach((i) => newSelected.add(i.id));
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

  const handleSort = (field: keyof LessonItem) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Export handlers
  const handleExportCSV = () => {
    const headers = ['Lesson Name', 'Level', 'Subject', 'Topic', 'Months', 'Seq No', 'Status'];
    const rows = filteredLessons.map((item) => [
      `"${item.name.replace(/"/g, '""')}"`,
      `"${(item.levelNames || []).join(', ').replace(/"/g, '""')}"`,
      `"${(item.subjectNames || []).join(', ').replace(/"/g, '""')}"`,
      `"${(item.topicNames || []).join(', ').replace(/"/g, '""')}"`,
      `"${(item.monthsSelected || []).join(', ').replace(/"/g, '""')}"`,
      item.seqNo,
      `"${item.status}"`,
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `lessons_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setExportModalOpen(false);
  };

  const handleExportJSON = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify(filteredLessons, null, 2));
    const link = document.createElement('a');
    link.setAttribute('href', dataStr);
    link.setAttribute('download', `lessons_${new Date().toISOString().slice(0, 10)}.json`);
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
          Listing :: Lessons
        </div>
        {levelFilterName && (
          <div className="inline-flex items-center gap-1.5 bg-[#e0edfa] border border-[#b8d4f2] text-[#0054a6] text-xs px-2.5 py-1 rounded-full font-medium">
            <span>Filtered by Level: <strong>{levelFilterName}</strong></span>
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
                    <span className="text-[11px] font-semibold">({selectedIds.size})</span>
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
                    <option value="name">Lesson Name</option>
                    <option value="levelNames">Level</option>
                    <option value="topicNames">Topic</option>
                    <option value="monthsSelected">Months</option>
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
                  placeholder={`Search lesson by ${searchField === 'levelNames' ? 'level' : searchField === 'monthsSelected' ? 'month' : searchField}...`}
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
                          paginatedLessons.length > 0 &&
                          paginatedLessons.every((i) => selectedIds.has(i.id))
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
                          <span>Lesson</span>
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
                    {columns.find((c) => c.key === 'monthsSelected')?.visible && (
                      <th className="py-2 px-3 border-r border-[#dbe1e8]">
                        <span>Months</span>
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
                  {paginatedLessons.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-gray-500">
                        No lessons found.
                      </td>
                    </tr>
                  ) : (
                    paginatedLessons.map((item, idx) => {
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
                              <div className="space-y-0.5">
                                <button
                                  onClick={() => onEditLesson(item)}
                                  className="text-[#0054a6] hover:underline font-medium flex items-center gap-1.5 cursor-pointer text-left"
                                >
                                  <span>{item.name}</span>
                                  <Edit className="w-3 h-3 opacity-60 hover:opacity-100" />
                                </button>

                              </div>
                            </td>
                          )}
                          {columns.find((c) => c.key === 'levelNames')?.visible && (
                            <td className="py-2 px-3 border-r border-[#e8edf2]">
                              <div className="flex flex-wrap gap-1">
                                {item.levelNames && item.levelNames.length > 0 ? (
                                  item.levelNames.map((cn) => (
                                    <span
                                      key={cn}
                                      className="inline-block bg-[#f1f5f9] text-[#334155] border border-[#cbd5e1] text-[11px] px-1.5 py-0.5 rounded-xs"
                                    >
                                      {cn}
                                    </span>
                                  ))
                                ) : (
                                  <span className="text-gray-400">-</span>
                                )}
                              </div>
                            </td>
                          )}
                          {columns.find((c) => c.key === 'subjectNames')?.visible && (
                            <td className="py-2 px-3 border-r border-[#e8edf2] text-[#475569]">
                              <div className="flex flex-wrap gap-1">
                                {item.subjectNames && item.subjectNames.length > 0 ? (
                                  item.subjectNames.map((sn) => (
                                    <span
                                      key={sn}
                                      className="inline-block bg-[#f1f5f9] text-[#334155] border border-[#cbd5e1] text-[11px] px-1.5 py-0.5 rounded-xs"
                                    >
                                      {sn}
                                    </span>
                                  ))
                                ) : (
                                  <span className="text-gray-400">-</span>
                                )}
                              </div>
                            </td>
                          )}
                          {columns.find((c) => c.key === 'topicNames')?.visible && (
                            <td className="py-2 px-3 border-r border-[#e8edf2]">
                              <div className="flex flex-wrap gap-1">
                                {item.topicNames && item.topicNames.length > 0 ? (
                                  item.topicNames.map((tn) => (
                                    <span
                                      key={tn}
                                      className="inline-block bg-[#f1f5f9] text-[#334155] border border-[#cbd5e1] text-[11px] px-1.5 py-0.5 rounded-xs"
                                    >
                                      {tn}
                                    </span>
                                  ))
                                ) : (
                                  <span className="text-gray-400">-</span>
                                )}
                              </div>
                            </td>
                          )}
                          {columns.find((c) => c.key === 'monthsSelected')?.visible && (
                            <td className="py-2 px-3 border-r border-[#e8edf2]">
                              <div className="flex flex-wrap gap-1">
                                {item.monthsSelected && item.monthsSelected.length > 0 ? (
                                  item.monthsSelected.map((m) => (
                                    <span
                                      key={m}
                                      className="inline-block bg-[#e0f2fe] text-[#0369a1] border border-[#bae6fd] text-[11px] px-1.5 py-0.5 rounded-xs font-medium"
                                    >
                                      {m}
                                    </span>
                                  ))
                                ) : (
                                  <span className="text-gray-400">-</span>
                                )}
                              </div>
                            </td>
                          )}
                          {columns.find((c) => c.key === 'seqNo')?.visible && (
                            <td className="py-2 px-3 text-center border-r border-[#e8edf2] font-mono text-gray-600">
                              {item.seqNo}
                            </td>
                          )}
                          {columns.find((c) => c.key === 'status')?.visible && (
                            <td className="py-2 px-3 text-center border-r border-[#e8edf2]">
                              <span
                                className={`inline-block px-2 py-0.5 rounded-xs text-[11px] font-semibold ${
                                  item.status === 'Active'
                                    ? 'bg-green-100 text-green-800 border border-green-200'
                                    : item.status === 'Inactive'
                                    ? 'bg-red-100 text-red-800 border border-red-200'
                                    : 'bg-amber-100 text-amber-800 border border-amber-200'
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
          </div>

          {/* Pagination */}
          <Pagination
            totalItems={filteredLessons.length}
            currentPage={currentPage}
            itemsPerPage={itemsPerPage}
            onPageChange={(p) => setCurrentPage(p)}
            onItemsPerPageChange={(size) => setItemsPerPage(size)}
          />
        </div>
      </div>

      {/* Column Visibility Modal */}
      {columnsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="relative w-full max-w-sm bg-white rounded-xs shadow-xl border border-[#b8c2cc] p-4 space-y-3 text-[13px]">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-semibold text-[#0054a6]">Columns Visibility</h3>
              <button
                onClick={() => setColumnsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              {columns.map((col) => (
                <label
                  key={String(col.key)}
                  className="flex items-center justify-between p-1.5 rounded-xs hover:bg-gray-50 cursor-pointer"
                >
                  <span>{col.label}</span>
                  <input
                    type="checkbox"
                    checked={col.visible}
                    onChange={() =>
                      setColumns((prev) =>
                        prev.map((c) =>
                          c.key === col.key ? { ...c, visible: !c.visible } : c
                        )
                      )
                    }
                    className="w-4 h-4 rounded-xs text-[#0054a6]"
                  />
                </label>
              ))}
            </div>
            <div className="flex justify-end pt-2 border-t">
              <button
                onClick={() => setColumnsModalOpen(false)}
                className="px-3 py-1 bg-[#0054a6] text-white rounded-xs text-xs font-medium cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Export Modal */}
      {exportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="relative w-full max-w-sm bg-white rounded-xs shadow-xl border border-[#b8c2cc] p-4 space-y-3 text-[13px]">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-semibold text-[#0054a6]">Export Lessons</h3>
              <button
                onClick={() => setExportModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 pt-2">
              <button
                onClick={handleExportCSV}
                className="w-full flex items-center gap-2.5 p-2 rounded-xs border border-gray-200 hover:bg-blue-50 cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4 text-green-600" />
                <span className="font-medium">Export to CSV / Excel</span>
              </button>
              <button
                onClick={handleExportJSON}
                className="w-full flex items-center gap-2.5 p-2 rounded-xs border border-gray-200 hover:bg-blue-50 cursor-pointer"
              >
                <FileText className="w-4 h-4 text-amber-600" />
                <span className="font-medium">Export to JSON</span>
              </button>
              <button
                onClick={() => window.print()}
                className="w-full flex items-center gap-2.5 p-2 rounded-xs border border-gray-200 hover:bg-blue-50 cursor-pointer"
              >
                <Printer className="w-4 h-4 text-blue-600" />
                <span className="font-medium">Print Table</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
