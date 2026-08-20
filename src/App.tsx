import React, { useState, useMemo, useEffect } from 'react';
import { usePersistentState, loadStoredData } from './utils/storage';
import { Sidebar } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
import { StatusWidget } from './components/StatusWidget';
import { ActionToolbar } from './components/ActionToolbar';
import { FranchiseeTable } from './components/FranchiseeTable';
import { Pagination } from './components/Pagination';
import { FooterBar } from './components/FooterBar';
import { ColumnVisibilityModal } from './components/ColumnVisibilityModal';
import { ExportModal } from './components/ExportModal';
import { DeleteConfirmModal } from './components/modals/DeleteConfirmModal';
import { AddFranchiseeView } from './components/views/AddFranchiseeView';
import { UpdateFranchiseeView } from './components/views/UpdateFranchiseeView';
import { InstructorListingView } from './components/views/InstructorListingView';
import { AddInstructorView } from './components/views/AddInstructorView';
import { UpdateInstructorView } from './components/views/UpdateInstructorView';
import { ParentsManagementView } from './components/views/ParentsManagementView';
import { LoginHistoryView } from './components/views/LoginHistoryView';
import { GeneralPageView } from './components/views/GeneralPageView';
import { INITIAL_FRANCHISEES, AVAILABLE_LEVELS } from './data/mockFranchisees';
import { INITIAL_INSTRUCTORS } from './data/mockInstructors';
import {
  INITIAL_LEVELS,
  INITIAL_SUBJECTS,
  INITIAL_TOPICS,
  INITIAL_LESSONS,
  INITIAL_HOMEWORK,
  INITIAL_TRAINING_MATERIALS,
  ALL_MONTHS,
} from './data/mockClassData';
import {
  FranchiseeCentre,
  Instructor,
  TableColumn,
  SortDirection,
  CentreStatus,
  LevelItem,
  SubjectItem,
  TopicItem,
  LessonItem,
  HomeworkItem,
  TrainingMaterialItem,
  TrainingDocument,
  UserRole,
  FranchiseeLevelSummary,
  BlogItem,
  StudentItem,
  FranchiseeMessage,
} from './types';
import {
  INITIAL_FRANCHISEE_LEVELS,
  INITIAL_FRANCHISEE_BLOGS,
  INITIAL_FRANCHISEE_STUDENTS,
  INITIAL_FRANCHISEE_MESSAGES,
} from './data/mockFranchiseePortalData';
import { FranchiseeHeader } from './components/franchisee/FranchiseeHeader';
import { isLevelAccessibleOnDate, isLessonAccessibleOnDate, isLevelInEarlyAccessWindow, getLevelDateRange } from './utils/curriculumDateUtils';
import { FranchiseeSidebar, FranchiseeViewType } from './components/franchisee/FranchiseeSidebar';
import { FranchiseeHomescreen } from './components/franchisee/FranchiseeHomescreen';
import {
  FranchiseeAboutView,
  FranchiseeLevelsView,
  FranchiseeBlogsView,
  FranchiseeStudentsView,
  FranchiseeCopyrightView,
  FranchiseeTermsView,
  FranchiseeContactView,
} from './components/franchisee/views/FranchiseeSubViews';
import { FranchiseeTrainingMaterialsView } from './components/franchisee/views/FranchiseeTrainingMaterialsView';
import { FranchiseeInstructorsView } from './components/franchisee/views/FranchiseeInstructorsView';
import { LevelListingView } from './components/views/LevelListingView';
import { SubjectListingView } from './components/views/SubjectListingView';
import { TopicListingView } from './components/views/TopicListingView';
import { AddEditTopicView } from './components/views/AddEditTopicView';
import { LessonListingView } from './components/views/LessonListingView';
import { AddEditLessonView } from './components/views/AddEditLessonView';
import { TrainingMaterialListingView } from './components/views/TrainingMaterialListingView';
import { AddEditTrainingMaterialView } from './components/views/AddEditTrainingMaterialView';
import { HomeworkListingView } from './components/views/HomeworkListingView';
import { AddEditHomeworkView } from './components/views/AddEditHomeworkView';
import schoolDeskBg from './assets/images/school_desk_bg_1785942447145.jpg';
import { Check } from 'lucide-react';

const DEFAULT_COLUMNS: TableColumn[] = [
  { key: 'centreName', label: 'Centre Name', visible: true, sortable: true, width: '180px' },
  { key: 'password', label: 'Password', visible: true, sortable: false, width: '150px' },
  { key: 'level', label: 'Level', visible: true, sortable: false, width: '320px' },
  { key: 'email', label: 'Email', visible: true, sortable: true, width: '210px' },
  { key: 'phoneNumber', label: 'Phone Number', visible: true, sortable: true, width: '130px' },
  { key: 'ipAddress', label: 'IP Address', visible: true, sortable: true, width: '120px' },
  { key: 'status', label: 'Status', visible: true, sortable: true, width: '80px' },
];

