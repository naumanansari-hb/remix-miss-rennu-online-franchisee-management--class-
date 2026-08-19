import React, { useState } from 'react';
import { usePersistentState } from '../../utils/storage';
import { UserCheck, Plus, Search, Filter, Trash2, Mail, Phone } from 'lucide-react';

interface ParentRecord {
  id: string;
  parentName: string;
  studentName: string;
  centreName: string;
  email: string;
  phone: string;
  enrolledDate: string;
  status: 'Active' | 'Inactive';
}

const INITIAL_PARENTS: ParentRecord[] = [
  {
    id: 'par-01',
    parentName: 'Sarah Jenkins',
    studentName: 'Oliver Jenkins (Level 2 - Advance)',
    centreName: 'Singapore North Star Hub',
    email: 'sarah.jenkins@gmail.com',
    phone: '+65 9123 4567',
    enrolledDate: '2024-01-15',
    status: 'Active',
  },
  {
    id: 'par-02',
    parentName: 'Marcus Wong',
    studentName: 'Chloe Wong (Level 1 - Starter)',
    centreName: 'Bukit Timah Premier Campus',
    email: 'marcus.wong@outlook.com',
    phone: '+65 9876 5432',
    enrolledDate: '2024-02-10',
    status: 'Active',
  },
  {
    id: 'par-03',
    parentName: 'Ananya Sharma',
    studentName: 'Aarav Sharma (Level 3 - Master)',
    centreName: 'Tampines Academic Center',
    email: 'ananya.sharma@yahoo.com',
    phone: '+65 8234 5678',
    enrolledDate: '2023-11-05',
    status: 'Active',
  },
  {
    id: 'par-04',
    parentName: 'David Lee',
    studentName: 'Lucas Lee (Pre-Kindergarten)',
    centreName: 'East Coast Abacus Hub',
    email: 'david.lee@techcorp.com',
    phone: '+65 9345 6789',
    enrolledDate: '2024-03-01',
    status: 'Active',
  },
  {
    id: 'par-05',
    parentName: 'Elena Rostova',
    studentName: 'Sophia Rostova (Level 4 - Expert)',
    centreName: 'Jurong West Academy',
    email: 'elena.rostova@gmail.com',
    phone: '+65 8456 7890',
    enrolledDate: '2023-09-20',
    status: 'Inactive',
  },
];

export const ParentsManagementView: React.FC = () => {
  const [parents, setParents] = usePersistentState<ParentRecord[]>('app_parents_data_v4', INITIAL_PARENTS);
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = parents.filter(
    (p) =>
      p.parentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.centreName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-3 animate-in fade-in duration-150">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-3 border border-[#d2d8df] shadow-2xs">
        <div>
          <h2 className="text-[#004f9e] font-bold text-base">Listing :: Parents Management</h2>
          <p className="text-xs text-gray-500">
            Registered guardian accounts, enrolled students, and primary centre assignments.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search parent or student..."
              className="bg-white border border-[#cbd5e1] pl-7 pr-2.5 py-1 text-xs rounded-xs focus:outline-none focus:ring-1 focus:ring-[#0054a6]"
            />
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2 top-2" />
          </div>
        </div>
      </div>

      <div className="border border-[#d2d8df] bg-white shadow-2xs overflow-x-auto">
        <table className="w-full text-left text-[12.5px] border-collapse">
          <thead>
            <tr className="bg-[#f8fafc] border-b border-[#cbd5e1] text-[#004f9e] font-bold">
              <th className="p-2.5 border-r border-[#e2e8f0]">Parent Name</th>
              <th className="p-2.5 border-r border-[#e2e8f0]">Student & Level</th>
              <th className="p-2.5 border-r border-[#e2e8f0]">Assigned Centre</th>
              <th className="p-2.5 border-r border-[#e2e8f0]">Email</th>
              <th className="p-2.5 border-r border-[#e2e8f0]">Phone</th>
              <th className="p-2.5 border-r border-[#e2e8f0]">Enrolled</th>
              <th className="p-2.5">Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((parent, idx) => (
              <tr
                key={parent.id}
                className={`border-b border-[#e2e8f0] ${
                  idx % 2 === 0 ? 'bg-white' : 'bg-[#fafbfc]'
                } hover:bg-[#f1f5f9]`}
              >
                <td className="p-2.5 border-r border-[#e2e8f0] font-medium text-[#0054a6]">
                  {parent.parentName}
                </td>
                <td className="p-2.5 border-r border-[#e2e8f0] text-gray-700">
                  {parent.studentName}
                </td>
                <td className="p-2.5 border-r border-[#e2e8f0] text-gray-700">
                  {parent.centreName}
                </td>
                <td className="p-2.5 border-r border-[#e2e8f0] text-gray-600">
                  {parent.email}
                </td>
                <td className="p-2.5 border-r border-[#e2e8f0] text-gray-600">
                  {parent.phone}
                </td>
                <td className="p-2.5 border-r border-[#e2e8f0] text-gray-500 font-mono text-xs">
                  {parent.enrolledDate}
                </td>
                <td className="p-2.5">
                  <span
                    className={`inline-block text-xs font-semibold ${
                      parent.status === 'Active' ? 'text-green-700' : 'text-gray-500'
                    }`}
                  >
                    {parent.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
