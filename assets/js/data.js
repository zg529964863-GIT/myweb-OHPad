(function (global) {
  'use strict';
  const Terminal = global.HarmonyTerminal = global.HarmonyTerminal || {};

  Terminal.data = {
    lines: ['16号线', '交鸿线', '11号线'],
    stations: {
      '16号线': ['吉溪站', '园山西坑站', '安良站', '福坑站', '大康站'],
      '交鸿线': ['车公庙站', '香蜜湖站', '购物公园站', '竹子林站'],
      '11号线': ['福田站', '南山站', '碧头站', '前海湾站']
    },
    nearbyDevices: [
      { id: 'nearby-pump-001', name: 'PCI智能一控二水泵', protocol: 'MQTT', signal: 96, mac: 'HM-IOT-PUMP-001', status: '待接入', category: '环控系统' },
      { id: 'nearby-pump-002', name: '一控二水泵控制器', protocol: 'MQTT', signal: 88, mac: 'HM-IOT-PUMP-002', status: '待接入', category: '环控系统' },
      { id: 'nearby-pump-003', name: '智能排水泵控制器', protocol: 'MQTT', signal: 81, mac: 'HM-IOT-PUMP-003', status: '待接入', category: '环控系统' }
    ],
    productModels: [
      { id: 'pump-model-001', name: 'PCI智能一控二水泵', model: 'PCI-PUMP-KP200', category: '环控系统', manufacturer: '交控科技', protocol: 'MQTT', version: 'v1.0', match: 98 }
    ],
    pumpDevice: {
      id: 'pump-001',
      name: '一控二水泵',
      code: 'JX.BAS.SHUIBENG.ITM1',
      line: '16号线',
      station: '吉溪站',
      category: '环控系统',
      product: 'PCI智能一控二水泵',
      protocol: 'MQTT',
      location: '吉溪站环控机房',
      owner: '系统管理员',
      status: 'online',
      modelVersion: 'v1.0.0',
      accessTime: '2026-06-08 09:30:00'
    },
    verifySteps: ['读取设备身份', '建立 MQTT 通道', '校验产品模型', '校验设备能力', '生成接入凭证'],
    writingSteps: ['写入设备标识', '注册 MQTT Topic', '同步物模型', '创建设备档案', '接入鸿蒙物联平台'],
    connectSteps: ['建立星闪会话', '读取基础信息', '同步实时属性', '加载服务列表', '连接完成'],
    services: [
      { id: 'startStopA', name: 'A泵启停', danger: false, params: [] },
      { id: 'startStopB', name: 'B泵启停', danger: false, params: [] },
      { id: 'forceA', name: 'A泵强启', danger: true, params: [] },
      { id: 'forceB', name: 'B泵强启', danger: true, params: [] },
      { id: 'resetStats', name: '统计清零', danger: true, params: [] },
      { id: 'maintenance', name: '检修控制', danger: true, params: [{ name: 'mode', label: '检修模式', type: 'select', options: ['正常', '检修挂牌', '封锁挂牌'] }] }
    ],
    archiveTypes: ['安装调试', '日常检修', '故障处置', '版本升级', '参数调整', '备件更换'],
    archiveRecords: [
      { id: 'hist-001', type: '安装调试', title: '设备安装与通讯联调完成', time: '2026-01-08 10:20:00', operator: '陈工', content: '完成一控二水泵控制器安装、BAS 接入、鸿蒙设备注册和 MQTT 通讯联调。' },
      { id: 'hist-002', type: '日常检修', title: '一控二水泵例行巡检', time: '2026-05-13 09:30:00', operator: '张工', content: '检查 A/B 泵运行状态、电流、电压、振动值及液位传感器反馈，未发现异常。' },
      { id: 'hist-003', type: '故障处置', title: 'A泵过热告警处置', time: '2026-04-28 14:15:00', operator: '李工', content: '收到 A 泵电机温度告警，清理散热通道后温度恢复正常。' },
      { id: 'hist-004', type: '版本升级', title: '固件升级至 v1.3.2', time: '2026-05-10 02:30:00', operator: '系统自动', content: '远程OTA升级至 KP200-FW-v1.3.2，优化液位采样滤波算法。' },
      { id: 'hist-005', type: '参数调整', title: '双泵轮换策略参数优化', time: '2026-03-18 01:20:00', operator: '运维平台', content: '更新双泵轮换策略和夜间低频巡检参数，提升节能效果。' },
      { id: 'hist-006', type: '备件更换', title: 'A泵机械密封更换', time: '2026-02-22 11:00:00', operator: '王工', content: '更换 A 泵机械密封组件，更换后运行测试正常，无渗漏。' },
      { id: 'hist-007', type: '日常检修', title: '季度电气绝缘测试', time: '2026-06-01 14:30:00', operator: '张工', content: '对 A/B 泵电机绕组绝缘电阻进行测试，各项指标均在合格范围内。', attachments: [
        { id: 'att-001', name: '水泵检修1.png', type: 'image', mime: 'image/png', url: 'file/image/水泵检修1.png', size: 0 },
        { id: 'att-002', name: '水泵检修2.png', type: 'image', mime: 'image/png', url: 'file/image/水泵检修2.png', size: 0 },
        { id: 'att-003', name: '水泵检修.mp4', type: 'video', mime: 'video/mp4', url: 'file/image/水泵检修.mp4', size: 0 }
      ] },
      { id: 'hist-008', type: '故障处置', title: 'B泵启动失败告警', time: '2026-03-05 08:45:00', operator: '李工', content: 'B 泵启动时电流异常，检查发现接触器触点氧化，清理后恢复正常。' }
    ],
    currentOta: { firmwareVersion: 'v1.3.2', softwareModel: 'BAS-PUMP-KP200', status: '已是最新版本', lastUpgradeTime: '2026-05-10 02:30:00', method: '远程OTA', checkResult: '通过' },
    otaRecords: [
      { id: 'ota-001', time: '2026-05-10 02:30:00', fromVersion: 'v1.3.1', toVersion: 'v1.3.2', method: '远程OTA', result: '成功', operator: '系统自动', description: '优化液位采样滤波算法，提升告警稳定性。' },
      { id: 'ota-002', time: '2026-03-18 01:20:00', fromVersion: 'v1.2.8', toVersion: 'v1.3.1', method: '远程OTA', result: '成功', operator: '运维平台', description: '新增双泵轮换策略参数。' },
      { id: 'ota-003', time: '2026-01-12 03:10:00', fromVersion: 'v1.2.5', toVersion: 'v1.2.8', method: '现场升级', result: '成功', operator: '陈工', description: '修复检修挂牌状态下服务按钮状态同步问题。' },
      { id: 'ota-004', time: '2025-12-28 02:15:00', fromVersion: 'v1.2.3', toVersion: 'v1.2.5', method: '远程OTA', result: '成功', operator: '系统自动', description: '补充水位保护参数校验，减少异常值上报。' },
      { id: 'ota-005', time: '2025-10-09 01:05:00', fromVersion: 'v1.1.9', toVersion: 'v1.2.1', method: '远程OTA', result: '失败', operator: '系统自动', description: '升级前网络质量波动，设备保持原版本，未影响运行。' }
    ],
    debugCategories: [
      { id: 'afc', name: '自动售检票', desc: '闸机、自动售票机、半自动售票机等AFC设备调试', count: 12, img: 'file/image/设备调试-自动售检票.png' },
      { id: 'bas', name: '环控系统', desc: '水泵、电扶梯、垂梯、通风空调等环控设备调试', count: 12, img: 'file/image/设备调试-环控系统.png' },
      { id: 'pis', name: '乘客信息系统', desc: 'PIS屏、查询终端、车载信息等设备调试', count: 12, img: 'file/image/设备调试-乘客信息系统.png' },
      { id: 'pa', name: '广播系统', desc: '站台广播、功放设备、音频矩阵等设备调试', count: 12, img: 'file/image/设备调试-广播系统.png' },
      { id: 'psd', name: '屏蔽门', desc: '站台屏蔽门、安全门、端门等设备调试', count: 12, img: 'file/image/屏蔽门.png' }
    ],
    debugDevices: {
      afc: [
        { id: 'afc-001', name: '进站检票闸机A1', typeEn: 'AGM', icon: 'scan', code: 'JX.AFC.AG.001', line: '16号线', station: '吉溪站', category: '自动售检票', protocol: 'MQTT', signal: 94, status: 'online' },
        { id: 'afc-002', name: '进站检票闸机A2', typeEn: 'AGM', icon: 'scan', code: 'JX.AFC.AG.002', line: '16号线', station: '吉溪站', category: '自动售检票', protocol: 'MQTT', signal: 92, status: 'online' },
        { id: 'afc-003', name: '自动售票机TVM01', typeEn: 'TVM', icon: 'ticket', code: 'JX.AFC.TVM.001', line: '16号线', station: '吉溪站', category: '自动售检票', protocol: 'MQTT', signal: 88, status: 'online' },
        { id: 'afc-004', name: '自动售票机TVM02', typeEn: 'TVM', icon: 'ticket', code: 'JX.AFC.TVM.002', line: '16号线', station: '吉溪站', category: '自动售检票', protocol: 'MQTT', signal: 86, status: 'online' },
        { id: 'afc-005', name: '半自动售票机BOM1', typeEn: 'BOM', icon: 'monitor', code: 'JX.AFC.BOM.001', line: '16号线', station: '吉溪站', category: '自动售检票', protocol: 'MQTT', signal: 76, status: 'online' },
        { id: 'afc-006', name: '半自动售票机BOM2', typeEn: 'BOM', icon: 'monitor', code: 'JX.AFC.BOM.002', line: '16号线', station: '吉溪站', category: '自动售检票', protocol: 'MQTT', signal: 74, status: 'online' },
        { id: 'afc-007', name: '出站检票闸机B1', typeEn: 'AGM', icon: 'scan', code: 'JX.AFC.AG.007', line: '16号线', station: '吉溪站', category: '自动售检票', protocol: 'MQTT', signal: 91, status: 'online' },
        { id: 'afc-008', name: '出站检票闸机B2', typeEn: 'AGM', icon: 'scan', code: 'JX.AFC.AG.008', line: '16号线', station: '吉溪站', category: '自动售检票', protocol: 'MQTT', signal: 89, status: 'online' },
        { id: 'afc-009', name: '自动充值机AVM01', typeEn: 'AVM', icon: 'ticket', code: 'JX.AFC.AVM.001', line: '16号线', station: '吉溪站', category: '自动售检票', protocol: 'MQTT', signal: 82, status: 'online' },
        { id: 'afc-010', name: '自动充值机AVM02', typeEn: 'AVM', icon: 'ticket', code: 'JX.AFC.AVM.002', line: '16号线', station: '吉溪站', category: '自动售检票', protocol: 'MQTT', signal: 80, status: 'online' },
        { id: 'afc-011', name: '手持检票终端H1', typeEn: 'HHT', icon: 'smartphone', code: 'JX.AFC.HHT.001', line: '16号线', station: '吉溪站', category: '自动售检票', protocol: 'MQTT', signal: 78, status: 'online' },
        { id: 'afc-012', name: '车站票务服务器', typeEn: 'SC', icon: 'server', code: 'JX.AFC.SC.001', line: '16号线', station: '吉溪站', category: '自动售检票', protocol: 'MQTT', signal: 96, status: 'online' }
      ],
      bas: [
        { id: 'bas-001', name: '一控二水泵A', typeEn: 'PUMP', icon: 'droplets', code: 'JX.BAS.SHUIBENG.ITM1', line: '16号线', station: '吉溪站', category: '环控系统', protocol: 'MQTT', signal: 96, status: 'online' },
        { id: 'bas-002', name: '一控二水泵B', typeEn: 'PUMP', icon: 'droplets', code: 'JX.BAS.SHUIBENG.ITM2', line: '16号线', station: '吉溪站', category: '环控系统', protocol: 'MQTT', signal: 95, status: 'online' },
        { id: 'bas-003', name: '自动扶梯FT01', typeEn: 'ESC', icon: 'arrow-up-down', code: 'JX.BAS.FT.001', line: '16号线', station: '吉溪站', category: '环控系统', protocol: 'MQTT', signal: 91, status: 'online' },
        { id: 'bas-004', name: '自动扶梯FT02', typeEn: 'ESC', icon: 'arrow-up-down', code: 'JX.BAS.FT.002', line: '16号线', station: '吉溪站', category: '环控系统', protocol: 'MQTT', signal: 90, status: 'online' },
        { id: 'bas-005', name: '乘客垂梯EL01', typeEn: 'ELE', icon: 'chevrons-up', code: 'JX.BAS.EL.001', line: '16号线', station: '吉溪站', category: '环控系统', protocol: 'MQTT', signal: 85, status: 'online' },
        { id: 'bas-006', name: '乘客垂梯EL02', typeEn: 'ELE', icon: 'chevrons-up', code: 'JX.BAS.EL.002', line: '16号线', station: '吉溪站', category: '环控系统', protocol: 'MQTT', signal: 83, status: 'online' },
        { id: 'bas-007', name: '通风空调AHU01', typeEn: 'AHU', icon: 'wind', code: 'JX.BAS.AHU.001', line: '16号线', station: '吉溪站', category: '环控系统', protocol: 'MQTT', signal: 88, status: 'online' },
        { id: 'bas-008', name: '通风空调AHU02', typeEn: 'AHU', icon: 'wind', code: 'JX.BAS.AHU.002', line: '16号线', station: '吉溪站', category: '环控系统', protocol: 'MQTT', signal: 87, status: 'online' },
        { id: 'bas-009', name: '排烟风机EF01', typeEn: 'FAN', icon: 'fan', code: 'JX.BAS.EF.001', line: '16号线', station: '吉溪站', category: '环控系统', protocol: 'MQTT', signal: 84, status: 'online' },
        { id: 'bas-010', name: '排烟风机EF02', typeEn: 'FAN', icon: 'fan', code: 'JX.BAS.EF.002', line: '16号线', station: '吉溪站', category: '环控系统', protocol: 'MQTT', signal: 82, status: 'online' },
        { id: 'bas-011', name: '冷热源机组CH01', typeEn: 'CH', icon: 'thermometer', code: 'JX.BAS.CH.001', line: '16号线', station: '吉溪站', category: '环控系统', protocol: 'MQTT', signal: 86, status: 'online' },
        { id: 'bas-012', name: '智能照明控制器', typeEn: 'LGT', icon: 'lightbulb', code: 'JX.BAS.LGT.001', line: '16号线', station: '吉溪站', category: '环控系统', protocol: 'MQTT', signal: 93, status: 'online' }
      ],
      pis: [
        { id: 'pis-001', name: '站台PIS屏1', typeEn: 'PIS', icon: 'tv', code: 'JX.PIS.SCREEN.001', line: '16号线', station: '吉溪站', category: '乘客信息系统', protocol: 'MQTT', signal: 90, status: 'online' },
        { id: 'pis-002', name: '站台PIS屏2', typeEn: 'PIS', icon: 'tv', code: 'JX.PIS.SCREEN.002', line: '16号线', station: '吉溪站', category: '乘客信息系统', protocol: 'MQTT', signal: 89, status: 'online' },
        { id: 'pis-003', name: '查询终端QT01', typeEn: 'QTS', icon: 'terminal', code: 'JX.PIS.QTS.001', line: '16号线', station: '吉溪站', category: '乘客信息系统', protocol: 'MQTT', signal: 87, status: 'online' },
        { id: 'pis-004', name: '查询终端QT02', typeEn: 'QTS', icon: 'terminal', code: 'JX.PIS.QTS.002', line: '16号线', station: '吉溪站', category: '乘客信息系统', protocol: 'MQTT', signal: 85, status: 'online' },
        { id: 'pis-005', name: '车载LCD屏C1', typeEn: 'LCD', icon: 'monitor', code: 'JX.PIS.LCD.001', line: '16号线', station: '吉溪站', category: '乘客信息系统', protocol: 'MQTT', signal: 84, status: 'online' },
        { id: 'pis-006', name: '车载LCD屏C2', typeEn: 'LCD', icon: 'monitor', code: 'JX.PIS.LCD.002', line: '16号线', station: '吉溪站', category: '乘客信息系统', protocol: 'MQTT', signal: 83, status: 'online' },
        { id: 'pis-007', name: '站厅LED大屏1', typeEn: 'LED', icon: 'tv', code: 'JX.PIS.LED.001', line: '16号线', station: '吉溪站', category: '乘客信息系统', protocol: 'MQTT', signal: 92, status: 'online' },
        { id: 'pis-008', name: '站厅LED大屏2', typeEn: 'LED', icon: 'tv', code: 'JX.PIS.LED.002', line: '16号线', station: '吉溪站', category: '乘客信息系统', protocol: 'MQTT', signal: 91, status: 'online' },
        { id: 'pis-009', name: '出入口信息屏1', typeEn: 'DIS', icon: 'monitor', code: 'JX.PIS.DIS.001', line: '16号线', station: '吉溪站', category: '乘客信息系统', protocol: 'MQTT', signal: 80, status: 'online' },
        { id: 'pis-010', name: '出入口信息屏2', typeEn: 'DIS', icon: 'monitor', code: 'JX.PIS.DIS.002', line: '16号线', station: '吉溪站', category: '乘客信息系统', protocol: 'MQTT', signal: 79, status: 'online' },
        { id: 'pis-011', name: 'PIS播控服务器', typeEn: 'SVR', icon: 'server', code: 'JX.PIS.SVR.001', line: '16号线', station: '吉溪站', category: '乘客信息系统', protocol: 'MQTT', signal: 95, status: 'online' },
        { id: 'pis-012', name: '车载PIS控制器', typeEn: 'CTL', icon: 'cpu', code: 'JX.PIS.CTL.001', line: '16号线', station: '吉溪站', category: '乘客信息系统', protocol: 'MQTT', signal: 86, status: 'online' }
      ],
      pa: [
        { id: 'pa-001', name: '站台广播控制器1', typeEn: 'PAC', icon: 'radio', code: 'JX.PA.CTRL.001', line: '16号线', station: '吉溪站', category: '广播系统', protocol: 'MQTT', signal: 93, status: 'online' },
        { id: 'pa-002', name: '站台广播控制器2', typeEn: 'PAC', icon: 'radio', code: 'JX.PA.CTRL.002', line: '16号线', station: '吉溪站', category: '广播系统', protocol: 'MQTT', signal: 91, status: 'online' },
        { id: 'pa-003', name: '功放设备AMP01', typeEn: 'AMP', icon: 'volume-2', code: 'JX.PA.AMP.001', line: '16号线', station: '吉溪站', category: '广播系统', protocol: 'MQTT', signal: 89, status: 'online' },
        { id: 'pa-004', name: '功放设备AMP02', typeEn: 'AMP', icon: 'volume-2', code: 'JX.PA.AMP.002', line: '16号线', station: '吉溪站', category: '广播系统', protocol: 'MQTT', signal: 88, status: 'online' },
        { id: 'pa-005', name: '音频矩阵AMX01', typeEn: 'AMX', icon: 'grid', code: 'JX.PA.AMX.001', line: '16号线', station: '吉溪站', category: '广播系统', protocol: 'MQTT', signal: 86, status: 'online' },
        { id: 'pa-006', name: '音频矩阵AMX02', typeEn: 'AMX', icon: 'grid', code: 'JX.PA.AMX.002', line: '16号线', station: '吉溪站', category: '广播系统', protocol: 'MQTT', signal: 85, status: 'online' },
        { id: 'pa-007', name: '站厅吸顶喇叭SP01', typeEn: 'SPK', icon: 'speaker', code: 'JX.PA.SPK.001', line: '16号线', station: '吉溪站', category: '广播系统', protocol: 'MQTT', signal: 82, status: 'online' },
        { id: 'pa-008', name: '站台吸顶喇叭SP02', typeEn: 'SPK', icon: 'speaker', code: 'JX.PA.SPK.002', line: '16号线', station: '吉溪站', category: '广播系统', protocol: 'MQTT', signal: 81, status: 'online' },
        { id: 'pa-009', name: '消防广播接口FB01', typeEn: 'FBI', icon: 'alert-triangle', code: 'JX.PA.FBI.001', line: '16号线', station: '吉溪站', category: '广播系统', protocol: 'MQTT', signal: 94, status: 'online' },
        { id: 'pa-010', name: '应急广播控制器', typeEn: 'EBC', icon: 'alert-circle', code: 'JX.PA.EBC.001', line: '16号线', station: '吉溪站', category: '广播系统', protocol: 'MQTT', signal: 90, status: 'online' },
        { id: 'pa-011', name: '话筒工作站MC01', typeEn: 'MIC', icon: 'mic', code: 'JX.PA.MIC.001', line: '16号线', station: '吉溪站', category: '广播系统', protocol: 'MQTT', signal: 87, status: 'online' },
        { id: 'pa-012', name: '广播管理服务器', typeEn: 'SVR', icon: 'server', code: 'JX.PA.SVR.001', line: '16号线', station: '吉溪站', category: '广播系统', protocol: 'MQTT', signal: 96, status: 'online' }
      ],
      psd: [
        { id: 'psd-001', name: '上行1号屏蔽门', typeEn: 'PSD', icon: 'columns-2', code: 'JX.PSD.UP.001', line: '16号线', station: '吉溪站', category: '屏蔽门', protocol: 'MQTT', signal: 97, status: 'online' },
        { id: 'psd-002', name: '上行2号屏蔽门', typeEn: 'PSD', icon: 'columns-2', code: 'JX.PSD.UP.002', line: '16号线', station: '吉溪站', category: '屏蔽门', protocol: 'MQTT', signal: 96, status: 'online' },
        { id: 'psd-003', name: '上行3号屏蔽门', typeEn: 'PSD', icon: 'columns-2', code: 'JX.PSD.UP.003', line: '16号线', station: '吉溪站', category: '屏蔽门', protocol: 'MQTT', signal: 95, status: 'online' },
        { id: 'psd-004', name: '下行1号屏蔽门', typeEn: 'PSD', icon: 'columns-2', code: 'JX.PSD.DN.001', line: '16号线', station: '吉溪站', category: '屏蔽门', protocol: 'MQTT', signal: 94, status: 'online' },
        { id: 'psd-005', name: '下行2号屏蔽门', typeEn: 'PSD', icon: 'columns-2', code: 'JX.PSD.DN.002', line: '16号线', station: '吉溪站', category: '屏蔽门', protocol: 'MQTT', signal: 93, status: 'online' },
        { id: 'psd-006', name: '下行3号屏蔽门', typeEn: 'PSD', icon: 'columns-2', code: 'JX.PSD.DN.003', line: '16号线', station: '吉溪站', category: '屏蔽门', protocol: 'MQTT', signal: 92, status: 'online' },
        { id: 'psd-007', name: '上行4号屏蔽门', typeEn: 'PSD', icon: 'columns-2', code: 'JX.PSD.UP.004', line: '16号线', station: '吉溪站', category: '屏蔽门', protocol: 'MQTT', signal: 91, status: 'online' },
        { id: 'psd-008', name: '下行4号屏蔽门', typeEn: 'PSD', icon: 'columns-2', code: 'JX.PSD.DN.004', line: '16号线', station: '吉溪站', category: '屏蔽门', protocol: 'MQTT', signal: 90, status: 'online' },
        { id: 'psd-009', name: '站台端门TM01', typeEn: 'PSD', icon: 'columns-2', code: 'JX.PSD.TM.001', line: '16号线', station: '吉溪站', category: '屏蔽门', protocol: 'MQTT', signal: 88, status: 'online' },
        { id: 'psd-010', name: '站台端门TM02', typeEn: 'PSD', icon: 'columns-2', code: 'JX.PSD.TM.002', line: '16号线', station: '吉溪站', category: '屏蔽门', protocol: 'MQTT', signal: 87, status: 'online' },
        { id: 'psd-011', name: '屏蔽门控制单元DCU01', typeEn: 'DCU', icon: 'cpu', code: 'JX.PSD.DCU.001', line: '16号线', station: '吉溪站', category: '屏蔽门', protocol: 'MQTT', signal: 98, status: 'online' },
        { id: 'psd-012', name: '屏蔽门控制单元DCU02', typeEn: 'DCU', icon: 'cpu', code: 'JX.PSD.DCU.002', line: '16号线', station: '吉溪站', category: '屏蔽门', protocol: 'MQTT', signal: 97, status: 'online' }
      ]
    }
  };
})(window);
