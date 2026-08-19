import React, { useState, useRef, useEffect } from 'react';
import { Menu, Bell, ChevronDown, Check, UserCheck, Shield, Building2, LogOut, ArrowLeftRight, GraduationCap } from 'lucide-react';
import { FranchiseeCentre, Instructor, UserRole } from '../../types';
import { BrandLogo } from '../common/BrandLogo';
import { FranchiseeDateSelector } from './FranchiseeDateSelector';

interface FranchiseeHeaderProps {
  currentFranchisee: FranchiseeCentre;
  allFranchisees: FranchiseeCentre[];
  onSwitchToAdmin: () => void;
  onSelectFranchisee: (centre: FranchiseeCentre) => void;
  isSidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  userRole?: UserRole;
  currentInstructor?: Instructor | null;
  allInstructors?: Instructor[];
  onSwitchToInstructor?: (inst: Instructor) => void;
  selectedDate?: string;
  onSelectDate?: (date: string) => void;
  activeLevelsCount?: number;
}

export const FranchiseeHeader: React.FC<FranchiseeHeaderProps> = ({
  currentFranchisee,
  allFranchisees,
  onSwitchToAdmin,
  onSelectFranchisee,
  isSidebarCollapsed,
  onToggleSidebar,
  userRole = 'franchisee',
  currentInstructor,
  allInstructors = [],
  onSwitchToInstructor,
  selectedDate,
  onSelectDate,
  activeLevelsCount,
}) => {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [showSwitchCentreList, setShowSwitchCentreList] = useState(false);
  const [showSwitchInstructorList, setShowSwitchInstructorList] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isInstructor = userRole === 'instructor';

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
        setShowSwitchCentreList(false);
        setShowSwitchInstructorList(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const displayName = isInstructor
    ? currentInstructor?.fullName || 'Instructor'
    : currentFranchisee?.centreName || 'Franchisee Portal';

  const displayInitials = isInstructor
    ? currentInstructor?.fullName
      ? currentInstructor.fullName
          .split(' ')
          .map((n) => n[0])
          .join('')
          .substring(0, 2)
          .toUpperCase()
      : 'IN'
    : currentFranchisee?.centreName
    ? currentFranchisee.centreName.substring(0, 2).toUpperCase()
    : 'FC';

  const displayEmail = isInstructor
    ? currentInstructor?.email || 'instructor@missrennu.com'
    : currentFranchisee?.email || 'centre@missrennu.com';

  const defaultInstructor = allInstructors[0];

  return (
    <header className="bg-[#365341] text-white h-14 px-4 sm:px-6 flex items-center justify-between shadow-md z-40 select-none border-b border-[#2d4737]">
      {/* Left: Brand Logo + Hamburger Menu Toggle Button */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Brand Logo with School Bus */}
        <BrandLogo variant="franchisee" />

        {/* Hamburger Menu Toggle Button matching screenshot */}
        <button
          onClick={onToggleSidebar}
          className="text-white/90 hover:text-white p-1.5 rounded-xs hover:bg-white/10 transition-colors ml-2 cursor-pointer"
          title={isSidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          aria-label="Toggle Sidebar Navigation"
        >
          <Menu className="w-6 h-6 stroke-[2]" />
        </button>
      </div>

      {/* Middle/Right: Date Selector + Notifications (15 badge) + User Dropdown */}
      <div className="flex items-center gap-2.5 sm:gap-4 relative" ref={dropdownRef}>
        {/* Simple Navbar Date Selector */}
        {selectedDate && onSelectDate && (
          <FranchiseeDateSelector
            selectedDate={selectedDate}
            onSelectDate={onSelectDate}
            activeLevelsCount={activeLevelsCount}
          />
        )}

        {/* Notification Bell with '15' yellow badge */}
        <button
          className="relative text-white/90 hover:text-white p-1.5 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
          title="15 New Notifications & Broadcasts"
        >
          <Bell className="w-5 h-5 text-white" />
          <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 bg-[#ffd100] text-[#333] font-bold text-[10px] rounded-full flex items-center justify-center ring-2 ring-[#365341] shadow-xs">
            15
          </span>
        </button>

        {/* User Profile Dropdown Button */}
        <div className="relative">
          <button
            onClick={() => {
              setUserMenuOpen(!userMenuOpen);
              setShowSwitchCentreList(false);
              setShowSwitchInstructorList(false);
            }}
            className="flex items-center gap-2 text-white text-sm font-semibold hover:text-white/90 px-2 py-1.5 rounded-xs hover:bg-white/10 transition-colors cursor-pointer"
            title="User Profile & Switch Account"
          >
            <span className="tracking-tight">{displayName}</span>
            <ChevronDown
              className={`w-4 h-4 text-white/80 transition-transform duration-200 ${
                userMenuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* User Profile & Account Switcher Dropdown */}
          {userMenuOpen && (
            <div className="absolute right-0 top-full mt-1.5 w-76 bg-white rounded-md shadow-xl border border-gray-200 text-gray-800 py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
              {/* Current User Card */}
              <div className="px-3.5 py-2.5 border-b border-gray-100 bg-[#f8fafc]">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-9 h-9 rounded-full font-bold text-xs flex items-center justify-center shadow-xs shrink-0 ${
                      isInstructor
                        ? 'bg-[#0054a6] text-white'
                        : 'bg-[#365341] text-[#ffd100]'
                    }`}
                  >
                    {displayInitials}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-gray-900 truncate">{displayName}</div>
                    <div className="text-[11px] text-gray-500 truncate">{displayEmail}</div>
                    <div className="inline-flex items-center gap-1 mt-0.5 px-1.5 py-0.2 bg-emerald-50 border border-emerald-200 text-[10px] text-emerald-700 font-medium rounded">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                      {isInstructor ? 'Instructor Role' : 'Franchisee Role'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Role Switching Section */}
              <div className="p-2 border-b border-gray-100">
                <div className="text-[10.5px] font-bold text-gray-400 uppercase tracking-wider px-2 mb-1">
                  Switch Account / Role
                </div>

                {/* Switch to Admin */}
                <button
                  onClick={() => {
                    setUserMenuOpen(false);
                    onSwitchToAdmin();
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-2 text-xs text-gray-700 hover:bg-[#e8f0f8] hover:text-[#0054a6] rounded-xs transition-colors group cursor-pointer text-left"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-6 h-6 rounded-full bg-[#0054a6] text-white flex items-center justify-center text-[10px] font-bold shadow-2xs">
                      MI
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900 group-hover:text-[#0054a6]">
                        Administrator
                      </div>
                      <div className="text-[10px] text-gray-500">Miss Rennu Admin Portal</div>
                    </div>
                  </div>
                  <ArrowLeftRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-[#0054a6]" />
                </button>

                {/* Switch to Franchisee Portal (if currently instructor or to switch centres) */}
                <div className="mt-1">
                  <button
                    onClick={() => {
                      if (isInstructor) {
                        onSelectFranchisee(currentFranchisee);
                        setUserMenuOpen(false);
                      } else {
                        setShowSwitchCentreList(!showSwitchCentreList);
                      }
                    }}
                    className="w-full flex items-center justify-between px-2.5 py-2 text-xs text-gray-700 hover:bg-gray-100 rounded-xs transition-colors group cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-2.5">
                      <Building2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div>
                        <div className="font-semibold text-gray-800">
                          {isInstructor ? 'Franchisee Portal' : 'Switch Franchisee Centre'}
                        </div>
                        <div className="text-[10px] text-gray-500">
                          {allFranchisees.length} centres available
                        </div>
                      </div>
                    </div>
                    {isInstructor ? (
                      <ArrowLeftRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-emerald-700" />
                    ) : (
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-gray-400 transition-transform ${
                          showSwitchCentreList ? 'rotate-180' : ''
                        }`}
                      />
                    )}
                  </button>

                  {/* Sub-list of other Franchisee Centres */}
                  {!isInstructor && showSwitchCentreList && (
                    <div className="mt-1 pl-2 pr-1 max-h-36 overflow-y-auto space-y-0.5 border-l-2 border-emerald-300 ml-3">
                      {allFranchisees.map((centre) => {
                        const isCurrent = centre.id === currentFranchisee?.id;
                        return (
                          <button
                            key={centre.id}
                            onClick={() => {
                              onSelectFranchisee(centre);
                              setUserMenuOpen(false);
                              setShowSwitchCentreList(false);
                            }}
                            className={`w-full flex items-center justify-between px-2 py-1.5 text-left text-[11.5px] rounded transition-colors cursor-pointer ${
                              isCurrent
                                ? 'bg-emerald-50 text-emerald-800 font-semibold'
                                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                            }`}
                          >
                            <span className="truncate pr-1">{centre.centreName}</span>
                            {isCurrent && <Check className="w-3 h-3 text-emerald-600 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Switch to Instructor Portal (or switch between instructors) */}
                <div className="mt-1">
                  <button
                    onClick={() => {
                      if (!isInstructor && defaultInstructor && onSwitchToInstructor) {
                        onSwitchToInstructor(defaultInstructor);
                        setUserMenuOpen(false);
                      } else {
                        setShowSwitchInstructorList(!showSwitchInstructorList);
                      }
                    }}
                    className="w-full flex items-center justify-between px-2.5 py-2 text-xs text-gray-700 hover:bg-gray-100 rounded-xs transition-colors group cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-2.5">
                      <GraduationCap className="w-4 h-4 text-blue-600 shrink-0" />
                      <div>
                        <div className="font-semibold text-gray-800">
                          {isInstructor ? 'Switch Instructor' : 'Instructor Portal'}
                        </div>
                        <div className="text-[10px] text-gray-500">
                          {allInstructors.length > 0
                            ? `${allInstructors.length} instructors available`
                            : 'Instructor UI'}
                        </div>
                      </div>
                    </div>
                    {isInstructor ? (
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-gray-400 transition-transform ${
                          showSwitchInstructorList ? 'rotate-180' : ''
                        }`}
                      />
                    ) : (
                      <ArrowLeftRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-blue-700" />
                    )}
                  </button>

                  {/* Sub-list of Instructors */}
                  {isInstructor && showSwitchInstructorList && onSwitchToInstructor && (
                    <div className="mt-1 pl-2 pr-1 max-h-36 overflow-y-auto space-y-0.5 border-l-2 border-blue-300 ml-3">
                      {allInstructors.map((inst) => {
                        const isCurrent = inst.id === currentInstructor?.id;
                        return (
                          <button
                            key={inst.id}
                            onClick={() => {
                              onSwitchToInstructor(inst);
                              setUserMenuOpen(false);
                              setShowSwitchInstructorList(false);
                            }}
                            className={`w-full flex items-center justify-between px-2 py-1.5 text-left text-[11.5px] rounded transition-colors cursor-pointer ${
                              isCurrent
                                ? 'bg-blue-50 text-blue-800 font-semibold'
                                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                            }`}
                          >
                            <div className="min-w-0 pr-1">
                              <span className="truncate block font-medium">{inst.fullName}</span>
                              <span className="text-[10px] text-gray-400 truncate block">
                                {inst.level.split(',')[0]}
                              </span>
                            </div>
                            {isCurrent && <Check className="w-3 h-3 text-blue-600 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Role Details & Exit */}
              <div className="p-1 text-xs">
                {isInstructor && currentInstructor && (
                  <div className="px-2.5 py-1.5 text-[11px] text-gray-500 flex items-center justify-between">
                    <span>Level:</span>
                    <span className="font-semibold text-emerald-800 truncate max-w-[150px]">
                      {currentInstructor.level}
                    </span>
                  </div>
                )}
                <button
                  onClick={() => {
                    setUserMenuOpen(false);
                    onSwitchToAdmin();
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 text-xs text-red-600 hover:bg-red-50 rounded-xs transition-colors cursor-pointer text-left font-medium"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Exit to Admin Portal</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
