(function (global) {
  'use strict';
  const Terminal = global.HarmonyTerminal = global.HarmonyTerminal || {};

  class ModalLayer extends HTMLElement {
    connectedCallback() {
      this.unsubscribe = Terminal.bus.on('modal:show', options => this.show(options));
      this.render(null);
    }
    disconnectedCallback() { if (this.unsubscribe) this.unsubscribe(); }
    show(options) { this.render(options); }
    close() { this.render(null); }
    render(options) {
      if (!options) { this.innerHTML = ''; return; }
      this.innerHTML = `
        <div class="modal-backdrop">
          <section class="modal-dialog glass-card">
            <h3>${options.title || '确认操作'}</h3>
            <p>${options.message || ''}</p>
            <div class="modal-actions">
              <button class="touch-button secondary" data-action="cancel">${options.cancelText || '取消'}</button>
              <button class="touch-button" data-action="confirm">${options.confirmText || '确认'}</button>
            </div>
          </section>
        </div>`;
      this.querySelector('[data-action="cancel"]').addEventListener('click', () => { if (options.onCancel) options.onCancel(); this.close(); });
      this.querySelector('[data-action="confirm"]').addEventListener('click', () => { if (options.onConfirm) options.onConfirm(); this.close(); });
    }
  }
  customElements.define('modal-layer', ModalLayer);
})(window);
