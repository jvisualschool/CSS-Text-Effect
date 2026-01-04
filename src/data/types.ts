export type Category = 'basic' | 'animation' | 'gradient' | 'shadow' | 'creative' | 'stroke' | 'transform' | 'clip' | 'retro' | 'special';

export interface TextEffect {
    id: number;
    nameKo: string;
    nameEn: string;
    category: Category;
    difficulty: 1 | 2 | 3;
    descriptionKo: string;
    descriptionEn: string;
    features: string[];
    html: string;
    css: string;
    preview: string;
}

export interface AppState {
    currentEffect: number | null;
    viewedEffects: Set<number>;
    bookmarkedEffects: Set<number>;
    searchQuery: string;
    activeCategory: Category | 'all';
    theme: 'light' | 'dark';
    language: 'ko' | 'en';
}
