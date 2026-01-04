// LocalStorage utilities
const STORAGE_KEYS = {
    VIEWED: 'textEffects_viewed',
    BOOKMARKED: 'textEffects_bookmarked',
    THEME: 'textEffects_theme',
    LANGUAGE: 'textEffects_language',
};

export function saveToStorage<T>(key: string, data: T): void {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
        console.warn('Failed to save to localStorage:', e);
    }
}

export function loadFromStorage<T>(key: string, defaultValue: T): T {
    try {
        const stored = localStorage.getItem(key);
        return stored ? JSON.parse(stored) : defaultValue;
    } catch (e) {
        console.warn('Failed to load from localStorage:', e);
        return defaultValue;
    }
}

export function saveViewedEffects(ids: number[]): void {
    saveToStorage(STORAGE_KEYS.VIEWED, ids);
}

export function loadViewedEffects(): number[] {
    return loadFromStorage(STORAGE_KEYS.VIEWED, []);
}

export function saveBookmarkedEffects(ids: number[]): void {
    saveToStorage(STORAGE_KEYS.BOOKMARKED, ids);
}

export function loadBookmarkedEffects(): number[] {
    return loadFromStorage(STORAGE_KEYS.BOOKMARKED, []);
}

export function saveTheme(theme: 'light' | 'dark'): void {
    saveToStorage(STORAGE_KEYS.THEME, theme);
}

export function loadTheme(): 'light' | 'dark' {
    const stored = loadFromStorage(STORAGE_KEYS.THEME, null);
    if (stored) return stored;
    // Check system preference
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark';
    }
    return 'light';
}

export function saveLanguage(lang: 'ko' | 'en'): void {
    saveToStorage(STORAGE_KEYS.LANGUAGE, lang);
}

export function loadLanguage(): 'ko' | 'en' {
    const stored = loadFromStorage(STORAGE_KEYS.LANGUAGE, null);
    if (stored) return stored;
    // Check browser language
    const browserLang = navigator.language.toLowerCase();
    return browserLang.startsWith('ko') ? 'ko' : 'en';
}

// Clipboard utility
export async function copyToClipboard(text: string): Promise<boolean> {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch (e) {
        console.warn('Failed to copy to clipboard:', e);
        return false;
    }
}

// HTML escape utility
export function escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Debounce utility
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function debounce<T extends (...args: any[]) => void>(
    func: T,
    wait: number
): (...args: Parameters<T>) => void {
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    return (...args: Parameters<T>) => {
        if (timeoutId) clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func(...args), wait);
    };
}

// Generate full HTML code for standalone use
export function generateFullCode(
    effectName: string,
    html: string,
    css: string
): string {
    return `<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${effectName}</title>
    <link href="https://fonts.googleapis.com/css2?family=Jua&family=Inter:wght@400;600&display=swap" rel="stylesheet">
    <style>
        body {
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            background: #1a1a1a;
            font-family: 'Jua', 'Inter', sans-serif;
            margin: 0;
        }
        
${css}
    </style>
</head>
<body>
    ${html}
</body>
</html>`;
}
// Sound utility
export function playTwinkleSound(): void {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();

    function playNote(freq: number, startTime: number, duration: number, volume: number) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(volume, startTime + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + duration);
    }

    const now = ctx.currentTime;
    // Fast high-pitched notes for "twinkle"
    playNote(880, now, 0.1, 0.1);      // A5
    playNote(1318.51, now + 0.05, 0.1, 0.1); // E6
    playNote(1760, now + 0.1, 0.15, 0.08); // A6
    playNote(2093, now + 0.15, 0.2, 0.05); // C7
}

export function playSadSound(): void {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();

    function playNote(freq: number, startTime: number, duration: number, volume: number) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(volume, startTime + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + duration);
    }

    const now = ctx.currentTime;
    // Descending minor notes for "sad" effect
    playNote(329.63, now, 0.3, 0.1);    // E4
    playNote(261.63, now + 0.2, 0.4, 0.1); // C4
    playNote(220.00, now + 0.4, 0.6, 0.08); // A3
}
