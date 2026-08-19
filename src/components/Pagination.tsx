import React from 'react';
import {
  ChevronsLeft,
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
} from 'lucide-react';

interface PaginationProps {
  totalItems: number;
  currentPage: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (size: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  totalItems,
  currentPage,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
}) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const startIndex = totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const endIndex = Math.min(totalItems, currentPage * itemsPerPage);

  const getPageNumbers = () => {
    const pages: number[] = [];
    const maxVisible = 5;
    let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible - 1);

    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 text-[12.5px] select-none">
      {/* Left view summary */}
      <div className="text-[#004f9e] font-normal">
        View {totalItems === 0 ? '0 - 0' : `${startIndex} - ${endIndex}`} of {totalItems}
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-1.5 ml-auto">
        {/* First page << */}
        <button
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1 || totalItems === 0}
          className={`h-7 px-2 flex items-center justify-center border border-[#ced4da] rounded-xs text-[#0275d8] bg-white transition-colors ${
            currentPage === 1 || totalItems === 0
              ? 'opacity-40 cursor-not-allowed text-gray-400'
              : 'hover:bg-blue-50 cursor-pointer'
          }`}
          title="First Page"
        >
          <span className="text-[11px] font-semibold tracking-tighter">«</span>
        </button>

        {/* Prev page < */}
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1 || totalItems === 0}
          className={`h-7 px-2 flex items-center justify-center border border-[#ced4da] rounded-xs text-[#0275d8] bg-white transition-colors ${
            currentPage === 1 || totalItems === 0
              ? 'opacity-40 cursor-not-allowed text-gray-400'
              : 'hover:bg-blue-50 cursor-pointer'
          }`}
          title="Previous Page"
        >
          <span className="text-[11px] font-semibold">‹</span>
        </button>

        {/* Page numbers */}
        {getPageNumbers().map((page) => (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className={`h-7 min-w-[26px] px-2 flex items-center justify-center rounded-xs text-xs font-semibold transition-colors ${
              currentPage === page
                ? 'bg-[#0054a6] text-white border border-[#0054a6]'
                : 'border border-[#ced4da] text-[#0275d8] bg-white hover:bg-blue-50 cursor-pointer'
            }`}
          >
            {page}
          </button>
        ))}

        {/* Next page > */}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages || totalItems === 0}
          className={`h-7 px-2 flex items-center justify-center border border-[#ced4da] rounded-xs text-[#0275d8] bg-white transition-colors ${
            currentPage === totalPages || totalItems === 0
              ? 'opacity-40 cursor-not-allowed text-gray-400'
              : 'hover:bg-blue-50 cursor-pointer'
          }`}
          title="Next Page"
        >
          <span className="text-[11px] font-semibold">›</span>
        </button>

        {/* Last page >> */}
        <button
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages || totalItems === 0}
          className={`h-7 px-2 flex items-center justify-center border border-[#ced4da] rounded-xs text-[#0275d8] bg-white transition-colors ${
            currentPage === totalPages || totalItems === 0
              ? 'opacity-40 cursor-not-allowed text-gray-400'
              : 'hover:bg-blue-50 cursor-pointer'
          }`}
          title="Last Page"
        >
          <span className="text-[11px] font-semibold tracking-tighter">»</span>
        </button>

        {/* Items per page selector */}
        <div className="relative inline-flex items-center ml-1">
          <select
            value={itemsPerPage}
            onChange={(e) => {
              onItemsPerPageChange(Number(e.target.value));
              onPageChange(1);
            }}
            className="h-7 bg-white border border-[#ced4da] text-[#495057] pl-2 pr-6 text-xs rounded-xs focus:outline-none focus:ring-1 focus:ring-[#0054a6] cursor-pointer appearance-none"
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
          <span className="pointer-events-none absolute right-1.5 text-[9px] text-[#6c757d]">
            ▼
          </span>
        </div>
      </div>
    </div>
  );
};
