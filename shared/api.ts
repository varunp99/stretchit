import type { Side } from './muscles';
export interface Match { id: string; side: Side; reason: string; confidence: 'high' | 'medium' | 'low' }
export interface RefineResult {
  by: 'claude' | 'location';
  matches: Match[];
  question: string | null;
  safety: boolean;
  notice: string | null;
}
