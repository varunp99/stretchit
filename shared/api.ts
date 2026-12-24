export interface Match { id: string; reason: string; confidence: 'high' | 'medium' | 'low' }
export interface RefineResult {
  by: 'claude' | 'location';
  matches: Match[];
  question: string | null;
  safety: boolean;
  notice: string | null;
}
