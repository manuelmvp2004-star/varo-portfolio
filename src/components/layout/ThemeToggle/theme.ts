export const themeStorageKey = 'varo-theme';
export const themeEvent = 'varo-theme-change';

export const themeBootstrap = `try {
    if (localStorage.getItem('${themeStorageKey}') === 'dark') document.documentElement.dataset.varoTheme = 'dark';
} catch {}`;
