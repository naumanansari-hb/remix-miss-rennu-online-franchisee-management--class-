import React from 'react';
import { X, Download, FileSpreadsheet, FileText, Printer, Check } from 'lucide-react';
import { Instructor } from '../types';

interface InstructorExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  instructors: Instructor[];
  selectedInstructors: Instructor[];
}

export const InstructorExportModal: React.FC<InstructorExportModalProps> = ({
  isOpen,
  onClose,
  instructors,
  selectedInstructors,
}) => {
  const [exportOption, setExportOption] = React.useState<'all' | 'selected'>('all');
  const [downloadSuccess, setDownloadSuccess] = React.useState(false);

  if (!isOpen) return null;

  const targetList =
    exportOption === 'selected' && selectedInstructors.length > 0
      ? selectedInstructors
      : instructors;

  const handleExportCSV = () => {
    const headers = [
      'Instructor Name',
      'Instructor Email',
      'Username',
      'Password',
      'Franchise Name',
      'Franchise Email',
      'Level',
      'Phone Number',
      'Status',
      'Address',
    ];

    const rows = targetList.map((item) => [
      `"${item.fullName.replace(/"/g, '""')}"`,
      `"${item.email.replace(/"/g, '""')}"`,
      `"${(item.username || item.email.split('@')[0] || '').replace(/"/g, '""')}"`,
      `"${item.password.replace(/"/g, '""')}"`,
      `"${item.franchiseName.replace(/"/g, '""')}"`,
      `"${item.franchiseEmail.replace(/"/g, '""')}"`,
      `"${item.level.replace(/"/g, '""')}"`,
      `"${(item.phoneNumber || '').replace(/"/g, '""')}"`,
      `"${item.status}"`,
      `"${(item.address || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `miss_rennu_instructors_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloadSuccess(true);
    setTimeout(() => {
      setDownloadSuccess(false);
      onClose();
    }, 1200);
  };

  const handleExportJSON = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify(targetList, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute(
      'download',
      `miss_rennu_instructors_${new Date().toISOString().slice(0, 10)}.json`
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    setDownloadSuccess(true);
    setTimeout(() => {
      setDownloadSuccess(false);
      onClose();
    }, 1200);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="relative w-full max-w-md bg-white rounded-xs shadow-xl border border-[#b8c2cc] animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-[#0054a6] text-white px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Download className="w-4 h-4" />
            <h3 className="font-semibold text-sm">Export Instructor Directory</h3>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-4 text-[12.5px]">
          {/* Target selection */}
          <div>
            <label className="block text-[#334155] font-medium mb-1.5">
              Select records to export:
            </label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="exportRange"
                  checked={exportOption === 'all'}
                  onChange={() => setExportOption('all')}
                  className="text-[#0054a6] focus:ring-0 cursor-pointer"
                />
                <span>All Records ({instructors.length})</span>
              </label>
              <label
                className={`flex items-center gap-2 ${
                  selectedInstructors.length === 0
                    ? 'opacity-50 cursor-not-allowed'
                    : 'cursor-pointer'
                }`}
              >
                <input
                  type="radio"
                  name="exportRange"
                  disabled={selectedInstructors.length === 0}
                  checked={exportOption === 'selected'}
                  onChange={() => setExportOption('selected')}
                  className="text-[#0054a6] focus:ring-0 cursor-pointer"
                />
                <span>Selected Records ({selectedInstructors.length})</span>
              </label>
            </div>
          </div>

          {/* Export Options Grid */}
          <div className="space-y-2 pt-2 border-t border-[#e2e8f0]">
            <button
              onClick={handleExportCSV}
              className="w-full flex items-center justify-between p-2.5 rounded-xs border border-[#cbd5e1] hover:bg-[#f0f7ff] hover:border-[#0054a6] transition-colors text-left group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <FileSpreadsheet className="w-5 h-5 text-green-600" />
                <div>
                  <div className="font-semibold text-[#1e293b]">Export as CSV / Excel</div>
                  <div className="text-[11.5px] text-gray-500">
                    Standard comma-separated spreadsheet compatible with Excel, Sheets
                  </div>
                </div>
              </div>
              <Download className="w-4 h-4 text-gray-400 group-hover:text-[#0054a6]" />
            </button>

            <button
              onClick={handleExportJSON}
              className="w-full flex items-center justify-between p-2.5 rounded-xs border border-[#cbd5e1] hover:bg-[#f0f7ff] hover:border-[#0054a6] transition-colors text-left group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-amber-600" />
                <div>
                  <div className="font-semibold text-[#1e293b]">Export as JSON</div>
                  <div className="text-[11.5px] text-gray-500">
                    Structured data format for APIs and system backups
                  </div>
                </div>
              </div>
              <Download className="w-4 h-4 text-gray-400 group-hover:text-[#0054a6]" />
            </button>

            <button
              onClick={handlePrint}
              className="w-full flex items-center justify-between p-2.5 rounded-xs border border-[#cbd5e1] hover:bg-[#f0f7ff] hover:border-[#0054a6] transition-colors text-left group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Printer className="w-5 h-5 text-blue-600" />
                <div>
                  <div className="font-semibold text-[#1e293b]">Print / PDF Preview</div>
                  <div className="text-[11.5px] text-gray-500">
                    Send to printer or save as PDF document
                  </div>
                </div>
              </div>
              <Download className="w-4 h-4 text-gray-400 group-hover:text-[#0054a6]" />
            </button>
          </div>

          {downloadSuccess && (
            <div className="p-2 bg-green-50 border border-green-200 text-green-700 text-center font-medium rounded-xs flex items-center justify-center gap-1.5">
              <Check className="w-4 h-4" />
              <span>Export generated successfully!</span>
            </div>
          )}

          <div className="flex justify-end pt-2 border-t border-[#e2e8f0]">
            <button
              onClick={onClose}
              className="px-4 py-1.5 border border-[#ced4da] text-[#495057] hover:bg-gray-100 rounded-xs transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
