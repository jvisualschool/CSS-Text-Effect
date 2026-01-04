import { textEffectsData } from './effects-1-50';
import { textEffectsData51to100 } from './effects-51-100';
import type { TextEffect, Category } from './types';

export * from './types';

export const allTextEffects: TextEffect[] = [
    ...textEffectsData,
    ...textEffectsData51to100
];

export const categories: { id: Category | 'all'; range: string }[] = [
    { id: 'all', range: '1-100' },
    { id: 'basic', range: '1-10' },
    { id: 'animation', range: '11-20' },
    { id: 'gradient', range: '21-30' },
    { id: 'shadow', range: '31-40' },
    { id: 'creative', range: '41-50' },
    { id: 'stroke', range: '51-60' },
    { id: 'transform', range: '61-70' },
    { id: 'clip', range: '71-80' },
    { id: 'retro', range: '81-90' },
    { id: 'special', range: '91-100' },
];

export function getEffectById(id: number): TextEffect | undefined {
    return allTextEffects.find(e => e.id === id);
}

export function getEffectsByCategory(category: Category | 'all'): TextEffect[] {
    if (category === 'all') return allTextEffects;
    return allTextEffects.filter(e => e.category === category);
}

export function searchEffects(query: string, lang: 'ko' | 'en'): TextEffect[] {
    const lowerQuery = query.toLowerCase();
    return allTextEffects.filter(e => {
        const name = lang === 'ko' ? e.nameKo : e.nameEn;
        const desc = lang === 'ko' ? e.descriptionKo : e.descriptionEn;
        return name.toLowerCase().includes(lowerQuery) ||
            desc.toLowerCase().includes(lowerQuery) ||
            e.features.some(f => f.toLowerCase().includes(lowerQuery));
    });
}
