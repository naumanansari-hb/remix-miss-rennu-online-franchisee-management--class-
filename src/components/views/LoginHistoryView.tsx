import React, { useState } from 'react';
import { History, ShieldCheck, Search, Filter } from 'lucide-react';
import { usePersistentState } from '../../utils/storage';

interface LoginLog {
  id: string;
  user: string;
  role: string;
  ipAddress: string;
  loginTime: string;
  browser: string;
  status: 'Success' | 'Failed';
}

const INITIAL_LOGS: LoginLog[] = [];

export const LoginHistoryView: React.FC = () => {
  const [logs] = usePersistentState<LoginLog[]>('app_login_logs_v4', INITIAL_LOGS);
  const [search, setSearch] = useState('');

  const filtered = logs.filter(
    (l) =>
      l.user.toLowerCase().includes(search.toLowerCase()) ||
      l.ipAddress.includes(search) ||
      l.role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-3 animate-in fade-in duration-150">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-3 border border-[#d2d8df] shadow-2xs">
        <div>
          <h2 className="text-[#004f9e] font-bold text-base">Listing :: Front Login History</h2>
          <p className="text-xs text-gray-500">
            Real-time audit log of franchisee portal authentications, IP locations, and security sessions.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search email, IP, role..."
            className="bg-white border border-[#cbd5e1] px-2.5 py-1 text-xs rounded-xs focus:outline-none focus:ring-1 focus:ring-[#0054a6]"
          />
        </div>
      </div>

      <div className="border border-[#d2d8df] bg-white shadow-2xs overflow-x-auto">
        <table className="w-full text-left text-[12.5px] border-collapse">
          <thead>
            <tr className="bg-[#f8fafc] border-b border-[#cbd5e1] text-[#004f9e] font-bold">
              <th className="p-2.5 border-r border-[#e2e8f0]">User Email</th>
              <th className="p-2.5 border-r border-[#e2e8f0]">Access Role</th>
              <th className="p-2.5 border-r border-[#e2e8f0]">IP Address</th>
              <th className="p-2.5 border-r border-[#e2e8f0]">Login Timestamp</th>
              <th className="p-2.5 border-r border-[#e2e8f0]">Client Environment</th>
              <th className="p-2.5">Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((log, idx) => (
              <tr
                key={log.id}
                className={`border-b border-[#e2e8f0] ${
                  idx % 2 === 0 ? 'bg-white' : 'bg-[#fafbfc]'
                } hover:bg-[#f1f5f9]`}
              >
                <td className="p-2.5 border-r border-[#e2e8f0] font-medium text-[#0054a6]">
                  {log.user}
                </td>
                <td className="p-2.5 border-r border-[#e2e8f0] text-gray-700">{log.role}</td>
                <td className="p-2.5 border-r border-[#e2e8f0] font-mono text-xs text-gray-700">
                  {log.ipAddress}
                </td>
                <td className="p-2.5 border-r border-[#e2e8f0] font-mono text-xs text-gray-600">
                  {log.loginTime}
                </td>
                <td className="p-2.5 border-r border-[#e2e8f0] text-gray-600">{log.browser}</td>
                <td className="p-2.5">
                  <span
                    className={`inline-block text-xs font-semibold px-1.5 py-0.5 rounded-xs ${
                      log.status === 'Success'
                        ? 'bg-green-50 text-green-700 border border-green-200'
                        : 'bg-red-50 text-red-700 border border-red-200'
                    }`}
                  >
                    {log.status}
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
