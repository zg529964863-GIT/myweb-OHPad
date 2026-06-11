(function (global) {
  'use strict';
  const Terminal = global.HarmonyTerminal = global.HarmonyTerminal || {};

  class ThemeToggle extends HTMLElement {
    connectedCallback() {
      this.render();
      this._unsub = Terminal.bus.on('state:change', (state) => {
        if (this._lastTheme !== state.theme) {
          this._lastTheme = state.theme;
          this.render();
        }
      });
    }

    disconnectedCallback() {
      if (this._unsub) this._unsub();
    }

    render() {
      const theme = Terminal.state.theme || 'dark';
      this._lastTheme = theme;
      this.innerHTML = `
        <div class="theme-toggle" role="group" aria-label="主题切换">
          <button class="${theme === 'dark' ? 'active' : ''}" data-theme="dark">深色</button>
          <button class="${theme === 'light' ? 'active' : ''}" data-theme="light">亮色</button>
        </div>`;
      this.querySelectorAll('button').forEach(btn => btn.addEventListener('click', event => {
        event.stopPropagation();
        const next = btn.dataset.theme;
        Terminal.session.setTheme(next);
        Terminal.setState({ theme: next });
      }));
    }
  }

  customElements.define('theme-toggle', ThemeToggle);
})(window);
