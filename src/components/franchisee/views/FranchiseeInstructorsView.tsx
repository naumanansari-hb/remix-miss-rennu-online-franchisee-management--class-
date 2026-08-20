import React, { useState, useMemo } from 'react';
import { Search, Plus, Edit2, ArrowLeft } from 'lucide-react';
import { Instructor, LevelItem } from '../../../types';
import { MultiSelectDropdown } from '../../common/MultiSelectDropdown';

interface FranchiseeInstructorsViewProps {
  instructors: Instructor[];
  availableLevels: LevelItem[];
  onUpdateInstructor: (instructor: Instructor) => void;
  onAddInstructor: (instructor: Instructor) => void;
}

export const FranchiseeInstructorsView: React.FC<FranchiseeInstructorsViewProps> = ({
  instructors,
  availableLevels,
  onUpdateInstructor,
  onAddInstructor,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editingInstructor, setEditingInstructor] = useState<Instructor | null>(null);

  // Listing State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLevels, setSelectedLevels] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Inactive'>('All');

  // Form State
  const [formData, setFormData] = useState<Partial<Instructor>>({});

  const levelOptions = useMemo(() => {
    return availableLevels.map(l => ({ id: l.name, label: l.name }));
  }, [availableLevels]);

  const filteredInstructors = useMemo(() => {
    return instructors.filter((instructor) => {
      // Search
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch =
        instructor.fullName.toLowerCase().includes(searchLower) ||
        instructor.email.toLowerCase().includes(searchLower) ||
        (instructor.username && instructor.username.toLowerCase().includes(searchLower));

      if (searchTerm && !matchesSearch) return false;

      // Status Filter
      if (statusFilter !== 'All' && instructor.status !== statusFilter) return false;

      // Level Filter (multi-select)
      if (selectedLevels.length > 0) {
        // Instructor level is a string like "Level 1, Level 2"
        const instLevels = (instructor.level || '').split(',').map(l => l.trim());
        const hasMatchingLevel = selectedLevels.some(selected => instLevels.includes(selected));
        if (!hasMatchingLevel) return false;
      }

      return true;
    });
  }, [instructors, searchTerm, statusFilter, selectedLevels]);

  const handleAddClick = () => {
    setEditingInstructor(null);
    setFormData({
      status: 'Active',
      loginMethod: 'ip', // default inherited
    });
    setIsEditing(true);
  };

  const handleEditClick = (instructor: Instructor) => {
    setEditingInstructor(instructor);
    setFormData({ ...instructor });
    setIsEditing(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName || !formData.email || !formData.username || !formData.level) {
      alert('Please fill out all required fields.');
      return;
    }

    if (editingInstructor) {
      onUpdateInstructor({ ...editingInstructor, ...formData } as Instructor);
    } else {
      const newInstructor: Instructor = {
        ...formData,
        id: `inst-${Date.now()}`,
        createdAt: new Date().toISOString().split('T')[0],
      } as Instructor;
      onAddInstructor(newInstructor);
    }
    setIsEditing(false);
  };

  const handleFormChange = (field: keyof Instructor, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (isEditing) {
    const isNew = !editingInstructor;
    const currentLevels = formData.level ? formData.level.split(',').map(l => l.trim()) : [];

    return (
      <div className="w-full max-w-6xl space-y-4 font-sans">
        <div className="bg-white rounded-xs border border-gray-200 shadow-xs">
          <div className="bg-[#fef3c7] rounded-t-xs px-6 py-3.5 border-b border-[#fde68a] flex items-center justify-between">
            <h1 className="text-base font-bold text-gray-900">
              {isNew ? 'Add New Instructor' : 'Edit Instructor'}
            </h1>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="text-gray-600 border border-gray-300 hover:bg-gray-100 text-xs font-medium flex items-center justify-center gap-1 cursor-pointer rounded-xs px-2.5 py-1.5 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>
          </div>

          <div className="p-6">
            <form onSubmit={handleSave} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.fullName || ''}
                    onChange={(e) => handleFormChange('fullName', e.target.value)}
                    className="w-full border border-gray-300 rounded-xs px-3 py-2 text-sm focus:outline-none focus:border-[#f4b400]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    value={formData.email || ''}
                    onChange={(e) => handleFormChange('email', e.target.value)}
                    className="w-full border border-gray-300 rounded-xs px-3 py-2 text-sm focus:outline-none focus:border-[#f4b400]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Username <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.username || ''}
                    onChange={(e) => handleFormChange('username', e.target.value)}
                    className="w-full border border-gray-300 rounded-xs px-3 py-2 text-sm focus:outline-none focus:border-[#f4b400]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={formData.phoneNumber || ''}
                    onChange={(e) => handleFormChange('phoneNumber', e.target.value)}
                    className="w-full border border-gray-300 rounded-xs px-3 py-2 text-sm focus:outline-none focus:border-[#f4b400]"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Address
                  </label>
                  <input
                    type="text"
                    value={formData.address || ''}
                    onChange={(e) => handleFormChange('address', e.target.value)}
                    className="w-full border border-gray-300 rounded-xs px-3 py-2 text-sm focus:outline-none focus:border-[#f4b400]"
                  />
                </div>
                <div className="md:col-span-1">
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Level(s) <span className="text-red-500">*</span>
                  </label>
                  <MultiSelectDropdown
                    options={levelOptions}
                    selectedIds={currentLevels}
                    onChange={(ids) => handleFormChange('level', ids.join(', '))}
                    placeholder="Select Level(s)"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Status <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.status || 'Active'}
                    onChange={(e) => handleFormChange('status', e.target.value)}
                    className="w-full border border-gray-300 rounded-xs px-3 py-2 text-sm focus:outline-none focus:border-[#f4b400] bg-white cursor-pointer"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-xs text-sm hover:bg-gray-50 transition-colors font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#0054a6] text-white rounded-xs text-sm hover:bg-[#004385] transition-colors font-medium cursor-pointer"
                >
                  {isNew ? 'Create Instructor' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // LISTING VIEW
  return (
    <div className="w-full max-w-6xl space-y-4 font-sans">
      <div className="bg-white rounded-xs border border-gray-200 shadow-xs">
        {/* Yellow Header Banner */}
        <div className="bg-[#fef3c7] rounded-t-xs px-6 py-3.5 border-b border-[#fde68a] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-base font-bold text-gray-900">Instructors Directory</h1>
            <p className="text-xs text-gray-600">Manage instructors assigned to your franchisee</p>
          </div>
          <button
            onClick={handleAddClick}
            className="flex items-center gap-1.5 bg-[#0054a6] hover:bg-[#004385] text-white px-3 py-1.5 rounded text-xs font-semibold transition-colors shadow-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Instructor
          </button>
        </div>

        {/* Filters */}
        <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row gap-3 items-center bg-gray-50">
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name, email, username..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-white border border-gray-300 rounded text-xs focus:ring-1 focus:ring-[#f4b400] focus:outline-none"
            />
          </div>
          
          <div className="w-full sm:w-48 z-10">
            <MultiSelectDropdown
              options={levelOptions}
              selectedIds={selectedLevels}
              onChange={setSelectedLevels}
              placeholder="Filter by Level(s)"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | 'Active' | 'Inactive')}
            className="w-full sm:w-32 bg-white border border-gray-300 rounded px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-[#f4b400] focus:outline-none cursor-pointer"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto min-h-[300px]">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-gray-100 border-b border-gray-200 text-gray-600 font-bold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Instructor Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Username</th>
                <th className="py-3 px-4">Level</th>
                <th className="py-3 px-4">Phone Number</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredInstructors.length > 0 ? (
                filteredInstructors.map((instructor) => (
                  <tr key={instructor.id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="py-3 px-4 font-bold text-gray-900">{instructor.fullName}</td>
                    <td className="py-3 px-4 text-gray-600">{instructor.email}</td>
                    <td className="py-3 px-4 text-gray-600">{instructor.username || '—'}</td>
                    <td className="py-3 px-4 text-gray-700">{instructor.level || '—'}</td>
                    <td className="py-3 px-4 text-gray-600">{instructor.phoneNumber || '—'}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10.5px] font-semibold ${
                          instructor.status === 'Active'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {instructor.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => handleEditClick(instructor)}
                        className="text-[#0054a6] hover:text-[#004385] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer p-1 transition-colors"
                        title="Edit Instructor"
                      >
                        <Edit2 className="w-3.5 h-3.5" /> Edit
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-gray-500">
                    No instructors found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
