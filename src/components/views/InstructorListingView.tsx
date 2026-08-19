import React, { useState, useMemo, useEffect } from 'react';
import { usePersistentState, loadStoredData } from '../../utils/storage';
import { StatusWidget } from '../StatusWidget';
import { InstructorActionToolbar } from '../InstructorActionToolbar';
import { InstructorTable } from '../InstructorTable';
import { Pagination } from '../Pagination';
import { InstructorColumnModal } from '../InstructorColumnModal';
import { InstructorExportModal } from '../InstructorExportModal';
import { Instructor, InstructorTableColumn, SortDirection, CentreStatus } from '../../types';

interface InstructorListingViewProps {
  instructors: Instructor[];
  onAddNew: () => void;
  onEditInstructor: (instructor: Instructor) => void;
  onBulkDelete: (selectedIds: Set<string>) => void;
  onBulkStatusChange: (selectedIds: Set<string>, status: CentreStatus) => void;
  onRefresh: () => void;
  onViewAsInstructor?: (instructor: Instructor) => void;
}

const DEFAULT_INSTRUCTOR_COLUMNS: InstructorTableColumn[] = [
  { key: 'fullName', label: 'Instructor Name', visible: true, sortable: true, width: '170px' },
  { key: 'email', label: 'Instructor Email', visible: true, sortable: true, width: '200px' },
  { key: 'username', label: 'Username', visible: true, sortable: true, width: '140px' },
  { key: 'password', label: 'Password', visible: true, sortable: false, width: '140px' },
  { key: 'franchiseName', label: 'Franchise Name', visible: true, sortable: true, width: '190px' },
  { key: 'franchiseEmail', label: 'Franchise Email', visible: true, sortable: true, width: '180px' },
  { key: 'level', label: 'Level', visible: true, sortable: false, width: '260px' },
  { key: 'phoneNumber', label: 'Phone Number', visible: true, sortable: true, width: '130px' },
  { key: 'status', label: 'Status', visible: true, sortable: true, width: '80px' },
];

function reconcileColumns(stored: InstructorTableColumn[] | null | undefined): InstructorTableColumn[] {
  if (!stored || !Array.isArray(stored) || stored.length === 0) {
    return DEFAULT_INSTRUCTOR_COLUMNS;
  }
  const storedMap = new Map(stored.map((c) => [c.key, c]));
  return DEFAULT_INSTRUCTOR_COLUMNS.map((defCol) => {
    const found = storedMap.get(defCol.key);
    return found ? { ...defCol, visible: found.visible, width: found.width || defCol.width } : defCol;
  });
}

