import React, { useState } from 'react';
import {
  Home,
  Users,
  Building2,
  GraduationCap,
  UserCheck,
  History,
  Presentation,
  BookOpen,
  FileText,
  MessageSquare,
  Wrench,
  Settings,
  FolderArchive,
  ChevronRight,
  ChevronDown,
  Menu,
} from 'lucide-react';

interface SidebarProps {
  currentView: string;
  onSelectView: (view: string) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onSelectView,
  isCollapsed,
  onToggleCollapse,
}) => {
  const [usersExpanded, setUsersExpanded] = useState(true);
  const [classExpanded, setClassExpanded] = useState(true);
  const [topicLessonExpanded, setTopicLessonExpanded] = useState(true);

  const isClassActive = [
    'class',
    'class-listing',
    'level',
    'level-listing',
    'subject',
    'subject-listing',
    'homework',
    'homework-listing',
    'add-homework',
    'edit-homework',
  ].includes(currentView);

  const isTopicLessonActive = [
    'topic',
    'topic-listing',
    'add-topic',
    'edit-topic',
    'lesson',
    'lesson-listing',
    'add-lesson',
    'edit-lesson',
    'training-material',
    'training-materials',
    'add-training-material',
    'edit-training-material',
  ].includes(currentView);

  return (
    <aside
      className={`${
        isCollapsed ? 'w-14' : 'w-[230px]'
      } transition-all duration-200 ease-in-out shrink-0 bg-[#f0f2f5] border-r border-[#d2d8df] select-none flex flex-col min-h-[calc(100vh-2rem)] text-[#333333]`}
    >
      {/* Top Navigation Header */}
      <div className="h-10 px-3 bg-[#e8ecf1] border-b border-[#d2d8df] flex items-center justify-between">
        {!isCollapsed && (
          <span className="font-semibold text-[14px] text-[#2c3e50] tracking-wide">
            Navigation
          </span>
        )}
        <button
          onClick={onToggleCollapse}
          className="p-1 rounded bg-[#7e90a3] hover:bg-[#6c7d91] text-white transition-colors ml-auto shadow-xs"
          title={isCollapsed ? 'Expand Navigation' : 'Collapse Navigation'}
        >
          <Menu className="w-4 h-4" />
        </button>
      </div>

      {/* Nav Items List */}
      <div className="py-1 text-[13px] flex-1 overflow-y-auto">
        {/* Home */}
        <button
          onClick={() => onSelectView('home')}
          className={`w-full flex items-center justify-between px-3 py-2 text-left hover:bg-[#e2e7ec] transition-colors border-b border-[#e5e9ee] ${
            currentView === 'home' ? 'bg-[#dde4eb] font-semibold text-[#0054a6]' : 'text-[#333]'
          }`}
          title="Home"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Home className="w-4 h-4 text-[#526377] shrink-0" />
            {!isCollapsed && <span className="truncate">Home</span>}
          </div>
          {!isCollapsed && <ChevronRight className="w-3.5 h-3.5 text-[#8c9ba5] shrink-0" />}
        </button>

        {/* Users Section (Parent with Children) */}
        <div className="border-b border-[#e5e9ee]">
          <button
            onClick={() => setUsersExpanded(!usersExpanded)}
            className={`w-full flex items-center justify-between px-3 py-2 text-left hover:bg-[#e2e7ec] transition-colors ${
              usersExpanded ? 'bg-[#e5ecf3] font-medium text-[#004f9e]' : 'text-[#333]'
            }`}
            title="Users"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Users className="w-4 h-4 text-[#0054a6] shrink-0" />
              {!isCollapsed && <span className="truncate">Users</span>}
            </div>
            {!isCollapsed &&
              (usersExpanded ? (
                <ChevronDown className="w-3.5 h-3.5 text-[#0054a6] shrink-0" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-[#8c9ba5] shrink-0" />
              ))}
          </button>

          {/* Sub-items for Users */}
          {usersExpanded && !isCollapsed && (
            <div className="bg-[#f7f9fa] border-t border-[#e2e7ec] text-[12.5px]">
              {/* Franchisee Management */}
              <button
                onClick={() => onSelectView('franchisee')}
                className={`w-full flex items-center gap-2.5 pl-6 pr-3 py-2 text-left hover:bg-[#e2e8f0] transition-colors border-b border-[#eef2f5] ${
                  currentView === 'franchisee' ||
                  currentView === 'add-franchisee' ||
                  currentView === 'edit-franchisee'
                    ? 'text-[#0054a6] font-semibold bg-[#e8f0f8] border-l-3 border-l-[#0054a6]'
                    : 'text-[#444]'
                }`}
              >
                <Building2 className="w-3.5 h-3.5 text-[#0054a6] shrink-0" />
                <span className="truncate underline decoration-1 underline-offset-2">
                  Franchisee Management
                </span>
              </button>

              {/* Instructor Management */}
              <button
                onClick={() => onSelectView('instructor')}
                className={`w-full flex items-center gap-2.5 pl-6 pr-3 py-2 text-left hover:bg-[#e2e8f0] transition-colors border-b border-[#eef2f5] ${
                  currentView === 'instructor' ||
                  currentView === 'add-instructor' ||
                  currentView === 'edit-instructor'
                    ? 'text-[#0054a6] font-semibold bg-[#e8f0f8] border-l-3 border-l-[#0054a6]'
                    : 'text-[#444]'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5 text-[#0054a6] shrink-0" />
                <span className="truncate underline decoration-1 underline-offset-2">
                  Instructor Management
                </span>
              </button>

              {/* Parents Management */}
              <button
                onClick={() => onSelectView('parents')}
                className={`w-full flex items-center gap-2.5 pl-6 pr-3 py-2 text-left hover:bg-[#e2e8f0] transition-colors border-b border-[#eef2f5] ${
                  currentView === 'parents'
                    ? 'text-[#0054a6] font-semibold bg-[#e8f0f8] border-l-3 border-l-[#0054a6]'
                    : 'text-[#555]'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5 text-[#6c7d91] shrink-0" />
                <span className="truncate">Parents Management</span>
              </button>

              {/* Front Login History */}
              <button
                onClick={() => onSelectView('history')}
                className={`w-full flex items-center gap-2.5 pl-6 pr-3 py-2 text-left hover:bg-[#e2e8f0] transition-colors ${
                  currentView === 'history'
                    ? 'text-[#0054a6] font-semibold bg-[#e8f0f8] border-l-3 border-l-[#0054a6]'
                    : 'text-[#555]'
                }`}
              >
                <History className="w-3.5 h-3.5 text-[#6c7d91] shrink-0" />
                <span className="truncate">Front Login History</span>
              </button>
            </div>
          )}
        </div>

        {/* Level Section (Level, Legacy Level, Subject) */}
        <div className="border-b border-[#e5e9ee]">
          <button
            onClick={() => setClassExpanded(!classExpanded)}
            className={`w-full flex items-center justify-between px-3 py-2 text-left hover:bg-[#e2e7ec] transition-colors ${
              isClassActive ? 'bg-[#e5ecf3] font-medium text-[#004f9e]' : 'text-[#333]'
            }`}
            title="Level Module"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Presentation className="w-4 h-4 text-[#0054a6] shrink-0" />
              {!isCollapsed && <span className="truncate">Level</span>}
            </div>
            {!isCollapsed &&
              (classExpanded ? (
                <ChevronDown className="w-3.5 h-3.5 text-[#0054a6] shrink-0" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-[#8c9ba5] shrink-0" />
              ))}
          </button>

          {/* Sub-items for Level */}
          {classExpanded && !isCollapsed && (
            <div className="bg-[#f7f9fa] border-t border-[#e2e7ec] text-[12.5px]">
              {/* Level (Active Class Module renamed to Level) */}
              <button
                onClick={() => onSelectView('class-listing')}
                className={`w-full flex items-center gap-2.5 pl-7 pr-3 py-2 text-left hover:bg-[#e2e8f0] transition-colors border-b border-[#eef2f5] ${
                  currentView === 'class' || currentView === 'class-listing'
                    ? 'text-[#0054a6] font-semibold bg-[#e8f0f8] border-l-3 border-l-[#0054a6]'
                    : 'text-[#444]'
                }`}
              >
                <span className="truncate">Level</span>
              </button>

              {/* Subject */}
              <button
                onClick={() => onSelectView('subject-listing')}
                className={`w-full flex items-center gap-2.5 pl-7 pr-3 py-2 text-left hover:bg-[#e2e8f0] transition-colors border-b border-[#eef2f5] ${
                  currentView === 'subject' || currentView === 'subject-listing'
                    ? 'text-[#0054a6] font-semibold bg-[#e8f0f8] border-l-3 border-l-[#0054a6]'
                    : 'text-[#444]'
                }`}
              >
                <span className="truncate">Subject</span>
              </button>

              {/* Level (Legacy / Archived Module - Retrievable) */}
              {/* 
              <button
                onClick={() => onSelectView('level-listing')}
                className={`w-full flex items-center justify-between pl-7 pr-3 py-2 text-left hover:bg-[#e2e8f0] transition-colors ${
                  currentView === 'level' || currentView === 'level-listing'
                    ? 'text-[#0054a6] font-semibold bg-[#e8f0f8] border-l-3 border-l-[#0054a6]'
                    : 'text-[#777]'
                }`}
              >
                <span className="truncate">Level (Legacy)</span>
                <span className="text-[10px] bg-gray-200 text-gray-600 px-1.5 py-0.5 rounded">Archived</span>
              </button>
              */}

              {/* Homework */}
              <button
                onClick={() => onSelectView('homework-listing')}
                className={`w-full flex items-center gap-2.5 pl-7 pr-3 py-2 text-left hover:bg-[#e2e8f0] transition-colors ${
                  currentView === 'homework' ||
                  currentView === 'homework-listing' ||
                  currentView === 'add-homework' ||
                  currentView === 'edit-homework'
                    ? 'text-[#0054a6] font-semibold bg-[#e8f0f8] border-l-3 border-l-[#0054a6]'
                    : 'text-[#444]'
                }`}
              >
                <span className="truncate">Homework</span>
              </button>
            </div>
          )}
        </div>

        {/* Topic & Lesson Section (Topic, Lesson, Homework) */}
        <div className="border-b border-[#e5e9ee]">
          <button
            onClick={() => setTopicLessonExpanded(!topicLessonExpanded)}
            className={`w-full flex items-center justify-between px-3 py-2 text-left hover:bg-[#e2e7ec] transition-colors ${
              isTopicLessonActive ? 'bg-[#e5ecf3] font-medium text-[#004f9e]' : 'text-[#333]'
            }`}
            title="Topic & Lesson Module"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <BookOpen className="w-4 h-4 text-[#0054a6] shrink-0" />
              {!isCollapsed && <span className="truncate">Topic & Lesson</span>}
            </div>
            {!isCollapsed &&
              (topicLessonExpanded ? (
                <ChevronDown className="w-3.5 h-3.5 text-[#0054a6] shrink-0" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-[#8c9ba5] shrink-0" />
              ))}
          </button>

          {/* Sub-items for Topic & Lesson */}
          {topicLessonExpanded && !isCollapsed && (
            <div className="bg-[#f7f9fa] border-t border-[#e2e7ec] text-[12.5px]">
              {/* Topic */}
              <button
                onClick={() => onSelectView('topic-listing')}
                className={`w-full flex items-center gap-2.5 pl-7 pr-3 py-2 text-left hover:bg-[#e2e8f0] transition-colors border-b border-[#eef2f5] ${
                  currentView === 'topic' ||
                  currentView === 'topic-listing' ||
                  currentView === 'add-topic' ||
                  currentView === 'edit-topic'
                    ? 'text-[#0054a6] font-semibold bg-[#e8f0f8] border-l-3 border-l-[#0054a6]'
                    : 'text-[#444]'
                }`}
              >
                <span className="truncate">Topic</span>
              </button>

              {/* Lesson */}
              <button
                onClick={() => onSelectView('lesson-listing')}
                className={`w-full flex items-center gap-2.5 pl-7 pr-3 py-2 text-left hover:bg-[#e2e8f0] transition-colors border-b border-[#eef2f5] ${
                  currentView === 'lesson' ||
                  currentView === 'lesson-listing' ||
                  currentView === 'add-lesson' ||
                  currentView === 'edit-lesson'
                    ? 'text-[#0054a6] font-semibold bg-[#e8f0f8] border-l-3 border-l-[#0054a6]'
                    : 'text-[#444]'
                }`}
              >
                <span className="truncate">Lesson</span>
              </button>

              {/* Training Material */}
              <button
                onClick={() => onSelectView('training-material-listing')}
                className={`w-full flex items-center gap-2.5 pl-7 pr-3 py-2 text-left hover:bg-[#e2e8f0] transition-colors ${
                  currentView === 'training-material' ||
                  currentView === 'training-materials' ||
                  currentView === 'training-material-listing' ||
                  currentView === 'add-training-material' ||
                  currentView === 'edit-training-material'
                    ? 'text-[#0054a6] font-semibold bg-[#e8f0f8] border-l-3 border-l-[#0054a6]'
                    : 'text-[#444]'
                }`}
              >
                <span className="truncate">Training Material</span>
              </button>
            </div>
          )}
        </div>

        {/* Blog */}
        <button
          onClick={() => onSelectView('blog')}
          className={`w-full flex items-center justify-between px-3 py-2 text-left hover:bg-[#e2e7ec] transition-colors border-b border-[#e5e9ee] ${
            currentView === 'blog' ? 'bg-[#dde4eb] font-semibold text-[#0054a6]' : 'text-[#333]'
          }`}
          title="Blog"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <FileText className="w-4 h-4 text-[#526377] shrink-0" />
            {!isCollapsed && <span className="truncate">Blog</span>}
          </div>
          {!isCollapsed && <ChevronRight className="w-3.5 h-3.5 text-[#8c9ba5] shrink-0" />}
        </button>

        {/* Message Board */}
        <button
          onClick={() => onSelectView('message')}
          className={`w-full flex items-center justify-between px-3 py-2 text-left hover:bg-[#e2e7ec] transition-colors border-b border-[#e5e9ee] ${
            currentView === 'message' ? 'bg-[#dde4eb] font-semibold text-[#0054a6]' : 'text-[#333]'
          }`}
          title="Message Board"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <MessageSquare className="w-4 h-4 text-[#526377] shrink-0" />
            {!isCollapsed && <span className="truncate">Message Board</span>}
          </div>
          {!isCollapsed && <ChevronRight className="w-3.5 h-3.5 text-[#8c9ba5] shrink-0" />}
        </button>

        {/* Tools */}
        <button
          onClick={() => onSelectView('tools')}
          className={`w-full flex items-center justify-between px-3 py-2 text-left hover:bg-[#e2e7ec] transition-colors border-b border-[#e5e9ee] ${
            currentView === 'tools' ? 'bg-[#dde4eb] font-semibold text-[#0054a6]' : 'text-[#333]'
          }`}
          title="Tools"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Wrench className="w-4 h-4 text-[#526377] shrink-0" />
            {!isCollapsed && <span className="truncate">Tools</span>}
          </div>
          {!isCollapsed && <ChevronRight className="w-3.5 h-3.5 text-[#8c9ba5] shrink-0" />}
        </button>

        {/* Settings */}
        <button
          onClick={() => onSelectView('settings')}
          className={`w-full flex items-center justify-between px-3 py-2 text-left hover:bg-[#e2e7ec] transition-colors border-b border-[#e5e9ee] ${
            currentView === 'settings' ? 'bg-[#dde4eb] font-semibold text-[#0054a6]' : 'text-[#333]'
          }`}
          title="Settings"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Settings className="w-4 h-4 text-[#526377] shrink-0" />
            {!isCollapsed && <span className="truncate">Settings</span>}
          </div>
          {!isCollapsed && <ChevronRight className="w-3.5 h-3.5 text-[#8c9ba5] shrink-0" />}
        </button>

        {/* Resources */}
        <button
          onClick={() => onSelectView('resources')}
          className={`w-full flex items-center justify-between px-3 py-2 text-left hover:bg-[#e2e7ec] transition-colors border-b border-[#e5e9ee] ${
            currentView === 'resources' ? 'bg-[#dde4eb] font-semibold text-[#0054a6]' : 'text-[#333]'
          }`}
          title="Resources"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <FolderArchive className="w-4 h-4 text-[#526377] shrink-0" />
            {!isCollapsed && <span className="truncate">Resources</span>}
          </div>
          {!isCollapsed && <ChevronRight className="w-3.5 h-3.5 text-[#8c9ba5] shrink-0" />}
        </button>
      </div>
    </aside>
  );
};

