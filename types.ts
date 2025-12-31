
export interface Chapter {
  id: number;
  title: string;
  content?: string;
  summary?: string;
  isGenerated: boolean;
}

export interface NovelState {
  currentChapterId: number;
  chapters: Chapter[];
  stats: CharacterStats;
}

export interface CharacterStats {
  name: string;
  rank: string;
  essence: number;
  maxEssence: number;
  attributes: string[];
  memories: string[];
  description: string;
}

export interface GenerationConfig {
  chapterId: number;
  chapterTitle: string;
  previousSummary: string;
}

export type ThemeType = 'void' | 'sepia' | 'midnight' | 'obsidian';
export type FontSize = 'text-base' | 'text-lg' | 'text-xl' | 'text-2xl';
export type LineSpacing = 'leading-relaxed' | 'leading-loose' | 'leading-[2.5]';

export interface ReaderSettings {
  theme: ThemeType;
  fontSize: FontSize;
  lineSpacing: LineSpacing;
}