export const InstructorListingView: React.FC<InstructorListingViewProps> = ({
  instructors,
  onAddNew,
  onEditInstructor,
  onBulkDelete,
  onBulkStatusChange,
  onRefresh,
  onViewAsInstructor,
}) => {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Search & Filter state
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchField, setSearchField] = useState<keyof Instructor | 'all'>('fullName');
  const [statusFilter, setStatusFilter] = useState<CentreStatus | 'All'>('All');

  // Sorting state
  const [sortField, setSortField] = useState<keyof Instructor | 'geolocationFormatted' | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  // Pagination state
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(20);

  // Column visibility state with auto-reconciliation
  const [columns, setColumns] = usePersistentState<InstructorTableColumn[]>(
    'app_instructor_columns_config_v3',
    () => {
      const stored = loadStoredData<InstructorTableColumn[]>(
        'app_instructor_columns_config_v2',
        DEFAULT_INSTRUCTOR_COLUMNS
      );
      return reconcileColumns(stored);
    }
  );

  // Safeguard: Ensure active columns match DEFAULT_INSTRUCTOR_COLUMNS exactly (no extra removed columns or missing columns)
  useEffect(() => {
    const hasMismatch =
      columns.length !== DEFAULT_INSTRUCTOR_COLUMNS.length ||
      DEFAULT_INSTRUCTOR_COLUMNS.some(
        (def) => !columns.some((c) => c.key === def.key)
      );
    if (hasMismatch) {
      setColumns((prev) => reconcileColumns(prev));
    }
  }, [columns, setColumns]);

  // Modals state
  const [isColumnsModalOpen, setIsColumnsModalOpen] = useState<boolean>(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);

  // Status counts
  const statusCounts = useMemo(() => {
    const active = instructors.filter((i) => i.status === 'Active').length;
    const inactive = instructors.filter((i) => i.status === 'Inactive').length;
    const pending = instructors.filter((i) => i.status === 'Pending').length;
    return { active, inactive, pending };
  }, [instructors]);

  // Filtered & Sorted instructors
  const filteredInstructors = useMemo(() => {
    let result = [...instructors];

    // Status filter
    if (statusFilter !== 'All') {
      result = result.filter((item) => item.status === statusFilter);
    }

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((item) => {
        if (searchField === 'all') {
          return (
            item.fullName.toLowerCase().includes(q) ||
            item.email.toLowerCase().includes(q) ||
            (item.username && item.username.toLowerCase().includes(q)) ||
            item.franchiseName.toLowerCase().includes(q) ||
            item.franchiseEmail.toLowerCase().includes(q) ||
            item.level.toLowerCase().includes(q) ||
            (item.phoneNumber && item.phoneNumber.toLowerCase().includes(q)) ||
            (item.ipAddress && item.ipAddress.toLowerCase().includes(q)) ||
            (item.geolocation?.address && item.geolocation.address.toLowerCase().includes(q)) ||
            item.status.toLowerCase().includes(q)
          );
        }

        const val = item[searchField as keyof Instructor];
        if (typeof val === 'string') {
          return val.toLowerCase().includes(q);
        }
        return false;
      });
    }

    // Sorting
    if (sortField) {
      result.sort((a, b) => {
        let aVal = (a[sortField as keyof Instructor] as string) || '';
        let bVal = (b[sortField as keyof Instructor] as string) || '';

        if (sortField === 'id') {
          const aNum = Number(aVal) || 0;
          const bNum = Number(bVal) || 0;
          return sortDirection === 'asc' ? aNum - bNum : bNum - aNum;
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
  }, [instructors, statusFilter, searchQuery, searchField, sortField, sortDirection]);

  // Paginated items
  const paginatedInstructors = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredInstructors.slice(start, start + itemsPerPage);
  }, [filteredInstructors, currentPage, itemsPerPage]);

  // Selection handlers
  const handleToggleSelectAll = () => {
    if (paginatedInstructors.every((i) => selectedIds.has(i.id))) {
      const newSelected = new Set(selectedIds);
      paginatedInstructors.forEach((i) => newSelected.delete(i.id));
      setSelectedIds(newSelected);
    } else {
      const newSelected = new Set(selectedIds);
      paginatedInstructors.forEach((i) => newSelected.add(i.id));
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

  const handleSort = (field: keyof Instructor | 'geolocationFormatted') => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleToggleColumn = (key: string) => {
    setColumns((prev) =>
      prev.map((col) => (col.key === key ? { ...col, visible: !col.visible } : col))
    );
  };

  const handleShowAllColumns = () => {
    setColumns((prev) => prev.map((col) => ({ ...col, visible: true })));
  };

  const handleResetDefaultColumns = () => {
    setColumns(DEFAULT_INSTRUCTOR_COLUMNS);
  };

  const handleToggleColumnVisibilityAll = () => {
    const anyHidden = columns.some((c) => !c.visible);
    if (anyHidden) {
      handleShowAllColumns();
    } else {
      setIsColumnsModalOpen(true);
    }
  };

  const selectedInstructorsList = useMemo(() => {
    return instructors.filter((i) => selectedIds.has(i.id));
  }, [instructors, selectedIds]);

  return (
    <div className="space-y-3 animate-in fade-in duration-150">
      {/* Blue Header Title matching exact Miss Rennu style */}
      <div className="text-[#004f9e] font-bold text-[16.5px] tracking-tight">
        Listing :: Instructor Management
      </div>

      {/* Work Area Grid: Left Status Widget + Right Main Table Toolbar & Grid */}
      <div className="flex flex-col lg:flex-row items-start gap-3.5">
        {/* Status Widget on Left */}
        <StatusWidget
          counts={statusCounts}
          currentStatusFilter={statusFilter}
          onFilterStatus={(s) => {
            setStatusFilter(s);
            setCurrentPage(1);
          }}
        />

        {/* Right Work Container */}
        <div className="flex-1 w-full space-y-2.5 min-w-0">
          {/* Action Toolbar */}
          <InstructorActionToolbar
            selectedCount={selectedIds.size}
            onAddNew={onAddNew}
            onBulkDelete={() => {
              onBulkDelete(selectedIds);
            }}
            onBulkStatusChange={(status) => {
              onBulkStatusChange(selectedIds, status);
              setSelectedIds(new Set());
            }}
            onOpenColumnsModal={() => setIsColumnsModalOpen(true)}
            onOpenExportModal={() => setIsExportModalOpen(true)}
            onRefresh={onRefresh}
            searchOpen={searchOpen}
            onToggleSearch={() => setSearchOpen(!searchOpen)}
            searchQuery={searchQuery}
            onSearchChange={(q) => {
              setSearchQuery(q);
              setCurrentPage(1);
            }}
            searchField={searchField}
            onSearchFieldChange={(f) => setSearchField(f)}
            onResetFilters={() => {
              setSearchQuery('');
              setStatusFilter('All');
              setCurrentPage(1);
            }}
            onToggleColumnVisibilityAll={handleToggleColumnVisibilityAll}
          />

          {/* Active Filter Badge indicator if filtered */}
          {(statusFilter !== 'All' || searchQuery) && (
            <div className="flex items-center gap-2 text-xs bg-blue-50 border border-blue-200 text-[#0054a6] px-2.5 py-1 rounded-xs">
              <span>Filtering by:</span>
              {statusFilter !== 'All' && (
                <span className="font-semibold bg-white px-1.5 py-0.5 border border-blue-300 rounded-xs">
                  Status = {statusFilter}
                </span>
              )}
              {searchQuery && (
                <span className="font-semibold bg-white px-1.5 py-0.5 border border-blue-300 rounded-xs">
                  {searchField}: "{searchQuery}"
                </span>
              )}
              <button
                onClick={() => {
                  setStatusFilter('All');
                  setSearchQuery('');
                }}
                className="ml-auto underline text-xs font-semibold hover:text-blue-800 cursor-pointer"
              >
                Clear All
              </button>
            </div>
          )}

          {/* Instructor Data Table */}
          <InstructorTable
            instructors={paginatedInstructors}
            columns={columns}
            selectedIds={selectedIds}
            onToggleSelectAll={handleToggleSelectAll}
            onToggleSelectRow={handleToggleSelectRow}
            sortField={sortField}
            sortDirection={sortDirection}
            onSort={handleSort}
            onEditInstructor={onEditInstructor}
            onViewAsInstructor={onViewAsInstructor}
          />

          {/* Pagination Controls */}
          <Pagination
            totalItems={filteredInstructors.length}
            currentPage={currentPage}
            itemsPerPage={itemsPerPage}
            onPageChange={(p) => setCurrentPage(p)}
            onItemsPerPageChange={(size) => setItemsPerPage(size)}
          />
        </div>
      </div>

      {/* Modals for column configuration & data export */}
      <InstructorColumnModal
        isOpen={isColumnsModalOpen}
        onClose={() => setIsColumnsModalOpen(false)}
        columns={columns}
        onToggleColumn={handleToggleColumn}
        onShowAll={handleShowAllColumns}
        onResetDefaults={handleResetDefaultColumns}
      />

      <InstructorExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        instructors={filteredInstructors}
        selectedInstructors={selectedInstructorsList}
      />
    </div>
  );
};
