export const HOME_INTRO_STORAGE_KEY = 'mv-home-intro-v8';
export const HOME_INTRO_ROUTE_ATTR = 'data-home-intro-route';
export const HOME_INTRO_PLAYED_ATTR = 'data-home-intro-played';
export const HOME_INTRO_LOADING_ATTR = 'data-home-intro-loading';

export function buildHomeIntroBootstrapScript() {
    return `
        (function () {
            var root = document.documentElement;
            root.setAttribute('${HOME_INTRO_ROUTE_ATTR}', 'home');

            var hasPlayed = false;
            try {
                hasPlayed = window.sessionStorage.getItem('${HOME_INTRO_STORAGE_KEY}') === '1';
            } catch (error) {}
            root.setAttribute('${HOME_INTRO_PLAYED_ATTR}', hasPlayed ? '1' : '0');
            if (!hasPlayed && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
                root.setAttribute('${HOME_INTRO_LOADING_ATTR}', '');
            }
            if (new URLSearchParams(location.search).get('grid') === '1') root.setAttribute('data-home-grid', '');
        })();
    `;
}

export function armHomeIntroDocument(hasPlayed: boolean) {
    if (typeof document === 'undefined') return;

    const root = document.documentElement;
    root.setAttribute(HOME_INTRO_ROUTE_ATTR, 'home');
    root.setAttribute(HOME_INTRO_PLAYED_ATTR, hasPlayed ? '1' : '0');
}

export function clearHomeIntroDocumentState() {
    if (typeof document === 'undefined') return;

    const root = document.documentElement;
    root.removeAttribute(HOME_INTRO_ROUTE_ATTR);
    root.removeAttribute(HOME_INTRO_PLAYED_ATTR);
    root.removeAttribute(HOME_INTRO_LOADING_ATTR);
}
