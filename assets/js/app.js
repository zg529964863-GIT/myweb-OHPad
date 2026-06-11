(function (global) {
  'use strict';

  const Terminal = global.HarmonyTerminal = global.HarmonyTerminal || {};

  const initialState = {
    loggedIn: false,
    theme: 'dark',
    screen: 'login',
    currentAccessStep: 'scan',
    currentDebugStep: 'search',
    debugCategory: 'bas',
    selectedLine: '16号线',
    selectedStation: '吉溪站',
    selectedDeviceId: null,
    selectedModelId: null,
    pumpState: {},
    modal: null,
    logs: []
  };

  Terminal.state = Object.assign({}, initialState);

  Terminal.setState = function setState(patch) {
    Terminal.state = Object.assign({}, Terminal.state, patch);
    if (Terminal.bus) Terminal.bus.emit('state:change', Terminal.state);
  };

  Terminal.addLog = function addLog(entry) {
    const now = new Date();
    const time = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0') + ' ' + String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0') + ':' + String(now.getSeconds()).padStart(2, '0');
    const log = Object.assign({ id: 'log-' + Date.now(), time, level: 'info', source: 'system' }, entry);
    Terminal.setState({ logs: [log].concat(Terminal.state.logs).slice(0, 80) });
  };

  class HarmonyTerminalApp extends HTMLElement {
    connectedCallback() {
      this.className = 'harmony-app';
      const theme = Terminal.session ? Terminal.session.getTheme() : 'dark';
      document.documentElement.dataset.theme = theme;
      Terminal.state.theme = theme;
      Terminal.state.loggedIn = Terminal.session ? Terminal.session.isLoggedIn() : false;
      Terminal.state.screen = Terminal.state.loggedIn ? 'home' : 'login';
      this._lastLoggedIn = Terminal.state.loggedIn;
      this._lastScreen = Terminal.state.screen;
      this.unsubscribe = Terminal.bus.on('state:change', (state) => {
        if (state.loggedIn !== this._lastLoggedIn || state.screen !== this._lastScreen) {
          this._lastLoggedIn = state.loggedIn;
          this._lastScreen = state.screen;
          this.render();
        }
      });
      this.render();
    }

    disconnectedCallback() {
      if (this.unsubscribe) this.unsubscribe();
    }

    render() {
      const state = Terminal.state;
      const content = state.loggedIn
        ? '<app-shell></app-shell>'
        : '<login-screen></login-screen>';
      this.innerHTML = `${content}<modal-layer></modal-layer>`;
    }
  }

  customElements.define('harmony-terminal-app', HarmonyTerminalApp);
})(window);
