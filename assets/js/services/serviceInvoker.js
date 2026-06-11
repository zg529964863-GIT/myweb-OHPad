(function (global) {
  'use strict';
  const Terminal = global.HarmonyTerminal = global.HarmonyTerminal || {};

  function call(serviceId, params) {
    const started = Date.now();
    return new Promise(resolve => {
      setTimeout(() => {
        const success = Math.random() > .08;
        let message = '执行成功';
        if (!success) {
          message = 'MQTT 指令响应超时';
        } else if (serviceId === 'startStopA') {
          const current = Terminal.pumpSimulator.state.pumpAStatus;
          Terminal.pumpSimulator.setStatus('A', current === 0 ? 1 : 0);
          message = current === 0 ? 'A泵已启动' : 'A泵已停止';
        } else if (serviceId === 'startStopB') {
          const current = Terminal.pumpSimulator.state.pumpBStatus;
          Terminal.pumpSimulator.setStatus('B', current === 0 ? 1 : 0);
          message = current === 0 ? 'B泵已启动' : 'B泵已停止';
        } else if (serviceId === 'forceA') {
          Terminal.pumpSimulator.setStatus('A', 3);
          message = 'A泵强启中';
        } else if (serviceId === 'forceB') {
          Terminal.pumpSimulator.setStatus('B', 3);
          message = 'B泵强启中';
        } else if (serviceId === 'resetStats') {
          Terminal.pumpSimulator.resetStats();
          message = '统计数据已清零';
        } else if (serviceId === 'maintenance') {
          const mode = params && typeof params.mode === 'number' ? params.mode : 0;
          Terminal.pumpSimulator.setMode(mode);
          message = mode === 0 ? '已切换到正常模式' : mode === 1 ? '已切换到检修挂牌' : '已切换到封锁挂牌';
        }
        const result = { success, message, duration: Date.now() - started, params: params || {}, serviceId };
        Terminal.addLog({ level: success ? 'success' : 'error', source: 'service', title: '服务调用：' + serviceId, message });
        resolve(result);
      }, 500 + Math.round(Math.random() * 700));
    });
  }

  Terminal.serviceInvoker = { call };
})(window);
