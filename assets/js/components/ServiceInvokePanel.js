(function (global) {
  'use strict';
  const Terminal = global.HarmonyTerminal = global.HarmonyTerminal || {};

  class ServiceInvokePanel extends HTMLElement {
    connectedCallback() {
      this.loading = null;
      this.result = null;
      this.render();
    }

    render() {
      const compact = this.getAttribute('compact') === 'true';
      const services = compact ? Terminal.data.services.slice(0, 2) : Terminal.data.services;
      this.innerHTML = `<section class="service-panel ${compact ? 'compact' : ''}"><h3>${compact ? '快捷服务' : '服务调试'}</h3><div class="service-grid">${services.map(s => this.renderService(s)).join('')}</div>${this.result ? `<div class="service-result ${this.result.success ? 'success' : 'error'}">${this.result.message} · ${this.result.duration}ms</div>` : ''}<div class="exec-log-list">${Terminal.state.logs.filter(log => log.source === 'service').slice(0, 6).map(log => `<div><span>${log.time}</span><strong>${log.message}</strong></div>`).join('')}</div></section>`;
      this.querySelectorAll('[data-service]').forEach(btn => btn.addEventListener('click', () => this.invoke(btn.dataset.service)));
    }

    renderService(service) {
      const disabled = this.loading === service.id ? 'disabled' : '';
      const params = service.id === 'maintenance' ? '<select data-param="mode"><option value="0">正常</option><option value="1">检修挂牌</option><option value="2">封锁挂牌</option></select>' : '';
      return `<article class="service-card"><div><strong>${service.name}</strong><span>${service.danger ? '需确认' : '即时调用'}</span></div>${params}<button class="touch-button ${service.danger ? 'secondary' : ''}" data-service="${service.id}" ${disabled}>${this.loading === service.id ? '调用中...' : '调用'}</button></article>`;
    }

    invoke(serviceId) {
      const service = Terminal.data.services.find(item => item.id === serviceId);
      const run = () => {
        const modeEl = this.querySelector('[data-param="mode"]');
        const params = modeEl ? { mode: Number(modeEl.value) } : {};
        this.loading = serviceId;
        this.render();
        Terminal.serviceInvoker.call(serviceId, params).then(result => {
          this.loading = null;
          this.result = result;
          this.render();
        });
      };
      if (service && service.danger) {
        Terminal.bus.emit('modal:show', { title: '确认服务调用', message: `确定执行“${service.name}”吗？`, confirmText: '执行', onConfirm: run });
      } else {
        run();
      }
    }
  }

  customElements.define('service-invoke-panel', ServiceInvokePanel);
})(window);
