(function (global) {
  'use strict';
  const Terminal = global.HarmonyTerminal = global.HarmonyTerminal || {};

  class AppShell extends HTMLElement {
    connectedCallback() {
      this.timer = setInterval(() => this.updateClock(), 1000);
      this._menuOpen = false;
      this._onDocClick = (e) => {
        const menu = this.querySelector('#userMenu');
        const trigger = this.querySelector('[data-action="toggleMenu"]');
        if (menu && menu.classList.contains('open') && trigger && !trigger.contains(e.target)) {
          this.closeMenu();
        }
      };
      this.render();
    }

    disconnectedCallback() { clearInterval(this.timer); document.removeEventListener('click', this._onDocClick); }

    toggleMenu() {
      this._menuOpen = !this._menuOpen;
      const menu = this.querySelector('#userMenu');
      if (menu) {
        menu.classList.toggle('open', this._menuOpen);
        if (this._menuOpen) document.addEventListener('click', this._onDocClick);
        else document.removeEventListener('click', this._onDocClick);
      }
    }

    closeMenu() {
      this._menuOpen = false;
      const menu = this.querySelector('#userMenu');
      if (menu) menu.classList.remove('open');
      document.removeEventListener('click', this._onDocClick);
    }

    render() {
      this.innerHTML = `
        <section class="app-shell screen">
          <header class="topbar glass-card">
            <div class="brand-block">
              <img class="brand-logo" src="file/image/交鸿logo.png" alt="交鸿logo">
              <div><strong>鸿蒙物联调试终端</strong></div>
            </div>
            <div class="topbar-actions">
              <span class="status-badge"><i class="status-dot"></i>星闪终端</span>
              <span class="topbar-time" id="topbarTime"></span>
              <theme-toggle></theme-toggle>
              <div class="user-trigger" data-action="toggleMenu">
                <div class="user-avatar"><i data-lucide="user"></i></div>
                <span class="user-name">admin</span>
              </div>
            </div>
          </header>
          <div class="user-menu" id="userMenu">
            <div class="user-menu-hd">
              <div class="user-avatar large"><i data-lucide="user"></i></div>
              <div>
                <strong>admin</strong>
                <span>系统管理员</span>
              </div>
            </div>
            <div class="user-menu-divider"></div>
            <button class="user-menu-item" data-action="logout">
              <i data-lucide="log-out" class="menu-item-icon"></i>
              <span>退出登录</span>
            </button>
          </div>
          <main class="shell-main">${this.renderScreen()}</main>
        </section>`;
      this.querySelector('[data-action="toggleMenu"]').addEventListener('click', (e) => { e.stopPropagation(); this.toggleMenu(); });
      this.querySelector('[data-action="logout"]').addEventListener('click', (e) => { e.stopPropagation(); this.closeMenu(); this.confirmLogout(); });
      this.updateClock();
      if (window.lucide) setTimeout(() => lucide.createIcons(), 0);
    }

    renderScreen() {
      const screen = Terminal.state.screen;
      if (screen === 'access') return '<device-access-wizard></device-access-wizard>';
      if (screen === 'debug') return '<device-debug-flow></device-debug-flow>';
      return '<home-dashboard></home-dashboard>';
    }

    updateClock() {
      const el = this.querySelector('#topbarTime');
      if (!el) return;
      const now = new Date();
      el.textContent = now.toLocaleString('zh-CN', { hour12: false });
    }

    confirmLogout() {
      Terminal.bus.emit('modal:show', {
        title: '退出登录',
        message: '确定退出鸿蒙物联调试终端吗？',
        confirmText: '退出',
        onConfirm: () => {
          Terminal.session.logout();
          Terminal.setState({ loggedIn: false, screen: 'login' });
        }
      });
    }
  }

  customElements.define('app-shell', AppShell);
})(window);
