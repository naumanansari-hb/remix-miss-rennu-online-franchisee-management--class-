import {
  LevelItem,
  SubjectItem,
  TopicItem,
  LessonItem,
  HomeworkItem,
  TrainingMaterialItem,
} from '../types';

export const ALL_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

import levelsData from '../../server_data/app_v5_levels.json';
import subjectsData from '../../server_data/app_v5_subjects.json';
import topicsData from '../../server_data/app_v5_topics.json';
import lessonsData from '../../server_data/app_v5_lessons.json';

export const INITIAL_LEVELS: LevelItem[] = levelsData as LevelItem[];
export const INITIAL_SUBJECTS: SubjectItem[] = subjectsData as SubjectItem[];
export const INITIAL_TOPICS: TopicItem[] = topicsData as TopicItem[];
export const INITIAL_LESSONS: LessonItem[] = lessonsData as LessonItem[];
import homeworkData from '../../server_data/app_v5_homework.json';
import trainingMaterialsData from '../../server_data/app_v5_training_materials.json';

export const INITIAL_HOMEWORK: HomeworkItem[] = homeworkData as HomeworkItem[];
export const INITIAL_TRAINING_MATERIALS: TrainingMaterialItem[] = trainingMaterialsData as TrainingMaterialItem[];