export default function App() {
  // Navigation & View state: 'franchisee' | 'add-franchisee' | 'edit-franchisee' | 'parents' | 'history' | etc.
  const [currentView, setCurrentView] = useState<string>('franchisee');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);

  // Auto-clean legacy populated test database keys on startup
  useEffect(() => {
    const isReset = localStorage.getItem('app_db_cleared_v4');
    if (!isReset) {
      localStorage.removeItem('app_franchisees_data');
      localStorage.removeItem('app_instructors_data');
      localStorage.removeItem('app_instructors_data_v2');
      localStorage.removeItem('app_classes_data');
      localStorage.removeItem('app_levels_data');
      localStorage.removeItem('app_subjects_data');
      localStorage.removeItem('app_topics_data');
      localStorage.removeItem('app_lessons_data');
      localStorage.removeItem('app_lessons_data_v3');
      localStorage.removeItem('app_training_materials_data');
      localStorage.removeItem('app_homework_data');
      localStorage.removeItem('app_parents_data');
      localStorage.removeItem('app_franchisee_levels_data');
      localStorage.removeItem('app_franchisee_blogs_data');
      localStorage.removeItem('app_franchisee_students_data');
      localStorage.removeItem('app_franchisee_messages_data');
      localStorage.setItem('app_db_cleared_v4', 'true');
    }
  }, []);

  // Data state
  const [franchisees, setFranchisees] = usePersistentState<FranchiseeCentre[]>('app_v5_franchisees', INITIAL_FRANCHISEES);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [editingCentre, setEditingCentre] = useState<FranchiseeCentre | null>(null);

  // Instructor Data state
  const [instructors, setInstructors] = usePersistentState<Instructor[]>('app_v5_instructors', INITIAL_INSTRUCTORS);
  const [editingInstructor, setEditingInstructor] = useState<Instructor | null>(null);

  // Class / Level Hierarchy State
  const [levels, setLevels] = usePersistentState<LevelItem[]>('app_v5_levels', INITIAL_LEVELS);
  const [subjects, setSubjects] = usePersistentState<SubjectItem[]>('app_v5_subjects', INITIAL_SUBJECTS);
  const [topics, setTopics] = usePersistentState<TopicItem[]>('app_v5_topics', INITIAL_TOPICS);
  const [lessons, setLessons] = usePersistentState<LessonItem[]>('app_v5_lessons', INITIAL_LESSONS);
  const [trainingMaterials, setTrainingMaterials] = usePersistentState<TrainingMaterialItem[]>('app_v5_training_materials', INITIAL_TRAINING_MATERIALS);
  const [homeworkList, setHomeworkList] = usePersistentState<HomeworkItem[]>('app_v5_homework', INITIAL_HOMEWORK);

  // Active edit item for sub-views
  const [editingTopic, setEditingTopic] = useState<TopicItem | null>(null);
  const [editingLesson, setEditingLesson] = useState<LessonItem | null>(null);
  const [editingTrainingMaterial, setEditingTrainingMaterial] = useState<TrainingMaterialItem | null>(null);
  const [editingHomework, setEditingHomework] = useState<HomeworkItem | null>(null);
  const [lessonLevelFilter, setLessonLevelFilter] = useState<string | null>(null);
  const [trainingMaterialLevelFilter, setTrainingMaterialLevelFilter] = useState<string | null>(null);

  // Search & Filter state
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchField, setSearchField] = useState<keyof FranchiseeCentre>('centreName');
  const [statusFilter, setStatusFilter] = useState<CentreStatus | 'All'>('All');

  // Sorting state
  const [sortField, setSortField] = useState<keyof FranchiseeCentre | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  // Pagination state
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(20);

  // Column visibility state
  const [columns, setColumns] = usePersistentState<TableColumn[]>('app_franchisee_columns_config', DEFAULT_COLUMNS);

  // Modals state (For column selector and export)
  const [isColumnsModalOpen, setIsColumnsModalOpen] = useState<boolean>(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);

  // Toast / Notification state
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'info' } | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Background Theme Mode state: 'translucent' | 'solid' | 'wallpaper'
  const [bgMode, setBgMode] = usePersistentState<'translucent' | 'solid' | 'wallpaper'>('app_bg_mode', 'translucent');

  // Fallback items when database is empty
  const defaultEmptyFranchisee: FranchiseeCentre = {
    id: 'empty-center',
    centreName: 'Primary Centre',
    password: '',
    level: '',
    email: 'admin@missrennu.com',
    phoneNumber: '',
    ipAddress: '127.0.0.1',
    status: 'Active',
  };

  const defaultEmptyInstructor: Instructor = {
    id: 'empty-instructor',
    fullName: 'Instructor',
    email: 'instructor@missrennu.com',
    username: 'instructor',
    password: '',
    franchiseId: '',
    franchiseName: '',
    franchiseEmail: '',
    level: '',
    phoneNumber: '',
    loginMethod: 'ip',
    ipAddress: '127.0.0.1',
    status: 'Active',
  };

  // User Role State: 'admin' | 'franchisee' | 'instructor'
  const [userRole, setUserRole] = useState<UserRole>('admin');
  const [currentFranchisee, setCurrentFranchisee] = useState<FranchiseeCentre>(() => {
    return franchisees[0] || defaultEmptyFranchisee;
  });
  const [currentInstructor, setCurrentInstructor] = useState<Instructor>(() => {
    return instructors[0] || defaultEmptyInstructor;
  });

  // Keep currentFranchisee in sync with any updates from franchisees list
  useEffect(() => {
    if (currentFranchisee && franchisees.length > 0) {
      const match = franchisees.find((f) => f.id === currentFranchisee.id);
      if (
        match &&
        (match.level !== currentFranchisee.level ||
          match.centreName !== currentFranchisee.centreName ||
          match.status !== currentFranchisee.status ||
          match.email !== currentFranchisee.email ||
          match.phoneNumber !== currentFranchisee.phoneNumber)
      ) {
        setCurrentFranchisee(match);
      }
    }
  }, [franchisees, currentFranchisee]);

  // Keep currentInstructor in sync with any updates from instructors list
  useEffect(() => {
    if (currentInstructor && instructors.length > 0) {
      const match = instructors.find((i) => i.id === currentInstructor.id);
      if (
        match &&
        (match.level !== currentInstructor.level ||
          match.fullName !== currentInstructor.fullName ||
          match.status !== currentInstructor.status ||
          match.email !== currentInstructor.email)
      ) {
        setCurrentInstructor(match);
      }
    }
  }, [instructors, currentInstructor]);
  const [franchiseeView, setFranchiseeView] = useState<FranchiseeViewType>('dashboard');
  const [selectedFranchiseeLevelId, setSelectedFranchiseeLevelId] = useState<string | null>(null);
  const [selectedFranchiseeTrainingMaterialId, setSelectedFranchiseeTrainingMaterialId] = useState<string | null>(null);
  const [isFranchiseeSidebarCollapsed, setIsFranchiseeSidebarCollapsed] = useState<boolean>(false);

  // Franchisee Portal Data & Curriculum Date Management
  const [franchiseeSelectedDate, setFranchiseeSelectedDate] = usePersistentState<string>(
    'app_franchisee_selected_date',
    '2026-09-01'
  );
  const [franchiseeLevels, setFranchiseeLevels] = usePersistentState<FranchiseeLevelSummary[]>('app_v5_franchisee_levels', INITIAL_FRANCHISEE_LEVELS);
  const [franchiseeBlogs, setFranchiseeBlogs] = usePersistentState<BlogItem[]>('app_v5_franchisee_blogs', INITIAL_FRANCHISEE_BLOGS);
  const [franchiseeStudents, setFranchiseeStudents] = usePersistentState<StudentItem[]>('app_v5_franchisee_students', INITIAL_FRANCHISEE_STUDENTS);
  const [franchiseeMessages, setFranchiseeMessages] = usePersistentState<FranchiseeMessage[]>('app_v5_franchisee_messages', INITIAL_FRANCHISEE_MESSAGES);

  // Derive selected month name (e.g. 'September' for '2026-09-01')
  const selectedMonthName = useMemo(() => {
    const monthIdx = parseInt(franchiseeSelectedDate.split('-')[1], 10) - 1;
    return ALL_MONTHS[monthIdx] || 'September';
  }, [franchiseeSelectedDate]);

  // Effective curriculum levels (from levels or levels)
  const effectiveCurriculumLevels = useMemo<LevelItem[]>(() => {
    if (levels && levels.length > 0) {
      return levels;
    }
    if (levels && levels.length > 0) {
      return levels.map((c) => ({
        id: c.id,
        name: c.name,
        levelId: c.id,
        levelName: c.name,
        monthsSelected: [],
        seqNo: c.seqNo,
        status: c.status,
      }));
    }
    return AVAILABLE_LEVELS.map((name, idx) => ({
      id: `class-${idx + 1}`,
      name,
      levelId: `class-${idx + 1}`,
      levelName: name,
      monthsSelected: [],
      seqNo: idx + 1,
      status: 'Active',
    }));
  }, [levels, levels]);

  // Names of all current levels in the system (Class module represents current Levels)
  const allLevelNames = useMemo<string[]>(() => {
    if (levels && levels.length > 0) {
      return levels.map((c) => c.name);
    }
    return AVAILABLE_LEVELS;
  }, [levels]);

  // Active curriculum levels: all active levels (month is on lessons, not levels)
  const activeCurriculumLevels = useMemo(() => {
    return effectiveCurriculumLevels.filter((lvl) => lvl.status === 'Active');
  }, [effectiveCurriculumLevels]);

  // Tokens of assigned levels for the active franchisee or instructor
  const assignedLevelTokens = useMemo<string[]>(() => {
    let rawLevelStr = '';
    if (userRole === 'instructor' && currentInstructor) {
      rawLevelStr = currentInstructor.level || '';
    } else if (currentFranchisee) {
      rawLevelStr = currentFranchisee.level || '';
    }

    if (!rawLevelStr.trim()) return [];
    return rawLevelStr
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
  }, [userRole, currentFranchisee, currentInstructor]);

  // Helper to test if a level matches the assigned level tokens for the active franchisee/instructor
  const isLevelAssigned = (
    lvl: LevelItem | FranchiseeLevelSummary | { id?: string; name?: string; className?: string; classId?: string; title?: string }
  ): boolean => {
    if (assignedLevelTokens.length === 0) return false;

    const id = (lvl.id || '').toLowerCase().trim();
    if (id && assignedLevelTokens.includes(id)) return true;

    const name = ('name' in lvl ? lvl.name || '' : (lvl as any).title || '').toLowerCase().trim();
    if (name) {
      if (assignedLevelTokens.includes(name)) return true;
      const normName = name.replace(/['"’]/g, '');
      if (assignedLevelTokens.some((t) => t.replace(/['"’]/g, '') === normName)) return true;
      if (assignedLevelTokens.some((t) => t === name || name.includes(t) || t.includes(name))) return true;
    }

    const className = (lvl.levelName || '').toLowerCase().trim();
    if (className) {
      if (assignedLevelTokens.includes(className)) return true;
      const normClass = className.replace(/['"’]/g, '');
      if (assignedLevelTokens.some((t) => t.replace(/['"’]/g, '') === normClass)) return true;
      if (assignedLevelTokens.some((t) => t === className || className.includes(t) || t.includes(className))) return true;
    }

    const classId = ('classId' in lvl ? (lvl.levelId || '') : '').toLowerCase().trim();
    if (classId && assignedLevelTokens.includes(classId)) return true;

    return false;
  };

  // Active curriculum levels assigned specifically to the active franchisee or instructor
  const franchiseeAssignedCurriculumLevels = useMemo<LevelItem[]>(() => {
    if (assignedLevelTokens.length === 0) {
      return [];
    }

    const matchedLevels = activeCurriculumLevels.filter((lvl) => isLevelAssigned(lvl));

    // Handle any assigned levels defined by name or present in AVAILABLE_LEVELS / levels
    const missingAssignedNames = assignedLevelTokens.filter((token) => {
      return !matchedLevels.some(
        (m) =>
          m.name.toLowerCase().trim() === token ||
          m.id.toLowerCase().trim() === token ||
          (m.levelName && m.levelName.toLowerCase().trim() === token)
      );
    });

    if (missingAssignedNames.length > 0) {
      const extraItems: LevelItem[] = missingAssignedNames.map((token, idx) => {
        const foundInAll = effectiveCurriculumLevels.find(
          (el) =>
            el.name.toLowerCase().trim() === token ||
            el.id.toLowerCase().trim() === token ||
            (el.levelName && el.levelName.toLowerCase().trim() === token)
        );
        if (foundInAll) return foundInAll;

        const prettyName =
          levels.find((c) => c.name.toLowerCase().trim() === token)?.name ||
          AVAILABLE_LEVELS.find((al) => al.toLowerCase().trim() === token) ||
          token.split(' ').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

        return {
          id: `assigned-lvl-${idx + 1}`,
          name: prettyName,
          levelId: '',
          levelName: prettyName,
          monthsSelected: [],
          seqNo: 99 + idx,
          status: 'Active' as const,
        };
      });

      return [...matchedLevels, ...extraItems];
    }

    return matchedLevels;
  }, [assignedLevelTokens, activeCurriculumLevels, effectiveCurriculumLevels, levels]);

  // Assigned dashboard levels derived specifically from franchiseeAssignedCurriculumLevels
  const franchiseeAssignedDashboardLevels = useMemo<FranchiseeLevelSummary[]>(() => {
    return franchiseeAssignedCurriculumLevels.map((lvl) => {
      const existingFranchiseeSummary = franchiseeLevels.find(
        (fl) => fl.id === lvl.id || fl.title.toLowerCase().trim() === lvl.name.toLowerCase().trim()
      );

      // Lessons assigned to this level for the current month
      const currentMonthLevelLessons = lessons.filter((lesson) => {
        const matchClass =
          (lvl.id && lesson.levelIds?.includes(lvl.id)) ||
          (lvl.levelId && lesson.levelIds?.includes(lvl.levelId)) ||
          (lesson.levelNames && lvl.name && lesson.levelNames.some((cn) => cn.toLowerCase().trim() === lvl.name.toLowerCase().trim()));
        const matchLevel =
          (lesson.levelIds && lesson.levelIds.includes(lvl.id)) ||
          (lesson.levelNames && lvl.name && lesson.levelNames.some((ln) => ln.toLowerCase().trim() === lvl.name.toLowerCase().trim()));

        if (!matchClass && !matchLevel) return false;
        return isLessonAccessibleOnDate(lesson, franchiseeSelectedDate);
      });

      return {
        id: lvl.id,
        title: lvl.name,
        dateRange: existingFranchiseeSummary?.dateRange || 'Active',
        startDate: existingFranchiseeSummary?.startDate,
        endDate: existingFranchiseeSummary?.endDate,
        levelName: lvl.levelName,
        lessonsCount: currentMonthLevelLessons.length,
        topicsCount:
          topics.filter((tp) => tp.levelIds && tp.levelIds.includes(lvl.id)).length ||
          existingFranchiseeSummary?.topicsCount ||
          0,
        monthsSelected: lvl.monthsSelected,
        status: lvl.status,
      };
    });
  }, [franchiseeAssignedCurriculumLevels, franchiseeLevels, franchiseeSelectedDate, lessons, topics]);

  // Active dashboard levels derived directly from activeCurriculumLevels with current-month lesson counts
  const activeDashboardLevels = useMemo<FranchiseeLevelSummary[]>(() => {
    return activeCurriculumLevels.map((lvl) => {
      const existingFranchiseeSummary = franchiseeLevels.find(
        (fl) => fl.id === lvl.id || fl.title.toLowerCase().trim() === lvl.name.toLowerCase().trim()
      );

      // Lessons assigned to this level for the current month
      const currentMonthLevelLessons = lessons.filter((lesson) => {
        const matchClass =
          (lvl.id && lesson.levelIds?.includes(lvl.id)) ||
          (lvl.levelId && lesson.levelIds?.includes(lvl.levelId)) ||
          (lesson.levelNames && lvl.name && lesson.levelNames.some((cn) => cn.toLowerCase().trim() === lvl.name.toLowerCase().trim()));
        const matchLevel =
          (lesson.levelIds && lesson.levelIds.includes(lvl.id)) ||
          (lesson.levelNames && lvl.name && lesson.levelNames.some((ln) => ln.toLowerCase().trim() === lvl.name.toLowerCase().trim()));
        
        if (!matchClass && !matchLevel) return false;
        return isLessonAccessibleOnDate(lesson, franchiseeSelectedDate);
      });

      return {
        id: lvl.id,
        title: lvl.name,
        dateRange: existingFranchiseeSummary?.dateRange || 'Active',
        startDate: existingFranchiseeSummary?.startDate,
        endDate: existingFranchiseeSummary?.endDate,
        levelName: lvl.levelName,
        lessonsCount: currentMonthLevelLessons.length,
        topicsCount:
          topics.filter((tp) => tp.levelIds && tp.levelIds.includes(lvl.id)).length ||
          existingFranchiseeSummary?.topicsCount ||
          0,
        monthsSelected: lvl.monthsSelected,
        status: lvl.status,
      };
    });
  }, [activeCurriculumLevels, franchiseeLevels, franchiseeSelectedDate, lessons, topics]);

  // All dashboard levels mapped from all curriculum levels
  const allDashboardLevels = useMemo<FranchiseeLevelSummary[]>(() => {
    return effectiveCurriculumLevels.map((lvl) => {
      const existingFranchiseeSummary = franchiseeLevels.find(
        (fl) => fl.id === lvl.id || fl.title.toLowerCase().trim() === lvl.name.toLowerCase().trim()
      );
      return {
        id: lvl.id,
        title: lvl.name,
        dateRange: existingFranchiseeSummary?.dateRange || 'Active',
        startDate: existingFranchiseeSummary?.startDate,
        endDate: existingFranchiseeSummary?.endDate,
        levelName: lvl.levelName,
        lessonsCount:
          lessons.filter((ls) => ls.levelIds && ls.levelIds.includes(lvl.id)).length ||
          existingFranchiseeSummary?.lessonsCount ||
          0,
        topicsCount:
          topics.filter((tp) => tp.levelIds && tp.levelIds.includes(lvl.id)).length ||
          existingFranchiseeSummary?.topicsCount ||
          0,
        monthsSelected: lvl.monthsSelected,
        status: lvl.status,
      };
    });
  }, [effectiveCurriculumLevels, franchiseeLevels, lessons, topics]);

  // Active franchisee levels matching selected date with 7-day prior early access rule
  const activeFranchiseeLevels = franchiseeAssignedDashboardLevels;

  // Training materials assigned to the active instructor based on their assigned levels (formerly class)
  const instructorAssignedTrainingMaterials = useMemo<TrainingMaterialItem[]>(() => {
    if (userRole !== 'instructor' || !currentInstructor) {
      return trainingMaterials;
    }

    if (assignedLevelTokens.length === 0) {
      return [];
    }

    return trainingMaterials.filter((tm) => {
      // 1. Direct levelIds or levelIds match
      const materialIds = [
        ...(tm.levelIds || []),
        ...(tm.levelIds || []),
      ].map((id) => id.toLowerCase().trim());

      if (materialIds.some((id) => assignedLevelTokens.includes(id))) {
        return true;
      }

      // 2. Direct levelNames or levelNames match
      const materialNames = [
        ...(tm.levelNames || []),
        ...(tm.levelNames || []),
      ].map((n) => n.toLowerCase().trim());

      if (
        materialNames.some((name) => {
          if (assignedLevelTokens.includes(name)) return true;
          const normName = name.replace(/['"’]/g, '');
          if (assignedLevelTokens.some((t) => t.replace(/['"’]/g, '') === normName)) return true;
          if (assignedLevelTokens.some((t) => t === name || name.includes(t) || t.includes(name))) return true;
          return false;
        })
      ) {
        return true;
      }

      // 3. Match against franchiseeAssignedCurriculumLevels
      if (
        franchiseeAssignedCurriculumLevels.some((assignedLvl) => {
          const lvlId = assignedLvl.id.toLowerCase().trim();
          const lvlName = assignedLvl.name.toLowerCase().trim();
          const lvlClassName = (assignedLvl.levelName || '').toLowerCase().trim();

          const idMatch = materialIds.includes(lvlId);
          const nameMatch = materialNames.some(
            (mn) =>
              mn === lvlName ||
              mn === lvlClassName ||
              mn.includes(lvlName) ||
              lvlName.includes(mn)
          );
          return idMatch || nameMatch;
        })
      ) {
        return true;
      }

      return false;
    });
  }, [
    userRole,
    currentInstructor,
    assignedLevelTokens,
    trainingMaterials,
    franchiseeAssignedCurriculumLevels,
  ]);

  const handleSwitchToFranchisee = (centre?: FranchiseeCentre) => {
    if (centre) {
      setCurrentFranchisee(centre);
    }
    setUserRole('franchisee');
    setFranchiseeView('dashboard');
    showToast(`Switched to Franchisee Portal (${centre ? centre.centreName : currentFranchisee.centreName})`);
  };

  const handleSwitchToInstructor = (inst?: Instructor) => {
    if (inst) {
      setCurrentInstructor(inst);
    }
    setUserRole('instructor');
    setFranchiseeView('dashboard');
    showToast(`Switched to Instructor Portal (${inst ? inst.fullName : currentInstructor.fullName})`);
  };

  const handleSwitchToAdmin = () => {
    setUserRole('admin');
    showToast('Switched to Administrator Portal');
  };

  const handleToggleFranchiseeStudent = (studentId: string) => {
    setFranchiseeStudents((prev) =>
      prev.map((s) => {
        if (s.id === studentId) {
          const next = !s.active;
          showToast(`Student ${s.name} ${next ? 'Activated' : 'De-activated'}`);
          return { ...s, active: next };
        }
        return s;
      })
    );
  };

  const [deleteConfirmState, setDeleteConfirmState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    count: number;
    onConfirm: () => void;
  } | null>(null);

  const showToast = (text: string, type: 'success' | 'info' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Status counts
  const statusCounts = useMemo(() => {
    const active = franchisees.filter((f) => f.status === 'Active').length;
    const inactive = franchisees.filter((f) => f.status === 'Inactive').length;
    const pending = franchisees.filter((f) => f.status === 'Pending').length;
    return { active, inactive, pending };
  }, [franchisees]);

  // Filtered & Sorted items
  const filteredFranchisees = useMemo(() => {
    let result = [...franchisees];

    // Status filter
    if (statusFilter !== 'All') {
      result = result.filter((item) => item.status === statusFilter);
    }

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((item) => {
        const val = item[searchField];
        if (typeof val === 'string') {
          return val.toLowerCase().includes(q);
        }
        return false;
      });
    }

    // Sorting
    if (sortField) {
      result.sort((a, b) => {
        let aVal = a[sortField] || '';
        let bVal = b[sortField] || '';

        if (sortField === 'id') {
          const aNum = Number(aVal) || 0;
          const bNum = Number(bVal) || 0;
          return sortDirection === 'asc' ? aNum - bNum : bNum - aNum;
        }

        if (typeof aVal === 'string' && typeof bVal === 'string') {
          return sortDirection === 'asc'
            ? aVal.localeCompare(bVal)
            : bVal.localeCompare(aVal);
        }
        return 0;
      });
    }

    return result;
  }, [franchisees, statusFilter, searchQuery, searchField, sortField, sortDirection]);

  // Paginated items
  const paginatedFranchisees = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredFranchisees.slice(start, start + itemsPerPage);
  }, [filteredFranchisees, currentPage, itemsPerPage]);

  // Selection handlers
  const handleToggleSelectAll = () => {
    if (paginatedFranchisees.every((f) => selectedIds.has(f.id))) {
      const newSelected = new Set(selectedIds);
      paginatedFranchisees.forEach((f) => newSelected.delete(f.id));
      setSelectedIds(newSelected);
    } else {
      const newSelected = new Set(selectedIds);
      paginatedFranchisees.forEach((f) => newSelected.add(f.id));
      setSelectedIds(newSelected);
    }
  };

  const handleToggleSelectRow = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  // Bulk action handlers
  const handleBulkDelete = () => {
    if (selectedIds.size === 0) return;
    const count = selectedIds.size;
    const idsToDelete = new Set(selectedIds);
    setDeleteConfirmState({
      isOpen: true,
      title: 'Delete Franchisee Centre(s)',
      message: `Are you sure you want to delete ${count} selected franchisee centre${count > 1 ? 's' : ''}? This action cannot be undone.`,
      count,
      onConfirm: () => {
        setFranchisees((prev) => prev.filter((f) => !idsToDelete.has(f.id)));
        setSelectedIds(new Set());
        setDeleteConfirmState(null);
        showToast(`Successfully deleted ${count} centre${count > 1 ? 's' : ''}.`);
      },
    });
  };

  const handleBulkStatusChange = (status: CentreStatus) => {
    if (selectedIds.size === 0) return;
    const count = selectedIds.size;
    setFranchisees((prev) =>
      prev.map((f) => (selectedIds.has(f.id) ? { ...f, status } : f))
    );
    setSelectedIds(new Set());
    showToast(`Updated ${count} centre(s) to "${status}".`);
  };

  const handleSort = (field: keyof FranchiseeCentre) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Add Franchisee on separate page
  const handleSaveNewCentre = (
    centreData: Omit<FranchiseeCentre, 'id'>,
    postAction: 'next' | 'list' | 'stay'
  ) => {
    const newId = String(
      Math.max(...franchisees.map((f) => Number(f.id) || 0), 0) + 1
    );
    const newCentre: FranchiseeCentre = {
      ...centreData,
      id: newId,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setFranchisees((prev) => [newCentre, ...prev]);
    if (!currentFranchisee || currentFranchisee.id === 'empty-center') {
      setCurrentFranchisee(newCentre);
    }
    showToast(`Added new centre "${centreData.centreName}" successfully.`);

    if (postAction === 'list') {
      setCurrentView('franchisee');
    }
  };

  // Update Franchisee on separate page
  const handleUpdateCentre = (
    centreData: Omit<FranchiseeCentre, 'id'>,
    id: string,
    postAction: 'list' | 'stay'
  ) => {
    const updated = { ...centreData, id };
    setFranchisees((prev) =>
      prev.map((f) => (f.id === id ? updated : f))
    );
    setEditingCentre(updated);
    if (currentFranchisee?.id === id) {
      setCurrentFranchisee(updated);
    }
    showToast(`Updated "${centreData.centreName}" successfully.`);

    if (postAction === 'list') {
      setCurrentView('franchisee');
    }
  };

  // Delete Franchisee from Update page
  const handleDeleteCentre = (id: string) => {
    setFranchisees((prev) => prev.filter((f) => f.id !== id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    showToast('Franchisee centre deleted successfully.');
    setCurrentView('franchisee');
  };

  // Instructor Action Handlers
  const handleSaveNewInstructor = (
    instructorData: Omit<Instructor, 'id'>,
    postAction: 'next' | 'list' | 'stay'
  ) => {
    const newId = String(
      Math.max(...instructors.map((i) => Number(i.id) || 0), 0) + 1
    );
    const newInstructor: Instructor = {
      ...instructorData,
      id: newId,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setInstructors((prev) => [newInstructor, ...prev]);
    showToast(`Added new instructor "${instructorData.fullName}" successfully.`);

    if (postAction === 'list') {
      setCurrentView('instructor');
    }
  };

  const handleUpdateInstructor = (
    instructorData: Omit<Instructor, 'id'>,
    id: string,
    postAction: 'list' | 'stay'
  ) => {
    const updated: Instructor = { ...instructorData, id };
    setInstructors((prev) =>
      prev.map((i) => (i.id === id ? updated : i))
    );
    setEditingInstructor(updated);
    showToast(`Updated instructor "${instructorData.fullName}" successfully.`);

    if (postAction === 'list') {
      setCurrentView('instructor');
    }
  };

  const handleDeleteInstructor = (id: string) => {
    setInstructors((prev) => prev.filter((i) => i.id !== id));
    showToast('Instructor deleted successfully.');
    setCurrentView('instructor');
  };

  const handleBulkDeleteInstructors = (selectedInstructorIds: Set<string>) => {
    if (selectedInstructorIds.size === 0) return;
    const count = selectedInstructorIds.size;
    const idsToDelete = new Set(selectedInstructorIds);
    setDeleteConfirmState({
      isOpen: true,
      title: 'Delete Instructor(s)',
      message: `Are you sure you want to delete ${count} selected instructor${count > 1 ? 's' : ''}? This action cannot be undone.`,
      count,
      onConfirm: () => {
        setInstructors((prev) => prev.filter((i) => !idsToDelete.has(i.id)));
        setDeleteConfirmState(null);
        showToast(`Successfully deleted ${count} instructor${count > 1 ? 's' : ''}.`);
      },
    });
  };

  const handleBulkStatusChangeInstructors = (
    selectedInstructorIds: Set<string>,
    status: CentreStatus
  ) => {
    if (selectedInstructorIds.size === 0) return;
    const count = selectedInstructorIds.size;
    setInstructors((prev) =>
      prev.map((i) => (selectedInstructorIds.has(i.id) ? { ...i, status } : i))
    );
    showToast(`Updated ${count} instructor(s) to "${status}".`);
  };

  const handleRefreshInstructors = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      showToast('Instructor database synchronized and refreshed.');
    }, 600);
  };

  const handleRefresh = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      showToast('Franchisee database synchronized and refreshed.');
    }, 600);
  };

  // --- Class Hierarchy Handlers ---

  // Class Module
  const handleSaveClass = (
    classData: { name: string; status: CentreStatus },
    id?: string
  ) => {
    if (id) {
      const prevClass = levels.find((c) => c.id === id);
      const prevName = prevClass ? prevClass.name : '';

      setLevels((prev) =>
        prev.map((c) => (c.id === id ? { ...c, ...classData } : c))
      );

      // Cascade class name to levels
      setLevels((prev) =>
        prev.map((l) =>
          l.levelId === id || (prevName && l.levelName?.toLowerCase() === prevName.toLowerCase())
            ? { ...l, levelId: id, levelName: classData.name }
            : l
        )
      );

      // Cascade class name to subjects
      setSubjects((prev) =>
        prev.map((s) =>
          s.levelId === id || (prevName && s.levelName?.toLowerCase() === prevName.toLowerCase())
            ? { ...s, levelName: classData.name }
            : s
        )
      );

      // Cascade class name to topics
      setTopics((prev) =>
        prev.map((t) => {
          if (!t.levelNames || t.levelNames.length === 0) return t;
          return {
            ...t,
            levelNames: t.levelNames.map((cn) =>
              prevName && cn.toLowerCase() === prevName.toLowerCase() ? classData.name : cn
            ),
          };
        })
      );

      // Cascade class name to lessons
      setLessons((prev) =>
        prev.map((l) => {
          if (!l.levelNames || l.levelNames.length === 0) return l;
          return {
            ...l,
            levelNames: l.levelNames.map((cn) =>
              prevName && cn.toLowerCase() === prevName.toLowerCase() ? classData.name : cn
            ),
          };
        })
      );

      // Cascade class name to training materials
      setTrainingMaterials((prev) =>
        prev.map((tm) => {
          if (!tm.levelNames || tm.levelNames.length === 0) return tm;
          return {
            ...tm,
            levelNames: tm.levelNames.map((cn) =>
              prevName && cn.toLowerCase() === prevName.toLowerCase() ? classData.name : cn
            ),
          };
        })
      );

      // Cascade class name to homework
      setHomeworkList((prev) =>
        prev.map((hw) => {
          if (!hw.levelNames || hw.levelNames.length === 0) return hw;
          return {
            ...hw,
            levelNames: hw.levelNames.map((cn) =>
              prevName && cn.toLowerCase() === prevName.toLowerCase() ? classData.name : cn
            ),
          };
        })
      );

      showToast(`Class "${classData.name}" updated successfully.`);
    } else {
      const nextSeq = Math.max(...levels.map((c) => c.seqNo), 0) + 1;
      const newClass: LevelItem = {
        id: `cls-${Date.now()}`,
        name: classData.name,
        seqNo: nextSeq,
        status: classData.status,
      };
      setLevels((prev) => [newClass, ...prev]);
      showToast(`Class "${classData.name}" created successfully.`);
    }
  };

  const handleBulkDeleteClasses = (selectedClassIds: Set<string>) => {
    if (selectedClassIds.size === 0) return;
    const count = selectedClassIds.size;
    const idsToDelete = new Set(selectedClassIds);
    setDeleteConfirmState({
      isOpen: true,
      title: 'Delete Class(es)',
      message: `Are you sure you want to delete ${count} selected class${count > 1 ? 'es' : ''}? This action cannot be undone.`,
      count,
      onConfirm: () => {
        setLevels((prev) => prev.filter((c) => !idsToDelete.has(c.id)));
        setDeleteConfirmState(null);
        showToast(`Deleted ${count} class${count > 1 ? 'es' : ''}.`);
      },
    });
  };

  const handleBulkStatusChangeClasses = (
    selectedClassIds: Set<string>,
    status: CentreStatus
  ) => {
    if (selectedClassIds.size === 0) return;
    const count = selectedClassIds.size;
    setLevels((prev) =>
      prev.map((c) => (selectedClassIds.has(c.id) ? { ...c, status } : c))
    );
    showToast(`Updated ${count} class(es) to "${status}".`);
  };

  const handleRefreshClasses = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      showToast('Class database synchronized.');
    }, 500);
  };

  // Level Module
  const handleSaveLevel = (
    levelData: {
      name: string;
      levelId: string;
      levelName: string;
      monthsSelected: string[];
      status: CentreStatus;
    },
    id?: string
  ) => {
    if (id) {
      const prevLevel = levels.find((l) => l.id === id);
      const prevName = prevLevel ? prevLevel.name : '';

      setLevels((prev) =>
        prev.map((l) => (l.id === id ? { ...l, ...levelData } : l))
      );

      // Cascade level name to subjects
      setSubjects((prev) =>
        prev.map((s) => {
          if (
            s.levelId === id ||
            (prevName && s.levelName && s.levelName.toLowerCase() === prevName.toLowerCase())
          ) {
            return { ...s, levelId: id, levelName: levelData.name };
          }
          return s;
        })
      );

      // Cascade level name to topics
      setTopics((prev) =>
        prev.map((t) => {
          const hasMatch =
            t.levelIds?.includes(id) ||
            t.levelIds?.includes(id) ||
            (prevName && t.levelNames?.some((cn) => cn.toLowerCase() === prevName.toLowerCase())) ||
            (prevName && t.levelNames?.some((ln) => ln.toLowerCase() === prevName.toLowerCase()));
          if (!hasMatch) return t;
          return {
            ...t,
            levelNames: t.levelNames?.map((cn) =>
              prevName && cn.toLowerCase() === prevName.toLowerCase() ? levelData.name : cn
            ) || [],
            levelNames: t.levelNames?.map((ln) =>
              prevName && ln.toLowerCase() === prevName.toLowerCase() ? levelData.name : ln
            ),
          };
        })
      );

      // Cascade level name to lessons
      setLessons((prev) =>
        prev.map((l) => {
          const hasMatch =
            l.levelIds?.includes(id) ||
            l.levelIds?.includes(id) ||
            (prevName && l.levelNames?.some((cn) => cn.toLowerCase() === prevName.toLowerCase())) ||
            (prevName && l.levelNames?.some((cn) => cn.toLowerCase() === prevName.toLowerCase()));
          if (!hasMatch) return l;
          return {
            ...l,
            levelNames: l.levelNames?.map((cn) =>
              prevName && cn.toLowerCase() === prevName.toLowerCase() ? levelData.name : cn
            ) || [],
          };
        })
      );

      // Cascade level name to training materials
      setTrainingMaterials((prev) =>
        prev.map((tm) => {
          const hasMatch =
            tm.levelIds?.includes(id) ||
            (prevName && tm.levelNames?.some((cn) => cn.toLowerCase() === prevName.toLowerCase()));
          if (!hasMatch) return tm;
          return {
            ...tm,
            levelNames: tm.levelNames?.map((cn) =>
              prevName && cn.toLowerCase() === prevName.toLowerCase() ? levelData.name : cn
            ) || [],
          };
        })
      );

      // Cascade level name to homework
      setHomeworkList((prev) =>
        prev.map((hw) => {
          const hasMatch =
            hw.levelIds?.includes(id) ||
            (prevName && hw.levelNames?.some((cn) => cn.toLowerCase() === prevName.toLowerCase()));
          if (!hasMatch) return hw;
          return {
            ...hw,
            levelNames: hw.levelNames?.map((cn) =>
              prevName && cn.toLowerCase() === prevName.toLowerCase() ? levelData.name : cn
            ) || [],
          };
        })
      );

      showToast(`Level "${levelData.name}" updated successfully.`);
    } else {
      const nextSeq = Math.max(...levels.map((l) => l.seqNo), 0) + 1;
      const newLevel: LevelItem = {
        id: `lvl-${Date.now()}`,
        ...levelData,
        seqNo: nextSeq,
      };
      setLevels((prev) => [newLevel, ...prev]);
      showToast(`Level "${levelData.name}" added successfully.`);
    }
  };

  const handleBulkDeleteLevels = (selectedLevelIds: Set<string>) => {
    if (selectedLevelIds.size === 0) return;
    const count = selectedLevelIds.size;
    const idsToDelete = new Set(selectedLevelIds);
    setDeleteConfirmState({
      isOpen: true,
      title: 'Delete Level(s)',
      message: `Are you sure you want to delete ${count} selected level${count > 1 ? 's' : ''}? This action cannot be undone.`,
      count,
      onConfirm: () => {
        setLevels((prev) => prev.filter((l) => !idsToDelete.has(l.id)));
        setDeleteConfirmState(null);
        showToast(`Deleted ${count} level${count > 1 ? 's' : ''}.`);
      },
    });
  };

  const handleBulkStatusChangeLevels = (
    selectedLevelIds: Set<string>,
    status: CentreStatus
  ) => {
    if (selectedLevelIds.size === 0) return;
    const count = selectedLevelIds.size;
    setLevels((prev) =>
      prev.map((l) => (selectedLevelIds.has(l.id) ? { ...l, status } : l))
    );
    showToast(`Updated ${count} level(s) to "${status}".`);
  };

  const handleRefreshLevels = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      showToast('Level database synchronized.');
    }, 500);
  };

  const handleViewLessonsForLevel = (level: LevelItem) => {
    setLessonLevelFilter(level.name);
    setCurrentView('lesson-listing');
    showToast(`Showing lessons for level "${level.name}".`);
  };

  // Subject Module
  const handleSaveSubject = (
    subjectData: {
      name: string;
      levelId: string;
      levelName: string;
      status: CentreStatus;
    },
    id?: string
  ) => {
    if (id) {
      const prevSub = subjects.find((s) => s.id === id);
      const prevName = prevSub ? prevSub.name : '';

      setSubjects((prev) =>
        prev.map((s) => (s.id === id ? { ...s, ...subjectData } : s))
      );

      // Cascade subject name to topics
      setTopics((prev) =>
        prev.map((t) =>
          t.subjectId === id || (prevName && t.subjectName?.toLowerCase() === prevName.toLowerCase())
            ? { ...t, subjectId: id, subjectName: subjectData.name }
            : t
        )
      );

      // Cascade subject name to lessons
      setLessons((prev) =>
        prev.map((l) => {
          if (!l.subjectNames || l.subjectNames.length === 0) return l;
          return {
            ...l,
            subjectNames: l.subjectNames.map((sn) =>
              prevName && sn.toLowerCase() === prevName.toLowerCase() ? subjectData.name : sn
            ),
          };
        })
      );

      // Cascade subject name to training materials
      setTrainingMaterials((prev) =>
        prev.map((tm) => {
          if (!tm.subjectNames || tm.subjectNames.length === 0) return tm;
          return {
            ...tm,
            subjectNames: tm.subjectNames.map((sn) =>
              prevName && sn.toLowerCase() === prevName.toLowerCase() ? subjectData.name : sn
            ),
          };
        })
      );

      // Cascade subject name to homework
      setHomeworkList((prev) =>
        prev.map((hw) => {
          if (!hw.subjectNames || hw.subjectNames.length === 0) return hw;
          return {
            ...hw,
            subjectNames: hw.subjectNames.map((sn) =>
              prevName && sn.toLowerCase() === prevName.toLowerCase() ? subjectData.name : sn
            ),
          };
        })
      );

      showToast(`Subject "${subjectData.name}" updated successfully.`);
    } else {
      const nextSeq = Math.max(...subjects.map((s) => s.seqNo), 0) + 1;
      const newSubject: SubjectItem = {
        id: `sub-${Date.now()}`,
        ...subjectData,
        seqNo: nextSeq,
      };
      setSubjects((prev) => [newSubject, ...prev]);
      showToast(`Subject "${subjectData.name}" added successfully.`);
    }
  };

  const handleBulkDeleteSubjects = (selectedSubIds: Set<string>) => {
    if (selectedSubIds.size === 0) return;
    const count = selectedSubIds.size;
    const idsToDelete = new Set(selectedSubIds);
    setDeleteConfirmState({
      isOpen: true,
      title: 'Delete Subject(s)',
      message: `Are you sure you want to delete ${count} selected subject${count > 1 ? 's' : ''}? This action cannot be undone.`,
      count,
      onConfirm: () => {
        setSubjects((prev) => prev.filter((s) => !idsToDelete.has(s.id)));
        setDeleteConfirmState(null);
        showToast(`Deleted ${count} subject${count > 1 ? 's' : ''}.`);
      },
    });
  };

  const handleBulkStatusChangeSubjects = (
    selectedSubIds: Set<string>,
    status: CentreStatus
  ) => {
    if (selectedSubIds.size === 0) return;
    const count = selectedSubIds.size;
    setSubjects((prev) =>
      prev.map((s) => (selectedSubIds.has(s.id) ? { ...s, status } : s))
    );
    showToast(`Updated ${count} subject(s) to "${status}".`);
  };

  const handleRefreshSubjects = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      showToast('Subject database synchronized.');
    }, 500);
  };

  // Topic Module
  const handleSaveTopic = (
    topicData: {
      name: string;
      levelIds: string[];
      levelNames: string[];
      subjectId?: string;
      subjectName?: string;
      subjectIds?: string[];
      subjectNames?: string[];
      levelIds?: string[];
      levelNames?: string[];
      status: CentreStatus;
    },
    actionAfter: 'Next' | 'List' | 'Stay',
    id?: string
  ) => {
    if (id) {
      const updated: TopicItem = {
        ...topicData,
        id,
        seqNo: topics.find((t) => t.id === id)?.seqNo || 1,
      };
      setTopics((prev) => prev.map((t) => (t.id === id ? updated : t)));
      setEditingTopic(updated);
      showToast(`Topic "${topicData.name}" updated successfully.`);
    } else {
      const nextSeq = Math.max(...topics.map((t) => t.seqNo), 0) + 1;
      const newTopic: TopicItem = {
        id: `top-${Date.now()}`,
        ...topicData,
        seqNo: nextSeq,
      };
      setTopics((prev) => [newTopic, ...prev]);
      showToast(`Topic "${topicData.name}" added successfully.`);
      if (actionAfter === 'Stay') {
        setEditingTopic(newTopic);
      }
    }

    if (actionAfter === 'List') {
      setCurrentView('topic-listing');
    } else if (actionAfter === 'Next') {
      setEditingTopic(null);
      setCurrentView('add-topic');
    }
  };

  const handleBulkDeleteTopics = (selectedTopIds: Set<string>) => {
    if (selectedTopIds.size === 0) return;
    const count = selectedTopIds.size;
    const idsToDelete = new Set(selectedTopIds);
    setDeleteConfirmState({
      isOpen: true,
      title: 'Delete Topic(s)',
      message: `Are you sure you want to delete ${count} selected topic${count > 1 ? 's' : ''}? This action cannot be undone.`,
      count,
      onConfirm: () => {
        setTopics((prev) => prev.filter((t) => !idsToDelete.has(t.id)));
        setDeleteConfirmState(null);
        showToast(`Deleted ${count} topic${count > 1 ? 's' : ''}.`);
      },
    });
  };

  const handleBulkStatusChangeTopics = (
    selectedTopIds: Set<string>,
    status: CentreStatus
  ) => {
    if (selectedTopIds.size === 0) return;
    const count = selectedTopIds.size;
    setTopics((prev) =>
      prev.map((t) => (selectedTopIds.has(t.id) ? { ...t, status } : t))
    );
    showToast(`Updated ${count} topic(s) to "${status}".`);
  };

  const handleRefreshTopics = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      showToast('Topic database synchronized.');
    }, 500);
  };

  // Lesson Module
  const handleSaveLesson = (
    lessonData: {
      name: string;
      levelIds: string[];
      levelNames: string[];
      subjectIds: string[];
      subjectNames: string[];
      levelIds?: string[];
      levelNames?: string[];
      topicIds: string[];
      topicNames: string[];
      monthsSelected?: string[];
      description?: string;
      videoUrl1?: string;
      videoUrl2?: string;
      audioFileName?: string;
      htmlZip1Name?: string;
      htmlZip2Name?: string;
      status: CentreStatus;
    },
    actionAfter: 'Next' | 'List' | 'Stay',
    id?: string
  ) => {
    if (id) {
      const updated: LessonItem = {
        ...lessonData,
        id,
        seqNo: lessons.find((l) => l.id === id)?.seqNo || 1,
      };
      setLessons((prev) => prev.map((l) => (l.id === id ? updated : l)));
      setEditingLesson(updated);
      showToast(`Lesson "${lessonData.name}" updated successfully.`);
    } else {
      const nextSeq = Math.max(...lessons.map((l) => l.seqNo), 0) + 1;
      const newLesson: LessonItem = {
        id: `les-${Date.now()}`,
        ...lessonData,
        seqNo: nextSeq,
      };
      setLessons((prev) => [newLesson, ...prev]);
      showToast(`Lesson "${lessonData.name}" added successfully.`);
      if (actionAfter === 'Stay') {
        setEditingLesson(newLesson);
      }
    }

    if (actionAfter === 'List') {
      setCurrentView('lesson-listing');
    } else if (actionAfter === 'Next') {
      setEditingLesson(null);
      setCurrentView('add-lesson');
    }
  };

  const handleBulkDeleteLessons = (selectedLesIds: Set<string>) => {
    if (selectedLesIds.size === 0) return;
    const count = selectedLesIds.size;
    const idsToDelete = new Set(selectedLesIds);
    setDeleteConfirmState({
      isOpen: true,
      title: 'Delete Lesson(s)',
      message: `Are you sure you want to delete ${count} selected lesson${count > 1 ? 's' : ''}? This action cannot be undone.`,
      count,
      onConfirm: () => {
        setLessons((prev) => prev.filter((l) => !idsToDelete.has(l.id)));
        setDeleteConfirmState(null);
        showToast(`Deleted ${count} lesson${count > 1 ? 's' : ''}.`);
      },
    });
  };

  const handleBulkStatusChangeLessons = (
    selectedLesIds: Set<string>,
    status: CentreStatus
  ) => {
    if (selectedLesIds.size === 0) return;
    const count = selectedLesIds.size;
    setLessons((prev) =>
      prev.map((l) => (selectedLesIds.has(l.id) ? { ...l, status } : l))
    );
    showToast(`Updated ${count} lesson(s) to "${status}".`);
  };

  const handleRefreshLessons = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      showToast('Lesson database synchronized.');
    }, 500);
  };

  // Training Material Module
  const handleSaveTrainingMaterial = (
    materialData: {
      name: string;
      levelIds: string[];
      levelNames: string[];
      subjectIds: string[];
      subjectNames: string[];
      levelIds: string[];
      levelNames: string[];
      topicIds: string[];
      topicNames: string[];
      description?: string;
      videoUrl1?: string;
      videoUrl2?: string;
      htmlZip1Name?: string;
      htmlZip2Name?: string;
      additionalDocuments?: TrainingDocument[];
      status: CentreStatus;
    },
    actionAfter: 'Next' | 'List' | 'Stay',
    id?: string
  ) => {
    if (id) {
      const updated: TrainingMaterialItem = {
        ...materialData,
        id,
        seqNo: trainingMaterials.find((m) => m.id === id)?.seqNo || 1,
      };
      setTrainingMaterials((prev) => prev.map((m) => (m.id === id ? updated : m)));
      setEditingTrainingMaterial(updated);
      showToast(`Training Material "${materialData.name}" updated successfully.`);
    } else {
      const nextSeq = Math.max(...trainingMaterials.map((m) => m.seqNo), 0) + 1;
      const newMaterial: TrainingMaterialItem = {
        id: `tm-${Date.now()}`,
        ...materialData,
        seqNo: nextSeq,
      };
      setTrainingMaterials((prev) => [newMaterial, ...prev]);
      showToast(`Training Material "${materialData.name}" added successfully.`);
      if (actionAfter === 'Stay') {
        setEditingTrainingMaterial(newMaterial);
      }
    }

    if (actionAfter === 'List') {
      setCurrentView('training-material-listing');
    } else if (actionAfter === 'Next') {
      setEditingTrainingMaterial(null);
      setCurrentView('add-training-material');
    }
  };

  const handleBulkDeleteTrainingMaterials = (selectedTmIds: Set<string>) => {
    if (selectedTmIds.size === 0) return;
    const count = selectedTmIds.size;
    const idsToDelete = new Set(selectedTmIds);
    setDeleteConfirmState({
      isOpen: true,
      title: 'Delete Training Material(s)',
      message: `Are you sure you want to delete ${count} selected training material${count > 1 ? 's' : ''}? This action cannot be undone.`,
      count,
      onConfirm: () => {
        setTrainingMaterials((prev) => prev.filter((m) => !idsToDelete.has(m.id)));
        setDeleteConfirmState(null);
        showToast(`Deleted ${count} training material${count > 1 ? 's' : ''}.`);
      },
    });
  };

  const handleBulkStatusChangeTrainingMaterials = (
    selectedTmIds: Set<string>,
    status: CentreStatus
  ) => {
    if (selectedTmIds.size === 0) return;
    const count = selectedTmIds.size;
    setTrainingMaterials((prev) =>
      prev.map((m) => (selectedTmIds.has(m.id) ? { ...m, status } : m))
    );
    showToast(`Updated ${count} training material(s) to "${status}".`);
  };

  const handleRefreshTrainingMaterials = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      showToast('Training Material database synchronized.');
    }, 500);
  };

  // Homework Module
  const handleSaveHomework = (
    hwData: {
      name: string;
      levelIds: string[];
      levelNames: string[];
      subjectIds: string[];
      subjectNames: string[];
      levelIds: string[];
      levelNames: string[];
      topicIds: string[];
      topicNames: string[];
      lessonIds: string[];
      lessonNames: string[];
      monthsSelected?: string[];
      description?: string;
      videoUrl1?: string;
      videoUrl2?: string;
      audioFileName?: string;
      htmlZip1Name?: string;
      htmlZip2Name?: string;
      status: CentreStatus;
    },
    actionAfter: 'Next' | 'List' | 'Stay',
    id?: string
  ) => {
    if (id) {
      const updated: HomeworkItem = {
        ...hwData,
        id,
      };
      setHomeworkList((prev) => prev.map((h) => (h.id === id ? updated : h)));
      setEditingHomework(updated);
      showToast(`Homework "${hwData.name}" updated successfully.`);
    } else {
      const newHw: HomeworkItem = {
        id: `hw-${Date.now()}`,
        ...hwData,
      };
      setHomeworkList((prev) => [newHw, ...prev]);
      showToast(`Homework "${hwData.name}" created successfully.`);
      if (actionAfter === 'Stay') {
        setEditingHomework(newHw);
      }
    }

    if (actionAfter === 'List') {
      setCurrentView('homework-listing');
    } else if (actionAfter === 'Next') {
      setEditingHomework(null);
      setCurrentView('add-homework');
    }
  };

  const handleBulkDeleteHomework = (selectedHwIds: Set<string>) => {
    if (selectedHwIds.size === 0) return;
    const count = selectedHwIds.size;
    const idsToDelete = new Set(selectedHwIds);
    setDeleteConfirmState({
      isOpen: true,
      title: 'Delete Homework Assignment(s)',
      message: `Are you sure you want to delete ${count} selected homework assignment${count > 1 ? 's' : ''}? This action cannot be undone.`,
      count,
      onConfirm: () => {
        setHomeworkList((prev) => prev.filter((h) => !idsToDelete.has(h.id)));
        setDeleteConfirmState(null);
        showToast(`Deleted ${count} homework assignment${count > 1 ? 's' : ''}.`);
      },
    });
  };

  const handleBulkStatusChangeHomework = (
    selectedHwIds: Set<string>,
    status: CentreStatus
  ) => {
    if (selectedHwIds.size === 0) return;
    const count = selectedHwIds.size;
    setHomeworkList((prev) =>
      prev.map((h) => (selectedHwIds.has(h.id) ? { ...h, status } : h))
    );
    showToast(`Updated ${count} homework assignment(s) to "${status}".`);
  };

  const handleRefreshHomework = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      showToast('Homework database synchronized.');
    }, 500);
  };

  const handleToggleColumn = (key: string) => {
    setColumns((prev) =>
      prev.map((col) => (col.key === key ? { ...col, visible: !col.visible } : col))
    );
  };

  const handleShowAllColumns = () => {
    setColumns((prev) => prev.map((col) => ({ ...col, visible: true })));
  };

  const handleResetDefaultColumns = () => {
    setColumns(DEFAULT_COLUMNS);
  };

  const handleToggleColumnVisibilityAll = () => {
    const anyHidden = columns.some((c) => !c.visible);
    if (anyHidden) {
      handleShowAllColumns();
      showToast('All columns visible.');
    } else {
      setIsColumnsModalOpen(true);
    }
  };

  const selectedFranchiseesList = useMemo(() => {
    return franchisees.filter((f) => selectedIds.has(f.id));
  }, [franchisees, selectedIds]);

  // If switched to Franchisee or Instructor Role, render the dedicated Portal Experience
  if (userRole === 'franchisee' || userRole === 'instructor') {
    return (
      <div className="relative min-h-screen flex flex-col font-sans text-[#333333] antialiased overflow-x-hidden bg-[#edf1f5]">
        {/* Portal Header matching screenshot navbar */}
        <FranchiseeHeader
          currentFranchisee={currentFranchisee}
          allFranchisees={franchisees}
          userRole={userRole}
          currentInstructor={currentInstructor}
          allInstructors={instructors}
          onSwitchToInstructor={handleSwitchToInstructor}
          onSwitchToAdmin={handleSwitchToAdmin}
          onSelectFranchisee={(c) => {
            setCurrentFranchisee(c);
            setUserRole('franchisee');
            showToast(`Switched to ${c.centreName}`);
          }}
          isSidebarCollapsed={isFranchiseeSidebarCollapsed}
          onToggleSidebar={() => setIsFranchiseeSidebarCollapsed(!isFranchiseeSidebarCollapsed)}
          selectedDate={franchiseeSelectedDate}
          onSelectDate={setFranchiseeSelectedDate}
          activeLevelsCount={activeFranchiseeLevels.length}
        />

        {/* Portal Body */}
        <div className="flex-1 flex flex-row">
          {/* Left Sidebar matching screenshot */}
          <FranchiseeSidebar
            currentView={franchiseeView}
            onSelectView={(v) => {
              setFranchiseeView(v);
              if (v === 'levels') {
                setSelectedFranchiseeLevelId(null);
              }
            }}
            isCollapsed={isFranchiseeSidebarCollapsed}
            userRole={userRole}
          />

          {/* Main Content Area */}
          <main className="flex-1 p-4 sm:p-6 overflow-x-hidden bg-[#edf1f5]">
            {franchiseeView === 'dashboard' && (
              <FranchiseeHomescreen
                lessons={lessons}
                userRole={userRole}
                currentInstructor={currentInstructor}
                trainingMaterials={
                  userRole === 'instructor'
                    ? instructorAssignedTrainingMaterials
                    : trainingMaterials
                }
                currentFranchisee={currentFranchisee}
                levels={franchiseeAssignedDashboardLevels}
                blogs={franchiseeBlogs}
                students={franchiseeStudents}
                messages={franchiseeMessages}
                selectedDate={franchiseeSelectedDate}
                onSelectDate={setFranchiseeSelectedDate}
                onToggleStudentActive={handleToggleFranchiseeStudent}
                onNavigateView={(v) => {
                  setFranchiseeView(v);
                  if (v === 'levels') {
                    setSelectedFranchiseeLevelId(null);
                  }
                }}
                onSelectTrainingMaterial={(material) => {
                  setSelectedFranchiseeTrainingMaterialId(material.id);
                  setFranchiseeView('training');
                }}
                onSelectLevel={(levelSummary) => {
                  const matchedLevel = franchiseeAssignedCurriculumLevels.find(
                    (lvl) =>
                      lvl.id === levelSummary.id ||
                      lvl.name.toLowerCase().trim() === levelSummary.title.toLowerCase().trim() ||
                      levelSummary.title.toLowerCase().includes(lvl.name.toLowerCase()) ||
                      lvl.name.toLowerCase().includes(levelSummary.title.toLowerCase())
                  );
                  setSelectedFranchiseeLevelId(matchedLevel ? matchedLevel.id : levelSummary.id);
                  setFranchiseeView('levels');
                }}
              />
            )}

            {franchiseeView === 'about' && (
              <FranchiseeAboutView onBackToDashboard={() => setFranchiseeView('dashboard')} />
            )}

            {franchiseeView === 'levels' && (
              <FranchiseeLevelsView
                levels={franchiseeAssignedCurriculumLevels}
                allLevels={franchiseeAssignedCurriculumLevels}
                lessons={lessons}
                selectedDate={franchiseeSelectedDate}
                onSelectDate={setFranchiseeSelectedDate}
                initialSelectedLevelId={selectedFranchiseeLevelId}
                onBackToDashboard={() => setFranchiseeView('dashboard')}
              />
            )}

            {franchiseeView === 'training' && (
              <FranchiseeTrainingMaterialsView
                trainingMaterials={
                  userRole === 'instructor'
                    ? instructorAssignedTrainingMaterials
                    : trainingMaterials
                }
                currentInstructor={currentInstructor}
                initialSelectedMaterialId={selectedFranchiseeTrainingMaterialId}
                onBackToDashboard={() => {
                  setFranchiseeView('dashboard');
                  setSelectedFranchiseeTrainingMaterialId(null);
                }}
              />
            )}

            {franchiseeView === 'blogs' && (
              <FranchiseeBlogsView
                blogs={franchiseeBlogs}
                onBackToDashboard={() => setFranchiseeView('dashboard')}
              />
            )}

            {franchiseeView === 'instructors' && userRole !== 'instructor' && (
              <FranchiseeInstructorsView
                instructors={instructors.filter(
                  (i) => i.franchiseId === currentFranchisee.id || i.franchiseName === currentFranchisee.centreName
                )}
                availableLevels={franchiseeAssignedCurriculumLevels}
                onUpdateInstructor={(updated) => {
                  setInstructors(prev => prev.map(i => i.id === updated.id ? updated : i));
                }}
                onAddInstructor={(newInst) => {
                  const inst = {
                    ...newInst,
                    franchiseId: currentFranchisee.id,
                    franchiseName: currentFranchisee.centreName,
                    franchiseEmail: currentFranchisee.email,
                  };
                  setInstructors(prev => [...prev, inst]);
                }}
              />
            )}

            {franchiseeView === 'students' && userRole !== 'instructor' && (
              <FranchiseeStudentsView
                students={franchiseeStudents}
                onToggleActive={handleToggleFranchiseeStudent}
                onBackToDashboard={() => setFranchiseeView('dashboard')}
              />
            )}

            {franchiseeView === 'students' && userRole === 'instructor' && (
              <FranchiseeTrainingMaterialsView
                trainingMaterials={
                  userRole === 'instructor'
                    ? instructorAssignedTrainingMaterials
                    : trainingMaterials
                }
                currentInstructor={currentInstructor}
                initialSelectedMaterialId={selectedFranchiseeTrainingMaterialId}
                onBackToDashboard={() => {
                  setFranchiseeView('dashboard');
                  setSelectedFranchiseeTrainingMaterialId(null);
                }}
              />
            )}

            {franchiseeView === 'copyright' && (
              <FranchiseeCopyrightView onBackToDashboard={() => setFranchiseeView('dashboard')} />
            )}

            {franchiseeView === 'terms' && (
              <FranchiseeTermsView onBackToDashboard={() => setFranchiseeView('dashboard')} />
            )}

            {franchiseeView === 'contact' && (
              <FranchiseeContactView
                currentFranchisee={currentFranchisee}
                onBackToDashboard={() => setFranchiseeView('dashboard')}
              />
            )}
          </main>
        </div>

        {/* Floating Notification Toast */}
        {toastMessage && (
          <div className="fixed top-4 right-4 z-50 flex items-center gap-2 bg-[#365341] text-white px-3.5 py-2 rounded-xs shadow-lg text-xs animate-in slide-in-from-top-2 duration-150">
            <Check className="w-4 h-4 text-[#ffd100]" />
            <span>{toastMessage.text}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative min-h-screen flex flex-col font-sans text-[#333333] antialiased overflow-x-hidden">
      {/* Background Image Layer */}
      <div className="fixed inset-0 -z-20 overflow-hidden pointer-events-none">
        <img
          src={schoolDeskBg}
          alt="Classroom Education Background"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
      </div>

      {/* Overlay Filter depending on bgMode */}
      <div
        className={`fixed inset-0 -z-10 transition-colors duration-300 pointer-events-none ${
          bgMode === 'solid'
            ? 'bg-white'
            : bgMode === 'translucent'
            ? 'bg-white/94 backdrop-blur-[2px]'
            : 'bg-black/10'
        }`}
      />

      {/* Top Banner & Header matching screenshot UI with Miss RENNU brand logo */}
      <TopHeader
        bgMode={bgMode}
        onBgModeChange={(m) => setBgMode(m)}
        onSwitchToFranchisee={handleSwitchToFranchisee}
        onSwitchToInstructor={handleSwitchToInstructor}
        allFranchisees={franchisees}
        allInstructors={instructors}
      />

      {/* Main Layout Container */}
      <div className="flex-1 flex flex-row pb-8">
        {/* Left Navigation Sidebar */}
        <Sidebar
          currentView={currentView}
          onSelectView={(v) => {
            setCurrentView(v);
            if (v === 'franchisee') {
              setEditingCentre(null);
            }
            if (v === 'instructor') {
              setEditingInstructor(null);
            }
          }}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        />

        {/* Center / Main Content Area */}
        <main className="flex-1 p-3 sm:p-5 overflow-x-hidden">
          {currentView === 'franchisee' ? (
            <div className="space-y-3">
              {/* Blue Header Title matching exact screenshot */}
              <div className="text-[#004f9e] font-bold text-[16.5px] tracking-tight">
                Listing :: Franchisee Management
              </div>

              {/* Work Area Grid: Left Status Widget + Right Main Table Toolbar & Grid */}
              <div className="flex flex-col lg:flex-row items-start gap-3.5">
                {/* Status Widget on Left */}
                <StatusWidget
                  counts={statusCounts}
                  currentStatusFilter={statusFilter}
                  onFilterStatus={(s) => {
                    setStatusFilter(s);
                    setCurrentPage(1);
                  }}
                />

                {/* Right Work Container (Action Toolbar + Table + Pagination) */}
                <div className="flex-1 w-full space-y-2.5 min-w-0">
                  {/* Action Toolbar */}
                  <ActionToolbar
                    selectedCount={selectedIds.size}
                    onAddNew={() => {
                      setEditingCentre(null);
                      setCurrentView('add-franchisee');
                    }}
                    onBulkDelete={handleBulkDelete}
                    onBulkStatusChange={handleBulkStatusChange}
                    onOpenColumnsModal={() => setIsColumnsModalOpen(true)}
                    onOpenExportModal={() => setIsExportModalOpen(true)}
                    onRefresh={handleRefresh}
                    searchOpen={searchOpen}
                    onToggleSearch={() => setSearchOpen(!searchOpen)}
                    searchQuery={searchQuery}
                    onSearchChange={(q) => {
                      setSearchQuery(q);
                      setCurrentPage(1);
                    }}
                    searchField={searchField}
                    onSearchFieldChange={(f) => setSearchField(f)}
                    onResetFilters={() => {
                      setSearchQuery('');
                      setStatusFilter('All');
                      setCurrentPage(1);
                    }}
                    onToggleColumnVisibilityAll={handleToggleColumnVisibilityAll}
                  />

                  {/* Active Filter Badge indicator if filtered */}
                  {(statusFilter !== 'All' || searchQuery) && (
                    <div className="flex items-center gap-2 text-xs bg-blue-50 border border-blue-200 text-[#0054a6] px-2.5 py-1 rounded-xs">
                      <span>Filtering by:</span>
                      {statusFilter !== 'All' && (
                        <span className="font-semibold bg-white px-1.5 py-0.5 border border-blue-300 rounded-xs">
                          Status = {statusFilter}
                        </span>
                      )}
                      {searchQuery && (
                        <span className="font-semibold bg-white px-1.5 py-0.5 border border-blue-300 rounded-xs">
                          {searchField}: "{searchQuery}"
                        </span>
                      )}
                      <button
                        onClick={() => {
                          setStatusFilter('All');
                          setSearchQuery('');
                        }}
                        className="ml-auto underline text-xs font-semibold hover:text-blue-800"
                      >
                        Clear All
                      </button>
                    </div>
                  )}

                  {/* Franchisee Data Table */}
                  <FranchiseeTable
                    franchisees={paginatedFranchisees}
                    columns={columns}
                    selectedIds={selectedIds}
                    onToggleSelectAll={handleToggleSelectAll}
                    onToggleSelectRow={handleToggleSelectRow}
                    sortField={sortField}
                    sortDirection={sortDirection}
                    onSort={handleSort}
                    onEditCentre={(centre) => {
                      setEditingCentre(centre);
                      setCurrentView('edit-franchisee');
                    }}
                  />

                  {/* Pagination Controls */}
                  <Pagination
                    totalItems={filteredFranchisees.length}
                    currentPage={currentPage}
                    itemsPerPage={itemsPerPage}
                    onPageChange={(p) => setCurrentPage(p)}
                    onItemsPerPageChange={(size) => setItemsPerPage(size)}
                  />
                </div>
              </div>
            </div>
          ) : currentView === 'add-franchisee' ? (
            <AddFranchiseeView
              onSave={handleSaveNewCentre}
              onCancel={() => setCurrentView('franchisee')}
              availableLevels={allLevelNames}
            />
          ) : currentView === 'edit-franchisee' && editingCentre ? (
            <UpdateFranchiseeView
              centre={editingCentre}
              onUpdate={handleUpdateCentre}
              onDelete={handleDeleteCentre}
              onCancel={() => setCurrentView('franchisee')}
              availableLevels={allLevelNames}
            />
          ) : currentView === 'instructor' ? (
            <InstructorListingView
              instructors={instructors}
              onAddNew={() => {
                setEditingInstructor(null);
                setCurrentView('add-instructor');
              }}
              onEditInstructor={(inst) => {
                setEditingInstructor(inst);
                setCurrentView('edit-instructor');
              }}
              onViewAsInstructor={handleSwitchToInstructor}
              onBulkDelete={handleBulkDeleteInstructors}
              onBulkStatusChange={handleBulkStatusChangeInstructors}
              onRefresh={handleRefreshInstructors}
            />
          ) : currentView === 'add-instructor' ? (
            <AddInstructorView
              franchisees={franchisees}
              onSave={handleSaveNewInstructor}
              onCancel={() => setCurrentView('instructor')}
              availableLevels={allLevelNames}
            />
          ) : currentView === 'edit-instructor' && editingInstructor ? (
            <UpdateInstructorView
              instructor={editingInstructor}
              franchisees={franchisees}
              onUpdate={handleUpdateInstructor}
              onDelete={handleDeleteInstructor}
              onCancel={() => setCurrentView('instructor')}
              availableLevels={allLevelNames}
            />
          ) : currentView === 'parents' ? (
            <ParentsManagementView />
          ) : currentView === 'history' ? (
            <LoginHistoryView />
          ) : currentView === 'class' || currentView === 'class-listing' ? (
            <LevelListingView
              levels={levels}
              onSaveClass={handleSaveClass}
              onBulkDelete={handleBulkDeleteClasses}
              onBulkStatusChange={handleBulkStatusChangeClasses}
              onRefresh={handleRefreshClasses}
            />
          ) : currentView === 'level' || currentView === 'level-listing' ? (
            <LevelListingView
              levels={levels}
              onSaveLevel={handleSaveLevel}
              onBulkDelete={handleBulkDeleteLevels}
              onBulkStatusChange={handleBulkStatusChangeLevels}
              onRefresh={handleRefreshLevels}
              onViewLessons={handleViewLessonsForLevel}
            />
          ) : currentView === 'subject' || currentView === 'subject-listing' ? (
            <SubjectListingView
              subjects={subjects}
              levels={levels}
              onSaveSubject={handleSaveSubject}
              onBulkDelete={handleBulkDeleteSubjects}
              onBulkStatusChange={handleBulkStatusChangeSubjects}
              onRefresh={handleRefreshSubjects}
            />
          ) : currentView === 'topic' || currentView === 'topic-listing' ? (
            <TopicListingView
              topics={topics}
              levels={levels}
              subjects={subjects}
              levels={levels}
              onAddNew={() => {
                setEditingTopic(null);
                setCurrentView('add-topic');
              }}
              onEditTopic={(topic) => {
                setEditingTopic(topic);
                setCurrentView('edit-topic');
              }}
              onBulkDelete={handleBulkDeleteTopics}
              onBulkStatusChange={handleBulkStatusChangeTopics}
              onRefresh={handleRefreshTopics}
            />
          ) : currentView === 'add-topic' ? (
            <AddEditTopicView
              isEdit={false}
              levels={levels}
              subjects={subjects}
              levels={levels}
              onSave={(data, action) => handleSaveTopic(data, action)}
              onCancel={() => setCurrentView('topic-listing')}
            />
          ) : currentView === 'edit-topic' && editingTopic ? (
            <AddEditTopicView
              isEdit={true}
              topic={editingTopic}
              levels={levels}
              subjects={subjects}
              levels={levels}
              onSave={(data, action) => handleSaveTopic(data, action, editingTopic.id)}
              onCancel={() => setCurrentView('topic-listing')}
            />
          ) : currentView === 'lesson' || currentView === 'lesson-listing' ? (
            <LessonListingView
              lessons={lessons}
              levelFilterName={lessonLevelFilter}
              onClearLevelFilter={() => setLessonLevelFilter(null)}
              onAddNew={() => {
                setEditingLesson(null);
                setCurrentView('add-lesson');
              }}
              onEditLesson={(lesson) => {
                setEditingLesson(lesson);
                setCurrentView('edit-lesson');
              }}
              onBulkDelete={handleBulkDeleteLessons}
              onBulkStatusChange={handleBulkStatusChangeLessons}
              onRefresh={handleRefreshLessons}
            />
          ) : currentView === 'add-lesson' ? (
            <AddEditLessonView
              isEdit={false}
              levels={levels}
              subjects={subjects}
              levels={levels}
              topics={topics}
              onSave={(data, action) => handleSaveLesson(data, action)}
              onCancel={() => setCurrentView('lesson-listing')}
            />
          ) : currentView === 'edit-lesson' && editingLesson ? (
            <AddEditLessonView
              isEdit={true}
              lesson={editingLesson}
              levels={levels}
              subjects={subjects}
              levels={levels}
              topics={topics}
              onSave={(data, action) => handleSaveLesson(data, action, editingLesson.id)}
              onCancel={() => setCurrentView('lesson-listing')}
            />
          ) : currentView === 'training-material' ||
            currentView === 'training-materials' ||
            currentView === 'training-material-listing' ? (
            <TrainingMaterialListingView
              trainingMaterials={trainingMaterials}
              levels={levels}
              levelFilterName={trainingMaterialLevelFilter}
              onClearLevelFilter={() => setTrainingMaterialLevelFilter(null)}
              onAddNew={() => {
                setEditingTrainingMaterial(null);
                setCurrentView('add-training-material');
              }}
              onEditTrainingMaterial={(material) => {
                setEditingTrainingMaterial(material);
                setCurrentView('edit-training-material');
              }}
              onBulkDelete={handleBulkDeleteTrainingMaterials}
              onBulkStatusChange={handleBulkStatusChangeTrainingMaterials}
              onRefresh={handleRefreshTrainingMaterials}
            />
          ) : currentView === 'add-training-material' ? (
            <AddEditTrainingMaterialView
              trainingMaterial={null}
              levels={levels}
              subjects={subjects}
              levels={levels}
              topics={topics}
              onSave={(data, action) => handleSaveTrainingMaterial(data, action)}
              onCancel={() => setCurrentView('training-material-listing')}
            />
          ) : currentView === 'edit-training-material' && editingTrainingMaterial ? (
            <AddEditTrainingMaterialView
              trainingMaterial={editingTrainingMaterial}
              levels={levels}
              subjects={subjects}
              levels={levels}
              topics={topics}
              onSave={(data, action) =>
                handleSaveTrainingMaterial(data, action, editingTrainingMaterial.id)
              }
              onCancel={() => setCurrentView('training-material-listing')}
            />
          ) : currentView === 'homework' || currentView === 'homework-listing' ? (
            <HomeworkListingView
              homeworkList={homeworkList}
              levels={levels}
              subjects={subjects}
              levels={levels}
              topics={topics}
              lessons={lessons}
              onAddNew={() => {
                setEditingHomework(null);
                setCurrentView('add-homework');
              }}
              onEditHomework={(hw) => {
                setEditingHomework(hw);
                setCurrentView('edit-homework');
              }}
              onBulkDelete={handleBulkDeleteHomework}
              onBulkStatusChange={handleBulkStatusChangeHomework}
              onRefresh={handleRefreshHomework}
            />
          ) : currentView === 'add-homework' ? (
            <AddEditHomeworkView
              isEdit={false}
              levels={levels}
              subjects={subjects}
              levels={levels}
              topics={topics}
              lessons={lessons}
              onSave={(data, action) => handleSaveHomework(data, action)}
              onCancel={() => setCurrentView('homework-listing')}
            />
          ) : currentView === 'edit-homework' && editingHomework ? (
            <AddEditHomeworkView
              isEdit={true}
              homework={editingHomework}
              levels={levels}
              subjects={subjects}
              levels={levels}
              topics={topics}
              lessons={lessons}
              onSave={(data, action) => handleSaveHomework(data, action, editingHomework.id)}
              onCancel={() => setCurrentView('homework-listing')}
            />
          ) : (
            <GeneralPageView
              viewId={currentView}
              onNavigateToFranchisee={() => setCurrentView('franchisee')}
            />
          )}
        </main>
      </div>

      {/* Floating Notification Toast */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 bg-[#0054a6] text-white px-3.5 py-2 rounded-xs shadow-lg text-xs animate-in slide-in-from-top-2 duration-150">
          <Check className="w-4 h-4 text-green-300" />
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Modals for column configuration & data export */}
      <ColumnVisibilityModal
        isOpen={isColumnsModalOpen}
        onClose={() => setIsColumnsModalOpen(false)}
        columns={columns}
        onToggleColumn={handleToggleColumn}
        onShowAll={handleShowAllColumns}
        onResetDefaults={handleResetDefaultColumns}
      />

      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        franchisees={filteredFranchisees}
        selectedFranchisees={selectedFranchiseesList}
      />

      {deleteConfirmState && (
        <DeleteConfirmModal
          isOpen={deleteConfirmState.isOpen}
          title={deleteConfirmState.title}
          message={deleteConfirmState.message}
          itemCount={deleteConfirmState.count}
          onConfirm={deleteConfirmState.onConfirm}
          onCancel={() => setDeleteConfirmState(null)}
        />
      )}

      {/* Fixed Bottom Footer Bar */}
      <FooterBar onSync={handleRefresh} isSyncing={isSyncing} />
    </div>
  );
}
