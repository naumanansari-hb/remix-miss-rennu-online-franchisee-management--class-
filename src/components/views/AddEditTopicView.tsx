import React, { useState, useEffect } from 'react';
import { ArrowLeftCircle, BookMarked, Save, Undo } from 'lucide-react';
import { TopicItem, LevelItem, SubjectItem, CentreStatus } from '../../types';
import { MultiSelectDropdown, DropdownOption } from '../common/MultiSelectDropdown';

interface AddEditTopicViewProps {
  isEdit?: boolean;
  topic?: TopicItem | null;
  subjects: SubjectItem[];
  onSave: (
    topicData: {
      name: string;
      levelIds: string[];
      levelNames: string[];
      subjectId?: string;
      subjectName?: string;
      subjectIds?: string[];
      subjectNames?: string[];
      status: CentreStatus;
    },
    actionAfter: 'Next' | 'List' | 'Stay',
    id?: string
  ) => void;
  onCancel: () => void;
}

export const AddEditTopicView: React.FC<AddEditTopicViewProps> = ({
  isEdit = false,
  topic,
  levels,
  subjects,
  onSave,
  onCancel,
}) => {
  const [name, setName] = useState('');
  const [selectedClassIds, setSelectedClassIds] = useState<string[]>([]);
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<string[]>([]);
  const [status, setStatus] = useState<CentreStatus>('Active');
  const [actionAfter, setActionAfter] = useState<'Next' | 'List' | 'Stay'>('Stay');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (topic) {
      setName(topic.name);
      setSelectedClassIds(topic.levelIds || []);
      const initialSubjectIds = topic.subjectIds || (topic.subjectId ? [topic.subjectId] : []);
      setSelectedSubjectIds(initialSubjectIds);
      setStatus(topic.status);
      setErrors({});
    } else {
      setName('');
      setSelectedClassIds([]);
      setSelectedSubjectIds([]);
      setStatus('Active');
      setActionAfter('Stay');
      setErrors({});
    }
  }, [topic, levels, subjects]);

  const levelOptions: DropdownOption[] = levels.map((c) => ({
    id: c.id,
    label: c.name,
  }));

  const subjectOptions: DropdownOption[] = subjects.map((s) => ({
    id: s.id,
    label: s.name,
    sublabel: s.levelName,
  }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'Please enter a topic name.';
    }
    if (selectedClassIds.length === 0) {
      newErrors.levelIds = 'Please select level.';
    }
    if (selectedSubjectIds.length === 0) {
      newErrors.subjectIds = 'Please select subject.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const matchedLevels = levels.filter((c) => selectedClassIds.includes(c.id));
    const levelNames = matchedLevels.map((c) => c.name);

    const matchedSubjects = subjects.filter((s) => selectedSubjectIds.includes(s.id));
    const subjectNames = matchedSubjects.map((s) => s.name);
    const primarySubjectName = subjectNames.join(', ');

    onSave(
      {
        name: name.trim(),
        levelIds: selectedClassIds,
        levelNames,
        subjectId: selectedSubjectIds[0] || '',
        subjectName: primarySubjectName,
        subjectIds: selectedSubjectIds,
        subjectNames,
        status,
      },
      actionAfter,
      topic?.id
    );
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-150 max-w-5xl">
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-[#dbe1e8] pb-2">
        <h2 className="text-[#004f9e] font-bold text-[17px]">
          {isEdit || topic ? 'Update :: Topic' : 'Add :: Topic'}
        </h2>
        <button
          onClick={onCancel}
          className="text-[#64748b] hover:text-[#0054a6] transition-colors p-1 cursor-pointer"
          title="Back to Topics List"
        >
          <ArrowLeftCircle className="w-5 h-5" />
        </button>
      </div>

      {/* Main Form Container */}
      <div className="bg-white border border-[#ced4da] rounded-xs shadow-2xs p-5">
        <form onSubmit={handleSubmit} className="space-y-4 text-[13px]">
          {/* Topic Name */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-start">
            <label className="md:col-span-3 text-[#334155] font-medium pt-1.5">
              Topic <span className="text-red-500">*</span>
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
                placeholder="e.g. Direct Bead Movement (+1 to +4, +5)"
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

          {/* Level (Multi-select) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-start">
            <label className="md:col-span-3 text-[#334155] font-medium pt-1.5">
              Level <span className="text-red-500">*</span>
            </label>
            <div className="md:col-span-9">
              <MultiSelectDropdown
                options={levelOptions}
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
    </div>
  );
};
