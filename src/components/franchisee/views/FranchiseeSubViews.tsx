import React, { useState, useMemo, useRef } from 'react';
import {
  LevelItem,
  LessonItem,
  FranchiseeLevelSummary,
  BlogItem,
  StudentItem,
  FranchiseeCentre,
} from '../../../types';
import {
  Search,
  BookOpen,
  Calendar,
  User,
  Clock,
  X,
  ArrowLeft,
  AlertCircle,
  Layers,
  GraduationCap,
  Sparkles,
  FileText,
  Code,
  Video,
  Music,
  Download,
  Printer,
  Volume2,
  Check,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  FileCode,
} from 'lucide-react';
import blogConfidenceImg from '../../../assets/images/blog_confidence_1786443002494.jpg';
import blogBullyImg from '../../../assets/images/blog_bully_1786443025460.jpg';
import blogFeedingImg from '../../../assets/images/blog_feeding_1786443047526.jpg';

// =========================================================================
// Helper Component: Searchable Dropdown (for Subject, Topic, etc)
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

  // Close when clicking outside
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

// =========================================================================
// 1. ABOUT US VIEW (Screenshot 1)
// =========================================================================
export const FranchiseeAboutView: React.FC<{
  onBackToDashboard?: () => void;
}> = () => {
  return (
    <div className="w-full max-w-6xl space-y-4">
      <div className="bg-white rounded-xs border border-gray-200 shadow-xs overflow-hidden">
        {/* Yellow Header Banner */}
        <div className="bg-[#fef3c7] px-6 py-3.5 border-b border-[#fde68a]">
          <h1 className="text-base font-bold text-gray-900">About Us</h1>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-7 space-y-4 text-sm text-gray-800 leading-relaxed font-normal">
          <p>
            Miss Rennu Online is an online portal for the students and franchisees who are part of the Genius Kids family.
          </p>
          <p>
            Rennu Dhillon, founder of Genius Kids, had a vision to instill the love of learning, confidence and public speaking in every child. Since 2001, she has conceptualized thousands of engaging lessons for children of all ages that are delivered through the e-learning portal{' '}
            <a
              href="https://missrennuonline.org"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#0054a6] hover:underline"
            >
              MissRennuOnline.org
            </a>
            .
          </p>
          <p>
            Franchises have access to the curriculum to deliver to students enrolled in their classrooms. The curriculum is only accessible via their locations.
          </p>
          <p>
            Parents who children are enrolled and in good standing at Genius Kids register to access homework assignments and additional practice review lessons. Projects are assigned on a monthly basis in the class level they are registered in.
          </p>
          <p>
            Miss Rennu is an expert in early education who has been featured on various media portals. She is a regular guest on many podcasts. Since 2001, thousands of children have emerged from the program and Genius Kids prodigies stand out wherever they are with their beaming personalities, confidence and public speaking skills.
          </p>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 2. BLOGS VIEW (Screenshot 2)
// =========================================================================
export const FranchiseeBlogsView: React.FC<{
  blogs: BlogItem[];
  onBackToDashboard?: () => void;
}> = ({ blogs }) => {
  const [selectedArticle, setSelectedArticle] = useState<BlogItem | null>(null);

  // Exact static blogs with images from Screenshot 2
  const blogList: (BlogItem & { imageSrc: string })[] = [
    {
      id: 'blog-1',
      title: 'Developing Confidence In Kids',
      date: 'Aug 07 , 2023',
      category: 'Building Confidence',
      summary: '5 tips of how to build confidence in your kids.',
      imageSrc: blogConfidenceImg,
      author: 'Rennu Dhillon',
      readTime: '4 min read',
      content: `Confidence is one of the greatest gifts parents and educators can give to children. When children have high self-esteem, they take on challenges with enthusiasm, bounce back faster from failures, and forge healthier social relationships.

5 Tips of How to Build Confidence in Your Kids:
1. Praise effort rather than outcome: Celebrate the hard work, perseverance, and resilience shown rather than just the final grade or victory.
2. Encourage healthy risk-taking: Allow children to explore unfamiliar tasks, whether learning to ride a bike, asking questions in class, or speaking in front of peers.
3. Foster self-advocacy: Encourage children to express their opinions respectfully and articulate their needs politely.
4. Model positive self-talk: Children mimic how adults handle stress, frustration, and errors. Show them how to turn a mistake into a learning moment.
5. Provide opportunities for mastery: Give them age-appropriate responsibilities at home and in the classroom to nurture independence.`,
    },
    {
      id: 'blog-2',
      title: 'Help, My Child is a Bully',
      date: 'May 19 , 2021',
      category: 'Bullying',
      summary: 'Acceptance of the problem is the first step to helping our children.',
      imageSrc: blogBullyImg,
      author: 'Miss Rennu Online Team',
      readTime: '5 min read',
      content: `Hearing that your child might be teasing, excluding, or bullying others can be distressing for any parent. However, early acknowledgment and constructive intervention lead to positive lifelong behavioral change.

Understanding the Root Cause and Taking Action:
• Seek first to listen: Understand what triggers the aggressive or exclusionary behavior. Often it stems from peer pressure, insecurity, or unmet emotional needs.
• Cultivate empathy through literature and role-play: Read stories highlighting different perspectives and discuss how words and actions impact others.
• Set firm, consistent boundaries: Make it unequivocally clear that bullying behavior is never acceptable.
• Partner closely with educators and centre directors for aligned, constructive support.`,
    },
    {
      id: 'blog-3',
      title: 'Force Feeding Leads to Negative Consequences',
      date: 'May 15 , 2021',
      category: 'Healthy Eating Habits',
      summary: 'Force feeding should be completely avoided. Instead focus on mealtimes being a positive experience for all.',
      imageSrc: blogFeedingImg,
      author: 'Health & Nutrition Desk',
      readTime: '3 min read',
      content: `Mealtimes with toddlers and young children can sometimes feel challenging. However, pediatric and nutritional research consistently emphasizes that force-feeding causes food aversions, emotional resistance, and disrupts a child's natural satiety cues.

Better Approaches to Mealtime Harmony:
• Offer balanced portions and let the child decide how much to eat according to their natural appetite.
• Make mealtimes pleasant, distraction-free social moments where the family connects.
• Involve children in colorful meal preparation, washing vegetables, and arranging plates.
• Introduce new foods patiently and repeatedly without pressure or coercion.`,
    },
    // Extra blogs from state if any
    ...blogs
      .filter((b) => !['blog-1', 'blog-2', 'blog-3'].includes(b.id))
      .map((b) => ({
        ...b,
        imageSrc: blogConfidenceImg,
      })),
  ];

  return (
    <div className="w-full max-w-6xl space-y-4">
      <div className="bg-white rounded-xs border border-gray-200 shadow-xs overflow-hidden">
        {/* Yellow Header Banner */}
        <div className="bg-[#fef3c7] px-6 py-3.5 border-b border-[#fde68a]">
          <h1 className="text-base font-bold text-gray-900">Blogs</h1>
        </div>

        {/* Blog items list */}
        <div className="divide-y divide-gray-200">
          {blogList.map((blog) => (
            <div
              key={blog.id}
              className="p-6 flex flex-col sm:flex-row items-start gap-6 hover:bg-gray-50/40 transition-colors"
            >
              {/* Blog Image Thumbnail */}
              <div className="w-full sm:w-64 h-40 shrink-0 overflow-hidden bg-white flex items-center justify-center border border-gray-100 rounded-none">
                <img
                  src={blog.imageSrc}
                  alt={blog.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Blog Text Content */}
              <div className="flex-1 space-y-1.5 min-w-0">
                <div className="text-xs text-gray-500 font-normal">{blog.date}</div>
                <h2
                  onClick={() => setSelectedArticle(blog)}
                  className="text-base sm:text-lg font-bold text-gray-900 hover:text-[#0054a6] cursor-pointer transition-colors tracking-tight"
                >
                  {blog.title}
                </h2>
                <div className="text-xs">
                  <span className="font-bold text-gray-900">Category : </span>
                  <span className="text-gray-700">{blog.category || 'Building Confidence'}</span>
                </div>
                <p className="text-xs sm:text-sm text-gray-700 leading-relaxed pt-1">
                  {blog.summary}{' '}
                  <button
                    onClick={() => setSelectedArticle(blog)}
                    className="text-[#0054a6] hover:underline font-medium cursor-pointer"
                  >
                    Read more
                  </button>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Blog Article Reader Modal */}
      {selectedArticle && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-xs shadow-2xl border border-gray-200 overflow-hidden flex flex-col max-h-[85vh]">
            <div className="bg-[#365341] text-white px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#ffd100]" />
                <span className="font-bold text-sm">Miss Rennu Educational Blog</span>
              </div>
              <button
                onClick={() => setSelectedArticle(null)}
                className="text-white/80 hover:text-white p-1 rounded hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <div>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded uppercase tracking-wider">
                  {selectedArticle.category || 'Parenting & Education'}
                </span>
                <h1 className="text-xl font-bold text-gray-900 mt-2">
                  {selectedArticle.title}
                </h1>
                <div className="flex items-center gap-4 text-xs text-gray-500 mt-2 pb-3 border-b border-gray-100">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {selectedArticle.date}
                  </span>
                  <span className="flex items-center gap-1">
                    <User className="w-3.5 h-3.5" />
                    {selectedArticle.author || 'Rennu Dhillon'}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {selectedArticle.readTime || '4 min read'}
                  </span>
                </div>
              </div>

              <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                {selectedArticle.content || selectedArticle.summary}
              </div>
            </div>

            <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 flex justify-end">
              <button
                onClick={() => setSelectedArticle(null)}
                className="bg-[#365341] text-white px-5 py-1.5 rounded-xs text-xs font-semibold hover:bg-[#2c4435] cursor-pointer"
              >
                Close Article
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// =========================================================================
// 3. COPYRIGHT POLICY VIEW (Screenshot 3)
// =========================================================================
export const FranchiseeCopyrightView: React.FC<{
  onBackToDashboard?: () => void;
}> = () => {
  return (
    <div className="w-full max-w-6xl space-y-4">
      <div className="bg-white rounded-xs border border-gray-200 shadow-xs overflow-hidden">
        {/* Yellow Header Banner */}
        <div className="bg-[#fef3c7] px-6 py-3.5 border-b border-[#fde68a]">
          <h1 className="text-base font-bold text-gray-900">Copyright Policy</h1>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-7 space-y-4 text-sm text-gray-800 leading-relaxed font-normal">
          <p>
            Copyright ©Genius Kids Development 2021, ©Genius Kids Inc 2021 , ©Miss Rennu Online.org 2021 All Rights Reserved
          </p>
          <p>
            All files and information contained in this Website or Blog are copyrighted by/to Genius Kids Inc, Genius Kids Development and Miss Rennu Online.org and may not be duplicated, copied, modified or adapted, in any way without our written permission. Our Website or Blog may contain our service marks or trademarks as well as those of our affiliates or other companies, in the form of words, graphics, and logos. Your use of our Website, Blog or Services does not constitute any right or license for you to use our service marks or trademarks, without the prior written permission of Genius Kids Inc, Genius Kids Development and Miss Rennu Online.org . Our Content, as found within our Website, Blog and Services, is protected under United States and foreign copyrights. The copying, redistribution, use or publication by you of any such Content, is strictly prohibited. Your use of our Website and Services does not grant you any ownership rights to our Content.
          </p>
          <p>
            Copyright All Rights Reserved.- Genius Kids Inc, Genius Kids Development and Miss Rennu Online.org
          </p>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 4. CONTACT US VIEW (Screenshot 4)
// =========================================================================
export const FranchiseeContactView: React.FC<{
  currentFranchisee: FranchiseeCentre;
  onBackToDashboard?: () => void;
}> = ({ currentFranchisee }) => {
  const [centreName, setCentreName] = useState(
    currentFranchisee?.centreName || ''
  );
  const [email, setEmail] = useState(
    currentFranchisee?.email || ''
  );
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setMessage('');
    }, 4000);
  };

  return (
    <div className="w-full max-w-6xl space-y-4">
      <div className="bg-white rounded-xs border border-gray-200 shadow-xs overflow-hidden">
        {/* Yellow Header Banner */}
        <div className="bg-[#fef3c7] px-6 py-3.5 border-b border-[#fde68a]">
          <h1 className="text-base font-bold text-gray-900">Contact Us</h1>
        </div>

        {/* Form Body matching Screenshot 4 */}
        <div className="p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-3.5 max-w-xl">
            <div>
              <input
                type="text"
                value={centreName}
                onChange={(e) => setCentreName(e.target.value)}
                className="w-full bg-[#f0f4f8] text-gray-800 text-sm px-4 py-3 rounded-xs border-none focus:outline-none focus:ring-1 focus:ring-blue-400 placeholder:text-gray-500 font-normal"
                placeholder="Centre Name"
              />
            </div>

            <div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#f0f4f8] text-gray-800 text-sm px-4 py-3 rounded-xs border-none focus:outline-none focus:ring-1 focus:ring-blue-400 placeholder:text-gray-500 font-normal"
                placeholder="Contact Email"
              />
            </div>

            <div>
              <textarea
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Message"
                className="w-full bg-[#f0f4f8] text-gray-800 text-sm px-4 py-3 rounded-xs border-none focus:outline-none focus:ring-1 focus:ring-blue-400 placeholder:text-gray-500 resize-y font-normal"
              />
            </div>

            <div className="pt-3 flex justify-center">
              <button
                type="submit"
                className="bg-[#1800cf] hover:bg-[#12009f] text-white font-bold text-sm px-10 py-2.5 rounded-xs transition-colors shadow-xs cursor-pointer"
              >
                Submit
              </button>
            </div>

            {submitted && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xs text-center font-medium mt-3">
                ✓ Thank you! Your message has been sent to Miss Rennu Administration.
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 5. TERMS AND CONDITIONS VIEW
// =========================================================================
export const FranchiseeTermsView: React.FC<{
  onBackToDashboard?: () => void;
}> = () => {
  return (
    <div className="w-full max-w-6xl space-y-4">
      <div className="bg-white rounded-xs border border-gray-200 shadow-xs overflow-hidden">
        {/* Yellow Header Banner */}
        <div className="bg-[#fef3c7] px-6 py-3.5 border-b border-[#fde68a]">
          <h1 className="text-base font-bold text-gray-900">Terms and Conditions</h1>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-7 space-y-4 text-sm text-gray-800 leading-relaxed font-normal">
          <p>
            Welcome to Miss Rennu Online. By accessing or using this portal, franchisees, instructors, and authorized users agree to comply with and be bound by the following operating terms and conditions.
          </p>
          
          <div className="space-y-3 pt-2">
            <div>
              <h3 className="font-bold text-gray-900 text-sm">1. Authorized Location & IP Access</h3>
              <p className="text-gray-700 text-xs sm:text-sm mt-0.5">
                Curriculum materials, lesson decks, videos, and worksheets may only be accessed from the registered physical premises of the authorized franchise centre. Geofencing and static IP verification are enforced.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-gray-900 text-sm">2. Proprietary Intellectual Property</h3>
              <p className="text-gray-700 text-xs sm:text-sm mt-0.5">
                All lessons, pedagogy materials, characters, speech modules, and audio/video media are proprietary property of Genius Kids Inc. and Miss Rennu Online. Redistribution, recording, or unauthorized copying is strictly prohibited.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-gray-900 text-sm">3. Student Roster & Data Privacy</h3>
              <p className="text-gray-700 text-xs sm:text-sm mt-0.5">
                Centres are responsible for maintaining accurate student attendance and enrolment records. All personal student information is safeguarded under strict privacy guidelines in compliance with COPPA and FERPA.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-gray-900 text-sm">4. Instructor Certification & Quality Standards</h3>
              <p className="text-gray-700 text-xs sm:text-sm mt-0.5">
                All instructors delivering the Miss Rennu curriculum must hold active certification and adhere to Genius Kids instructional guidelines and child safety standards.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 6. LEVELS VIEW
// =========================================================================
// =========================================================================
// 6. LEVELS VIEW & LEVEL DETAIL (Inspired by screenshot with actual admin levels)
// =========================================================================
export const FranchiseeLevelsView: React.FC<{
  levels: LevelItem[];
  allLevels?: LevelItem[];
  lessons?: LessonItem[];
  onBackToDashboard?: () => void;
  selectedDate?: string;
  onSelectDate?: (date: string) => void;
  initialSelectedLevelId?: string | null;
}> = ({
  levels,
  allLevels = [],
  lessons = [],
  onBackToDashboard,
  selectedDate,
  onSelectDate,
  initialSelectedLevelId,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [lessonSearchTerm, setLessonSearchTerm] = useState('');
  const [recordsPerPage, setRecordsPerPage] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const findLevelByIdOrName = (idOrName: string): LevelItem | null => {
    if (!idOrName) return null;
    const searchPool = [...levels, ...allLevels];
    const match = searchPool.find(
      (l) =>
        l.id === idOrName ||
        l.name.toLowerCase().trim() === idOrName.toLowerCase().trim() ||
        l.name.toLowerCase().includes(idOrName.toLowerCase()) ||
        idOrName.toLowerCase().includes(l.name.toLowerCase())
    );
    if (match) return match;
    return {
      id: idOrName,
      name: idOrName,
      levelId: '',
      levelName: 'Curriculum Level',
      monthsSelected: [],
      seqNo: 1,
      status: 'Active',
    };
  };

  const [selectedLevel, setSelectedLevel] = useState<LevelItem | null>(() => {
    if (initialSelectedLevelId) {
      return findLevelByIdOrName(initialSelectedLevelId);
    }
    return null;
  });
  const [expandedLessonIds, setExpandedLessonIds] = useState<Set<string>>(new Set(['l1-5']));
  const [activePreviewResource, setActivePreviewResource] = useState<{
    name: string;
    type: string;
    lessonName: string;
  } | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const lessonSearchInputRef = useRef<HTMLInputElement>(null);

  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [selectedTopic, setSelectedTopic] = useState<string>('');



  // Sync selected level if initialSelectedLevelId changes (e.g. from Dashboard click)
  React.useEffect(() => {
    if (initialSelectedLevelId) {
      const match = findLevelByIdOrName(initialSelectedLevelId);
      setSelectedLevel(match);
      setLessonSearchTerm('');
    } else if (initialSelectedLevelId === null) {
      setSelectedLevel(null);
    }
  }, [initialSelectedLevelId, levels, allLevels]);

  // Reset pagination when levels list changes (e.g. date switched)
  React.useEffect(() => {
    setCurrentPage(1);
  }, [levels]);

  // Helper to find lessons associated with a level from actual admin dataset
  // Strictly returns only lessons created for / associated with the specified level
  const getLessonsForLevel = (level: LevelItem): LessonItem[] => {
    if (!level) return [];
    const levelIdStr = String(level.id).toLowerCase().trim();
    const levelNameStr = (level.name || '').toLowerCase().trim();

    return lessons.filter((lesson) => {
      // 1. Direct match by level ID
      const matchId =
        lesson.levelIds &&
        lesson.levelIds.some(
          (lid) => String(lid).toLowerCase().trim() === levelIdStr
        );

      // 2. Direct match by level Name
      const matchName =
        lesson.levelNames &&
        lesson.levelNames.some((ln) => {
          if (!ln) return false;
          const l1 = ln.toLowerCase().trim();
          return l1 === levelNameStr;
        });

      // 3. Match if lesson's class is explicitly assigned to this level's name
      const matchClassAsLevel =
        lesson.levelNames &&
        lesson.levelNames.some((cn) => {
          if (!cn) return false;
          const c1 = cn.toLowerCase().trim();
          return c1 === levelNameStr;
        });

      return Boolean(matchId || matchName || matchClassAsLevel);
    });
  };

  const availableSubjects = useMemo(() => {
    const subjects = new Set<string>();
    const targetLevels = selectedLevel ? [selectedLevel] : levels;

    targetLevels.forEach(level => {
      const levelLessons = getLessonsForLevel(level);
      levelLessons.forEach(lesson => {
        if (lesson.subjectNames) {
          lesson.subjectNames.forEach(s => subjects.add(s.trim()));
        }
      });
    });
    return Array.from(subjects).sort((a, b) => a.localeCompare(b));
  }, [levels, selectedLevel]);

  const availableTopics = useMemo(() => {
    if (!selectedSubject) return [];
    
    const topics = new Set<string>();
    const targetLevels = selectedLevel ? [selectedLevel] : levels;

    targetLevels.forEach(level => {
      const levelLessons = getLessonsForLevel(level);
      levelLessons.forEach(lesson => {
        // Only include topics for lessons that match the selected subject
        if (lesson.subjectNames && lesson.subjectNames.some(s => s.trim() === selectedSubject)) {
          if (lesson.topicNames) {
            lesson.topicNames.forEach(t => topics.add(t.trim()));
          }
        }
      });
    });
    return Array.from(topics).sort((a, b) => a.localeCompare(b));
  }, [levels, selectedLevel, selectedSubject]);

  const toggleLesson = (id: string) => {
    setExpandedLessonIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Filter levels strictly by level name based on search term AND selected subject
  const filteredLevels = useMemo(() => {
    const rawTerm = searchTerm.trim().toLowerCase();
    
    return levels.filter((level) => {
      // 1. Search term filter
      if (rawTerm) {
        const levelName = (level.name || '').toLowerCase();
        if (!levelName.includes(rawTerm)) return false;
      }
      
      // 2. Subject filter
      if (selectedSubject) {
        const levelLessons = getLessonsForLevel(level);
        const hasMatchingSubject = levelLessons.some(lesson => 
          lesson.subjectNames?.some(s => s.trim() === selectedSubject)
        );
        if (!hasMatchingSubject) return false;
      }
      
      // 3. Topic filter
      if (selectedTopic) {
        const levelLessons = getLessonsForLevel(level);
        const hasMatchingTopic = levelLessons.some(lesson => 
          lesson.topicNames?.some(t => t.trim() === selectedTopic)
        );
        if (!hasMatchingTopic) return false;
      }
      
      return true;
    });
  }, [levels, searchTerm, selectedSubject]);

  // Pagination calculation
  const totalRecords = filteredLevels.length;
  const totalPages = Math.max(1, Math.ceil(totalRecords / recordsPerPage));
  const effectivePage = Math.min(currentPage, totalPages);

  const paginatedLevels = useMemo(() => {
    const startIndex = (effectivePage - 1) * recordsPerPage;
    return filteredLevels.slice(startIndex, startIndex + recordsPerPage);
  }, [filteredLevels, effectivePage, recordsPerPage]);

  // Reset page to 1 if search term or records per page change
  const handleSearchChange = (val: string) => {
    setSearchTerm(val);
    setCurrentPage(1);
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    setCurrentPage(1);
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  };

  const handleRecordsPerPageChange = (val: number) => {
    setRecordsPerPage(val);
    setCurrentPage(1);
  };

  // -----------------------------------------------------------------------
  // LEVEL DETAIL VIEW (EXACTLY MATCHING ATTACHED SCREENSHOTS 1 & 2)
  // -----------------------------------------------------------------------
  if (selectedLevel) {
    const levelLessons = getLessonsForLevel(selectedLevel);
    const filteredLessons = levelLessons.filter((lesson) => {
      const term = lessonSearchTerm.trim().toLowerCase();
      if (term && !(lesson.name || '').toLowerCase().includes(term)) return false;
      
      if (selectedSubject && !lesson.subjectNames?.some(s => s.trim() === selectedSubject)) return false;
      
      if (selectedTopic && !lesson.topicNames?.some(t => t.trim() === selectedTopic)) return false;
      
      return true;
    });

    return (
      <div className="w-full max-w-5xl space-y-3 font-sans pb-10">
        {/* Level Detail Top Toolbar with Search and current level */}
        <div className="bg-white border border-gray-200 rounded-xs px-3.5 py-2.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-gray-900 text-xs sm:text-[13px]">
              Level: {selectedLevel.name}
            </span>
            {lessonSearchTerm.trim() && (
              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                {filteredLessons.length} of {levelLessons.length} lesson{levelLessons.length === 1 ? '' : 's'}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto mt-2 sm:mt-0">
            <SearchableDropdown 
              options={availableSubjects} 
              value={selectedSubject} 
              onChange={(val) => {
                setSelectedSubject(val);
                setSelectedTopic('');
              }} 
              defaultLabel="All Subjects"
              placeholder="Search subjects..."
            />
            
            <SearchableDropdown 
              options={availableTopics} 
              value={selectedTopic} 
              onChange={setSelectedTopic} 
              defaultLabel="All Topics"
              placeholder="Search topics..."
              disabled={!selectedSubject}
            />

            {/* Lesson Search Box matching portal style */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (lessonSearchInputRef.current) {
                  lessonSearchInputRef.current.focus();
                }
              }}
              className="flex items-center w-full sm:w-auto"
            >
              <div className="relative flex items-center w-full sm:w-auto">
                <input
                  ref={lessonSearchInputRef}
                  type="text"
                  value={lessonSearchTerm}
                  onChange={(e) => setLessonSearchTerm(e.target.value)}
                  placeholder="Search lessons by name..."
                  className="border border-gray-300 rounded-l-xs px-2.5 py-1 text-xs w-full sm:w-60 focus:outline-none focus:border-gray-400 pr-6"
                />
                {lessonSearchTerm && (
                  <button
                    type="button"
                    onClick={() => {
                      setLessonSearchTerm('');
                      if (lessonSearchInputRef.current) {
                        lessonSearchInputRef.current.focus();
                      }
                    }}
                    className="absolute right-1.5 text-gray-400 hover:text-gray-700 text-xs p-0.5 cursor-pointer"
                    title="Clear search"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                onClick={() => {
                  if (lessonSearchInputRef.current) {
                    lessonSearchInputRef.current.focus();
                  }
                }}
                className="bg-[#5c7567] hover:bg-[#4c6356] active:bg-[#3d5145] text-white px-2.5 py-1.5 rounded-r-xs transition-colors cursor-pointer flex items-center justify-center shrink-0"
                title="Search lessons"
              >
                <Search className="w-3.5 h-3.5" />
              </button>
            </form>

            <button
              onClick={(e) => {
                e.stopPropagation();
                setSelectedLevel(null);
                setLessonSearchTerm('');
                setSelectedSubject('');
                setSelectedTopic('');
              }}
              className="text-gray-600 border border-gray-300 hover:bg-gray-100 text-xs font-medium flex items-center justify-center gap-1 cursor-pointer rounded-xs px-2.5 py-1.5 transition-colors ml-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>
          </div>
        </div>

        {/* If no lessons found for this level at all */}
        {levelLessons.length === 0 && (
          <div className="bg-white border border-[#ecd5b0] rounded-xs p-6 text-center space-y-3 shadow-2xs">
            <p className="text-sm text-gray-600">No lessons currently assigned to {selectedLevel.name}.</p>
            <button
              onClick={() => {
                setSelectedLevel(null);
                setLessonSearchTerm('');
                setSelectedSubject('');
                setSelectedTopic('');
              }}
              className="text-[#0054a6] hover:underline text-xs inline-flex items-center gap-1 cursor-pointer font-medium"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Levels List
            </button>
          </div>
        )}

        {/* If lessons exist for level but none match search term */}
        {levelLessons.length > 0 && filteredLessons.length === 0 && (
          <div className="bg-white border border-[#ecd5b0] rounded-xs p-8 text-center space-y-2.5 shadow-2xs">
            <p className="text-xs sm:text-[13px] text-gray-700 font-medium">
              No lessons found matching "{lessonSearchTerm}".
            </p>
            <button
              type="button"
              onClick={() => {
                setLessonSearchTerm('');
                setSelectedSubject('');
                setSelectedTopic('');
                if (lessonSearchInputRef.current) {
                  lessonSearchInputRef.current.focus();
                }
              }}
              className="text-[#0054a6] hover:underline text-xs inline-flex items-center gap-1 cursor-pointer font-medium"
            >
              <X className="w-3.5 h-3.5" /> Clear search filter
            </button>
          </div>
        )}

        {/* List of Expandable Lesson Cards */}
        {filteredLessons.map((lesson, index) => {
          const isExpanded = expandedLessonIds.has(lesson.id);
          const isFirst = index === 0;

          // Default attachments if not explicitly customized
          const attachments = lesson.attachments || [
            { name: `${lesson.name} - Additional Review`, type: 'pdf' },
            { name: `${lesson.name} - Writing Practice`, type: 'pdf' },
            { name: 'My Phonics Write and Draw Worksheet', type: 'pdf' },
            { name: 'My Q Book Read & Color', type: 'pdf' },
            { name: `${lesson.name} HTML`, type: 'html' },
          ];

          const classDisplay =
            lesson.levelNames && lesson.levelNames.length > 0
              ? lesson.levelNames.join(', ')
              : 'Pre-Kindergarten, Preschool';

          const subjectDisplay =
            lesson.subjectNames && lesson.subjectNames.length > 0
              ? lesson.subjectNames.join(' , ')
              : 'Phonics for Preschool , Phonics for PreK & TK';

          const topicDisplay =
            lesson.topicNames && lesson.topicNames.length > 0
              ? lesson.topicNames.join(', ')
              : 'My Phonics Book Series 1';

          const levelDisplay = selectedLevel.name;

          const descriptionDisplay =
            lesson.description ||
            'This series of lessons is perfect to teach and reinforce sounds to ages 3+, and for teaching vocabulary to Preschool & Pre-K to Transitional Kindergarten level. Younger age groups master the sound and learn to name things with that sound. Ages 4-5+ children write the word, learn the meaning and make simple sentences with the word. Spelling Tests can be given to the older students. Use worksheets to write the words. Be sure to complete the additional worksheets for reinforcement. In this lesson we will master the phonetic sound Qq.';

          return (
            <div
              key={lesson.id}
              className="border border-[#ecd5b0] rounded-xs bg-[#faeed7] overflow-hidden shadow-2xs transition-all"
            >
              {/* Beige Header Bar matching screenshot */}
              <div
                onClick={() => toggleLesson(lesson.id)}
                className="bg-[#faeed7] hover:bg-[#f6ebd4] px-4 py-2.5 sm:px-5 sm:py-3 flex items-center justify-between gap-3 cursor-pointer select-none transition-colors"
              >
                <div className="font-bold text-gray-900 text-xs sm:text-[13.5px] tracking-tight flex-1">
                  {lesson.name}
                </div>

                <div className="flex items-center gap-3 shrink-0 text-right">
                  <div className="hidden md:flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-[11px] sm:text-xs text-gray-600 font-medium">
                    <span className="truncate max-w-[150px] lg:max-w-[200px]" title={subjectDisplay}>{subjectDisplay}</span>
                    <span className="hidden sm:inline-block text-gray-300">|</span>
                    <span className="truncate max-w-[150px] lg:max-w-[200px] text-gray-500 font-normal" title={topicDisplay}>{topicDisplay}</span>
                  </div>

                  {/* On the top/first item, display "<- Back" as shown in screenshot */}
                  {/* Removed Back button from here as requested */}
                </div>
              </div>

              {/* Collapsible Content Panel (Screenshot 2) */}
              {isExpanded && (
                <div className="bg-white border-t border-[#ecd5b0] p-4 sm:p-5 text-xs sm:text-[13px] text-gray-800 space-y-2.5 leading-relaxed">
                  {/* Metadata Fields */}
                  <div className="space-y-1.5 pb-1">
                    <div>
                      <span className="font-bold text-gray-900">Level : </span>
                      <span className="text-gray-800">{classDisplay}</span>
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

                  {/* Attachments Section with Amber Bordered Icons */}
                  {attachments && attachments.length > 0 && (
                    <div className="pt-2 space-y-2.5 border-t border-gray-100">
                      {attachments.map((att, attIdx) => {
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
                                lessonName: lesson.name,
                              })
                            }
                          >
                            {/* Icon Container matching Screenshot 2 */}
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
              )}
            </div>
          );
        })}

        {/* Resource Preview Modal (for Worksheet PDFs, HTML interactive drills, etc.) */}
        {activePreviewResource && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
            <div className="bg-white rounded-sm border border-gray-300 shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[90vh]">
              {/* Modal Header */}
              <div className="bg-[#fef3c7] px-4 py-3 border-b border-[#fde68a] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-amber-100 rounded border border-amber-300 text-amber-800">
                    {activePreviewResource.type === 'pdf' ? (
                      <FileText className="w-4 h-4" />
                    ) : (
                      <Code className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-bold text-gray-900 leading-tight">
                      {activePreviewResource.name}
                    </h3>
                    <p className="text-[11px] text-gray-600">
                      {activePreviewResource.lessonName} • {selectedLevel.name}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      alert(`Printing worksheet: ${activePreviewResource.name}`);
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
                {activePreviewResource.type === 'html' ? (
                  <div className="bg-white border border-gray-200 rounded p-6 space-y-4 text-center">
                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-amber-50 border border-amber-200 text-amber-700">
                      <Sparkles className="w-7 h-7" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 text-base">
                        Interactive HTML5 Phonics Activity
                      </h4>
                      <p className="text-xs text-gray-500 mt-1 max-w-md mx-auto">
                        Sound drills, interactive word building, voice pronunciation, and instant quiz scoring.
                      </p>
                    </div>

                    <div className="p-4 bg-amber-50/50 border border-amber-200 rounded text-left space-y-2">
                      <div className="font-bold text-amber-900 text-xs uppercase tracking-wider">
                        Phonetic Focus: Letter Qq Sound
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                        {['Queen 👑', 'Quilt 🧵', 'Quiet 🤫', 'Quick ⚡'].map((w, wi) => (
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
                        onClick={() => alert('Launching full-screen interactive player in classroom mode...')}
                        className="bg-[#0054a6] hover:bg-[#004080] text-white font-semibold px-4 py-2 rounded text-xs transition-colors cursor-pointer flex items-center gap-1.5"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> Launch Classroom Player
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white border border-gray-200 rounded shadow-xs p-6 space-y-5">
                    {/* Worksheet Header Simulation */}
                    <div className="border-b border-gray-200 pb-3 flex items-center justify-between">
                      <div>
                        <div className="text-xs font-bold text-[#0054a6] uppercase tracking-wide">
                          Genius Kids Phonics Series
                        </div>
                        <div className="text-base font-bold text-gray-900 mt-0.5">
                          {activePreviewResource.name}
                        </div>
                      </div>
                      <div className="text-right text-[11px] text-gray-500">
                        <div>Name: _________________</div>
                        <div className="mt-1">Date: _________________</div>
                      </div>
                    </div>

                    {/* Worksheet Content */}
                    <div className="space-y-4">
                      <div className="p-3 bg-gray-50 rounded border border-gray-200 space-y-1">
                        <div className="font-bold text-gray-800 text-xs">Instructions:</div>
                        <p className="text-xs text-gray-600">
                          1. Say the sound aloud clearly. <br />
                          2. Trace the uppercase and lowercase letters on the lines below. <br />
                          3. Color the objects that start with this phonetic sound.
                        </p>
                      </div>

                      {/* Letter Practice Lines */}
                      <div className="space-y-2 border border-gray-200 rounded p-4 bg-amber-50/20">
                        <div className="font-bold text-gray-800 text-xs">Penmanship & Writing Practice:</div>
                        <div className="h-9 border-b border-gray-300 border-dashed flex items-center px-3 font-mono text-gray-400 text-sm select-none">
                          Q  Q  Q  Q  Q  Q  Q  Q  Q
                        </div>
                        <div className="h-9 border-b border-gray-300 border-dashed flex items-center px-3 font-mono text-gray-400 text-sm select-none">
                          q  q  q  q  q  q  q  q  q
                        </div>
                      </div>

                      {/* Vocabulary Words */}
                      <div className="space-y-2">
                        <div className="font-bold text-gray-800 text-xs">Vocabulary Words:</div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                          <div className="p-2.5 border border-gray-200 rounded bg-gray-50 font-medium">
                            1. Queen
                          </div>
                          <div className="p-2.5 border border-gray-200 rounded bg-gray-50 font-medium">
                            2. Quilt
                          </div>
                          <div className="p-2.5 border border-gray-200 rounded bg-gray-50 font-medium">
                            3. Quiet
                          </div>
                          <div className="p-2.5 border border-gray-200 rounded bg-gray-50 font-medium">
                            4. Quick
                          </div>
                          <div className="p-2.5 border border-gray-200 rounded bg-gray-50 font-medium">
                            5. Question
                          </div>
                          <div className="p-2.5 border border-gray-200 rounded bg-gray-50 font-medium">
                            6. Quail
                          </div>
                        </div>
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
  // MAIN LEVEL LISTING VIEW (EXACTLY MATCHING ATTACHED SCREENSHOT)
  // -----------------------------------------------------------------------
  return (
    <div className="w-full max-w-6xl space-y-4">
      <div className="bg-white rounded-xs border border-gray-300 shadow-xs overflow-hidden">
        {/* Yellow Header Banner matching screenshot */}
        <div className="bg-[#fef3c7] px-4 py-2.5 border-b border-[#fde68a]">
          <h1 className="text-[13px] sm:text-sm font-bold text-gray-900">Levels</h1>
        </div>

        {levels.length === 0 ? (
          <div className="p-8 text-center space-y-3 bg-white">
            <div className="w-12 h-12 rounded-full border-2 border-gray-200 bg-gray-50 flex items-center justify-center mx-auto text-gray-400">
              <Calendar className="w-6 h-6 stroke-[1.5]" />
            </div>
            <p className="text-sm font-semibold text-gray-700">No level assigned to the selected month.</p>
            <p className="text-xs text-gray-500 max-w-md mx-auto leading-relaxed">
              There are no curriculum levels scheduled for this selected period. You can switch dates from the date selector in the top navbar.
            </p>
          </div>
        ) : (
          <>
            {/* Top Controls Row matching screenshot */}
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

              {/* Search Box with dark greenish Search Button matching screenshot */}
              <div className="flex flex-wrap items-center gap-2 mt-2 sm:mt-0">
                <SearchableDropdown 
                  options={availableSubjects} 
                  value={selectedSubject} 
                  onChange={(val) => {
                    setSelectedSubject(val);
                    setSelectedTopic('');
                    setCurrentPage(1);
                  }}
                  defaultLabel="All Subjects"
                  placeholder="Search subjects..."
                />

                <SearchableDropdown 
                  options={availableTopics} 
                  value={selectedTopic} 
                  onChange={(val) => {
                    setSelectedTopic(val);
                    setCurrentPage(1);
                  }}
                  defaultLabel="All Topics"
                  placeholder="Search topics..."
                  disabled={!selectedSubject}
                />

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (searchInputRef.current) {
                      searchInputRef.current.focus();
                    }
                  }}
                  className="flex items-center"
                >
                  <div className="relative flex items-center">
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={searchTerm}
                      onChange={(e) => handleSearchChange(e.target.value)}
                      placeholder="Search..."
                      className="border border-gray-300 rounded-l-xs px-2.5 py-1 text-xs w-48 sm:w-56 focus:outline-none focus:border-gray-400 pr-6"
                    />
                    {searchTerm && (
                      <button
                        type="button"
                        onClick={handleClearSearch}
                        className="absolute right-1.5 text-gray-400 hover:text-gray-700 text-xs p-0.5 cursor-pointer"
                        title="Clear search"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  <button
                    type="submit"
                    onClick={() => {
                      if (searchInputRef.current) {
                        searchInputRef.current.focus();
                      }
                    }}
                    className="bg-[#5c7567] hover:bg-[#4c6356] active:bg-[#3d5145] text-white px-2.5 py-1.5 rounded-r-xs transition-colors cursor-pointer flex items-center justify-center"
                    title="Search"
                  >
                    <Search className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            </div>

            {/* Table Content matching screenshot */}
            <div className="overflow-x-auto px-3.5 pb-2">
              <table className="w-full text-left border-collapse border border-gray-200">
                <thead>
                  <tr className="bg-[#f0f3f5] text-gray-800 font-bold text-xs border-b border-gray-200">
                    <th className="py-2.5 px-3 border-r border-gray-200 w-16 text-center select-none font-bold">
                      Seq
                    </th>
                    <th className="py-2.5 px-3 border-r border-gray-200 select-none font-bold">
                      Level
                    </th>
                    <th className="py-2.5 px-3 select-none font-bold text-center w-32">
                      Lessons
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 text-xs">
                  {paginatedLevels.map((level, index) => {
                    const levelLessons = getLessonsForLevel(level);
                    const seqNumber = (currentPage - 1) * recordsPerPage + index + 1;

                    return (
                      <tr key={level.id} className="hover:bg-[#fafbfc] transition-colors">
                        <td className="py-2.5 px-3 align-top border-r border-gray-200 text-center text-gray-600 font-medium">
                          {seqNumber}
                        </td>
                        <td className="py-2.5 px-3 align-top border-r border-gray-200 font-normal">
                          <button
                            onClick={() => {
                              setSelectedLevel(level);
                              setLessonSearchTerm('');
                              setSelectedSubject('');
                              setSelectedTopic('');
                            }}
                            className="text-[#0054a6] hover:underline text-[12.5px] font-normal text-left cursor-pointer transition-colors block"
                          >
                            {level.name}
                          </button>
                        </td>
                        <td className="py-2.5 px-3 align-top text-gray-800 text-center font-medium">
                          {levelLessons.length}
                        </td>
                      </tr>
                    );
                  })}

                  {paginatedLevels.length === 0 && (
                    <tr>
                      <td colSpan={3} className="py-10 text-center text-xs text-gray-500 space-y-2">
                        <div className="text-gray-600 font-medium">
                          No matching levels found for "{searchTerm}".
                        </div>
                        <button
                          type="button"
                          onClick={handleClearSearch}
                          className="text-[#0054a6] hover:underline text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
                        >
                          <X className="w-3 h-3" /> Clear search filter
                        </button>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Bottom Pagination matching screenshot */}
            <div className="px-3.5 py-3 bg-white flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-gray-100">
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
                Showing {filteredLevels.length > 0 ? (effectivePage - 1) * recordsPerPage + 1 : 0} to{' '}
                {Math.min(effectivePage * recordsPerPage, totalRecords)} of {totalRecords} entries
                {searchTerm.trim() && levels.length !== totalRecords ? (
                  <span className="text-gray-400 ml-1">
                    (filtered from {levels.length} total levels)
                  </span>
                ) : null}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// =========================================================================
// 7. STUDENTS VIEW
// =========================================================================
export const FranchiseeStudentsView: React.FC<{
  students: StudentItem[];
  onToggleActive: (id: string) => void;
  onBackToDashboard?: () => void;
}> = ({ students, onToggleActive }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = students.filter(
    (s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.level.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-full max-w-6xl space-y-4">
      <div className="bg-white rounded-xs border border-gray-200 shadow-xs overflow-hidden">
        {/* Yellow Header Banner */}
        <div className="bg-[#fef3c7] px-6 py-3.5 border-b border-[#fde68a] flex items-center justify-between">
          <div>
            <h1 className="text-base font-bold text-gray-900">Enrolled Students Directory</h1>
            <p className="text-xs text-gray-600">Active and registered students attending your centre</p>
          </div>
          <div className="relative w-64">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search students..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1 bg-white border border-amber-200 rounded text-xs focus:ring-1 focus:ring-[#f4b400] focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-2.5 px-4">Student Name</th>
                <th className="py-2.5 px-4">Curriculum Level</th>
                <th className="py-2.5 px-4">Parent Name</th>
                <th className="py-2.5 px-4">Contact</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50/70 transition-colors">
                  <td className="py-3 px-4 font-bold text-gray-900">{s.name}</td>
                  <td className="py-3 px-4 text-gray-700">{s.level}</td>
                  <td className="py-3 px-4 text-gray-600">{s.parentName || '—'}</td>
                  <td className="py-3 px-4 text-gray-500 font-mono text-[11px]">{s.parentPhone || '(510) 364-4033'}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10.5px] font-semibold ${
                        s.active
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {s.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => onToggleActive(s.id)}
                      className={`text-white text-xs font-semibold px-3 py-1 rounded transition-colors cursor-pointer ${
                        s.active
                          ? 'bg-[#28a745] hover:bg-[#218838]'
                          : 'bg-gray-500 hover:bg-gray-600'
                      }`}
                    >
                      {s.active ? 'De-activate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

