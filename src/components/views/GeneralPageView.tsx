import React from 'react';
import {
  Presentation,
  BookOpen,
  FileText,
  MessageSquare,
  Wrench,
  Settings,
  FolderArchive,
  Home,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

interface GeneralPageViewProps {
  viewId: string;
  onNavigateToFranchisee: () => void;
}

export const GeneralPageView: React.FC<GeneralPageViewProps> = ({
  viewId,
  onNavigateToFranchisee,
}) => {
  const getPageInfo = () => {
    switch (viewId) {
      case 'home':
        return {
          title: 'Portal Dashboard Overview',
          subtitle: 'Welcome to Miss Rennu Online central administration system.',
          icon: <Home className="w-6 h-6 text-[#0054a6]" />,
          stats: [
            { label: 'Total Franchisee Centres', value: '32 Active' },
            { label: 'Enrolled Students', value: '1,420' },
            { label: 'Active Curricula Packages', value: '8 Tracks' },
            { label: 'System Health', value: '99.98% Online' },
          ],
        };
      case 'class':
        return {
          title: 'Class & Roster Schedule',
          subtitle: 'Manage classroom sessions, batch timings, and age-group allocations.',
          icon: <Presentation className="w-6 h-6 text-[#0054a6]" />,
          stats: [
            { label: 'Active Classes', value: '128' },
            { label: 'Live Sessions Today', value: '42' },
            { label: 'Instructor Staff', value: '64' },
          ],
        };
      case 'topic':
        return {
          title: 'Topic & Lesson Curriculum Builder',
          subtitle: 'Course syllabi for Preschool, Pre-K, and Kindergarten Readiness.',
          icon: <BookOpen className="w-6 h-6 text-[#0054a6]" />,
          stats: [
            { label: 'Lesson Modules', value: '240' },
            { label: 'Worksheets & Guides', value: '512' },
            { label: 'Phonics & Math Units', value: '96' },
          ],
        };
      case 'blog':
        return {
          title: 'Parent & Educator Blog',
          subtitle: 'Educational updates, parenting articles, and centre newsletters.',
          icon: <FileText className="w-6 h-6 text-[#0054a6]" />,
          stats: [
            { label: 'Published Articles', value: '54' },
            { label: 'Drafts in Review', value: '3' },
            { label: 'Monthly Readers', value: '18,500' },
          ],
        };
      case 'message':
        return {
          title: 'Centre Message Board & Broadcasts',
          subtitle: 'Announcements dispatched across all franchisee centres and staff.',
          icon: <MessageSquare className="w-6 h-6 text-[#0054a6]" />,
          stats: [
            { label: 'Active Broadcasts', value: '2' },
            { label: 'Unread Replies', value: '0' },
            { label: 'SMS / Email Alerts', value: 'Delivered' },
          ],
        };
      case 'tools':
        return {
          title: 'System Utilities & Tools',
          subtitle: 'Database indexing, batch student importer, and diagnostic utilities.',
          icon: <Wrench className="w-6 h-6 text-[#0054a6]" />,
          stats: [
            { label: 'Cache Status', value: 'Synchronized' },
            { label: 'IP Whitelist Rules', value: '32 Configured' },
            { label: 'Backup Timestamp', value: 'Today 04:00 AM' },
          ],
        };
      case 'settings':
        return {
          title: 'System Configuration & Security',
          subtitle: 'Global password policies, IP restrictions, and portal branding.',
          icon: <Settings className="w-6 h-6 text-[#0054a6]" />,
          stats: [
            { label: 'Multi-Factor Auth', value: 'Enforced' },
            { label: 'Session Timeout', value: '30 mins' },
            { label: 'Storage Usage', value: '14.2 GB / 100 GB' },
          ],
        };
      case 'resources':
        return {
          title: 'Education Resources & Digital Assets',
          subtitle: 'Audio tracks, printables, certificates, and teacher training videos.',
          icon: <FolderArchive className="w-6 h-6 text-[#0054a6]" />,
          stats: [
            { label: 'Audio Tracks', value: '180' },
            { label: 'PDF Workbooks', value: '340' },
            { label: 'Video Tutorials', value: '88' },
          ],
        };
      default:
        return {
          title: 'Portal Section',
          subtitle: 'Administrative controls and information.',
          icon: <Sparkles className="w-6 h-6 text-[#0054a6]" />,
          stats: [],
        };
    }
  };

  const info = getPageInfo();

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      <div className="bg-white p-4 border border-[#d2d8df] shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#f0f4f9] rounded-xs border border-[#d2d8df]">
            {info.icon}
          </div>
          <div>
            <h2 className="text-[#004f9e] font-bold text-base">{info.title}</h2>
            <p className="text-xs text-gray-500">{info.subtitle}</p>
          </div>
        </div>
        <button
          onClick={onNavigateToFranchisee}
          className="text-xs px-3 py-1.5 bg-[#0054a6] hover:bg-[#004285] text-white rounded-xs transition-colors shadow-2xs flex items-center gap-1.5"
        >
          <span>Return to Franchisee Management</span>
        </button>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
        {info.stats.map((stat, i) => (
          <div
            key={i}
            className="bg-white p-3.5 border border-[#d2d8df] shadow-2xs rounded-xs"
          >
            <div className="text-[11.5px] font-medium text-gray-500 uppercase tracking-wider">
              {stat.label}
            </div>
            <div className="text-xl font-bold text-[#004f9e] mt-1">{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Details Box */}
      <div className="bg-white p-4 border border-[#d2d8df] shadow-2xs rounded-xs space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#1e293b]">
          <CheckCircle2 className="w-4 h-4 text-green-600" />
          <span>Section Status: Operational & Synced</span>
        </div>
        <p className="text-xs text-gray-600 leading-relaxed">
          This portal module is fully integrated with the <strong>Miss Rennu Online</strong> administrative backbone. All changes made in Franchisee Management and Parents Management automatically sync across active class schedules and classroom curriculum packages.
        </p>
      </div>
    </div>
  );
};
