(function (global) {
  'use strict';
  const Terminal = global.HarmonyTerminal = global.HarmonyTerminal || {};

  class PumpScadaView extends HTMLElement {
    connectedCallback() {
      this.unsubscribe = Terminal.bus.on('pump:update', () => this.render());
      this.render();
    }

    disconnectedCallback() { if (this.unsubscribe) this.unsubscribe(); }

    render() {
      const p = Terminal.pumpSimulator.state;
      const waterHeight = Math.max(10, Math.min(220, (p.currentWaterLevel / 4200) * 220));
      const waterY = 306 - waterHeight;
      const pumpAOn = p.pumpAStatus === 1 || p.pumpAStatus === 3;
      const pumpBOn = p.pumpBStatus === 1 || p.pumpBStatus === 3;
      this.innerHTML = `
        <section class="scada-layout">
          <div class="scada-canvas glass-card">
            <svg viewBox="0 0 900 560" class="pump-svg" aria-label="一控二水泵组态图">
              <defs>
                <linearGradient id="waterGradient" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#35e6ff"/><stop offset="1" stop-color="#1677ff"/></linearGradient>
                <filter id="glow"><feGaussianBlur stdDeviation="4" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
              </defs>
              <rect x="55" y="80" width="280" height="250" rx="22" fill="rgba(255,255,255,.04)" stroke="currentColor" opacity=".55"/>
              <rect x="70" y="${waterY}" width="250" height="${waterHeight}" rx="12" fill="url(#waterGradient)" opacity=".72" class="${p.alarmHighWater ? 'alarm-fill' : ''}"/>
              <text x="92" y="116" fill="currentColor" font-size="24">集水池</text>
              <text x="92" y="150" fill="currentColor" font-size="18">水位 ${p.currentWaterLevel} mm</text>
              <line x1="70" y1="110" x2="320" y2="110" stroke="#ff5f73" stroke-dasharray="8 8"/>
              <text x="330" y="116" fill="#ff5f73" font-size="16">HH</text>
              <line x1="70" y1="180" x2="320" y2="180" stroke="#ffbd4a" stroke-dasharray="8 8"/>
              <text x="330" y="186" fill="#ffbd4a" font-size="16">H</text>
              <line x1="70" y1="245" x2="320" y2="245" stroke="#2ce6a8" stroke-dasharray="8 8"/>
              <text x="330" y="251" fill="#2ce6a8" font-size="16">M</text>
              <path d="M335 238 H445 V170 H560" class="flow-path ${pumpAOn ? 'running' : ''}"/>
              <path d="M335 286 H445 V390 H560" class="flow-path ${pumpBOn ? 'running' : ''}"/>
              ${this.renderPump(610, 150, 'A泵', pumpAOn, p.pumpAStatus)}
              ${this.renderPump(610, 370, 'B泵', pumpBOn, p.pumpBStatus)}
              <path d="M705 190 H820 V390 H705" class="out-pipe ${(pumpAOn || pumpBOn) ? 'running' : ''}"/>
              <rect x="560" y="250" width="260" height="80" rx="18" fill="rgba(255,255,255,.05)" stroke="currentColor" opacity=".58"/>
              <text x="590" y="296" fill="currentColor" font-size="24">控制箱 MQTT</text>
            </svg>
          </div>
          <aside class="scada-side">
            ${this.metric('当前水位', p.currentWaterLevel + ' mm', p.alarmHighWater ? 'danger' : '')}
            ${this.metric('A泵状态', Terminal.pumpSimulator.getLabel(p.pumpAStatus), pumpAOn ? 'success' : '')}
            ${this.metric('B泵状态', Terminal.pumpSimulator.getLabel(p.pumpBStatus), pumpBOn ? 'success' : '')}
            ${this.metric('控制箱温度', p.boxTemp + ' °C', '')}
            ${this.metric('今日排水量', p.totalFlow + ' m³', '')}
            <service-invoke-panel compact="true"></service-invoke-panel>
          </aside>
        </section>`;
    }

    renderPump(x, y, name, running, status) {
      return `<g class="pump-node ${running ? 'running' : ''}"><circle cx="${x}" cy="${y}" r="48" fill="rgba(255,255,255,.06)" stroke="${running ? '#2ce6a8' : '#7f8da3'}" stroke-width="3" filter="url(#glow)"/><circle cx="${x}" cy="${y}" r="22" fill="none" stroke="${running ? '#2ce6a8' : '#7f8da3'}" stroke-width="8" stroke-dasharray="16 8"/><text x="${x - 24}" y="${y + 78}" fill="currentColor" font-size="22">${name}</text><text x="${x - 30}" y="${y + 104}" fill="currentColor" opacity=".62" font-size="16">${Terminal.pumpSimulator.getLabel(status)}</text></g>`;
    }

    metric(label, value, tone) {
      return `<article class="scada-metric ${tone}"><span>${label}</span><strong>${value}</strong></article>`;
    }
  }

  customElements.define('pump-scada-view', PumpScadaView);
})(window);
