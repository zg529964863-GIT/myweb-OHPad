(function (global) {
  'use strict';
  const Terminal = global.HarmonyTerminal = global.HarmonyTerminal || {};

  class HomeDashboard extends HTMLElement {
    connectedCallback() {
      this.line = Terminal.state.selectedLine || Terminal.data.lines[0];
      this.station = Terminal.state.selectedStation || Terminal.data.stations[this.line][0];
      this.lineOpen = false;
      this.stationOpen = false;
      this._dragState = null;
      this._onDocClick = () => { if (this.lineOpen || this.stationOpen) { this.lineOpen = false; this.stationOpen = false; this.render(); } };
      this.render();
      this._setupDragScroll();
    }

    disconnectedCallback() {
      this._removeDragListeners();
      document.removeEventListener('click', this._onDocClick);
    }

    _setupDragScroll() {
      const el = this.querySelector('#debugScroll');
      if (!el) return;
      this._scrollEl = el;

      this._onDragStart = (e) => {
        this._dragState = { x: e.clientX || (e.touches && e.touches[0].clientX), scrollLeft: el.scrollLeft };
        el.style.cursor = 'grabbing';
      };
      this._onDragMove = (e) => {
        if (!this._dragState) return;
        e.preventDefault();
        const clientX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
        const dx = this._dragState.x - clientX;
        el.scrollLeft = this._dragState.scrollLeft + dx;
      };
      this._onDragEnd = () => {
        this._dragState = null;
        if (el) el.style.cursor = 'grab';
      };

      el.addEventListener('mousedown', this._onDragStart);
      el.addEventListener('touchstart', this._onDragStart, { passive: false });
      window.addEventListener('mousemove', this._onDragMove);
      window.addEventListener('touchmove', this._onDragMove, { passive: false });
      window.addEventListener('mouseup', this._onDragEnd);
      window.addEventListener('touchend', this._onDragEnd);
    }

    _removeDragListeners() {
      const el = this._scrollEl;
      if (el) {
        el.removeEventListener('mousedown', this._onDragStart);
        el.removeEventListener('touchstart', this._onDragStart);
      }
      window.removeEventListener('mousemove', this._onDragMove);
      window.removeEventListener('touchmove', this._onDragMove);
      window.removeEventListener('mouseup', this._onDragEnd);
      window.removeEventListener('touchend', this._onDragEnd);
    }

    _syncDocListener() {
      if (this.lineOpen || this.stationOpen) {
        document.addEventListener('click', this._onDocClick);
      } else {
        document.removeEventListener('click', this._onDocClick);
      }
    }

    selectLine(line) {
      this.line = line;
      this.station = Terminal.data.stations[line][0];
      this.lineOpen = false;
      Terminal.setState({ selectedLine: line, selectedStation: this.station });
      this.render();
    }

    selectStation(station) {
      this.station = station;
      this.stationOpen = false;
      Terminal.setState({ selectedStation: station });
      this.render();
    }

    render() {
      const cats = Terminal.data.debugCategories;
      const stations = Terminal.data.stations[this.line] || [];
      this.innerHTML = `
        <section class="home-dashboard">
          <div class="home-context-bar">
            <div class="context-selector" data-action="toggleLine">
              <span>${this.line}</span>
              <i data-lucide="chevron-down" class="context-arrow ${this.lineOpen ? 'open' : ''}"></i>
              ${this.lineOpen ? `<div class="context-dropdown">${Terminal.data.lines.map(l => `<div class="context-option ${l === this.line ? 'active' : ''}" data-line="${l}">${l}</div>`).join('')}</div>` : ''}
            </div>
            <div class="context-selector" data-action="toggleStation">
              <span>${this.station}</span>
              <i data-lucide="chevron-down" class="context-arrow ${this.stationOpen ? 'open' : ''}"></i>
              ${this.stationOpen ? `<div class="context-dropdown">${stations.map(s => `<div class="context-option ${s === this.station ? 'active' : ''}" data-station="${s}">${s}</div>`).join('')}</div>` : ''}
            </div>
          </div>

          <div class="home-content">
            <div class="home-panel">
            <section class="home-access-section">
              <div class="home-debug-head">
                <h2>设备接入</h2>
                <p>通过星闪协议扫描并接入新设备</p>
              </div>
              <article class="home-access-card" data-screen="access">
              <div class="home-access-illust"><img src="file/image/设备接入.png" alt="设备接入"></div>
              <div class="home-access-body">
                <p>通过星闪扫描附近设备，匹配产品模型，完成设备校验与平台接入</p>
              </div>
            </article>
            </section>
            </div>

            <div class="home-panel">
            <section class="home-debug-section">
              <div class="home-debug-head">
                <h2>设备调试</h2>
                <p>按专业分类调试车站各子系统设备</p>
              </div>
              <div class="home-debug-scroll" id="debugScroll">
                ${cats.map(cat => `
                  <article class="home-debug-card" data-category="${cat.id}">
                    <div class="home-debug-illust"><img src="${cat.img}" alt="${cat.name}"></div>
                    <div class="home-debug-body">
                      <h3>${cat.name}</h3>
                      <p>${cat.desc}</p>
                    </div>
                  </article>
                `).join('')}
              </div>
            </section>
            </div>
          </div>
        </section>`;

      this.bindEvents();
      if (window.lucide) setTimeout(() => lucide.createIcons(), 0);
    }

    bindEvents() {
      this.querySelector('.home-access-card').addEventListener('click', () => {
        Terminal.setState({ screen: 'access' });
      });
      this.querySelectorAll('.home-debug-card').forEach(card => {
        card.addEventListener('click', () => {
          Terminal.setState({ screen: 'debug', currentDebugStep: 'search', debugCategory: card.dataset.category });
        });
      });
      const toggleLine = this.querySelector('[data-action="toggleLine"]');
      if (toggleLine) toggleLine.addEventListener('click', (e) => { e.stopPropagation(); this.lineOpen = !this.lineOpen; this.stationOpen = false; this._syncDocListener(); this.render(); });
      const toggleStation = this.querySelector('[data-action="toggleStation"]');
      if (toggleStation) toggleStation.addEventListener('click', (e) => { e.stopPropagation(); this.stationOpen = !this.stationOpen; this.lineOpen = false; this._syncDocListener(); this.render(); });
      this.querySelectorAll('[data-line]').forEach(el => el.addEventListener('click', (e) => { e.stopPropagation(); this.selectLine(el.dataset.line); }));
      this.querySelectorAll('[data-station]').forEach(el => el.addEventListener('click', (e) => { e.stopPropagation(); this.selectStation(el.dataset.station); }));
    }
  }

  customElements.define('home-dashboard', HomeDashboard);
})(window);
