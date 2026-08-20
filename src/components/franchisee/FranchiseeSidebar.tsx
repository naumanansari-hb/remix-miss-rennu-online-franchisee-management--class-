import React from 'react';
import {
  LayoutGrid,
  Info,
  Layers,
  GraduationCap,
  Rss,
  ShieldCheck,
  FileText,
  Phone,
  Users,
} from 'lucide-react';
import schoolDeskBg from '../../assets/images/school_desk_bg_1785942447145.jpg';

export type FranchiseeViewType =
  | 'dashboard'
  | 'about'
  | 'levels'
  | 'training'
  | 'blogs'
  | 'students'
  | 'copyright'
  | 'terms'
  | 'contact'
  | 'instructors';

interface FranchiseeSidebarProps {
  currentView: FranchiseeViewType;
  onSelectView: (view: FranchiseeViewType) => void;
  isCollapsed: boolean;
  userRole?: 'franchisee' | 'instructor';
}

export const FranchiseeSidebar: React.FC<FranchiseeSidebarProps> = ({
  currentView,
  onSelectView,
  isCollapsed,
  userRole = 'franchisee',
}) => {
  const isInstructor = userRole === 'instructor';

  const menuItems: { id: FranchiseeViewType; label: string; icon: React.ReactNode }[] = isInstructor
    ? [
        {
          id: 'dashboard',
          label: 'Dashboard',
          icon: <LayoutGrid className="w-4 h-4 shrink-0" />,
        },
        {
          id: 'about',
          label: 'About Us',
          icon: <Info className="w-4 h-4 shrink-0" />,
        },
        {
          id: 'training',
          label: 'Training',
          icon: <GraduationCap className="w-4 h-4 shrink-0" />,
        },
        {
          id: 'blogs',
          label: 'Blogs',
          icon: <Rss className="w-4 h-4 shrink-0" />,
        },
        {
          id: 'copyright',
          label: 'Copyright',
          icon: <ShieldCheck className="w-4 h-4 shrink-0" />,
        },
        {
          id: 'terms',
          label: 'Terms and Conditions',
          icon: <FileText className="w-4 h-4 shrink-0" />,
        },
        {
          id: 'contact',
          label: 'Contact Us',
          icon: <Phone className="w-4 h-4 shrink-0" />,
        },
      ]
    : [
        {
          id: 'dashboard',
          label: 'Dashboard',
          icon: <LayoutGrid className="w-4 h-4 shrink-0" />,
        },
        {
          id: 'about',
          label: 'About Us',
          icon: <Info className="w-4 h-4 shrink-0" />,
        },
        {
          id: 'levels',
          label: 'Levels',
          icon: <Layers className="w-4 h-4 shrink-0" />,
        },
        {
          id: 'instructors',
          label: 'Instructors',
          icon: <Users className="w-4 h-4 shrink-0" />,
        },
        {
          id: 'blogs',
          label: 'Blogs',
          icon: <Rss className="w-4 h-4 shrink-0" />,
        },
        {
          id: 'copyright',
          label: 'Copyright Policy',
          icon: <ShieldCheck className="w-4 h-4 shrink-0" />,
        },
        {
          id: 'terms',
          label: 'Terms and Conditions',
          icon: <FileText className="w-4 h-4 shrink-0" />,
        },
        {
          id: 'contact',
          label: 'Contact Us',
          icon: <Phone className="w-4 h-4 shrink-0" />,
        },
      ];

  return (
    <aside
      className={`bg-[#3b5a45] text-white flex flex-col justify-between transition-all duration-200 select-none shadow-md shrink-0 relative overflow-hidden ${
        isCollapsed ? 'w-14' : 'w-48 sm:w-52'
      }`}
      style={{ minHeight: 'calc(100vh - 3.5rem)' }}
    >
      {/* Top Menu Items List */}
      <div className="py-0.5 space-y-0.5 z-10">
        {menuItems.map((item) => {
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectView(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-left text-[13.5px] transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#f4b400] text-[#1a1a1a] font-bold shadow-xs'
                  : 'text-white/95 hover:bg-white/10 hover:text-white font-medium'
              }`}
              title={item.label}
            >
              <div className={isActive ? 'text-[#1a1a1a]' : 'text-white/90'}>
                {item.icon}
              </div>
              {!isCollapsed && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}
      </div>

      {/* Bottom Illustration / School Supplies Photo matching screenshot */}
      {!isCollapsed && (
        <div className="relative mt-auto w-full pt-16 pointer-events-none select-none">
          <div className="relative w-full h-44 overflow-hidden">
            <img
              src={schoolDeskBg}
              alt="School Supplies & Green Apple on Books"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-left-bottom"
            />
            {/* Subtle top gradient blending with chalkboard green */}
            <div className="absolute inset-0 bg-gradient-to-t from-transparent via-[#3b5a45]/20 to-[#3b5a45]" />
          </div>
        </div>
      )}
    </aside>
  );
};
