export type CentreStatus = 'Active' | 'Inactive' | 'Pending';

export type UserRole = 'admin' | 'franchisee' | 'instructor';

export interface FranchiseeCentre {
  id: string;
  centreName: string;
  username?: string;
  password: string;
  level: string;
  email: string;
  phoneNumber: string;
  loginMethod?: LoginMethod;
  ipAddress: string;
  geolocation?: GeolocationData;
  status: CentreStatus;
  contactPerson?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  notes?: string;
  createdAt?: string;
  latitude?: number;
  longitude?: number;
  radius?: number;
}

// --- Franchisee Portal Types ---
export interface FranchiseeLevelSummary {
  id: string;
  title: string;
  dateRange: string;
  startDate?: string;
  endDate?: string;
  className?: string;
  lessonsCount?: number;
  topicsCount?: number;
  monthsSelected?: string[];
  status?: CentreStatus;
}

export interface BlogItem {
  id: string;
  title: string;
  date: string;
  summary: string;
  content?: string;
  author?: string;
  category?: string;
  readTime?: string;
  coverImage?: string;
}

export interface StudentItem {
  id: string;
  name: string;
  level: string;
  className?: string;
  active: boolean;
  centreId: string;
  centreName: string;
  joinedDate?: string;
  parentName?: string;
  parentEmail?: string;
  parentPhone?: string;
}

export interface FranchiseeMessage {
  id: string;
  title: string;
  content: string;
  date: string;
  sender: string;
  read: boolean;
  priority?: 'normal' | 'urgent';
}

export type LoginMethod = 'ip' | 'geofencing';

export interface GeolocationData {
  latitude: number;
  longitude: number;
  radius: number; // in meters
  address?: string;
}

export interface Instructor {
  id: string;
  fullName: string;
  email: string;
  username?: string;
  password: string;
  franchiseId: string;
  franchiseName: string;
  franchiseEmail: string;
  level: string;
  phoneNumber?: string;
  loginMethod: LoginMethod;
  ipAddress?: string;
  geolocation?: GeolocationData;
  address?: string;
  status: CentreStatus;
  createdAt?: string;
}

export interface NavigationItem {
  id: string;
  label: string;
  icon: string;
  badge?: number;
  expanded?: boolean;
  active?: boolean;
  children?: {
    id: string;
    label: string;
    icon: string;
    active?: boolean;
  }[];
}

export interface TableColumn {
  key: keyof FranchiseeCentre;
  label: string;
  visible: boolean;
  sortable: boolean;
  width?: string;
}

export interface InstructorTableColumn {
  key: keyof Instructor | 'geolocationFormatted';
  label: string;
  visible: boolean;
  sortable: boolean;
  width?: string;
}

export type SortDirection = 'asc' | 'desc';

// --- Class Module Hierarchy Types ---

export interface LevelItem {
  id: string;
  name: string;
  seqNo: number;
  status: CentreStatus;
  createdAt?: string;
}

export interface SubjectItem {
  id: string;
  name: string;
  levelIds?: string[];
  levelNames?: string[];
  seqNo: number;
  status: CentreStatus;
  createdAt?: string;
}

export interface TopicItem {
  id: string;
  name: string;
  levelIds?: string[];
  levelNames?: string[];
  subjectIds?: string[];
  subjectNames?: string[];
  seqNo: number;
  status: CentreStatus;
  createdAt?: string;
}

export interface LessonAttachment {
  name: string;
  type: 'pdf' | 'html' | 'video' | 'audio' | 'doc';
  url?: string;
  size?: string;
}

export interface LessonItem {
  id: string;
  name: string;
  levelIds?: string[];
  levelNames?: string[];
  subjectIds?: string[];
  subjectNames?: string[];
  topicIds?: string[];
  topicNames?: string[];
  monthsSelected?: string[];
  description?: string;
  attachments?: LessonAttachment[];
  videoUrl1?: string;
  videoUrl2?: string;
  audioFileName?: string;
  htmlZip1Name?: string;
  htmlZip2Name?: string;
  seqNo: number;
  status: CentreStatus;
  createdAt?: string;
}

export interface HomeworkItem {
  id: string;
  name: string;
  levelIds?: string[];
  levelNames?: string[];
  subjectIds?: string[];
  subjectNames?: string[];
  topicIds?: string[];
  topicNames?: string[];
  lessonIds?: string[];
  lessonNames?: string[];
  description?: string;
  videoUrl1?: string;
  videoUrl2?: string;
  audioFileName?: string;
  htmlZip1Name?: string;
  htmlZip2Name?: string;
  startDate: string;
  endDate: string;
  recurringNextYear?: boolean;
  status: CentreStatus;
  createdAt?: string;
}

export interface TrainingDocument {
  id: string;
  name: string;
  type: 'pdf' | 'doc' | 'ppt' | string;
  size: string;
  uploadedAt?: string;
  url?: string;
}

export interface TrainingMaterialItem {
  id: string;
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
  seqNo: number;
  status: CentreStatus;
  createdAt?: string;
}

// Table Column definitions for modules
export interface GenericTableColumn<T> {
  key: keyof T | string;
  label: string;
  visible: boolean;
  sortable: boolean;
  width?: string;
}

