(function (global) {
  'use strict';
  const Terminal = global.HarmonyTerminal = global.HarmonyTerminal || {};
  const LOGIN_KEY = 'harmonyTerminalLoggedIn';
  const THEME_KEY = 'harmonyTerminalTheme';

  Terminal.session = {
    isLoggedIn() { return sessionStorage.getItem(LOGIN_KEY) === 'true'; },
    login() { sessionStorage.setItem(LOGIN_KEY, 'true'); },
    logout() { sessionStorage.removeItem(LOGIN_KEY); },
    getTheme() { return localStorage.getItem(THEME_KEY) || 'dark'; },
    setTheme(theme) { localStorage.setItem(THEME_KEY, theme); document.documentElement.dataset.theme = theme; }
  };
})(window);
