(function (global) {
  'use strict';
  const Terminal = global.HarmonyTerminal = global.HarmonyTerminal || {};

  class DigitalArchive extends HTMLElement {
    connectedCallback() { this.tab = 'history'; this.render(); }
    setTab(tab) { this.tab = tab; this.render(); }

    render() {
      this.innerHTML = `<section class="archive-panel"><nav class="archive-tabs"><button class="tab-button ${this.tab === 'history' ? 'active' : ''}" data-tab="history">设备履历</button><button class="tab-button ${this.tab === 'ota' ? 'active' : ''}" data-tab="ota">OTA记录</button></nav>${this.tab === 'history' ? this.renderHistory() : this.renderOta()}</section>`;
      this.querySelectorAll('[data-tab]').forEach(btn => btn.addEventListener('click', () => this.setTab(btn.dataset.tab)));
    }

    renderHistory() {
      return `<div class="archive-timeline">${Terminal.data.archiveRecords.map(record => `<article class="archive-card glass-card"><div class="archive-dot"></div><div><time>${record.time}</time><h3>${record.title}</h3><p>${record.content}</p><footer><span>${record.type}</span><span>${record.operator}</span><span>${record.status}</span></footer><em>${record.remark}</em></div></article>`).join('')}</div>`;
    }

    renderOta() {
      return `<div class="ota-view"><article class="ota-current glass-card"><span>当前版本</span><strong>v1.3.2</strong><p>PCI智能一控二水泵 · KP200-FW</p></article><table class="ota-table"><thead><tr><th>升级时间</th><th>原版本</th><th>目标版本</th><th>包名</th><th>方式</th><th>结果</th><th>操作人</th><th>耗时</th></tr></thead><tbody>${Terminal.data.otaRecords.map(row => `<tr><td>${row.time}</td><td>${row.fromVersion}</td><td>${row.toVersion}</td><td>${row.packageName}</td><td>${row.method}</td><td><span class="ota-result ${row.result === '成功' ? 'success' : 'error'}">${row.result}</span></td><td>${row.operator}</td><td>${row.duration}</td></tr>`).join('')}</tbody></table></div>`;
    }
  }

  customElements.define('digital-archive', DigitalArchive);
})(window);
