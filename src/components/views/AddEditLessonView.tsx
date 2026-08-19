import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeftCircle,
  Save,
  Undo,
  Plus,
  HelpCircle,
  X,
  FileArchive,
  Music,
  FileQuestion,
} from 'lucide-react';
import {
  LessonItem,
  LevelItem,
  SubjectItem,
  TopicItem,
  CentreStatus,
} from '../../types';
import { MultiSelectDropdown, DropdownOption } from '../common/MultiSelectDropdown';
import { ALL_MONTHS } from '../../data/mockClassData';

interface AddEditLessonViewProps {
  lesson?: LessonItem | null;
  levels: LevelItem[];
  subjects: SubjectItem[];
  topics: TopicItem[];
  onSave: (
    lessonData: {
      name: string;
      levelIds: string[];
      levelNames: string[];
      subjectIds: string[];
      subjectNames: string[];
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
  ) => void;
  onCancel: () => void;
}

export const AddEditLessonView: React.FC<AddEditLessonViewProps> = ({
  lesson,
  levels,
  subjects,
  topics,
  onSave,
  onCancel,
}) => {
  const [activeTab, setActiveTab] = useState<'main' | 'worksheets'>('main');

  // Form Fields
  const [name, setName] = useState('');
  const [selectedClassIds, setSelectedClassIds] = useState<string[]>([]);
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<string[]>([]);
  const [selectedTopicIds, setSelectedTopicIds] = useState<string[]>([]);
  const [selectedMonths, setSelectedMonths] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [videoUrl1, setVideoUrl1] = useState('');
  const [videoUrl2, setVideoUrl2] = useState('');
  const [audioFileName, setAudioFileName] = useState('');
  const [htmlZip1Name, setHtmlZip1Name] = useState('');
  const [htmlZip2Name, setHtmlZip2Name] = useState('');
  const [status, setStatus] = useState<CentreStatus>('Active');
  const [actionAfter, setActionAfter] = useState<'Next' | 'List' | 'Stay'>('Stay');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Hidden file inputs
  const audioInputRef = useRef<HTMLInputElement>(null);
  const zip1InputRef = useRef<HTMLInputElement>(null);
  const zip2InputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (lesson) {
      setName(lesson.name);
      setSelectedClassIds(lesson.levelIds || []);
      setSelectedSubjectIds(lesson.subjectIds || []);
      setSelectedTopicIds(lesson.topicIds || []);
      setSelectedMonths(lesson.monthsSelected || (lesson.levelNames && lesson.levelNames.length > 0 ? lesson.levelNames : ['August']));
      setDescription(lesson.description || '');
      setVideoUrl1(lesson.videoUrl1 || '');
      setVideoUrl2(lesson.videoUrl2 || '');
      setAudioFileName(lesson.audioFileName || '');
      setHtmlZip1Name(lesson.htmlZip1Name || '');
      setHtmlZip2Name(lesson.htmlZip2Name || '');
      setStatus(lesson.status);
      setErrors({});
    } else {
      setName('');
      setSelectedClassIds([]);
      setSelectedSubjectIds([]);
      setSelectedTopicIds([]);
      setSelectedMonths(['August']);
      setDescription('');
      setVideoUrl1('');
      setVideoUrl2('');
      setAudioFileName('');
      setHtmlZip1Name('');
      setHtmlZip2Name('');
      setStatus('Active');
      setActionAfter('Stay');
      setErrors({});
    }
  }, [lesson, levels, subjects, topics]);

  const classOptions: DropdownOption[] = levels.map((c) => ({
    id: c.id,
    label: c.name,
  }));

  const subjectOptions: DropdownOption[] = subjects.map((s) => ({
    id: s.id,
    label: s.name,
    sublabel: s.levelName,
  }));

  const topicOptions: DropdownOption[] = topics.map((t) => ({
    id: t.id,
    label: t.name,
    sublabel: t.subjectName,
  }));

  const monthOptions: DropdownOption[] = ALL_MONTHS.map((m) => ({
    id: m,
    label: m,
  }));

  const handleAudioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setAudioFileName(e.target.files[0].name);
    }
  };

  const handleZip1Change = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setHtmlZip1Name(e.target.files[0].name);
    }
  };

  const handleZip2Change = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setHtmlZip2Name(e.target.files[0].name);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'Please enter a lesson name.';
    }
    if (selectedClassIds.length === 0) {
      newErrors.levelIds = 'Please select level.';
    }
    if (selectedSubjectIds.length === 0) {
      newErrors.subjectIds = 'Please select subject.';
    }
    if (selectedTopicIds.length === 0) {
      newErrors.topicIds = 'Please select topic.';
    }
    if (selectedMonths.length === 0) {
      newErrors.months = 'Please select at least one month.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const levelNames = levels
      .filter((l) => selectedClassIds.includes(l.id))
      .map((l) => l.name);

    const subjectNames = subjects
      .filter((s) => selectedSubjectIds.includes(s.id))
      .map((s) => s.name);

    const topicNames = topics
      .filter((t) => selectedTopicIds.includes(t.id))
      .map((t) => t.name);

    onSave(
      {
        name: name.trim(),
        levelIds: selectedClassIds,
        levelNames,
        subjectIds: selectedSubjectIds,
        subjectNames,
        topicIds: selectedTopicIds,
        topicNames,
        monthsSelected: selectedMonths,
        description: description.trim(),
        videoUrl1: videoUrl1.trim(),
        videoUrl2: videoUrl2.trim(),
        audioFileName,
        htmlZip1Name,
        htmlZip2Name,
        status,
      },
      actionAfter,
      lesson?.id
    );
  };

  return (
    <div className="space-y-3 animate-in fade-in duration-150 max-w-6xl">
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-[#dbe1e8] pb-2">
        <h2 className="text-[#004f9e] font-bold text-[17px]">
          {lesson ? 'Update :: Lessons' : 'Add :: Lessons'}
        </h2>
        <button
          onClick={onCancel}
          className="text-[#64748b] hover:text-[#0054a6] transition-colors p-1 cursor-pointer"
          title="Back to Lessons List"
        >
          <ArrowLeftCircle className="w-5 h-5" />
        </button>
      </div>

      {/* Tabs Header */}
      <div className="flex border-b border-[#ced4da] bg-[#f8fafc] text-[13px] font-medium">
        <button
          type="button"
          onClick={() => setActiveTab('main')}
          className={`px-4 py-2 border-b-2 transition-colors cursor-pointer ${
            activeTab === 'main'
              ? 'border-[#0054a6] text-[#0054a6] bg-white font-semibold'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          {lesson ? 'Update Lessons' : 'Add Lessons'}
        </button>
        <button
          type="button"
          disabled={!lesson}
          onClick={() => lesson && setActiveTab('worksheets')}
          className={`px-4 py-2 border-b-2 transition-colors ${
            activeTab === 'worksheets'
              ? 'border-[#0054a6] text-[#0054a6] bg-white font-semibold'
              : !lesson
              ? 'border-transparent text-gray-400 cursor-not-allowed opacity-60'
              : 'border-transparent text-gray-600 hover:text-gray-900 cursor-pointer'
          }`}
          title={!lesson ? 'Available after saving lesson details' : 'Lesson Worksheets'}
        >
          Lesson Worksheets
        </button>
      </div>

      {/* Tab 1: Form Content */}
      {activeTab === 'main' ? (
        <div className="bg-white border border-[#ced4da] rounded-xs shadow-2xs p-5">
          <form onSubmit={handleSubmit} className="space-y-3.5 text-[13px]">
            {/* Lesson Name */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-start">
              <label className="md:col-span-3 text-[#334155] font-medium pt-1.5">
                Lesson <span className="text-red-500">*</span>
              </label>
              <div className="md:col-span-9">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) {
                      setErrors((prev) => ({ ...prev, name: '' }));
                    }
                  }}
                  placeholder="e.g. Lesson 1: Introduction to Frame and Beads"
                  className={`w-full bg-white border ${
                    errors.name ? 'border-red-500 ring-1 ring-red-400' : 'border-[#ced4da]'
                  } px-3 py-1.5 rounded-xs text-[13px] focus:outline-hidden focus:ring-1 focus:ring-[#0054a6]`}
                  autoFocus
                />
                {errors.name && (
                  <span className="text-red-500 text-xs mt-1 block font-normal">
                    {errors.name}
                  </span>
                )}
              </div>
            </div>

            {/* Level (Multi-select, formerly Class) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-start">
              <label className="md:col-span-3 text-[#334155] font-medium pt-1.5">
                Level <span className="text-red-500">*</span>
              </label>
              <div className="md:col-span-9">
                <MultiSelectDropdown
                  options={classOptions}
                  selectedIds={selectedClassIds}
                  onChange={(ids) => {
                    setSelectedClassIds(ids);
                    if (errors.levelIds) {
                      setErrors((prev) => ({ ...prev, levelIds: '' }));
                    }
                  }}
                  placeholder="-- Select Level(s) --"
                  isMulti={true}
                  hasError={!!errors.levelIds}
                />
                {errors.levelIds && (
                  <span className="text-red-500 text-xs mt-1 block font-normal">
                    {errors.levelIds}
                  </span>
                )}
              </div>
            </div>

            {/* Subject (Multi-select) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-start">
              <label className="md:col-span-3 text-[#334155] font-medium pt-1.5">
                Subject <span className="text-red-500">*</span>
              </label>
              <div className="md:col-span-9">
                <MultiSelectDropdown
                  options={subjectOptions}
                  selectedIds={selectedSubjectIds}
                  onChange={(ids) => {
                    setSelectedSubjectIds(ids);
                    if (errors.subjectIds) {
                      setErrors((prev) => ({ ...prev, subjectIds: '' }));
                    }
                  }}
                  placeholder="-- Select Subject(s) --"
                  isMulti={true}
                  hasError={!!errors.subjectIds}
                />
                {errors.subjectIds && (
                  <span className="text-red-500 text-xs mt-1 block font-normal">
                    {errors.subjectIds}
                  </span>
                )}
              </div>
            </div>

            {/* Topics (Multi-select) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-start">
              <label className="md:col-span-3 text-[#334155] font-medium pt-1.5">
                Topics <span className="text-red-500">*</span>
              </label>
              <div className="md:col-span-9">
                <MultiSelectDropdown
                  options={topicOptions}
                  selectedIds={selectedTopicIds}
                  onChange={(ids) => {
                    setSelectedTopicIds(ids);
                    if (errors.topicIds) {
                      setErrors((prev) => ({ ...prev, topicIds: '' }));
                    }
                  }}
                  placeholder="-- Select Topic(s) --"
                  isMulti={true}
                  hasError={!!errors.topicIds}
                />
                {errors.topicIds && (
                  <span className="text-red-500 text-xs mt-1 block font-normal">
                    {errors.topicIds}
                  </span>
                )}
              </div>
            </div>

            {/* Month(s) Active (Multi-select) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-start">
              <label className="md:col-span-3 text-[#334155] font-medium pt-1.5">
                Month(s) <span className="text-red-500">*</span>
              </label>
              <div className="md:col-span-9">
                <MultiSelectDropdown
                  options={monthOptions}
                  selectedIds={selectedMonths}
                  onChange={(ids) => {
                    setSelectedMonths(ids);
                    if (errors.months) {
                      setErrors((prev) => ({ ...prev, months: '' }));
                    }
                  }}
                  placeholder="-- Select Scheduled Month(s) --"
                  isMulti={true}
                  hasError={!!errors.months}
                />
                <span className="text-[11px] text-gray-500 mt-1 block">
                  Lessons will be accessible 7 days prior to each selected month and throughout that month.
                </span>
                {errors.months && (
                  <span className="text-red-500 text-xs mt-1 block font-normal">
                    {errors.months}
                  </span>
                )}
              </div>
            </div>

            {/* Description */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-start">
              <label className="md:col-span-3 text-[#334155] font-medium pt-1.5">
                Description
              </label>
              <div className="md:col-span-9">
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter lesson description and learning objectives..."
                  className="w-full bg-white border border-[#ced4da] px-3 py-1.5 rounded-xs text-[13px] focus:outline-hidden focus:ring-1 focus:ring-[#0054a6]"
                />
              </div>
            </div>

            {/* Video URL 1 */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
              <label className="md:col-span-3 text-[#334155] font-medium">
                Video URL 1
              </label>
              <div className="md:col-span-9">
                <input
                  type="text"
                  value={videoUrl1}
                  onChange={(e) => setVideoUrl1(e.target.value)}
                  placeholder="e.g. https://vimeo.com/..."
                  className="w-full bg-white border border-[#ced4da] px-3 py-1.5 rounded-xs text-[13px] focus:outline-hidden focus:ring-1 focus:ring-[#0054a6]"
                />
              </div>
            </div>

            {/* Video URL 2 */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
              <label className="md:col-span-3 text-[#334155] font-medium">
                Video URL 2
              </label>
              <div className="md:col-span-9">
                <input
                  type="text"
                  value={videoUrl2}
                  onChange={(e) => setVideoUrl2(e.target.value)}
                  placeholder="e.g. https://vimeo.com/..."
                  className="w-full bg-white border border-[#ced4da] px-3 py-1.5 rounded-xs text-[13px] focus:outline-hidden focus:ring-1 focus:ring-[#0054a6]"
                />
              </div>
            </div>

            {/* Audio Upload */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
              <label className="md:col-span-3 text-[#334155] font-medium">
                Audio Upload
              </label>
              <div className="md:col-span-9 flex items-center gap-2">
                <div
                  onClick={() => audioInputRef.current?.click()}
                  className="flex-1 bg-white border border-[#ced4da] px-3 py-1.5 rounded-xs text-[12.5px] text-gray-500 cursor-pointer flex items-center justify-between hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-2 truncate">
                    <Music className="w-3.5 h-3.5 text-[#0054a6] shrink-0" />
                    <span className="truncate">
                      {audioFileName || 'Drop files here or click to upload'}
                    </span>
                  </div>
                  {audioFileName && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setAudioFileName('');
                      }}
                      className="text-gray-400 hover:text-red-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => audioInputRef.current?.click()}
                  className="p-1.5 bg-[#f0f4f8] hover:bg-[#e1e8f0] border border-[#ced4da] rounded-xs text-gray-700 cursor-pointer"
                  title="Upload audio"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <input
                  type="file"
                  ref={audioInputRef}
                  onChange={handleAudioChange}
                  accept=".mp3,.wav,audio/*"
                  className="hidden"
                />
                <div
                  className="text-gray-400 hover:text-gray-600 cursor-help"
                  title="Supported audio formats: .mp3, .wav"
                >
                  <HelpCircle className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* HTML File 1 (zip) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
              <label className="md:col-span-3 text-[#334155] font-medium">
                HTML File 1 (zip)
              </label>
              <div className="md:col-span-9 flex items-center gap-2">
                <div
                  onClick={() => zip1InputRef.current?.click()}
                  className="flex-1 bg-white border border-[#ced4da] px-3 py-1.5 rounded-xs text-[12.5px] text-gray-500 cursor-pointer flex items-center justify-between hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-2 truncate">
                    <FileArchive className="w-3.5 h-3.5 text-[#0054a6] shrink-0" />
                    <span className="truncate">
                      {htmlZip1Name || 'Drop files here or click to upload'}
                    </span>
                  </div>
                  {htmlZip1Name && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setHtmlZip1Name('');
                      }}
                      className="text-gray-400 hover:text-red-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => zip1InputRef.current?.click()}
                  className="p-1.5 bg-[#f0f4f8] hover:bg-[#e1e8f0] border border-[#ced4da] rounded-xs text-gray-700 cursor-pointer"
                  title="Upload zip package"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <input
                  type="file"
                  ref={zip1InputRef}
                  onChange={handleZip1Change}
                  accept=".zip,application/zip"
                  className="hidden"
                />
                <div
                  className="text-gray-400 hover:text-gray-600 cursor-help"
                  title="Supported file format: .zip archive containing HTML module"
                >
                  <HelpCircle className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* HTML File 2 (zip) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
              <label className="md:col-span-3 text-[#334155] font-medium">
                HTML File 2 (zip)
              </label>
              <div className="md:col-span-9 flex items-center gap-2">
                <div
                  onClick={() => zip2InputRef.current?.click()}
                  className="flex-1 bg-white border border-[#ced4da] px-3 py-1.5 rounded-xs text-[12.5px] text-gray-500 cursor-pointer flex items-center justify-between hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-2 truncate">
                    <FileArchive className="w-3.5 h-3.5 text-[#0054a6] shrink-0" />
                    <span className="truncate">
                      {htmlZip2Name || 'Drop files here or click to upload'}
                    </span>
                  </div>
                  {htmlZip2Name && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setHtmlZip2Name('');
                      }}
                      className="text-gray-400 hover:text-red-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => zip2InputRef.current?.click()}
                  className="p-1.5 bg-[#f0f4f8] hover:bg-[#e1e8f0] border border-[#ced4da] rounded-xs text-gray-700 cursor-pointer"
                  title="Upload secondary zip package"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <input
                  type="file"
                  ref={zip2InputRef}
                  onChange={handleZip2Change}
                  accept=".zip,application/zip"
                  className="hidden"
                />
                <div
                  className="text-gray-400 hover:text-gray-600 cursor-help"
                  title="Supported file format: .zip archive containing secondary HTML module"
                >
                  <HelpCircle className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* Status */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
              <label className="md:col-span-3 text-[#334155] font-medium">
                Status <span className="text-red-500">*</span>
              </label>
              <div className="md:col-span-9">
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as CentreStatus)}
                  className="w-full bg-white border border-[#ced4da] px-3 py-1.5 rounded-xs text-[13px] focus:outline-hidden focus:ring-1 focus:ring-[#0054a6] cursor-pointer"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>

            {/* Bottom Action Section with Radios & Save/Discard Buttons */}
            <div className="pt-4 border-t border-[#e2e8f0] flex flex-col items-center gap-3">
              {/* Next / List / Stay Radio Selection */}
              <div className="flex items-center gap-6 text-[12.5px] text-[#475569]">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="actionAfter"
                    value="Next"
                    checked={actionAfter === 'Next'}
                    onChange={() => setActionAfter('Next')}
                    className="w-3.5 h-3.5 text-[#0054a6] focus:ring-0 cursor-pointer"
                  />
                  <span>Next</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="actionAfter"
                    value="List"
                    checked={actionAfter === 'List'}
                    onChange={() => setActionAfter('List')}
                    className="w-3.5 h-3.5 text-[#0054a6] focus:ring-0 cursor-pointer"
                  />
                  <span>List</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="actionAfter"
                    value="Stay"
                    checked={actionAfter === 'Stay'}
                    onChange={() => setActionAfter('Stay')}
                    className="w-3.5 h-3.5 text-[#0054a6] focus:ring-0 cursor-pointer"
                  />
                  <span>Stay</span>
                </label>
              </div>

              {/* Save & Discard Buttons */}
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-6 py-1.5 bg-[#0054a6] hover:bg-[#004285] text-white font-medium rounded-xs transition-colors shadow-xs cursor-pointer text-xs"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save</span>
                </button>
                <button
                  type="button"
                  onClick={onCancel}
                  className="flex items-center gap-1.5 px-6 py-1.5 border border-[#0054a6] text-[#0054a6] hover:bg-blue-50 font-medium rounded-xs transition-colors cursor-pointer text-xs"
                >
                  <Undo className="w-3.5 h-3.5" />
                  <span>Discard</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      ) : (
        /* Tab 2: Lesson Worksheets Placeholder Screen */
        <div className="bg-white border border-[#ced4da] rounded-xs shadow-2xs p-10 flex flex-col items-center justify-center text-center space-y-3 min-h-[350px]">
          <div className="w-14 h-14 rounded-full bg-[#f0f4f8] flex items-center justify-center text-[#0054a6]">
            <FileQuestion className="w-7 h-7" />
          </div>
          <h3 className="text-base font-semibold text-[#1e293b]">Lesson Worksheets</h3>
          <p className="text-sm text-gray-500 max-w-md">
            This is a placeholder screen in progress. Worksheets, interactive activities, and
            printable resources for this lesson will be managed here.
          </p>
          <div className="pt-3">
            <button
              onClick={() => setActiveTab('main')}
              className="px-4 py-1.5 bg-[#0054a6] text-white rounded-xs text-xs font-medium hover:bg-[#004285] cursor-pointer"
            >
              Back to Lesson Details
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
