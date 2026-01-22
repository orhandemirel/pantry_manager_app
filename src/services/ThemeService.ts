import { ref, computed } from 'vue';

const THEME_KEY = 'sentinel-theme-preference';

// Default to dark logic:
// 1. Check local storage
// 2. Default to 'dark'
const getInitialTheme = (): 'dark' | 'light' => {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'dark' || stored === 'light') {
        return stored;
    }
    return 'dark'; // Default preference
};

const currentTheme = ref<'dark' | 'light'>(getInitialTheme());

const applyTheme = (theme: 'dark' | 'light') => {
    const html = document.documentElement;
    const body = document.body;

    if (theme === 'dark') {
        html.classList.add('dark');
        body.classList.add('dark');
    } else {
        html.classList.remove('dark');
        body.classList.remove('dark');
    }
    localStorage.setItem(THEME_KEY, theme);
    currentTheme.value = theme;
};

// Initialize immediately
applyTheme(currentTheme.value);

export const useTheme = () => {
    const toggleTheme = () => {
        const newTheme = currentTheme.value === 'dark' ? 'light' : 'dark';
        applyTheme(newTheme);
    };

    return {
        theme: computed(() => currentTheme.value),
        isDark: computed(() => currentTheme.value === 'dark'),
        toggleTheme
    };
};
