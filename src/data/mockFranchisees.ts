import { FranchiseeCentre } from '../types';

export const AVAILABLE_LEVELS: string[] = [
  'Infant and Toddler',
  'Toddler 18 months - 30 months',
  "Terrific Two's",
  'Early Preschool',
  'Preschool',
  'Pre-Kindergarten',
  'Transitional Kindergarten',
  'Enrichment Kindergarten',
  'After School Level 1',
  'After School Level 2',
  'After School Level 3',
];

import franchiseesData from '../../server_data/app_v5_franchisees.json';

export const INITIAL_FRANCHISEES: FranchiseeCentre[] = franchiseesData as FranchiseeCentre[];

