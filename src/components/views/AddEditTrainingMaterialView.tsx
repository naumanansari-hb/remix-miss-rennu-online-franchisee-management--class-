import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeftCircle,
  Save,
  Undo,
  Plus,
  HelpCircle,
  X,
  FileArchive,
  FileText,
  FileSpreadsheet,
  UploadCloud,
  Trash2,
  Paperclip,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  TrainingMaterialItem,
  TrainingDocument,
  LevelItem,
  SubjectItem,
  TopicItem,
  CentreStatus,
} from '../../types';
import { MultiSelectDropdown, DropdownOption } from '../common/MultiSelectDropdown';

interface AddEditTrainingMaterialViewProps {
  trainingMaterial?: TrainingMaterialItem | null;
  levels?: LevelItem[];
  subjects: SubjectItem[];
  topics: TopicItem[];
  onSave: (
    data: {
      name: string;
      levelIds: string[];
      levelNames: string[];
      subjectIds: string[];
      subjectNames: string[];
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
  ) => void;
  onCancel: () => void;
}

const MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024; // 100MB

export const AddEditTrainingMaterialView: React.FC<AddEditTrainingMaterialViewProps> = ({
  trainingMaterial,
  levels = [],
  subjects,
  topics,
  onSave,
  onCancel,
}) => {
  // Form Fields
  const [name, setName] = useState('');
  const [selectedLevelIds, setSelectedLevelIds] = useState<string[]>([]);
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<string[]>([]);
  const [selectedTopicIds, setSelectedTopicIds] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [videoUrl1, setVideoUrl1] = useState('');
  const [videoUrl2, setVideoUrl2] = useState('');
  const [htmlZip1Name, setHtmlZip1Name] = useState('');
  const [htmlZip2Name, setHtmlZip2Name] = useState('');
  const [additionalDocuments, setAdditionalDocuments] = useState<TrainingDocument[]>([]);
  const [status, setStatus] = useState<CentreStatus>('Active');
  const [actionAfter, setActionAfter] = useState<'Next' | 'List' | 'Stay'>('Stay');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [fileError, setFileError] = useState<string>('');
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  // Hidden file inputs
  const zip1InputRef = useRef<HTMLInputElement>(null);
  const zip2InputRef = useRef<HTMLInputElement>(null);
  const additionalDocsInputRef = useRef<HTMLInputElement>(null);

  // Available Level options from active levels (or fallback levels)
  const levelsSource = levels && levels.length > 0 ? levels : levels || [];
  const levelOptions: DropdownOption[] = levelsSource.map((l) => ({
    id: l.id,
    label: l.name,
  }));

  useEffect(() => {
    if (trainingMaterial) {
      setName(trainingMaterial.name);

      // Find matched level IDs from levelIds or levelIds or matching names
      const initialLevelIds: string[] = [];
      const candidateIds = [
        ...(trainingMaterial.levelIds || []),
        ...(trainingMaterial.levelIds || []),
      ];
      candidateIds.forEach((cid) => {
        const found = levelsSource.find((l) => l.id === cid);
        if (found && !initialLevelIds.includes(found.id)) {
          initialLevelIds.push(found.id);
        }
      });

      // If no ID matched directly, attempt matching by stored names
      if (initialLevelIds.length === 0) {
        const candidateNames = [
          ...(trainingMaterial.levelNames || []),
          ...(trainingMaterial.levelNames || []),
        ];
        candidateNames.forEach((cname) => {
          const found = levelsSource.find(
            (l) => l.name.toLowerCase() === cname.toLowerCase()
          );
          if (found && !initialLevelIds.includes(found.id)) {
            initialLevelIds.push(found.id);
          }
        });
      }

      // Fallback to whatever IDs were stored if still empty
      setSelectedLevelIds(
        initialLevelIds.length > 0
          ? initialLevelIds
          : trainingMaterial.levelIds?.length
          ? trainingMaterial.levelIds
          : trainingMaterial.levelIds || []
      );

      setSelectedSubjectIds(trainingMaterial.subjectIds || []);
      setSelectedTopicIds(trainingMaterial.topicIds || []);
      setDescription(trainingMaterial.description || '');
      setVideoUrl1(trainingMaterial.videoUrl1 || '');
      setVideoUrl2(trainingMaterial.videoUrl2 || '');
      setHtmlZip1Name(trainingMaterial.htmlZip1Name || '');
      setHtmlZip2Name(trainingMaterial.htmlZip2Name || '');
      setAdditionalDocuments(trainingMaterial.additionalDocuments || []);
      setStatus(trainingMaterial.status);
      setErrors({});
      setFileError('');
    } else {
      setName('');
      setSelectedLevelIds([]);
      setSelectedSubjectIds([]);
      setSelectedTopicIds([]);
      setDescription('');
      setVideoUrl1('');
      setVideoUrl2('');
      setHtmlZip1Name('');
      setHtmlZip2Name('');
      setAdditionalDocuments([]);
      setStatus('Active');
      setActionAfter('Stay');
      setErrors({});
      setFileError('');
    }
  }, [trainingMaterial, levelsSource]);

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

  const handleZip1Change = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > MAX_FILE_SIZE_BYTES) {
        setFileError(`File ${file.name} exceeds maximum 100MB limit.`);
        return;
      }
      setHtmlZip1Name(file.name);
      setFileError('');
    }
  };

  const handleZip2Change = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > MAX_FILE_SIZE_BYTES) {
        setFileError(`File ${file.name} exceeds maximum 100MB limit.`);
        return;
      }
      setHtmlZip2Name(file.name);
      setFileError('');
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getDocType = (fileName: string): 'pdf' | 'doc' | 'ppt' | 'other' => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    if (ext === 'pdf') return 'pdf';
    if (ext === 'doc' || ext === 'docx') return 'doc';
    if (ext === 'ppt' || ext === 'pptx') return 'ppt';
    return 'other';
  };

  const handleAdditionalDocsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles: TrainingDocument[] = [];
      const rejectedFiles: string[] = [];

      (Array.from(e.target.files) as File[]).forEach((file: File) => {
        if (file.size > MAX_FILE_SIZE_BYTES) {
          rejectedFiles.push(`${file.name} (>100MB)`);
          return;
        }

        const docType = getDocType(file.name);
        newFiles.push({
          id: `doc-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
          name: file.name,
          type: docType,
          size: formatFileSize(file.size),
          uploadedAt: new Date().toISOString().slice(0, 10),
        });
      });

      if (rejectedFiles.length > 0) {
        setFileError(`The following files exceeded 100MB limit: ${rejectedFiles.join(', ')}`);
      } else {
        setFileError('');
      }

      if (newFiles.length > 0) {
        setAdditionalDocuments((prev) => [...prev, ...newFiles]);
        setUploadNotice(`Successfully added ${newFiles.length} document(s).`);
        setTimeout(() => setUploadNotice(null), 3500);
      }
    }
    // reset input value so re-selecting same file triggers change
    if (e.target) e.target.value = '';
  };

  const handleRemoveDocument = (docId: string) => {
    setAdditionalDocuments((prev) => prev.filter((d) => d.id !== docId));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'Please enter a training material name.';
    }
    if (selectedLevelIds.length === 0) {
      newErrors.levelIds = 'Please select level.';
    }
    if (selectedSubjectIds.length === 0) {
      newErrors.subjectIds = 'Please select subject.';
    }
    if (selectedTopicIds.length === 0) {
      newErrors.topicIds = 'Please select topic.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const matchedLevelObjs = levelsSource.filter((l) => selectedLevelIds.includes(l.id));
    const levelNames = matchedLevelObjs.map((l) => l.name);

    const subjectNames = subjects
      .filter((s) => selectedSubjectIds.includes(s.id))
      .map((s) => s.name);

    const topicNames = topics
      .filter((t) => selectedTopicIds.includes(t.id))
      .map((t) => t.name);

    onSave(
      {
        name: name.trim(),
        levelIds: selectedLevelIds,
        levelNames: levelNames,
        subjectIds: selectedSubjectIds,
        subjectNames,
        topicIds: selectedTopicIds,
        topicNames,
        description: description.trim(),
        videoUrl1: videoUrl1.trim(),
        videoUrl2: videoUrl2.trim(),
        htmlZip1Name,
        htmlZip2Name,
        additionalDocuments,
        status,
      },
      actionAfter,
      trainingMaterial?.id
    );
  };

  return (
    <div className="space-y-3 animate-in fade-in duration-150 max-w-6xl">
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-[#dbe1e8] pb-2">
        <h2 className="text-[#004f9e] font-bold text-[17px]">
          {trainingMaterial
            ? 'Update :: Training Material'
            : 'Add :: Training Material'}
        </h2>
        <button
          onClick={onCancel}
          className="text-[#64748b] hover:text-[#0054a6] transition-colors p-1 cursor-pointer"
          title="Back to Training Material Listing"
        >
          <ArrowLeftCircle className="w-5 h-5" />
        </button>
      </div>

      {/* Tabs Header */}
      <div className="flex border-b border-[#ced4da] bg-[#f8fafc] text-[13px] font-medium">
        <div className="px-4 py-2 border-b-2 border-[#0054a6] text-[#0054a6] bg-white font-semibold">
          {trainingMaterial ? 'Update Training Material' : 'Add Training Material'}
        </div>
      </div>

      {/* Form Content */}
      <div className="bg-white border border-[#ced4da] rounded-xs shadow-2xs p-5">
        <form onSubmit={handleSubmit} className="space-y-3.5 text-[13px]">
          {/* Training Material Name */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-start">
            <label className="md:col-span-3 text-[#334155] font-medium pt-1.5">
              Training Material Name <span className="text-red-500">*</span>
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
                placeholder="e.g. Master Instructor Teaching Guide & Demonstration"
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

          {/* Level (Multi-select Dropdown) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-start">
            <label className="md:col-span-3 text-[#334155] font-medium pt-1.5">
              Level <span className="text-red-500">*</span>
            </label>
            <div className="md:col-span-9">
              <MultiSelectDropdown
                options={levelOptions}
                selectedIds={selectedLevelIds}
                onChange={(ids) => {
                  setSelectedLevelIds(ids);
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

          {/* Subject (Multi-select Dropdown) */}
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

          {/* Topic (Multi-select Dropdown) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-start">
            <label className="md:col-span-3 text-[#334155] font-medium pt-1.5">
              Topic <span className="text-red-500">*</span>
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
                placeholder="Enter comprehensive training material description, instructor notes, and guidelines..."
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

          {/* HTML File 1 (.zip) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
            <label className="md:col-span-3 text-[#334155] font-medium">
              HTML File 1 (.zip)
            </label>
            <div className="md:col-span-9 flex items-center gap-2">
              <div
                onClick={() => zip1InputRef.current?.click()}
                className="flex-1 bg-white border border-[#ced4da] px-3 py-1.5 rounded-xs text-[12.5px] text-gray-500 cursor-pointer flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-2 truncate">
                  <FileArchive className="w-3.5 h-3.5 text-[#0054a6] shrink-0" />
                  <span className="truncate">
                    {htmlZip1Name || 'Drop files here or click to upload .zip'}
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
                title="Supported file format: .zip package containing interactive HTML training module (Max 100MB)"
              >
                <HelpCircle className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* HTML File 2 (.zip) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
            <label className="md:col-span-3 text-[#334155] font-medium">
              HTML File 2 (.zip)
            </label>
            <div className="md:col-span-9 flex items-center gap-2">
              <div
                onClick={() => zip2InputRef.current?.click()}
                className="flex-1 bg-white border border-[#ced4da] px-3 py-1.5 rounded-xs text-[12.5px] text-gray-500 cursor-pointer flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-2 truncate">
                  <FileArchive className="w-3.5 h-3.5 text-[#0054a6] shrink-0" />
                  <span className="truncate">
                    {htmlZip2Name || 'Drop files here or click to upload .zip'}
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
                title="Supported file format: .zip package containing secondary interactive module (Max 100MB)"
              >
                <HelpCircle className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Additional Document Upload (PDF, Word, PPT up to 100MB, Multi-add/remove) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-start pt-1">
            <div className="md:col-span-3">
              <label className="text-[#334155] font-medium block">
                Additional Document Upload
              </label>
              <span className="text-[11px] text-gray-500 block mt-0.5 leading-snug">
                Upload PDF, Word (.doc, .docx), and PPT (.ppt, .pptx). File size up to 100MB each.
              </span>
            </div>
            <div className="md:col-span-9 space-y-3">
              {/* Drop / Upload Button Container */}
              <div
                onClick={() => additionalDocsInputRef.current?.click()}
                className="border-2 border-dashed border-[#b8d4f2] hover:border-[#0054a6] bg-[#f8fbfe] hover:bg-[#edf5fd] rounded-xs p-4 text-center cursor-pointer transition-colors group"
              >
                <div className="flex flex-col items-center justify-center gap-1.5">
                  <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-[#0054a6] group-hover:scale-105 transition-transform">
                    <UploadCloud className="w-5 h-5" />
                  </div>
                  <div className="text-[12.5px] font-medium text-gray-700">
                    <span className="text-[#0054a6] underline font-semibold">
                      Click to browse
                    </span>{' '}
                    or drag and drop multiple documents here
                  </div>
                  <div className="text-[11px] text-gray-500">
                    Supported: PDF, DOC, DOCX, PPT, PPTX (Max 100MB per file)
                  </div>
                </div>
                <input
                  type="file"
                  ref={additionalDocsInputRef}
                  onChange={handleAdditionalDocsChange}
                  accept=".pdf,.doc,.docx,.ppt,.pptx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                  multiple
                  className="hidden"
                />
              </div>

              {/* Upload Notification message */}
              {uploadNotice && (
                <div className="flex items-center gap-2 p-2 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xs animate-in fade-in">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{uploadNotice}</span>
                </div>
              )}

              {/* Uploaded Documents List */}
              {additionalDocuments.length > 0 && (
                <div className="border border-[#ced4da] rounded-xs bg-white overflow-hidden divide-y divide-gray-100 shadow-2xs">
                  <div className="bg-[#f0f4f8] px-3 py-1.5 text-[11.5px] font-bold text-[#334155] flex items-center justify-between">
                    <span>
                      Attached Documents ({additionalDocuments.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setAdditionalDocuments([])}
                      className="text-red-600 hover:underline font-normal text-[11px] cursor-pointer"
                    >
                      Clear All
                    </button>
                  </div>

                  <div className="max-h-60 overflow-y-auto divide-y divide-gray-100">
                    {additionalDocuments.map((doc, idx) => {
                      const isPdf = doc.type === 'pdf';
                      const isDoc = doc.type === 'doc';
                      const isPpt = doc.type === 'ppt';

                      return (
                        <div
                          key={doc.id || idx}
                          className="px-3 py-2 flex items-center justify-between hover:bg-gray-50 text-xs transition-colors"
                        >
                          <div className="flex items-center gap-2.5 min-w-0 pr-2">
                            {/* Icon badge */}
                            <div
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider shrink-0 border ${
                                isPdf
                                  ? 'bg-red-50 text-red-700 border-red-200'
                                  : isDoc
                                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                                  : isPpt
                                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                                  : 'bg-gray-50 text-gray-700 border-gray-200'
                              }`}
                            >
                              {doc.type}
                            </div>

                            <div className="truncate">
                              <div className="font-medium text-gray-800 truncate">
                                {doc.name}
                              </div>
                              <div className="text-[11px] text-gray-400">
                                {doc.size} {doc.uploadedAt ? `• Added ${doc.uploadedAt}` : ''}
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveDocument(doc.id)}
                            className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer shrink-0"
                            title="Remove document"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Status */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center pt-1">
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
