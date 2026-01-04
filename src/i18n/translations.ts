export type Language = 'ko' | 'en';

export interface Translation {
    app: {
        title: string;
        subtitle: string;
        description: string;
    };
    header: {
        logo: string;
        logoSub: string;
        viewedCount: string;
        learning: string;
    };
    sidebar: {
        search: string;
        allEffects: string;
        bookmarked: string;
        categories: {
            basic: string;
            animation: string;
            gradient: string;
            shadow: string;
            creative: string;
            stroke: string;
            transform: string;
            clip: string;
            retro: string;
            special: string;
        };
    };
    stats: {
        total: string;
        viewed: string;
        bookmarked: string;
        categories: string;
    };
    filters: {
        all: string;
        basic: string;
        animation: string;
        gradient: string;
        shadow: string;
        creative: string;
        stroke: string;
        transform: string;
        clip: string;
        retro: string;
        special: string;
    };
    card: {
        difficulty: string;
        easy: string;
        medium: string;
        hard: string;
        description: string;
        features: string;
        codeHtml: string;
        codeCss: string;
        codeFull: string;
        copy: string;
        copied: string;
        prev: string;
        next: string;
        bookmark: string;
        removeBookmark: string;
    };
    intro: {
        title: string;
        description: string;
    };
    actions: {
        scrollTop: string;
        random: string;
        showAll: string;
        bookmarked: string;
    };
    footer: {
        copyright: string;
        developer: string;
    };
    theme: {
        light: string;
        dark: string;
        toggle: string;
    };
    language: {
        toggle: string;
        current: string;
    };
    accessibility: {
        mainContent: string;
        navigation: string;
        effectPreview: string;
        codeBlock: string;
        currentEffect: string;
        noEffect: string;
    };
}

export const translations: Record<Language, Translation> = {
    ko: {
        app: {
            title: 'CSS 텍스트 효과 100선',
            subtitle: '완벽 가이드',
            description: '100가지 다양한 CSS 텍스트 효과를 학습하고 코드를 복사하세요.',
        },
        header: {
            logo: 'CSS 텍스트 효과',
            logoSub: '100선',
            viewedCount: '학습',
            learning: '학습 진행률',
        },
        sidebar: {
            search: '효과 검색...',
            allEffects: '전체 효과',
            bookmarked: '북마크',
            categories: {
                basic: '기본 효과',
                animation: '애니메이션',
                gradient: '그라데이션',
                shadow: '쉐도우',
                creative: '크리에이티브',
                stroke: '스트로크',
                transform: '변형',
                clip: '클리핑',
                retro: '레트로',
                special: '특수 효과',
            },
        },
        stats: {
            total: '총 효과',
            viewed: '본 효과',
            bookmarked: '북마크',
            categories: '카테고리',
        },
        filters: {
            all: '전체',
            basic: '기본',
            animation: '애니메이션',
            gradient: '그라데이션',
            shadow: '쉐도우',
            creative: '크리에이티브',
            stroke: '스트로크',
            transform: '변형',
            clip: '클리핑',
            retro: '레트로',
            special: '특수',
        },
        card: {
            difficulty: '난이도',
            easy: '쉬움',
            medium: '보통',
            hard: '어려움',
            description: '설명',
            features: '사용 기술',
            codeHtml: 'HTML',
            codeCss: 'CSS',
            codeFull: '전체 코드',
            copy: '복사',
            copied: '복사됨!',
            prev: '이전',
            next: '다음',
            bookmark: '북마크 추가',
            removeBookmark: '북마크 제거',
        },
        intro: {
            title: 'CSS 텍스트 효과 완벽 가이드',
            description: '100가지 다양한 텍스트 효과를 학습하고 프로젝트에 적용해보세요. 각 효과는 HTML과 CSS 코드를 제공하며, 바로 복사하여 사용할 수 있습니다.',
        },
        actions: {
            scrollTop: '맨 위로',
            random: '랜덤 효과',
            showAll: '전체 보기',
            bookmarked: '북마크 보기',
        },
        footer: {
            copyright: '© 2026 CSS 텍스트 효과 100선. All rights reserved.',
            developer: '개발자: Jinho Jung',
        },
        theme: {
            light: '라이트',
            dark: '다크',
            toggle: '테마 전환',
        },
        language: {
            toggle: 'EN',
            current: '한국어',
        },
        accessibility: {
            mainContent: '메인 콘텐츠',
            navigation: '사이드바 네비게이션',
            effectPreview: '효과 미리보기',
            codeBlock: '코드 블록',
            currentEffect: '현재 효과',
            noEffect: '없음',
        },
    },
    en: {
        app: {
            title: '100 CSS Text Effects',
            subtitle: 'Complete Guide',
            description: 'Learn 100 different CSS text effects and copy the code.',
        },
        header: {
            logo: 'CSS Text Effects',
            logoSub: '100',
            viewedCount: 'Learned',
            learning: 'Learning Progress',
        },
        sidebar: {
            search: 'Search effects...',
            allEffects: 'All Effects',
            bookmarked: 'Bookmarked',
            categories: {
                basic: 'Basic',
                animation: 'Animation',
                gradient: 'Gradient',
                shadow: 'Shadow',
                creative: 'Creative',
                stroke: 'Stroke',
                transform: 'Transform',
                clip: 'Clipping',
                retro: 'Retro',
                special: 'Special',
            },
        },
        stats: {
            total: 'Total',
            viewed: 'Viewed',
            bookmarked: 'Bookmarked',
            categories: 'Categories',
        },
        filters: {
            all: 'All',
            basic: 'Basic',
            animation: 'Animation',
            gradient: 'Gradient',
            shadow: 'Shadow',
            creative: 'Creative',
            stroke: 'Stroke',
            transform: 'Transform',
            clip: 'Clipping',
            retro: 'Retro',
            special: 'Special',
        },
        card: {
            difficulty: 'Difficulty',
            easy: 'Easy',
            medium: 'Medium',
            hard: 'Hard',
            description: 'Description',
            features: 'Features',
            codeHtml: 'HTML',
            codeCss: 'CSS',
            codeFull: 'Full Code',
            copy: 'Copy',
            copied: 'Copied!',
            prev: 'Previous',
            next: 'Next',
            bookmark: 'Add Bookmark',
            removeBookmark: 'Remove Bookmark',
        },
        intro: {
            title: 'Complete Guide to CSS Text Effects',
            description: 'Learn 100 different text effects and apply them to your projects. Each effect provides HTML and CSS code that you can copy and use directly.',
        },
        actions: {
            scrollTop: 'Scroll to Top',
            random: 'Random Effect',
            showAll: 'Show All',
            bookmarked: 'View Bookmarks',
        },
        footer: {
            copyright: '© 2026 100 CSS Text Effects. All rights reserved.',
            developer: 'Developer: Jinho Jung',
        },
        theme: {
            light: 'Light',
            dark: 'Dark',
            toggle: 'Toggle Theme',
        },
        language: {
            toggle: '한',
            current: 'English',
        },
        accessibility: {
            mainContent: 'Main Content',
            navigation: 'Sidebar Navigation',
            effectPreview: 'Effect Preview',
            codeBlock: 'Code Block',
            currentEffect: 'Current Effect',
            noEffect: 'None',
        },
    },
};

export function getTranslation(lang: Language): Translation {
    return translations[lang];
}
