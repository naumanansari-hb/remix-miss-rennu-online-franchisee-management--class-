import React from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown, Edit3, Copy, Check, MapPin, Network, GraduationCap } from 'lucide-react';
import { Instructor, InstructorTableColumn, SortDirection } from '../types';

interface InstructorTableProps {
  instructors: Instructor[];
  columns: InstructorTableColumn[];
  selectedIds: Set<string>;
  onToggleSelectAll: () => void;
  onToggleSelectRow: (id: string) => void;
  sortField: keyof Instructor | 'geolocationFormatted' | null;
  sortDirection: SortDirection;
  onSort: (field: keyof Instructor | 'geolocationFormatted') => void;
  onEditInstructor: (instructor: Instructor) => void;
  onViewAsInstructor?: (instructor: Instructor) => void;
}

export const InstructorTable: React.FC<InstructorTableProps> = ({
  instructors,
  columns,
  selectedIds,
  onToggleSelectAll,
  onToggleSelectRow,
  sortField,
  sortDirection,
  onSort,
  onEditInstructor,
  onViewAsInstructor,
}) => {
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const handleCopyPassword = (text: string, id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const isAllSelected =
    instructors.length > 0 && instructors.every((i) => selectedIds.has(i.id));
  const isSomeSelected =
    instructors.some((i) => selectedIds.has(i.id)) && !isAllSelected;

  const visibleCols = columns.filter((col) => col.visible);

  return (
    <div className="w-full overflow-x-auto border border-[#d2d8df] bg-white shadow-2xs">
      <table className="w-full text-left border-collapse text-[12.5px]">
        {/* Table Header */}
        <thead>
          <tr className="border-b border-[#cbd5e1] bg-[#f8fafc]">
            {/* Checkbox column */}
            <th className="w-9 px-2.5 py-2 text-center border-r border-[#e2e8f0]">
              <input
                type="checkbox"
                checked={isAllSelected}
                ref={(input) => {
                  if (input) input.indeterminate = isSomeSelected;
                }}
                onChange={onToggleSelectAll}
                className="w-3.5 h-3.5 rounded-xs border-gray-300 text-[#0054a6] focus:ring-0 cursor-pointer"
              />
            </th>

            {/* Dynamic Columns */}
            {visibleCols.map((col) => {
              const isSorted = sortField === col.key;
              return (
                <th
                  key={col.key}
                  onClick={() => col.sortable && onSort(col.key)}
                  className={`px-3 py-2 text-[#004f9e] font-bold tracking-tight select-none border-r border-[#e2e8f0] last:border-r-0 whitespace-nowrap ${
                    col.sortable ? 'cursor-pointer hover:bg-[#edf4fb]' : ''
                  }`}
                  style={{ width: col.width }}
                >
                  <div className="flex items-center gap-1">
                    <span>{col.label}</span>
                    {col.sortable && (
                      <span className="text-[#0054a6]">
                        {isSorted ? (
                          sortDirection === 'asc' ? (
                            <ArrowUp className="w-3 h-3" />
                          ) : (
                            <ArrowDown className="w-3 h-3" />
                          )
                        ) : (
                          <ArrowUpDown className="w-2.5 h-2.5 text-[#94a3b8] opacity-70" />
                        )}
                      </span>
                    )}
                  </div>
                </th>
              );
            })}
          </tr>
        </thead>

        {/* Table Body */}
        <tbody>
          {instructors.length === 0 ? (
            <tr>
              <td
                colSpan={visibleCols.length + 1}
                className="px-4 py-8 text-center text-gray-500 italic bg-gray-50"
              >
                No instructor records found. Try adjusting your search or filter.
              </td>
            </tr>
          ) : (
            instructors.map((row, idx) => {
              const isSelected = selectedIds.has(row.id);
              return (
                <tr
                  key={row.id}
                  onClick={() => onToggleSelectRow(row.id)}
                  className={`border-b border-[#e2e8f0] transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#edf5fd] hover:bg-[#e4effc]'
                      : idx % 2 === 0
                      ? 'bg-white hover:bg-[#f8fafc]'
                      : 'bg-[#fafbfc] hover:bg-[#f1f5f9]'
                  }`}
                >
                  {/* Checkbox */}
                  <td
                    className="px-2.5 py-2.5 text-center border-r border-[#e2e8f0]"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onToggleSelectRow(row.id)}
                      className="w-3.5 h-3.5 rounded-xs border-gray-300 text-[#0054a6] focus:ring-0 cursor-pointer"
                    />
                  </td>

                  {/* Dynamic Cells */}
                  {visibleCols.map((col) => {
                    // 1. Instructor Name
                    if (col.key === 'fullName') {
                      return (
                        <td
                          key={col.key}
                          className="px-3 py-2.5 border-r border-[#e2e8f0] font-medium text-[#0054a6]"
                        >
                          <div className="flex items-center justify-between gap-1.5 group">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onEditInstructor(row);
                              }}
                              className="text-left hover:underline focus:outline-none flex items-center gap-1 font-medium text-[#0054a6] cursor-pointer min-w-0"
                            >
                              <span className="truncate">{row.fullName}</span>
                              <Edit3 className="w-3 h-3 text-[#94a3b8] opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                            </button>
                            {onViewAsInstructor && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onViewAsInstructor(row);
                                }}
                                className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] bg-blue-50 hover:bg-blue-100 text-[#0054a6] border border-blue-200 px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0 cursor-pointer"
                                title="Login as Instructor (Preview Portal)"
                              >
                                <GraduationCap className="w-3 h-3" />
                                <span>Portal</span>
                              </button>
                            )}
                          </div>
                        </td>
                      );
                    }

                    // 2. Instructor Email
                    if (col.key === 'email') {
                      return (
                        <td
                          key={col.key}
                          className="px-3 py-2.5 border-r border-[#e2e8f0] text-[#334155]"
                        >
                          <a
                            href={`mailto:${row.email}`}
                            onClick={(e) => e.stopPropagation()}
                            className="hover:text-[#0054a6] hover:underline"
                          >
                            {row.email}
                          </a>
                        </td>
                      );
                    }

                    // Username
                    if (col.key === 'username') {
                      return (
                        <td
                          key={col.key}
                          className="px-3 py-2.5 border-r border-[#e2e8f0] text-[#334155] font-medium"
                        >
                          {row.username || (row.email ? row.email.split('@')[0] : '-')}
                        </td>
                      );
                    }

                    // 3. Password
                    if (col.key === 'password') {
                      return (
                        <td
                          key={col.key}
                          className="px-3 py-2.5 border-r border-[#e2e8f0] text-[#333] font-mono text-[12px] group"
                        >
                          <div className="flex items-center justify-between gap-1.5 min-w-[110px]">
                            <span className="truncate">{row.password}</span>
                            <button
                              onClick={(e) => handleCopyPassword(row.password, row.id, e)}
                              className="text-gray-400 hover:text-[#0054a6] p-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                              title="Copy password"
                            >
                              {copiedId === row.id ? (
                                <Check className="w-3 h-3 text-green-600" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                          </div>
                        </td>
                      );
                    }

                    // 4. Franchise Name
                    if (col.key === 'franchiseName') {
                      return (
                        <td
                          key={col.key}
                          className="px-3 py-2.5 border-r border-[#e2e8f0] text-[#1e293b] font-medium"
                        >
                          {row.franchiseName}
                        </td>
                      );
                    }

                    // 5. Franchise Email
                    if (col.key === 'franchiseEmail') {
                      return (
                        <td
                          key={col.key}
                          className="px-3 py-2.5 border-r border-[#e2e8f0] text-[#334155]"
                        >
                          <a
                            href={`mailto:${row.franchiseEmail}`}
                            onClick={(e) => e.stopPropagation()}
                            className="hover:text-[#0054a6] hover:underline text-xs"
                          >
                            {row.franchiseEmail}
                          </a>
                        </td>
                      );
                    }

                    // 6. Level
                    if (col.key === 'level') {
                      return (
                        <td
                          key={col.key}
                          className="px-3 py-2.5 border-r border-[#e2e8f0] text-[#475569] max-w-xs xl:max-w-md"
                        >
                          <span
                            className="line-clamp-2 text-[12px] leading-relaxed"
                            title={row.level}
                          >
                            {row.level}
                          </span>
                        </td>
                      );
                    }

                    // 7. Phone Number
                    if (col.key === 'phoneNumber') {
                      return (
                        <td
                          key={col.key}
                          className="px-3 py-2.5 border-r border-[#e2e8f0] text-[#334155] whitespace-nowrap"
                        >
                          {row.phoneNumber || '-'}
                        </td>
                      );
                    }

                    // 8. IP Address
                    if (col.key === 'ipAddress') {
                      return (
                        <td
                          key={col.key}
                          className="px-3 py-2.5 border-r border-[#e2e8f0] text-[#475569] font-mono text-[12px] whitespace-nowrap"
                        >
                          {row.loginMethod === 'ip' && row.ipAddress ? (
                            <span className="inline-flex items-center gap-1">
                              <Network className="w-3 h-3 text-[#0054a6]" />
                              <span>{row.ipAddress}</span>
                            </span>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                      );
                    }

                    // 9. Geolocation (Lat/Long/Radius)
                    if (col.key === 'geolocation' || col.key === 'geolocationFormatted') {
                      return (
                        <td
                          key={col.key}
                          className="px-3 py-2.5 border-r border-[#e2e8f0] text-[#475569] text-[11.5px] whitespace-nowrap"
                        >
                          {row.loginMethod === 'geofencing' && row.geolocation ? (
                            <span
                              className="inline-flex items-center gap-1 text-[#0054a6] bg-[#f0f7fc] px-1.5 py-0.5 rounded border border-[#d2e5f5]"
                              title={
                                row.geolocation.address ||
                                `${row.geolocation.latitude}, ${row.geolocation.longitude}`
                              }
                            >
                              <MapPin className="w-3 h-3 text-[#0077c8] shrink-0" />
                              <span>
                                {row.geolocation.latitude.toFixed(4)},{' '}
                                {row.geolocation.longitude.toFixed(4)} ({row.geolocation.radius}m)
                              </span>
                            </span>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                      );
                    }

                    // 10. Status
                    if (col.key === 'status') {
                      return (
                        <td
                          key={col.key}
                          className="px-3 py-2.5 border-r border-[#e2e8f0] last:border-r-0 whitespace-nowrap"
                        >
                          <span
                            className={`inline-block text-[12px] font-medium ${
                              row.status === 'Active'
                                ? 'text-green-700'
                                : row.status === 'Inactive'
                                ? 'text-[#c53030]'
                                : 'text-amber-600'
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                      );
                    }

                    return (
                      <td
                        key={col.key}
                        className="px-3 py-2.5 border-r border-[#e2e8f0] text-[#333] last:border-r-0"
                      >
                        {String(row[col.key as keyof Instructor] || '')}
                      </td>
                    );
                  })}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};
