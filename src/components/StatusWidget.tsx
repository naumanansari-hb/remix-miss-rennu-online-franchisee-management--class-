import React, { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { CentreStatus } from '../types';

interface StatusWidgetProps {
  counts: {
    active: number;
    inactive: number;
    pending: number;
  };
  currentStatusFilter: CentreStatus | 'All';
  onFilterStatus: (status: CentreStatus | 'All') => void;
}

export const StatusWidget: React.FC<StatusWidgetProps> = ({
  counts,
  currentStatusFilter,
  onFilterStatus,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className="w-40 sm:w-44 bg-white border border-[#d2d6dc] shadow-xs select-none shrink-0">
      {/* Header */}
      <div className="bg-[#f8fafc] border-b border-[#d2d6dc] px-2.5 py-1.5 flex items-center justify-between">
        <span className="font-bold text-[13px] text-[#2c3e50]">Status</span>
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="w-4 h-4 flex items-center justify-center border border-[#bcc5cf] text-[#4a5568] hover:bg-[#edf2f7] rounded-xs transition-colors"
          title={isCollapsed ? 'Expand' : 'Collapse'}
        >
          {isCollapsed ? <Plus className="w-2.5 h-2.5" /> : <Minus className="w-2.5 h-2.5" />}
        </button>
      </div>

      {/* Content */}
      {!isCollapsed && (
        <div className="text-[12.5px] text-[#333]">
          {/* Active */}
          <button
            onClick={() =>
              onFilterStatus(currentStatusFilter === 'Active' ? 'All' : 'Active')
            }
            className={`w-full flex items-center justify-between px-3 py-1.5 border-b border-[#e2e8f0] text-left hover:bg-[#f0f7ff] transition-colors ${
              currentStatusFilter === 'Active' ? 'bg-[#e3effd] font-semibold text-[#0054a6]' : ''
            }`}
          >
            <span>Active</span>
            <span className="font-bold text-[#111]">{counts.active}</span>
          </button>

          {/* Inactive */}
          <button
            onClick={() =>
              onFilterStatus(currentStatusFilter === 'Inactive' ? 'All' : 'Inactive')
            }
            className={`w-full flex items-center justify-between px-3 py-1.5 border-b border-[#e2e8f0] text-left hover:bg-[#f0f7ff] transition-colors ${
              currentStatusFilter === 'Inactive' ? 'bg-[#e3effd] font-semibold text-[#0054a6]' : ''
            }`}
          >
            <span>Inactive</span>
            <span className="font-normal text-[#444]">{counts.inactive}</span>
          </button>

          {/* Pending */}
          <button
            onClick={() =>
              onFilterStatus(currentStatusFilter === 'Pending' ? 'All' : 'Pending')
            }
            className={`w-full flex items-center justify-between px-3 py-1.5 text-left hover:bg-[#f0f7ff] transition-colors ${
              currentStatusFilter === 'Pending' ? 'bg-[#e3effd] font-semibold text-[#0054a6]' : ''
            }`}
          >
            <span>Pending</span>
            <span className="font-normal text-[#444]">{counts.pending}</span>
          </button>
        </div>
      )}
    </div>
  );
};
