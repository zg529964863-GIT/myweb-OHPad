(function (global) {
  'use strict';
  const Terminal = global.HarmonyTerminal = global.HarmonyTerminal || {};

  const state = {
    currentWaterLevel: 2400,
    waterLevelHigh: 4200,
    waterLevelLow: 600,
    pumpAStatus: 0,
    pumpBStatus: 0,
    pumpAMode: 0,
    pumpBMode: 0,
    currentA: 0,
    currentB: 0,
    voltageA: 0,
    voltageB: 0,
    powerA: 0,
    powerB: 0,
    tempA: 25,
    tempB: 25,
    flowA: 0,
    flowB: 0,
    pressureA: 0,
    pressureB: 0,
    boxTemp: 28,
    boxHumidity: 62,
    totalFlow: 0,
    totalRuntime: 0,
    mqttConnected: true,
    alarmHighWater: false,
    alarmLowWater: false
  };

  let timer = null;
  let direction = 1;

  function round(value) { return Math.round(value * 100) / 100; }
  function label(status) { return status === 1 ? '运行' : status === 2 ? '启动中' : status === 3 ? '强启中' : status === -1 ? '故障' : '停止'; }

  function updateRunning(prefix, running) {
    if (running) {
      state['current' + prefix] = round(15 + Math.random() * 4);
      state['voltage' + prefix] = round(378 + Math.random() * 6);
      state['power' + prefix] = round(state['current' + prefix] * state['voltage' + prefix] * 1.732 * .82 / 1000);
      state['temp' + prefix] = round(Math.min(86, state['temp' + prefix] + Math.random() * .35));
      state['flow' + prefix] = round(110 + Math.random() * 18);
      state['pressure' + prefix] = round(.24 + Math.random() * .08);
      state.totalFlow = round(state.totalFlow + state['flow' + prefix] / 3600);
      state.totalRuntime += 1;
    } else {
      state['current' + prefix] = round(state['current' + prefix] * .72);
      state['voltage' + prefix] = state['current' + prefix] < .1 ? 0 : round(state['voltage' + prefix] * .82);
      state['power' + prefix] = 0;
      state['temp' + prefix] = round(Math.max(25, state['temp' + prefix] - .15));
      state['flow' + prefix] = round(state['flow' + prefix] * .55);
      state['pressure' + prefix] = round(state['pressure' + prefix] * .65);
    }
  }

  function tick() {
    state.currentWaterLevel += direction > 0 ? 180 : -260;
    if (state.currentWaterLevel >= 4200) { state.currentWaterLevel = 4200; direction = -1; }
    if (state.currentWaterLevel <= 1200) { state.currentWaterLevel = 1200; direction = 1; }
    state.alarmHighWater = state.currentWaterLevel >= 4100;
    state.alarmLowWater = state.currentWaterLevel <= 700;

    if (state.pumpAMode === 0) {
      if (state.currentWaterLevel >= 2400 && state.pumpAStatus === 0) state.pumpAStatus = 1;
      if (state.currentWaterLevel <= 1200 && state.pumpAStatus === 1) state.pumpAStatus = 0;
    }
    if (state.pumpBMode === 0) {
      if (state.currentWaterLevel >= 3800 && state.pumpBStatus === 0) state.pumpBStatus = 1;
      if (state.currentWaterLevel <= 1200 && state.pumpBStatus === 1) state.pumpBStatus = 0;
    }

    updateRunning('A', state.pumpAStatus === 1 || state.pumpAStatus === 3);
    updateRunning('B', state.pumpBStatus === 1 || state.pumpBStatus === 3);
    state.boxTemp = round(state.boxTemp + (Math.random() - .5) * .2);
    state.boxHumidity = round(Math.max(30, Math.min(90, state.boxHumidity + (Math.random() - .5) * .5)));

    Terminal.setState({ pumpState: Object.assign({}, state) });
    Terminal.bus.emit('pump:update', Object.assign({}, state));
  }

  Terminal.pumpSimulator = {
    state,
    start() { if (!timer) { tick(); timer = setInterval(tick, 1000); } },
    stop() { if (timer) clearInterval(timer); timer = null; },
    setStatus(pump, status) { state[pump === 'A' ? 'pumpAStatus' : 'pumpBStatus'] = status; tick(); },
    setMode(mode) { state.pumpAMode = mode; state.pumpBMode = mode; tick(); },
    resetStats() { state.totalFlow = 0; state.totalRuntime = 0; tick(); },
    getLabel: label
  };
})(window);
