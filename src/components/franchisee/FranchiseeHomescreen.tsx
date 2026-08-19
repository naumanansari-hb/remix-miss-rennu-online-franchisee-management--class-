import React, { useState, useMemo } from 'react';
import {
  FranchiseeLevelSummary,
  BlogItem,
  StudentItem,
  FranchiseeMessage,
  FranchiseeCentre,
  Instructor,
  TrainingMaterialItem,
  LessonItem,
} from '../../types';
import { ALL_MONTHS, getCurrentMonthFromDate, getAccessibleMonths } from '../../utils/dateLogic';
import {
  ChevronUp,
  ChevronDown,
  FileText,
  X,
  Calendar,
  User,
  Clock,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Sparkles,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import { FranchiseeViewType } from './FranchiseeSidebar';

interface FranchiseeHomescreenProps {
  currentFranchisee: FranchiseeCentre;
  levels: FranchiseeLevelSummary[];
  blogs: BlogItem[];
  students: StudentItem[];
  messages: FranchiseeMessage[];
  onToggleStudentActive: (studentId: string) => void;
  onNavigateView: (view: FranchiseeViewType) => void;
  userRole?: 'franchisee' | 'instructor';
  currentInstructor?: Instructor | null;
  trainingMaterials?: TrainingMaterialItem[];
  onSelectTrainingMaterial?: (material: TrainingMaterialItem) => void;
  selectedDate?: string;
  onSelectDate?: (date: string) => void;
  onSelectLevel?: (level: FranchiseeLevelSummary) => void;
  lessons?: LessonItem[];
}

export const FranchiseeHomescreen: React.FC<FranchiseeHomescreenProps> = ({
  currentFranchisee,
  levels,
  blogs,
  students,
  messages,
  onToggleStudentActive,
  onNavigateView,
  userRole = 'franchisee',
  currentInstructor,
  trainingMaterials = [],
  onSelectTrainingMaterial,
  selectedDate,
  onSelectDate,
  onSelectLevel,
  lessons = [],
}) => {
  const isInstructor = userRole === 'instructor';

  // Active training and student scroll offsets
  const [trainingOffset, setTrainingOffset] = useState(0);
  const [studentOffset, setStudentOffset] = useState(0);

  // Month Tabs State
  const [activeMonthTab, setActiveMonthTab] = useState(getCurrentMonthFromDate(selectedDate));
  
  // Sync tab when global date changes
  React.useEffect(() => {
    setActiveMonthTab(getCurrentMonthFromDate(selectedDate));
  }, [selectedDate]);

  // Selected item modal for reading full blog, level, or training material info
  const [selectedBlog, setSelectedBlog] = useState<BlogItem | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<FranchiseeLevelSummary | null>(null);
  const [selectedTrainingModal, setSelectedTrainingModal] = useState<TrainingMaterialItem | null>(null);

  const instructorTrainingMaterials = useMemo(() => {
    if (!isInstructor) return [];
    return trainingMaterials;
  }, [isInstructor, trainingMaterials]);

  const visibleTrainingMaterials = instructorTrainingMaterials.slice(trainingOffset, trainingOffset + 3);
  const visibleStudents = students.slice(studentOffset, studentOffset + 3);

  const canScrollTrainingUp = trainingOffset > 0;
  const canScrollTrainingDown = trainingOffset + 3 < instructorTrainingMaterials.length;

  const canScrollStudentUp = studentOffset > 0;
  const canScrollStudentDown = studentOffset + 3 < students.length;

  const handleTrainingClick = (item: TrainingMaterialItem) => {
    if (onSelectTrainingMaterial) {
      onSelectTrainingMaterial(item);
    } else {
      setSelectedTrainingModal(item);
    }
  };

  const accessibleMonths = getAccessibleMonths(selectedDate);
  const isTabAccessible = accessibleMonths.includes(activeMonthTab);

  // Filter levels for the active month tab
  const activeMonthLevels = useMemo(() => {
    if (!isTabAccessible) return [];
    return levels.filter((lvl) => {
      // Check if this level has at least one lesson assigned to activeMonthTab
      return lessons.some((lesson) => {
        const matchClass =
          (lvl.id && lesson.levelIds?.includes(lvl.id)) ||
          (lesson.levelNames && lvl.title && lesson.levelNames.some((cn) => cn.toLowerCase().trim() === lvl.title.toLowerCase().trim()));
        if (!matchClass) return false;
        
        return lesson.monthsSelected?.includes(activeMonthTab);
      });
    });
  }, [levels, lessons, activeMonthTab, isTabAccessible]);

  return (
    <div className="w-full space-y-5 pb-12">
      {/* 2-Column Dashboard Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* ========================================================= */}
        {/* CARD 1: TRAINING MATERIALS (Instructor) OR LEVEL (Franchisee) */}
        {/* ========================================================= */}
        {isInstructor ? (
          <div className="bg-white rounded-xs shadow-xs border border-[#e2e8f0] flex flex-col justify-between overflow-hidden min-h-[300px]">
            {/* Header Banner */}
            <div className="bg-[#fef3c7] px-4 py-3 border-b border-[#fde68a] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-[#2b3a4a]" />
                <h2 className="text-[#2b3a4a] text-base font-bold tracking-tight">Training Materials</h2>
              </div>
            </div>

            {/* Training Materials List Content */}
            <div className="p-4 flex-1 flex flex-col justify-between relative">
              <div className="space-y-3.5">
                {visibleTrainingMaterials.map((item, idx) => (
                  <div
                    key={item.id}
                    className={`flex items-start justify-between py-2 border-b border-gray-100 last:border-b-0 group ${
                      idx === 0 ? 'pt-0' : ''
                    }`}
                  >
                    <div className="flex-1 min-w-0 pr-3">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-bold text-[#1f2937] text-xs sm:text-sm shrink-0">Title :</span>
                        <button
                          onClick={() => handleTrainingClick(item)}
                          className="text-[#1a56db] hover:underline font-normal text-xs sm:text-sm text-left truncate cursor-pointer transition-colors"
                          title={item.name}
                        >
                          {item.name}
                        </button>
                      </div>
                      <div className="text-[11px] text-gray-500 mt-0.5 flex items-center gap-2">
                        <span className="text-emerald-700 font-medium">
                          Level: {item.levelNames?.[0] || item.levelNames?.[0] || 'All Levels'}
                        </span>
                        {item.subjectNames?.[0] && (
                          <>
                            <span>•</span>
                            <span>{item.subjectNames[0]}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {visibleTrainingMaterials.length === 0 && (
                  <div className="text-center py-8 text-xs text-gray-500">
                    No training materials available yet.
                  </div>
                )}
              </div>

              {/* Up / Down Navigation Controls */}
              {instructorTrainingMaterials.length > 3 && (
                <>
                  <div className="absolute right-2 top-2 flex flex-col gap-1 z-10">
                    <button
                      disabled={!canScrollTrainingUp}
                      onClick={() => setTrainingOffset((prev) => Math.max(0, prev - 1))}
                      className={`p-1 rounded text-gray-600 transition-colors ${
                        canScrollTrainingUp
                          ? 'hover:bg-gray-100 hover:text-gray-900 cursor-pointer'
                          : 'text-gray-300 cursor-not-allowed'
                      }`}
                      title="Previous Training Materials"
                    >
                      <ChevronUp className="w-4 h-4 fill-current" />
                    </button>
                  </div>

                  <div className="absolute right-2 bottom-14 flex flex-col gap-1 z-10">
                    <button
                      disabled={!canScrollTrainingDown}
                      onClick={() =>
                        setTrainingOffset((prev) =>
                          Math.min(Math.max(0, instructorTrainingMaterials.length - 3), prev + 1)
                        )
                      }
                      className={`p-1 rounded text-gray-600 transition-colors ${
                        canScrollTrainingDown
                          ? 'hover:bg-gray-100 hover:text-gray-900 cursor-pointer'
                          : 'text-gray-300 cursor-not-allowed'
                      }`}
                      title="Next Training Materials"
                    >
                      <ChevronDown className="w-4 h-4 fill-current" />
                    </button>
                  </div>
                </>
              )}

              {/* Bottom Action: Centered View More Button */}
              <div className="pt-6 pb-1 flex justify-center">
                <button
                  onClick={() => onNavigateView('training')}
                  className="bg-[#f4b400] hover:bg-[#e0a200] text-[#111] font-bold text-xs px-8 py-2 rounded-xs shadow-xs transition-colors cursor-pointer"
                >
                  View More
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xs shadow-xs border border-[#e2e8f0] flex flex-col justify-between overflow-hidden min-h-[320px]">
            {/* Header Banner */}
            <div className="bg-[#fef3c7] px-4 py-3 border-b border-[#fde68a] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#2b3a4a]" />
                <h2 className="text-[#2b3a4a] text-base font-bold tracking-tight">Level</h2>
              </div>
              <span className="text-xs font-semibold text-[#2b3a4a] bg-[#fde68a] px-2.5 py-0.5 rounded-full border border-[#f59e0b]/30">
                {activeMonthLevels.length} {activeMonthLevels.length === 1 ? 'Level' : 'Levels'}
              </span>
            </div>

            {/* Month Tabs */}
            <div className="flex overflow-x-auto border-b border-gray-200 bg-gray-50 hide-scrollbar">
              {ALL_MONTHS.map((month) => {
                const isActive = month === activeMonthTab;
                return (
                  <button
                    key={month}
                    onClick={() => setActiveMonthTab(month)}
                    className={`px-3 py-2 text-xs font-medium whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                      isActive
                        ? 'border-[#1a56db] text-[#1a56db] bg-blue-50/50'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-100/50'
                    }`}
                  >
                    {month.substring(0, 3)}
                  </button>
                );
              })}
            </div>

            {/* Level List Content */}
            <div className="p-3.5 flex-1 flex flex-col justify-between relative min-h-[250px]">
              {/* Level Items List */}
              {!isTabAccessible ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-2 py-6">
                  <div className="w-12 h-12 rounded-full border-2 border-orange-100 bg-orange-50 flex items-center justify-center text-orange-400">
                    <AlertCircle className="w-6 h-6 stroke-[1.5]" />
                  </div>
                  <p className="text-xs font-semibold text-gray-700">
                    {activeMonthTab} lessons are not yet accessible.
                  </p>
                </div>
              ) : activeMonthLevels.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-2 py-6">
                  <div className="w-12 h-12 rounded-full border-2 border-gray-200 bg-gray-50 flex items-center justify-center text-gray-400">
                    <BookOpen className="w-6 h-6 stroke-[1.5]" />
                  </div>
                  <p className="text-xs font-semibold text-gray-700">
                    No levels available for {activeMonthTab}.
                  </p>
                </div>
              ) : (
                <div className="max-h-56 overflow-y-auto pr-1 space-y-2 scrollbar-thin">
                  {activeMonthLevels.map((item, idx) => (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between py-1.5 border-b border-gray-100 last:border-b-0 group ${
                        idx === 0 ? 'pt-0' : ''
                      }`}
                    >
                      <div className="flex items-center gap-1.5 min-w-0 pr-2">
                        <span className="font-bold text-[#1f2937] text-xs sm:text-sm shrink-0">Level:</span>
                        <button
                          onClick={() => {
                            if (onSelectLevel) {
                              onSelectLevel(item);
                            } else {
                              onNavigateView('levels');
                            }
                          }}
                          className="text-[#1a56db] hover:underline font-normal text-xs sm:text-sm truncate text-left cursor-pointer"
                          title={`View lessons for ${item.title}`}
                        >
                          {item.title}
                        </button>
                      </div>
                      <div className="text-[11px] sm:text-xs text-gray-500 font-normal shrink-0">
                        <span
                          className={
                            item.status === 'Inactive'
                              ? 'text-red-600 font-normal'
                              : 'text-gray-500 font-normal'
                          }
                        >
                          {item.status || 'Active'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Bottom Action: Centered View More Button */}
              <div className="pt-3 pb-1 flex justify-center border-t border-gray-100 mt-2">
                <button
                  onClick={() => onNavigateView('levels')}
                  className="bg-[#f4b400] hover:bg-[#e0a200] text-[#111] font-bold text-xs px-8 py-2 rounded-xs shadow-xs transition-colors cursor-pointer"
                >
                  View More
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* CARD 2: BLOG */}
        {/* ========================================================= */}
        <div className="bg-white rounded-xs shadow-xs border border-[#e2e8f0] flex flex-col justify-between overflow-hidden min-h-[300px]">
          {/* Header Banner */}
          <div className="bg-[#fef3c7] px-4 py-3 border-b border-[#fde68a]">
            <h2 className="text-[#2b3a4a] text-base font-bold tracking-tight">Blog</h2>
          </div>

          {/* Blog Scrollable List Content */}
          <div className="p-4 flex-1 flex flex-col justify-between">
            <div className="max-h-56 overflow-y-auto pr-2 space-y-4 divide-y divide-gray-100 scrollbar-thin">
              {blogs.map((blog) => (
                <div key={blog.id} className="pt-3 first:pt-0 space-y-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="text-sm min-w-0 pr-2">
                      <span className="font-bold text-[#1f2937]">Title : </span>
                      <button
                        onClick={() => setSelectedBlog(blog)}
                        className="text-[#0054a6] hover:underline font-medium text-left cursor-pointer transition-colors"
                      >
                        {blog.title}
                      </button>
                    </div>
                    <span className="text-[11px] text-gray-500 font-medium shrink-0 whitespace-nowrap">
                      {blog.date}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                    {blog.summary}
                  </p>
                </div>
              ))}
            </div>

            {/* Bottom Action: Centered View More Button */}
            <div className="pt-6 pb-1 flex justify-center">
              <button
                onClick={() => onNavigateView('blogs')}
                className="bg-[#f4b400] hover:bg-[#e0a200] text-[#111] font-bold text-xs px-8 py-2 rounded-xs shadow-xs transition-colors cursor-pointer"
              >
                View More
              </button>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* CARD 3: STUDENTS (ONLY SHOWN FOR FRANCHISEE ROLE) */}
        {/* (Hidden for Instructor role as requested) */}
        {/* ========================================================= */}
        {!isInstructor && (
          <div className="bg-white rounded-xs shadow-xs border border-[#e2e8f0] flex flex-col justify-between overflow-hidden min-h-[300px]">
            {/* Header Banner */}
            <div className="bg-[#fef3c7] px-4 py-3 border-b border-[#fde68a]">
              <h2 className="text-[#2b3a4a] text-base font-bold tracking-tight">Students</h2>
            </div>

            {/* Students List Content */}
            <div className="p-4 flex-1 flex flex-col justify-between relative">
              <div className="space-y-4">
                {visibleStudents.map((stud, idx) => (
                  <div
                    key={stud.id}
                    className={`flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0 ${
                      idx === 0 ? 'pt-0' : ''
                    }`}
                  >
                    <div className="w-1/3 min-w-0 pr-2">
                      <span className="font-bold text-[#1f2937] text-sm truncate block">
                        {stud.name}
                      </span>
                    </div>
                    <div className="w-1/3 text-center text-xs text-gray-600 font-medium">
                      {stud.level}
                    </div>
                    <div className="w-1/3 flex justify-end">
                      <button
                        onClick={() => onToggleStudentActive(stud.id)}
                        className={`text-white text-xs font-semibold px-3 py-1 rounded-xs transition-colors cursor-pointer ${
                          stud.active
                            ? 'bg-[#28a745] hover:bg-[#218838]'
                            : 'bg-gray-500 hover:bg-gray-600'
                        }`}
                        title={stud.active ? 'Click to De-activate student' : 'Click to Activate student'}
                      >
                        {stud.active ? 'De-activate' : 'Activate'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Up / Down Navigation Controls for Students */}
              <div className="absolute right-2 top-2 flex flex-col gap-1 z-10">
                <button
                  disabled={!canScrollStudentUp}
                  onClick={() => setStudentOffset((prev) => Math.max(0, prev - 1))}
                  className={`p-1 rounded text-gray-600 transition-colors ${
                    canScrollStudentUp
                      ? 'hover:bg-gray-100 hover:text-gray-900 cursor-pointer'
                      : 'text-gray-300 cursor-not-allowed'
                  }`}
                  title="Previous Students"
                >
                  <ChevronUp className="w-4 h-4 fill-current" />
                </button>
              </div>

              <div className="absolute right-2 bottom-14 flex flex-col gap-1 z-10">
                <button
                  disabled={!canScrollStudentDown}
                  onClick={() =>
                    setStudentOffset((prev) =>
                      Math.min(Math.max(0, students.length - 3), prev + 1)
                    )
                  }
                  className={`p-1 rounded text-gray-600 transition-colors ${
                    canScrollStudentDown
                      ? 'hover:bg-gray-100 hover:text-gray-900 cursor-pointer'
                      : 'text-gray-300 cursor-not-allowed'
                  }`}
                  title="Next Students"
                >
                  <ChevronDown className="w-4 h-4 fill-current" />
                </button>
              </div>

              {/* Bottom Action: Centered View More Button */}
              <div className="pt-6 pb-1 flex justify-center">
                <button
                  onClick={() => onNavigateView('students')}
                  className="bg-[#f4b400] hover:bg-[#e0a200] text-[#111] font-bold text-xs px-8 py-2 rounded-xs shadow-xs transition-colors cursor-pointer"
                >
                  View More
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* CARD: MESSAGE BOARD */}
        {/* ========================================================= */}
        <div className={`bg-white rounded-xs shadow-xs border border-[#e2e8f0] flex flex-col justify-between overflow-hidden min-h-[300px] ${
          isInstructor ? 'lg:col-span-2' : ''
        }`}>
          {/* Header Banner */}
          <div className="bg-[#fef3c7] px-4 py-3 border-b border-[#fde68a]">
            <h2 className="text-[#2b3a4a] text-base font-bold tracking-tight">Message Board</h2>
          </div>

          {/* Message Board Content - Empty state matching screenshot */}
          <div className="p-4 flex-1 flex flex-col items-center justify-center min-h-[190px]">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center space-y-3 py-6">
                {/* Round Document Icon with Outline */}
                <div className="w-16 h-16 rounded-full border-2 border-gray-300 bg-gray-50 flex items-center justify-center text-gray-400">
                  <FileText className="w-8 h-8 stroke-[1.5]" />
                </div>
                <p className="text-sm text-gray-500 font-medium">No messages found.</p>
              </div>
            ) : (
              <div className="w-full space-y-3">
                {messages.map((msg) => (
                  <div key={msg.id} className="p-3 bg-gray-50 rounded border border-gray-200">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-gray-800">{msg.title}</span>
                      <span className="text-gray-500">{msg.date}</span>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">{msg.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Blog Article Reader Modal */}
      {selectedBlog && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-md shadow-2xl border border-gray-200 overflow-hidden flex flex-col max-h-[85vh]">
            <div className="bg-[#365341] text-white px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#ffd100]" />
                <span className="font-bold text-sm">Miss Rennu Educational Blog</span>
              </div>
              <button
                onClick={() => setSelectedBlog(null)}
                className="text-white/80 hover:text-white p-1 rounded hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <div>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded uppercase tracking-wider">
                  {selectedBlog.category || 'Parenting & Education'}
                </span>
                <h1 className="text-xl font-bold text-gray-900 mt-2">
                  {selectedBlog.title}
                </h1>
                <div className="flex items-center gap-4 text-xs text-gray-500 mt-2 pb-3 border-b border-gray-100">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {selectedBlog.date}
                  </span>
                  <span className="flex items-center gap-1">
                    <User className="w-3.5 h-3.5" />
                    {selectedBlog.author || 'Rennu Dhillon'}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {selectedBlog.readTime || '4 min read'}
                  </span>
                </div>
              </div>

              <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                {selectedBlog.content || selectedBlog.summary}
              </div>
            </div>

            <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 flex justify-end">
              <button
                onClick={() => setSelectedBlog(null)}
                className="bg-[#365341] text-white px-4 py-1.5 rounded-xs text-xs font-semibold hover:bg-[#2c4435] cursor-pointer"
              >
                Close Article
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Level Info Modal */}
      {selectedLevel && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-md shadow-2xl border border-gray-200 overflow-hidden flex flex-col">
            <div className="bg-[#fef3c7] px-5 py-3.5 flex items-center justify-between border-b border-[#fde68a]">
              <h3 className="font-bold text-[#2b3a4a] text-base">Level Details</h3>
              <button
                onClick={() => setSelectedLevel(null)}
                className="text-gray-500 hover:text-gray-800 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-3 text-sm">
              <div>
                <span className="text-gray-500 text-xs">Level Name:</span>
                <div className="text-base font-bold text-gray-900">{selectedLevel.title}</div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="p-3 bg-gray-50 rounded border border-gray-200">
                  <div className="text-xs text-gray-500">Class Category</div>
                  <div className="font-semibold text-gray-800 mt-0.5">{selectedLevel.levelName}</div>
                </div>
                <div className="p-3 bg-gray-50 rounded border border-gray-200">
                  <div className="text-xs text-gray-500">Active Term</div>
                  <div className="font-semibold text-gray-800 mt-0.5">{selectedLevel.dateRange}</div>
                </div>
              </div>
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded text-emerald-800 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Assigned to Centre: {currentFranchisee.centreName}</span>
              </div>
            </div>
            <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 flex justify-end">
              <button
                onClick={() => setSelectedLevel(null)}
                className="bg-[#f4b400] text-black px-5 py-1.5 rounded-xs text-xs font-bold hover:bg-[#e0a200] cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Training Material Modal */}
      {selectedTrainingModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-md shadow-2xl border border-gray-200 overflow-hidden flex flex-col">
            <div className="bg-[#fef3c7] px-5 py-3.5 flex items-center justify-between border-b border-[#fde68a]">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-[#2b3a4a]" />
                <h3 className="font-bold text-[#2b3a4a] text-base">Training Material Overview</h3>
              </div>
              <button
                onClick={() => setSelectedTrainingModal(null)}
                className="text-gray-500 hover:text-gray-800 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-3 text-sm">
              <div>
                <span className="text-gray-500 text-xs">Training Name:</span>
                <div className="text-base font-bold text-gray-900">{selectedTrainingModal.name}</div>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
                <div className="p-2.5 bg-gray-50 rounded border border-gray-200">
                  <span className="text-gray-500 block">Level:</span>
                  <span className="font-semibold text-emerald-800">
                    {selectedTrainingModal.levelNames?.join(', ') || selectedTrainingModal.levelNames?.join(', ') || 'All Levels'}
                  </span>
                </div>
                <div className="p-2.5 bg-gray-50 rounded border border-gray-200">
                  <span className="text-gray-500 block">Subject:</span>
                  <span className="font-semibold text-gray-800">{selectedTrainingModal.subjectNames?.join(' , ') || 'General'}</span>
                </div>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed pt-1">
                {selectedTrainingModal.description || 'Comprehensive training and curriculum materials.'}
              </p>
            </div>
            <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 flex justify-between items-center">
              <button
                onClick={() => {
                  setSelectedTrainingModal(null);
                  onNavigateView('training');
                }}
                className="text-[#0054a6] hover:underline text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" /> View Full Details Screen
              </button>
              <button
                onClick={() => setSelectedTrainingModal(null)}
                className="bg-[#f4b400] text-black px-5 py-1.5 rounded-xs text-xs font-bold hover:bg-[#e0a200] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
