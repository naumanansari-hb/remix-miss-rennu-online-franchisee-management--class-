import React, { useState, useMemo, useRef } from 'react';
import {
  TrainingMaterialItem,
  Instructor,
} from '../../../types';
import {
  Search,
  ArrowLeft,
  FileText,
  Code,
  Video,
  Music,
  Download,
  Printer,
  Sparkles,
  ExternalLink,
  X,
  GraduationCap,
  PlayCircle,
  FileSpreadsheet,
  Check,
  ChevronDown,
} from 'lucide-react';

// =========================================================================
// Helper Component: Searchable Dropdown
// =========================================================================
const SearchableDropdown: React.FC<{
  options: string[];
  value: string;
  onChange: (val: string) => void;
  defaultLabel?: string;
  placeholder?: string;
  disabled?: boolean;
}> = ({ options, value, onChange, defaultLabel = 'All Options', placeholder = 'Search...', disabled = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredOptions = useMemo(() => {
    return options.filter((opt) => opt.toLowerCase().includes(search.toLowerCase()));
  }, [options, search]);

  return (
    <div className="relative" ref={dropdownRef}>
      <div 
        className={`border rounded-xs px-2.5 py-1 text-xs w-48 sm:w-56 bg-white flex justify-between items-center h-[26px] ${disabled ? 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed' : 'border-gray-300 cursor-pointer text-gray-700'}`}
        onClick={() => !disabled && setIsOpen(!isOpen)}
      >
        <span className="truncate">{value || defaultLabel}</span>
        <ChevronDown className={`w-3.5 h-3.5 ${disabled ? 'text-gray-300' : 'text-gray-500'}`} />
      </div>

      {isOpen && !disabled && (
        <div className="absolute z-50 top-full left-0 mt-1 w-48 sm:w-56 bg-white border border-gray-200 rounded-xs shadow-lg max-h-60 flex flex-col">
          <div className="p-1.5 border-b border-gray-100">
            <input
              type="text"
              className="w-full text-xs px-2 py-1.5 bg-gray-50 border border-gray-200 rounded-xs focus:outline-none"
              placeholder={placeholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
          <div className="overflow-y-auto">
            <div 
              className={`px-3 py-1.5 text-xs cursor-pointer hover:bg-gray-50 ${!value ? 'bg-blue-50/50 font-medium text-[#0054a6]' : 'text-gray-700'}`}
              onClick={() => { onChange(''); setIsOpen(false); setSearch(''); }}
            >
              {defaultLabel}
            </div>
            {filteredOptions.length === 0 ? (
              <div className="px-3 py-2 text-xs text-gray-500 text-center">No options found</div>
            ) : (
              filteredOptions.map((opt) => (
                <div 
                  key={opt}
                  className={`px-3 py-1.5 text-xs cursor-pointer hover:bg-gray-50 truncate ${value === opt ? 'bg-blue-50/50 font-medium text-[#0054a6]' : 'text-gray-700'}`}
                  onClick={() => { onChange(opt); setIsOpen(false); setSearch(''); }}
                  title={opt}
                >
                  {opt}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

interface FranchiseeTrainingMaterialsViewProps {
  trainingMaterials: TrainingMaterialItem[];
  currentInstructor?: Instructor | null;
  initialSelectedMaterialId?: string | null;
  onBackToDashboard?: () => void;
}

export const FranchiseeTrainingMaterialsView: React.FC<FranchiseeTrainingMaterialsViewProps> = ({
  trainingMaterials,
  currentInstructor,
  initialSelectedMaterialId,
  onBackToDashboard,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<string>('');
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [recordsPerPage, setRecordsPerPage] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [selectedMaterial, setSelectedMaterial] = useState<TrainingMaterialItem | null>(null);
  const [activePreviewResource, setActivePreviewResource] = useState<{
    name: string;
    type: string;
    materialName: string;
    videoUrl?: string;
  } | null>(null);

  React.useEffect(() => {
    if (initialSelectedMaterialId) {
      const material = trainingMaterials.find(tm => tm.id === initialSelectedMaterialId);
      if (material) {
        setSelectedMaterial(material);
      }
    }
  }, [initialSelectedMaterialId, trainingMaterials]);

  const availableLevels = useMemo(() => {
    const levels = new Set<string>();
    trainingMaterials.forEach((tm) => {
      if (tm.levelNames) {
        tm.levelNames.forEach((l) => levels.add(l.trim()));
      }
    });
    return Array.from(levels).sort((a, b) => a.localeCompare(b));
  }, [trainingMaterials]);

  const availableSubjects = useMemo(() => {
    if (!selectedLevel) return [];
    
    const subjects = new Set<string>();
    trainingMaterials.forEach((tm) => {
      if (tm.levelNames && tm.levelNames.some((l) => l.trim() === selectedLevel)) {
        if (tm.subjectNames) {
          tm.subjectNames.forEach((s) => subjects.add(s.trim()));
        }
      }
    });
    return Array.from(subjects).sort((a, b) => a.localeCompare(b));
  }, [trainingMaterials, selectedLevel]);

  // Filter training materials purely by search term
  const filteredMaterials = useMemo(() => {
    let list = trainingMaterials;

    if (selectedLevel) {
      list = list.filter((tm) => tm.levelNames?.some((l) => l.trim() === selectedLevel));
    }

    if (selectedSubject) {
      list = list.filter((tm) => tm.subjectNames?.some((s) => s.trim() === selectedSubject));
    }

    if (!searchTerm.trim()) return list;
    const term = searchTerm.toLowerCase();

    return list.filter((tm) => {
      const nameMatch = tm.name.toLowerCase().includes(term);
      const classMatch = tm.levelNames?.some((c) => c.toLowerCase().includes(term));
      const levelMatch = tm.levelNames?.some((l) => l.toLowerCase().includes(term));
      const subjectMatch = tm.subjectNames?.some((s) => s.toLowerCase().includes(term));
      const topicMatch = tm.topicNames?.some((t) => t.toLowerCase().includes(term));
      const descMatch = tm.description?.toLowerCase().includes(term);

      return nameMatch || classMatch || levelMatch || subjectMatch || topicMatch || descMatch;
    });
  }, [trainingMaterials, searchTerm, selectedLevel, selectedSubject]);

  // Pagination calculation
  const totalRecords = filteredMaterials.length;
  const totalPages = Math.max(1, Math.ceil(totalRecords / recordsPerPage));
  const effectivePage = Math.min(currentPage, totalPages);

  const paginatedMaterials = useMemo(() => {
    const startIndex = (effectivePage - 1) * recordsPerPage;
    return filteredMaterials.slice(startIndex, startIndex + recordsPerPage);
  }, [filteredMaterials, effectivePage, recordsPerPage]);

  const handleSearchChange = (val: string) => {
    setSearchTerm(val);
    setCurrentPage(1);
  };

  const handleRecordsPerPageChange = (val: number) => {
    setRecordsPerPage(val);
    setCurrentPage(1);
  };

  // -----------------------------------------------------------------------
  // DETAIL SCREEN FOR INDIVIDUAL TRAINING MATERIAL
  // (Matches exactly the layout and style of individual lessons)
  // -----------------------------------------------------------------------
  if (selectedMaterial) {
    const levelDisplay =
      selectedMaterial.levelNames && selectedMaterial.levelNames.length > 0
        ? selectedMaterial.levelNames.join(', ')
        : selectedMaterial.levelNames && selectedMaterial.levelNames.length > 0
        ? selectedMaterial.levelNames.join(', ')
        : 'All Levels';

    const subjectDisplay =
      selectedMaterial.subjectNames && selectedMaterial.subjectNames.length > 0
        ? selectedMaterial.subjectNames.join(' , ')
        : 'General Curriculum';

    const topicDisplay =
      selectedMaterial.topicNames && selectedMaterial.topicNames.length > 0
        ? selectedMaterial.topicNames.join(', ')
        : 'Instructor Pedagogy';

    const descriptionDisplay =
      selectedMaterial.description ||
      'This instructor training guide provides detailed step-by-step instructions, classroom pacing strategies, demonstration videos, and downloadable worksheets to effectively teach this curriculum module.';

    // Collect all attachments and media
    const docAttachments = (selectedMaterial.additionalDocuments || []).map((doc) => ({
      name: doc.name,
      type: doc.type.toLowerCase(),
      size: doc.size,
    }));

    const htmlAttachments = [
      selectedMaterial.htmlZip1Name
        ? { name: selectedMaterial.htmlZip1Name.replace('.zip', '') + ' (Interactive Drill)', type: 'html' }
        : null,
      selectedMaterial.htmlZip2Name
        ? { name: selectedMaterial.htmlZip2Name.replace('.zip', '') + ' (Interactive Drill)', type: 'html' }
        : null,
    ].filter(Boolean) as { name: string; type: string }[];

    const videoAttachments = [
      selectedMaterial.videoUrl1
        ? { name: `${selectedMaterial.name} - Video Walkthrough 1`, type: 'video', videoUrl: selectedMaterial.videoUrl1 }
        : null,
      selectedMaterial.videoUrl2
        ? { name: `${selectedMaterial.name} - Video Demonstration 2`, type: 'video', videoUrl: selectedMaterial.videoUrl2 }
        : null,
    ].filter(Boolean) as { name: string; type: string; videoUrl?: string }[];

    const defaultAttachments = [
      { name: `${selectedMaterial.name} - Instructor Guide & Rubric`, type: 'pdf' },
      { name: `${selectedMaterial.name} - Classroom Presentation Deck`, type: 'doc' },
      { name: `${selectedMaterial.name} - Interactive Whiteboard Drill`, type: 'html' },
    ];

    const allAttachments =
      docAttachments.length > 0 || htmlAttachments.length > 0 || videoAttachments.length > 0
        ? [...docAttachments, ...htmlAttachments, ...videoAttachments]
        : defaultAttachments;

    return (
      <div className="w-full max-w-5xl space-y-3 font-sans pb-10">
        {/* Expandable Training Material Card matching lesson detail */}
        <div className="border border-[#ecd5b0] rounded-xs bg-[#faeed7] overflow-hidden shadow-2xs transition-all">
          {/* Beige Header Bar matching lesson detail */}
          <div className="bg-[#faeed7] px-4 py-2.5 sm:px-5 sm:py-3 flex items-center justify-between select-none">
            <div className="font-bold text-gray-900 text-xs sm:text-[13.5px] tracking-tight">
              {selectedMaterial.name}
            </div>

            {/* Back button */}
            <button
              onClick={() => setSelectedMaterial(null)}
              className="text-[#0054a6] hover:underline text-xs sm:text-[12.5px] font-normal flex items-center gap-1 cursor-pointer shrink-0 ml-4"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>
          </div>

          {/* Content Panel (Metadata + Attachments) */}
          <div className="bg-white border-t border-[#ecd5b0] p-4 sm:p-5 text-xs sm:text-[13px] text-gray-800 space-y-2.5 leading-relaxed">
            {/* Metadata Fields */}
            <div className="space-y-1.5 pb-1">
              <div>
                <span className="font-bold text-gray-900">Level : </span>
                <span className="text-gray-800">{levelDisplay}</span>
              </div>
              <div>
                <span className="font-bold text-gray-900">Subject : </span>
                <span className="text-gray-800">{subjectDisplay}</span>
              </div>
              <div>
                <span className="font-bold text-gray-900">Topic : </span>
                <span className="text-gray-800">{topicDisplay}</span>
              </div>
              <div className="pt-0.5">
                <span className="font-bold text-gray-900">Description : </span>
                <span className="text-gray-800 leading-normal">{descriptionDisplay}</span>
              </div>
            </div>

            {/* Attachments Section with Amber Bordered Badges matching screenshot */}
            {allAttachments.length > 0 && (
              <div className="pt-2 space-y-2.5 border-t border-gray-100">
                {allAttachments.map((att, attIdx) => {
                  const isPdf = att.type === 'pdf';
                  const isHtml = att.type === 'html';
                  const isVideo = att.type === 'video';
                  const isAudio = att.type === 'audio';

                  return (
                    <div
                      key={attIdx}
                      className="flex items-center gap-2.5 group cursor-pointer"
                      onClick={() =>
                        setActivePreviewResource({
                          name: att.name,
                          type: att.type,
                          materialName: selectedMaterial.name,
                          videoUrl: (att as any).videoUrl,
                        })
                      }
                    >
                      {/* Icon Container with Amber Border */}
                      <div className="border border-amber-300 bg-amber-50/70 rounded px-1.5 py-0.5 flex items-center justify-center gap-1 text-amber-800 text-[10.5px] font-semibold shrink-0 group-hover:bg-amber-100 transition-colors shadow-2xs">
                        {isPdf && (
                          <>
                            <FileText className="w-3.5 h-3.5 text-amber-700" />
                            <span className="text-[10px] font-bold tracking-wider">PDF</span>
                          </>
                        )}
                        {isHtml && (
                          <>
                            <Code className="w-3.5 h-3.5 text-amber-700" />
                            <span className="text-[10px] font-bold tracking-wider">HTML</span>
                          </>
                        )}
                        {isVideo && (
                          <>
                            <Video className="w-3.5 h-3.5 text-amber-700" />
                            <span className="text-[10px] font-bold tracking-wider">MP4</span>
                          </>
                        )}
                        {isAudio && (
                          <>
                            <Music className="w-3.5 h-3.5 text-amber-700" />
                            <span className="text-[10px] font-bold tracking-wider">MP3</span>
                          </>
                        )}
                        {!isPdf && !isHtml && !isVideo && !isAudio && (
                          <>
                            <FileText className="w-3.5 h-3.5 text-amber-700" />
                            <span className="text-[10px] font-bold tracking-wider">DOC</span>
                          </>
                        )}
                      </div>

                      {/* Clickable Resource Name */}
                      <span className="text-xs sm:text-[13px] text-gray-900 group-hover:text-[#0054a6] group-hover:underline transition-colors font-normal">
                        {att.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Resource Preview Modal (for PDF Guide, HTML Drill, Video Demonstration) */}
        {activePreviewResource && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
            <div className="bg-white rounded-sm border border-gray-300 shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[90vh]">
              {/* Modal Header */}
              <div className="bg-[#fef3c7] px-4 py-3 border-b border-[#fde68a] flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="p-1.5 bg-amber-100 rounded border border-amber-300 text-amber-800 shrink-0">
                    {activePreviewResource.type === 'pdf' ? (
                      <FileText className="w-4 h-4" />
                    ) : activePreviewResource.type === 'video' ? (
                      <Video className="w-4 h-4" />
                    ) : (
                      <Code className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs sm:text-sm font-bold text-gray-900 leading-tight truncate">
                      {activePreviewResource.name}
                    </h3>
                    <p className="text-[11px] text-gray-600 truncate">
                      {activePreviewResource.materialName}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => {
                      alert(`Printing document: ${activePreviewResource.name}`);
                    }}
                    className="p-1.5 text-gray-600 hover:text-gray-900 hover:bg-amber-200/50 rounded cursor-pointer transition-colors"
                    title="Print Document"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      alert(`Downloaded: ${activePreviewResource.name}`);
                    }}
                    className="p-1.5 text-gray-600 hover:text-gray-900 hover:bg-amber-200/50 rounded cursor-pointer transition-colors"
                    title="Download File"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setActivePreviewResource(null)}
                    className="p-1.5 text-gray-600 hover:text-gray-900 hover:bg-amber-200/50 rounded cursor-pointer transition-colors"
                    title="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto space-y-4 text-xs sm:text-sm text-gray-800 bg-[#fafafa]">
                {activePreviewResource.type === 'video' ? (
                  <div className="bg-black rounded overflow-hidden shadow-md text-white p-8 text-center space-y-4">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/10 text-[#ffd100] border border-white/20">
                      <PlayCircle className="w-10 h-10" />
                    </div>
                    <div>
                      <h4 className="font-bold text-base text-white">
                        Instructor Demonstration Video
                      </h4>
                      <p className="text-xs text-gray-300 mt-1 max-w-md mx-auto">
                        Classroom pedagogy, pacing demonstrations, and interactive board methods.
                      </p>
                    </div>
                    <div className="pt-2">
                      <a
                        href={activePreviewResource.videoUrl || 'https://youtube.com'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-[#ffd100] hover:bg-[#e0b800] text-black font-bold px-4 py-2 rounded text-xs inline-flex items-center gap-1.5 transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> Open Video Stream
                      </a>
                    </div>
                  </div>
                ) : activePreviewResource.type === 'html' ? (
                  <div className="bg-white border border-gray-200 rounded p-6 space-y-4 text-center">
                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-amber-50 border border-amber-200 text-amber-700">
                      <Sparkles className="w-7 h-7" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 text-base">
                        Interactive Whiteboard Trainer & Simulator
                      </h4>
                      <p className="text-xs text-gray-500 mt-1 max-w-md mx-auto">
                        Interactive teaching drills, student practice mode, and dynamic flash demonstrations.
                      </p>
                    </div>

                    <div className="p-4 bg-amber-50/50 border border-amber-200 rounded text-left space-y-2">
                      <div className="font-bold text-amber-900 text-xs uppercase tracking-wider">
                        Instructor Teaching Simulation Module
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                        {['Flash Drill ⚡', 'Guided Practice 📖', 'Oral Test 🎤', 'Rubric Check ✓'].map((w, wi) => (
                          <div
                            key={wi}
                            className="bg-white border border-amber-200 rounded p-2.5 text-center font-bold text-gray-800 shadow-2xs hover:bg-amber-100/50 cursor-pointer transition-colors"
                          >
                            {w}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2 flex justify-center gap-3">
                      <button
                        onClick={() => alert('Launching full-screen classroom player...')}
                        className="bg-[#0054a6] hover:bg-[#004080] text-white font-semibold px-4 py-2 rounded text-xs transition-colors cursor-pointer flex items-center gap-1.5"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> Launch Classroom Player
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white border border-gray-200 rounded shadow-xs p-6 space-y-5">
                    {/* Document Header Simulation */}
                    <div className="border-b border-gray-200 pb-3 flex items-center justify-between">
                      <div>
                        <div className="text-xs font-bold text-[#0054a6] uppercase tracking-wide">
                          Miss Rennu Online Training Materials
                        </div>
                        <div className="text-base font-bold text-gray-900 mt-0.5">
                          {activePreviewResource.name}
                        </div>
                      </div>
                      <div className="text-right text-[11px] text-gray-500">
                        <div>Instructor: {currentInstructor?.fullName || 'Certified Instructor'}</div>
                        <div className="mt-1">Status: Active Curriculum</div>
                      </div>
                    </div>

                    {/* Document Content */}
                    <div className="space-y-4">
                      <div className="p-3 bg-gray-50 rounded border border-gray-200 space-y-1">
                        <div className="font-bold text-gray-800 text-xs">Instructor Guide & Pedagogy Notes:</div>
                        <p className="text-xs text-gray-600">
                          1. Review the learning goals and prerequisite skills before starting the lesson. <br />
                          2. Follow the 15-minute pacing schedule: warm-up, core drill, board work, worksheet review. <br />
                          3. Provide immediate positive feedback and record student milestones on the portal.
                        </p>
                      </div>

                      <div className="space-y-2 border border-gray-200 rounded p-4 bg-amber-50/20">
                        <div className="font-bold text-gray-800 text-xs">Curriculum Focus Topics:</div>
                        <p className="text-xs text-gray-700 leading-relaxed">
                          {selectedMaterial.description ||
                            'Complete lesson plan and classroom demonstrations for certified Miss Rennu instructors.'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="bg-gray-50 px-4 py-2.5 border-t border-gray-200 flex justify-end gap-2">
                <button
                  onClick={() => setActivePreviewResource(null)}
                  className="bg-white border border-gray-300 hover:bg-gray-100 text-gray-800 text-xs font-semibold px-3 py-1.5 rounded cursor-pointer transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // -----------------------------------------------------------------------
  // MAIN TRAINING MATERIALS LISTING VIEW
  // Columns: Training material name, Class, Levels, Subject, Topic
  // -----------------------------------------------------------------------
  return (
    <div className="w-full max-w-6xl space-y-4">
      <div className="bg-white rounded-xs border border-gray-300 shadow-xs overflow-hidden">
        {/* Yellow Header Banner */}
        <div className="bg-[#fef3c7] px-4 py-2.5 border-b border-[#fde68a] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-[#2b3a4a]" />
            <h1 className="text-[13px] sm:text-sm font-bold text-gray-900">Training Materials</h1>
          </div>
        </div>

        {/* Top Controls Row */}
        <div className="p-3.5 bg-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-gray-100">
          {/* Records per page dropdown */}
          <div className="flex items-center gap-1.5 text-xs text-gray-700">
            <select
              value={recordsPerPage}
              onChange={(e) => handleRecordsPerPageChange(Number(e.target.value))}
              className="bg-white border border-gray-300 rounded-xs px-2 py-1 text-xs focus:ring-1 focus:ring-gray-400 focus:outline-none cursor-pointer"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span>records per page</span>
          </div>

          {/* Search Box */}
          <div className="flex flex-wrap items-center gap-2 mt-2 sm:mt-0">
            <SearchableDropdown 
              options={availableLevels} 
              value={selectedLevel} 
              onChange={(val) => {
                setSelectedLevel(val);
                setSelectedSubject('');
                setCurrentPage(1);
              }}
              defaultLabel="All Levels"
              placeholder="Search levels..."
            />

            <SearchableDropdown 
              options={availableSubjects} 
              value={selectedSubject} 
              onChange={(val) => {
                setSelectedSubject(val);
                setCurrentPage(1);
              }}
              defaultLabel="All Subjects"
              placeholder="Search subjects..."
              disabled={!selectedLevel}
            />

            <div className="flex items-center">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search training materials..."
                className="border border-gray-300 rounded-l-xs px-2.5 py-1 text-xs w-48 sm:w-64 focus:outline-none focus:border-gray-400"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedLevel('');
                    setSelectedSubject('');
                    setCurrentPage(1);
                  }}
                  className="text-[#0054a6] hover:underline text-xs font-semibold cursor-pointer inline-flex items-center gap-1 px-2"
                  title="Clear search"
                  style={{ zIndex: 10 }}
                >
                  <X className="w-3 h-3" />
                </button>
              )}
              <button
                onClick={() => {}}
                className="bg-[#5c7567] hover:bg-[#4c6356] text-white px-2.5 py-1.5 rounded-r-xs transition-colors cursor-pointer flex items-center justify-center relative"
                title="Search"
              >
                <Search className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Table Content with Required Columns:
            Training material name, Level, Subject, Topic */}
        <div className="overflow-x-auto px-3.5 pb-2">
          <table className="w-full text-left border-collapse border border-gray-200">
            <thead>
              <tr className="bg-[#f0f3f5] text-gray-800 font-bold text-xs border-b border-gray-200">
                <th className="py-2.5 px-3 border-r border-gray-200 min-w-[220px] select-none font-bold">
                  Training Material Name
                </th>
                <th className="py-2.5 px-3 border-r border-gray-200 min-w-[160px] select-none font-bold">
                  Level
                </th>
                <th className="py-2.5 px-3 border-r border-gray-200 min-w-[150px] select-none font-bold">
                  Subject
                </th>
                <th className="py-2.5 px-3 min-w-[160px] select-none font-bold">
                  Topic
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-xs">
              {paginatedMaterials.map((material) => {
                const levelDisplay =
                  material.levelNames && material.levelNames.length > 0
                    ? material.levelNames.join(', ')
                    : material.levelNames && material.levelNames.length > 0
                    ? material.levelNames.join(', ')
                    : '—';

                const subjectDisplay =
                  material.subjectNames && material.subjectNames.length > 0
                    ? material.subjectNames.join(', ')
                    : '—';

                const topicDisplay =
                  material.topicNames && material.topicNames.length > 0
                    ? material.topicNames.join(', ')
                    : '—';

                return (
                  <tr key={material.id} className="hover:bg-[#fafbfc] transition-colors">
                    {/* Training material name Column with Blue Clickable Link */}
                    <td className="py-2.5 px-3 align-top border-r border-gray-200 font-normal">
                      <button
                        onClick={() => setSelectedMaterial(material)}
                        className="text-[#0054a6] hover:underline text-[12.5px] font-medium text-left cursor-pointer transition-colors block"
                      >
                        {material.name}
                      </button>
                    </td>

                    {/* Level Column */}
                    <td className="py-2.5 px-3 align-top border-r border-gray-200 text-gray-800">
                      <div className="text-[12px] leading-snug font-medium text-emerald-800">
                        {levelDisplay}
                      </div>
                    </td>

                    {/* Subject Column */}
                    <td className="py-2.5 px-3 align-top border-r border-gray-200 text-gray-800">
                      <div className="text-[12px] leading-snug">{subjectDisplay}</div>
                    </td>

                    {/* Topic Column */}
                    <td className="py-2.5 px-3 align-top text-gray-800">
                      <div className="text-[12px] leading-snug">{topicDisplay}</div>
                    </td>
                  </tr>
                );
              })}

              {paginatedMaterials.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-xs text-gray-500">
                    No matching training materials found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Bottom Pagination */}
        <div className="px-3.5 py-3 bg-white flex items-center justify-between border-t border-gray-100">
          <div className="flex items-center gap-1">
            <button
              disabled={effectivePage <= 1}
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              className={`px-3 py-1 border border-gray-300 text-xs rounded-xs font-normal transition-colors ${
                effectivePage <= 1
                  ? 'text-gray-400 bg-gray-50 cursor-not-allowed border-gray-200'
                  : 'text-gray-700 bg-white hover:bg-gray-50 cursor-pointer'
              }`}
            >
              Previous
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setCurrentPage(p)}
                className={`px-2.5 py-1 border text-xs rounded-xs font-normal transition-colors cursor-pointer ${
                  p === effectivePage
                    ? 'border-gray-400 bg-gray-200 text-gray-900 font-semibold'
                    : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                {p}
              </button>
            ))}

            <button
              disabled={effectivePage >= totalPages}
              onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
              className={`px-3 py-1 border border-gray-300 text-xs rounded-xs font-normal transition-colors ${
                effectivePage >= totalPages
                  ? 'text-gray-400 bg-gray-50 cursor-not-allowed border-gray-200'
                  : 'text-gray-700 bg-white hover:bg-gray-50 cursor-pointer'
              }`}
            >
              Next
            </button>
          </div>

          <div className="text-[11.5px] text-gray-500">
            Showing {filteredMaterials.length > 0 ? (effectivePage - 1) * recordsPerPage + 1 : 0} to{' '}
            {Math.min(effectivePage * recordsPerPage, totalRecords)} of {totalRecords} entries
          </div>
        </div>
      </div>
    </div>
  );
};
