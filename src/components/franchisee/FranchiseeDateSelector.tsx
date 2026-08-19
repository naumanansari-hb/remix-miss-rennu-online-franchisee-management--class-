import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Check,
  RotateCcw,
  Sparkles,
  Zap,
  ArrowRight,
} from 'lucide-react';
import { ALL_MONTHS } from '../../data/mockClassData';

export interface FranchiseeDateSelectorProps {
  selectedDate: string; // 'YYYY-MM-DD'
  onSelectDate: (dateStr: string) => void;
  activeLevelsCount?: number;
  className?: string;
}

export const FranchiseeDateSelector: React.FC<FranchiseeDateSelectorProps> = ({
  selectedDate,
  onSelectDate,
  activeLevelsCount,
  className = '',
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [pickerView, setPickerView] = useState<'calendar' | 'month' | 'year'>('calendar');
  const [manualDateInput, setManualDateInput] = useState(selectedDate || '2026-09-01');
  const containerRef = useRef<HTMLDivElement>(null);

  // Parse date components safely
  const parsedDate = useMemo(() => {
    if (!selectedDate) {
      return {
        year: 2026,
        monthIndex: 8,
        day: 1,
        monthName: 'September',
        shortFormatted: 'Sep 2026',
        fullFormatted: 'Sep 01, 2026',
        isEarlyAccess: false,
      };
    }
    const parts = selectedDate.split('-');
    if (parts.length === 3) {
      const year = parseInt(parts[0], 10) || 2026;
      const monthNum = parseInt(parts[1], 10) || 9;
      const day = parseInt(parts[2], 10) || 1;
      const monthIndex = Math.max(0, Math.min(11, monthNum - 1));
      const monthName = ALL_MONTHS[monthIndex] || 'September';

      // Check if this date is in the last 7 days of its month (Early Access window for next month)
      const lastDayOfMonth = new Date(year, monthIndex + 1, 0).getDate();
      const isEarlyAccess = day > lastDayOfMonth - 7;
      const nextMonthName = ALL_MONTHS[(monthIndex + 1) % 12];

      return {
        year,
        monthIndex,
        day,
        monthName,
        nextMonthName,
        shortFormatted: `${monthName.substring(0, 3)} ${year}`,
        fullFormatted: `${monthName.substring(0, 3)} ${String(day).padStart(2, '0')}, ${year}`,
        isEarlyAccess,
      };
    }
    return {
      year: 2026,
      monthIndex: 8,
      day: 1,
      monthName: 'September',
      nextMonthName: 'October',
      shortFormatted: 'Sep 2026',
      fullFormatted: 'Sep 01, 2026',
      isEarlyAccess: false,
    };
  }, [selectedDate]);

  // Keep manual text input in sync with selectedDate
  useEffect(() => {
    setManualDateInput(selectedDate);
  }, [selectedDate]);

  // Calendar browsing state (Month + Year)
  const [viewYear, setViewYear] = useState<number>(parsedDate.year);
  const [viewMonthIndex, setViewMonthIndex] = useState<number>(parsedDate.monthIndex);

  // Base year for 12-year grid range (e.g. 2020 to 2031)
  const [yearRangeStart, setYearRangeStart] = useState<number>(() => {
    return Math.floor((parsedDate.year || 2026) / 12) * 12;
  });

  // When dropdown opens, initialize view to the current selected date
  useEffect(() => {
    if (dropdownOpen) {
      setViewYear(parsedDate.year);
      setViewMonthIndex(parsedDate.monthIndex);
      setPickerView('calendar');
      setYearRangeStart(Math.floor(parsedDate.year / 12) * 12);
      setManualDateInput(selectedDate);
    }
  }, [dropdownOpen, parsedDate.year, parsedDate.monthIndex, selectedDate]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Navigate to previous day
  const handlePrevDay = (e: React.MouseEvent) => {
    e.stopPropagation();
    const cur = new Date(parsedDate.year, parsedDate.monthIndex, parsedDate.day);
    cur.setDate(cur.getDate() - 1);
    const y = cur.getFullYear();
    const m = String(cur.getMonth() + 1).padStart(2, '0');
    const d = String(cur.getDate()).padStart(2, '0');
    onSelectDate(`${y}-${m}-${d}`);
  };

  // Navigate to next day
  const handleNextDay = (e: React.MouseEvent) => {
    e.stopPropagation();
    const cur = new Date(parsedDate.year, parsedDate.monthIndex, parsedDate.day);
    cur.setDate(cur.getDate() + 1);
    const y = cur.getFullYear();
    const m = String(cur.getMonth() + 1).padStart(2, '0');
    const d = String(cur.getDate()).padStart(2, '0');
    onSelectDate(`${y}-${m}-${d}`);
  };

  // Navigate view month in calendar
  const handleCalendarPrevMonth = () => {
    if (viewMonthIndex === 0) {
      setViewMonthIndex(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonthIndex((m) => m - 1);
    }
  };

  const handleCalendarNextMonth = () => {
    if (viewMonthIndex === 11) {
      setViewMonthIndex(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonthIndex((m) => m + 1);
    }
  };

  // Select a specific day on the calendar
  const handleSelectDay = (dayNumber: number) => {
    const m = String(viewMonthIndex + 1).padStart(2, '0');
    const d = String(dayNumber).padStart(2, '0');
    const newDateStr = `${viewYear}-${m}-${d}`;
    onSelectDate(newDateStr);
    setDropdownOpen(false);
  };

  // Manual Date Input Apply handler
  const handleApplyManualDate = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleaned = manualDateInput.trim();
    // Validate format YYYY-MM-DD
    const match = cleaned.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (match) {
      const y = parseInt(match[1], 10);
      const m = String(parseInt(match[2], 10)).padStart(2, '0');
      const d = String(parseInt(match[3], 10)).padStart(2, '0');
      onSelectDate(`${y}-${m}-${d}`);
      setDropdownOpen(false);
    }
  };

  // Build the calendar day cells for viewYear + viewMonthIndex
  const calendarCells = useMemo(() => {
    // First day of month (0 = Sun, 1 = Mon, ..., 6 = Sat)
    const firstDay = new Date(viewYear, viewMonthIndex, 1).getDay();
    // Total days in current month
    const totalDays = new Date(viewYear, viewMonthIndex + 1, 0).getDate();
    // Days in previous month
    const prevMonthTotalDays = new Date(viewYear, viewMonthIndex, 0).getDate();

    // Early Access days in this month: last 7 days of the month
    // E.g., for August (31 days): 31 - 7 + 1 = 25 to 31 (Aug 25, 26, 27, 28, 29, 30, 31)
    const earlyAccessThreshold = totalDays - 7;

    const cells: {
      type: 'prev' | 'current' | 'next';
      day: number;
      dateStr: string;
      isEarlyAccess: boolean;
      isSelected: boolean;
      isToday: boolean;
    }[] = [];

    // Previous month padding
    for (let i = firstDay - 1; i >= 0; i--) {
      const day = prevMonthTotalDays - i;
      const prevM = viewMonthIndex === 0 ? 12 : viewMonthIndex;
      const prevY = viewMonthIndex === 0 ? viewYear - 1 : viewYear;
      cells.push({
        type: 'prev',
        day,
        dateStr: `${prevY}-${String(prevM).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
        isEarlyAccess: false,
        isSelected: false,
        isToday: false,
      });
    }

    // Current month days
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`;

    for (let day = 1; day <= totalDays; day++) {
      const dateStr = `${viewYear}-${String(viewMonthIndex + 1).padStart(2, '0')}-${String(
        day
      ).padStart(2, '0')}`;
      const isEarlyAccess = day > earlyAccessThreshold;
      const isSelected = dateStr === selectedDate;
      const isToday = dateStr === todayStr;

      cells.push({
        type: 'current',
        day,
        dateStr,
        isEarlyAccess,
        isSelected,
        isToday,
      });
    }

    // Next month padding to fill a complete 7-day grid row
    const remaining = (7 - (cells.length % 7)) % 7;
    for (let day = 1; day <= remaining; day++) {
      const nextM = viewMonthIndex === 11 ? 1 : viewMonthIndex + 2;
      const nextY = viewMonthIndex === 11 ? viewYear + 1 : viewYear;
      cells.push({
        type: 'next',
        day,
        dateStr: `${nextY}-${String(nextM).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
        isEarlyAccess: false,
        isSelected: false,
        isToday: false,
      });
    }

    return cells;
  }, [viewYear, viewMonthIndex, selectedDate]);

  // Generate 12 years array for year picker grid
  const yearsList = useMemo(() => {
    const arr: number[] = [];
    for (let i = 0; i < 12; i++) {
      arr.push(yearRangeStart + i);
    }
    return arr;
  }, [yearRangeStart]);

  const currentViewMonthName = ALL_MONTHS[viewMonthIndex] || 'September';
  const nextMonthName = ALL_MONTHS[(viewMonthIndex + 1) % 12];

  return (
    <div className={`relative inline-flex items-center ${className}`} ref={containerRef}>
      {/* Navbar Date Control Trigger Bar */}
      <div className="flex items-center bg-[#283e31] hover:bg-[#203328] border border-white/20 hover:border-white/35 rounded-xs text-white text-xs transition-all shadow-xs overflow-hidden">
        {/* Step to Previous Day */}
        <button
          type="button"
          onClick={handlePrevDay}
          className="px-1.5 py-1.5 hover:bg-white/15 text-white/80 hover:text-white cursor-pointer transition-colors border-r border-white/10"
          title="Previous Day"
          aria-label="Previous Day"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>

        {/* Main Clickable Trigger Area */}
        <button
          type="button"
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="flex items-center gap-1.5 px-2 py-1 cursor-pointer select-none group focus:outline-none"
          title="Click to open calendar & select any curriculum date"
        >
          <CalendarIcon className="w-3.5 h-3.5 text-[#ffd100] group-hover:scale-110 transition-transform shrink-0" />
          
          <span className="font-semibold text-white text-[12px] sm:text-[12.5px] whitespace-nowrap">
            {parsedDate.fullFormatted}
          </span>

          <ChevronDown
            className={`w-3.5 h-3.5 text-white/70 group-hover:text-white transition-transform duration-200 ${
              dropdownOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {/* Step to Next Day */}
        <button
          type="button"
          onClick={handleNextDay}
          className="px-1.5 py-1.5 hover:bg-white/15 text-white/80 hover:text-white cursor-pointer transition-colors border-l border-white/10"
          title="Next Day"
          aria-label="Next Day"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Popover Dropdown Calendar */}
      {dropdownOpen && (
        <div
          id="franchisee-date-calendar-popover"
          className="absolute top-full right-0 mt-1.5 w-[330px] sm:w-[350px] bg-white rounded-xs border border-gray-300 shadow-2xl z-50 overflow-hidden text-gray-800 animate-in fade-in zoom-in-95 duration-100 font-sans"
        >
          {/* Header Navigation Bar */}
          <div className="bg-[#365341] text-white px-3.5 py-2.5 flex items-center justify-between border-b border-[#2a4334]">
            {/* View Mode Switching / Month & Year title */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPickerView(pickerView === 'month' ? 'calendar' : 'month')}
                className="font-bold text-xs sm:text-[13px] hover:bg-white/15 px-2 py-0.5 rounded cursor-pointer transition-colors flex items-center gap-1"
                title="Select Month"
              >
                <span>{currentViewMonthName}</span>
                <ChevronDown className="w-3 h-3 text-[#ffd100]" />
              </button>

              <button
                type="button"
                onClick={() => setPickerView(pickerView === 'year' ? 'calendar' : 'year')}
                className="font-bold text-xs sm:text-[13px] hover:bg-white/15 px-2 py-0.5 rounded cursor-pointer transition-colors flex items-center gap-1 text-[#ffd100]"
                title="Select Year"
              >
                <span>{viewYear}</span>
                <ChevronDown className="w-3 h-3 text-white/80" />
              </button>
            </div>

            {/* Prev / Next Month Steppers for Calendar */}
            {pickerView === 'calendar' && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleCalendarPrevMonth}
                  className="p-1 hover:bg-white/20 rounded cursor-pointer transition-colors"
                  title="Previous Month"
                >
                  <ChevronLeft className="w-4 h-4 text-white" />
                </button>
                <button
                  type="button"
                  onClick={handleCalendarNextMonth}
                  className="p-1 hover:bg-white/20 rounded cursor-pointer transition-colors"
                  title="Next Month"
                >
                  <ChevronRight className="w-4 h-4 text-white" />
                </button>
              </div>
            )}
          </div>

          {/* ========================================================= */}
          {/* VIEW 1: FULL DAY CALENDAR (DEFAULT) */}
          {/* ========================================================= */}
          {pickerView === 'calendar' && (
            <div className="p-3">
              {/* Day of Week Headers */}
              <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((dayName, idx) => (
                  <div
                    key={dayName}
                    className={`text-[11px] font-bold py-1 ${
                      idx === 0 || idx === 6 ? 'text-gray-400' : 'text-gray-600'
                    }`}
                  >
                    {dayName}
                  </div>
                ))}
              </div>

              {/* Day Grid */}
              <div className="grid grid-cols-7 gap-1 text-center">
                {calendarCells.map((cell, idx) => {
                  if (cell.type !== 'current') {
                    return (
                      <div
                        key={`pad-${idx}`}
                        className="h-8 flex items-center justify-center text-[11px] text-gray-300 select-none"
                      >
                        {cell.day}
                      </div>
                    );
                  }

                  return (
                    <button
                      key={`day-${cell.day}`}
                      type="button"
                      onClick={() => handleSelectDay(cell.day)}
                      title={
                        cell.isEarlyAccess
                          ? `Day ${cell.day}: Early Access for ${nextMonthName} Curriculum (7 Days Prior)!`
                          : `Select ${currentViewMonthName} ${cell.day}, ${viewYear}`
                      }
                      className={`h-8 rounded text-xs font-semibold flex flex-col items-center justify-center relative transition-all cursor-pointer ${
                        cell.isSelected
                          ? 'bg-[#365341] text-white font-bold shadow-xs ring-2 ring-[#ffd100]'
                          : cell.isEarlyAccess
                          ? 'bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold'
                          : 'hover:bg-gray-100 text-gray-800'
                      }`}
                    >
                      <span className="leading-none">{cell.day}</span>
                      {cell.isEarlyAccess && !cell.isSelected && (
                        <span className="text-[8px] leading-none text-amber-700 font-bold">✨</span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Early Access Highlight Legend */}
              <div className="mt-2.5 py-1.5 px-2 bg-amber-50/80 border border-amber-200 rounded flex items-center justify-between text-[10.5px]">
                <div className="flex items-center gap-1.5 text-amber-900">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400 border border-amber-600 inline-block shrink-0" />
                  <span className="font-bold">Days 25–{calendarCells.filter(c => c.type === 'current').length}:</span>
                  <span>{nextMonthName} Early Access</span>
                </div>
                <span className="text-amber-800 font-semibold">(7 Days Prior)</span>
              </div>

              {/* Direct Manual Date Input */}
              <form onSubmit={handleApplyManualDate} className="mt-2.5 flex items-center gap-1.5 pt-2 border-t border-gray-100">
                <input
                  type="text"
                  value={manualDateInput}
                  onChange={(e) => setManualDateInput(e.target.value)}
                  placeholder="YYYY-MM-DD"
                  className="flex-1 border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:border-[#365341]"
                />
                <button
                  type="submit"
                  className="bg-[#365341] hover:bg-[#2a4334] text-white text-xs font-bold px-2.5 py-1 rounded cursor-pointer transition-colors"
                >
                  Apply
                </button>
              </form>

              {/* Curriculum Test Presets */}
              <div className="mt-2.5 pt-2 border-t border-gray-100 space-y-1">
                <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider px-1 flex items-center justify-between">
                  <span>Quick Test Scenarios</span>
                </div>

                {/* 1. AUGUST 26: Sep Early Access (12 Courses) */}
                <button
                  type="button"
                  onClick={() => {
                    onSelectDate('2026-08-26');
                    setDropdownOpen(false);
                  }}
                  className={`w-full text-left px-2 py-1.5 rounded text-xs transition-colors cursor-pointer flex items-center justify-between ${
                    selectedDate === '2026-08-26'
                      ? 'bg-amber-100 text-amber-950 font-bold border border-amber-400'
                      : 'hover:bg-amber-50 text-amber-900 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600 fill-amber-300" />
                    <span className="font-bold">Aug 26 (Last 7 Days of Aug)</span>
                  </div>
                  <span className="text-[10px] font-extrabold bg-amber-200 text-amber-900 px-1.5 py-0.5 rounded">
                    12 Sep Courses (Early Access)
                  </span>
                </button>

                {/* 2. AUGUST 20: Standard Aug (Before Early Access window) */}
                <button
                  type="button"
                  onClick={() => {
                    onSelectDate('2026-08-20');
                    setDropdownOpen(false);
                  }}
                  className={`w-full text-left px-2 py-1.5 rounded text-xs transition-colors cursor-pointer flex items-center justify-between ${
                    selectedDate === '2026-08-20'
                      ? 'bg-gray-200 text-gray-900 font-bold'
                      : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  <span className="font-medium">Aug 20 (Before Early Access Window)</span>
                  <span className="text-[10px] font-medium bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">
                    Aug Levels Only
                  </span>
                </button>

                {/* 3. SEPTEMBER 01: September Standard (12 Courses) */}
                <button
                  type="button"
                  onClick={() => {
                    onSelectDate('2026-09-01');
                    setDropdownOpen(false);
                  }}
                  className={`w-full text-left px-2 py-1.5 rounded text-xs transition-colors cursor-pointer flex items-center justify-between ${
                    selectedDate === '2026-09-01'
                      ? 'bg-emerald-100 text-emerald-950 font-bold border border-emerald-400'
                      : 'hover:bg-emerald-50 text-emerald-900'
                  }`}
                >
                  <span className="font-bold">Sep 01 (September Active Month)</span>
                  <span className="text-[10px] font-bold bg-emerald-200 text-emerald-900 px-1.5 py-0.5 rounded">
                    12 Levels
                  </span>
                </button>

                {/* 4. JULY 01: July Standard (3 Courses) */}
                <button
                  type="button"
                  onClick={() => {
                    onSelectDate('2026-07-01');
                    setDropdownOpen(false);
                  }}
                  className={`w-full text-left px-2 py-1.5 rounded text-xs transition-colors cursor-pointer flex items-center justify-between ${
                    selectedDate === '2026-07-01'
                      ? 'bg-blue-100 text-blue-950 font-bold'
                      : 'hover:bg-blue-50 text-blue-900'
                  }`}
                >
                  <span className="font-medium">Jul 01 (July Active Month)</span>
                  <span className="text-[10px] font-bold bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded">
                    3 Levels
                  </span>
                </button>

                {/* 5. NOVEMBER 15, 2025: Off-Season (0 Courses) */}
                <button
                  type="button"
                  onClick={() => {
                    onSelectDate('2025-11-15');
                    setDropdownOpen(false);
                  }}
                  className={`w-full text-left px-2 py-1.5 rounded text-xs transition-colors cursor-pointer flex items-center justify-between ${
                    selectedDate === '2025-11-15'
                      ? 'bg-gray-200 text-gray-900 font-bold'
                      : 'hover:bg-gray-50 text-gray-500'
                  }`}
                >
                  <span className="font-medium">Nov 15, 2025 (Off-Season)</span>
                  <span className="text-[10px] font-bold bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">
                    0 Levels
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* VIEW 2: MONTH SELECTION GRID */}
          {/* ========================================================= */}
          {pickerView === 'month' && (
            <div className="p-3">
              <div className="text-[10px] text-gray-500 font-semibold mb-2 px-1 flex items-center justify-between">
                <span>Select a Month for {viewYear}</span>
                <button
                  type="button"
                  onClick={() => setPickerView('calendar')}
                  className="text-emerald-700 hover:underline font-bold cursor-pointer"
                >
                  Back to Calendar
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {ALL_MONTHS.map((monthName, idx) => {
                  const isCurrentViewMonth = idx === viewMonthIndex;
                  const isSelectedMonth =
                    idx === parsedDate.monthIndex && viewYear === parsedDate.year;

                  return (
                    <button
                      key={monthName}
                      type="button"
                      onClick={() => {
                        setViewMonthIndex(idx);
                        setPickerView('calendar');
                      }}
                      className={`px-2 py-2 rounded text-xs font-semibold text-center transition-all cursor-pointer flex items-center justify-center gap-1 ${
                        isCurrentViewMonth
                          ? 'bg-[#365341] text-white shadow-xs'
                          : isSelectedMonth
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold'
                          : 'bg-gray-50 hover:bg-gray-100 text-gray-700'
                      }`}
                    >
                      <span>{monthName.substring(0, 3)}</span>
                      {isCurrentViewMonth && <Check className="w-3.5 h-3.5 text-[#ffd100] stroke-[2.5]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* VIEW 3: YEAR SELECTION GRID */}
          {/* ========================================================= */}
          {pickerView === 'year' && (
            <div className="p-3">
              <div className="text-[10px] text-gray-500 font-semibold mb-2 px-1 flex items-center justify-between">
                <span>Select a Year</span>
                <button
                  type="button"
                  onClick={() => setPickerView('calendar')}
                  className="text-emerald-700 hover:underline font-bold cursor-pointer"
                >
                  Back to Calendar
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {yearsList.map((y) => {
                  const isCurrentViewYear = y === viewYear;
                  const isSelectedYear = y === parsedDate.year;

                  return (
                    <button
                      key={y}
                      type="button"
                      onClick={() => {
                        setViewYear(y);
                        setPickerView('calendar');
                      }}
                      className={`px-2 py-2 rounded text-xs font-semibold text-center transition-all cursor-pointer flex items-center justify-center gap-1 ${
                        isCurrentViewYear
                          ? 'bg-[#365341] text-white shadow-xs'
                          : isSelectedYear
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold'
                          : 'bg-gray-50 hover:bg-gray-100 text-gray-700'
                      }`}
                    >
                      <span>{y}</span>
                      {isCurrentViewYear && <Check className="w-3.5 h-3.5 text-[#ffd100] stroke-[2.5]" />}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-between px-1">
                <button
                  type="button"
                  onClick={() => {
                    setViewYear(2026);
                    setPickerView('calendar');
                  }}
                  className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-900 hover:underline cursor-pointer flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset to 2026</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPickerView('calendar')}
                  className="text-[11px] font-bold text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 px-2 py-0.5 rounded cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
