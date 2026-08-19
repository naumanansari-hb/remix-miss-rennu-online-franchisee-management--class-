import React, { useState, useRef, useEffect } from 'react';
import { Bell, ChevronDown, Building2, ArrowLeftRight, Check, Shield, GraduationCap } from 'lucide-react';
import { FranchiseeCentre, Instructor } from '../types';

interface TopHeaderProps {
  bgMode: 'translucent' | 'solid' | 'wallpaper';
  onBgModeChange: (mode: 'translucent' | 'solid' | 'wallpaper') => void;
  onSwitchToFranchisee: (centre?: FranchiseeCentre) => void;
  onSwitchToInstructor?: (instructor?: Instructor) => void;
  allFranchisees?: FranchiseeCentre[];
  allInstructors?: Instructor[];
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  bgMode,
  onBgModeChange,
  onSwitchToFranchisee,
  onSwitchToInstructor,
  allFranchisees = [],
  allInstructors = [],
}) => {
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [showOtherCentres, setShowOtherCentres] = useState(false);
  const [showInstructors, setShowInstructors] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
        setShowOtherCentres(false);
        setShowInstructors(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const primaryFranchisee = allFranchisees[0];
  const primaryInstructor = allInstructors[0];

  const getInitials = (name: string, fallback = 'FC') => {
    if (!name) return fallback;
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  return (
    <header className="bg-[#0054a6] text-white h-14 px-4 sm:px-6 flex items-center justify-between shadow-md z-40 select-none">
      {/* Left: Miss RENNU brand logo */}
      <div className="flex items-center gap-3">
        <div className="flex items-baseline cursor-pointer">
          <span
            className="text-white text-3xl font-medium tracking-wide"
            style={{
              fontFamily:
                '"Brush Script MT", "Caveat", "Dancing Script", cursive, sans-serif',
              fontStyle: 'italic',
            }}
          >
            Miss
          </span>
          <span
            className="text-[#ffd100] text-2xl font-black tracking-tight ml-1.5 uppercase"
            style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
          >
            RENNU
          </span>
        </div>
      </div>

      {/* Right: Wallpaper Mode Switcher + Notification Bell + User Avatar (MI) */}
      <div className="flex items-center gap-3 sm:gap-5 relative" ref={dropdownRef}>
        {/* Subtle Background / Theme Wallpaper Switcher */}
        <div className="hidden md:flex items-center gap-1.5 bg-[#004285] px-2 py-1 rounded-xs border border-white/20 text-[11px] text-white/90">
          <span className="text-white/70 text-[10.5px]">Theme:</span>
          <button
            onClick={() => onBgModeChange('translucent')}
            className={`px-1.5 py-0.5 rounded-xs transition-colors cursor-pointer ${
              bgMode === 'translucent'
                ? 'bg-white text-[#0054a6] font-semibold'
                : 'text-white/80 hover:text-white'
            }`}
            title="Classroom wallpaper visible in background"
          >
            Themed
          </button>
          <button
            onClick={() => onBgModeChange('solid')}
            className={`px-1.5 py-0.5 rounded-xs transition-colors cursor-pointer ${
              bgMode === 'solid'
                ? 'bg-white text-[#0054a6] font-semibold'
                : 'text-white/80 hover:text-white'
            }`}
            title="Clean solid white background"
          >
            Solid
          </button>
          <button
            onClick={() => onBgModeChange('wallpaper')}
            className={`px-1.5 py-0.5 rounded-xs transition-colors cursor-pointer ${
              bgMode === 'wallpaper'
                ? 'bg-white text-[#0054a6] font-semibold'
                : 'text-white/80 hover:text-white'
            }`}
            title="Full desk background wallpaper"
          >
            Full Desk
          </button>
        </div>

        {/* Notification Bell */}
        <button
          className="relative text-white/90 hover:text-white p-1.5 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
          title="Notifications & Broadcasts"
        >
          <Bell className="w-5 h-5 fill-current text-white" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-[#ffd100] rounded-full ring-2 ring-[#0054a6]" />
        </button>

        {/* User Profile Avatar with Initials "MI" & Switch User Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setUserDropdownOpen(!userDropdownOpen);
              setShowOtherCentres(false);
              setShowInstructors(false);
            }}
            className="flex items-center gap-1.5 p-1 rounded-full hover:bg-white/15 transition-colors cursor-pointer focus:outline-none"
            title="Administrator Profile - Click to Switch User"
          >
            <div className="w-8 h-8 rounded-full bg-white text-[#0054a6] font-bold text-xs flex items-center justify-center shadow-xs select-none">
              MI
            </div>
            <ChevronDown className={`w-3.5 h-3.5 text-white/90 transition-transform duration-150 ${userDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* User Switch Dropdown */}
          {userDropdownOpen && (
            <div className="absolute right-0 top-full mt-2 w-76 bg-white rounded-md shadow-xl border border-gray-200 text-gray-800 py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
              {/* Current Admin Card */}
              <div className="px-3.5 py-2.5 border-b border-gray-100 bg-[#f8fafc]">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-[#0054a6] text-white font-bold text-xs flex items-center justify-center shadow-xs shrink-0">
                    MI
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-gray-900 truncate">
                      Miss Rennu Administrator
                    </div>
                    <div className="text-[11px] text-gray-500 truncate">
                      admin@missrennu.com
                    </div>
                    <div className="inline-flex items-center gap-1 mt-0.5 px-1.5 py-0.2 bg-blue-50 border border-blue-200 text-[10px] text-blue-700 font-medium rounded">
                      <Shield className="w-2.5 h-2.5" />
                      Super Administrator
                    </div>
                  </div>
                </div>
              </div>

              {/* Role Switching Options */}
              <div className="p-2 border-b border-gray-100">
                <div className="text-[10.5px] font-bold text-gray-400 uppercase tracking-wider px-2 mb-1">
                  Switch User / Role
                </div>

                {/* Switch to Primary Franchisee */}
                {primaryFranchisee ? (
                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      onSwitchToFranchisee(primaryFranchisee);
                    }}
                    className="w-full flex items-center justify-between px-2.5 py-2 text-xs text-gray-700 hover:bg-[#e8f3ec] hover:text-[#2d5038] rounded-xs transition-colors group cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-full bg-[#365341] text-[#ffd100] flex items-center justify-center text-[10px] font-bold shadow-2xs shrink-0">
                        {getInitials(primaryFranchisee.centreName, 'FC')}
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-gray-900 group-hover:text-[#2d5038] truncate">
                          {primaryFranchisee.centreName}
                        </div>
                        <div className="text-[10px] text-gray-500 truncate">
                          Franchisee Portal UI
                        </div>
                      </div>
                    </div>
                    <ArrowLeftRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-[#2d5038] shrink-0" />
                  </button>
                ) : (
                  <div className="px-2.5 py-1.5 text-[11px] text-gray-400 italic">
                    No franchisee centres added yet
                  </div>
                )}

                {/* Switch to Other Franchisee Centres */}
                {allFranchisees.length > 1 && (
                  <div className="mt-1">
                    <button
                      onClick={() => {
                        setShowOtherCentres(!showOtherCentres);
                        setShowInstructors(false);
                      }}
                      className="w-full flex items-center justify-between px-2.5 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded-xs transition-colors group cursor-pointer text-left"
                    >
                      <div className="flex items-center gap-2">
                        <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-[11.5px] font-medium text-gray-700">Other Franchisees...</span>
                      </div>
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-gray-400 transition-transform ${
                          showOtherCentres ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {showOtherCentres && (
                      <div className="mt-1 pl-2 pr-1 max-h-36 overflow-y-auto space-y-0.5 border-l-2 border-emerald-300 ml-3">
                        {allFranchisees.slice(1).map((centre) => (
                          <button
                            key={centre.id}
                            onClick={() => {
                              onSwitchToFranchisee(centre);
                              setUserDropdownOpen(false);
                              setShowOtherCentres(false);
                            }}
                            className="w-full flex items-center justify-between px-2 py-1.5 text-left text-[11px] text-gray-700 hover:bg-emerald-50 hover:text-emerald-900 rounded transition-colors cursor-pointer"
                          >
                            <span className="truncate">{centre.centreName}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Switch to Instructor */}
                {primaryInstructor && onSwitchToInstructor ? (
                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      onSwitchToInstructor(primaryInstructor);
                    }}
                    className="w-full flex items-center justify-between px-2.5 py-2 text-xs text-gray-700 hover:bg-[#eef4ff] hover:text-[#0054a6] rounded-xs transition-colors group cursor-pointer text-left mt-1"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-full bg-[#0054a6] text-white flex items-center justify-center text-[10px] font-bold shadow-2xs shrink-0">
                        {getInitials(primaryInstructor.fullName, 'IN')}
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-gray-900 group-hover:text-[#0054a6] truncate">
                          {primaryInstructor.fullName}
                        </div>
                        <div className="text-[10px] text-gray-500 truncate">
                          Instructor Portal UI • {primaryInstructor.level ? primaryInstructor.level.split(',')[0] : 'General'}
                        </div>
                      </div>
                    </div>
                    <ArrowLeftRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-[#0054a6] shrink-0" />
                  </button>
                ) : (
                  <div className="px-2.5 py-1 text-[11px] text-gray-400 italic">
                    No instructors added yet
                  </div>
                )}

                {/* Switch to Other Instructors */}
                {allInstructors.length > 1 && onSwitchToInstructor && (
                  <div className="mt-1">
                    <button
                      onClick={() => {
                        setShowInstructors(!showInstructors);
                        setShowOtherCentres(false);
                      }}
                      className="w-full flex items-center justify-between px-2.5 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded-xs transition-colors group cursor-pointer text-left"
                    >
                      <div className="flex items-center gap-2">
                        <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
                        <span className="text-[11.5px] font-medium text-gray-700">Other Instructors...</span>
                      </div>
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-gray-400 transition-transform ${
                          showInstructors ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {showInstructors && (
                      <div className="mt-1 pl-2 pr-1 max-h-36 overflow-y-auto space-y-0.5 border-l-2 border-blue-300 ml-3">
                        {allInstructors.map((inst) => (
                          <button
                            key={inst.id}
                            onClick={() => {
                              onSwitchToInstructor(inst);
                              setUserDropdownOpen(false);
                              setShowInstructors(false);
                            }}
                            className="w-full flex items-center justify-between px-2 py-1.5 text-left text-[11px] text-gray-700 hover:bg-blue-50 hover:text-blue-900 rounded transition-colors cursor-pointer"
                          >
                            <div className="min-w-0 pr-1">
                              <div className="truncate font-medium">{inst.fullName}</div>
                              <div className="text-[9.5px] text-gray-400 truncate">{inst.level.split(',')[0]}</div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Quick Action Buttons */}
              <div className="p-2 space-y-1.5">
                {primaryFranchisee && (
                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      onSwitchToFranchisee(primaryFranchisee);
                    }}
                    className="w-full bg-[#f4b400] hover:bg-[#e0a200] text-black font-bold py-1.5 px-3 rounded-xs text-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                    <span>Switch to Franchisee UI</span>
                  </button>
                )}

                {primaryInstructor && onSwitchToInstructor && (
                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      onSwitchToInstructor(primaryInstructor);
                    }}
                    className="w-full bg-[#365341] hover:bg-[#2c4435] text-white font-bold py-1.5 px-3 rounded-xs text-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                  >
                    <GraduationCap className="w-3.5 h-3.5 text-[#ffd100]" />
                    <span>Switch to Instructor UI</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
