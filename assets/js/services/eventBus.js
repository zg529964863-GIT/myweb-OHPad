(function (global) {
  'use strict';
  const Terminal = global.HarmonyTerminal = global.HarmonyTerminal || {};
  const listeners = {};

  Terminal.bus = {
    on(type, handler) {
      listeners[type] = listeners[type] || [];
      listeners[type].push(handler);
      return () => this.off(type, handler);
    },
    off(type, handler) {
      if (!listeners[type]) return;
      listeners[type] = listeners[type].filter(item => item !== handler);
    },
    emit(type, payload) {
      (listeners[type] || []).slice().forEach(handler => handler(payload));
    }
  };
})(window);
