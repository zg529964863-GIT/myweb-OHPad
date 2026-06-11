(function (global) {
  'use strict';
  const Terminal = global.HarmonyTerminal = global.HarmonyTerminal || {};
  const tabs = [
    ['basic', '基础信息'], ['realtime', '实时状态'], ['events', '设备事件'], ['scada', '设备查看'], ['services', '服务调试'], ['tags', '标签信息'], ['history', '设备履历'], ['ota', 'OTA记录']
  ];

  const ARCHIVE_TYPES = Terminal.data.archiveTypes || ['安装调试', '日常检修', '故障处置', '版本升级', '参数调整', '备件更换'];

  function typeClass(type) {
    const map = { '安装调试': 'install', '日常检修': 'maintain', '故障处置': 'fault', '版本升级': 'upgrade', '参数调整': 'param', '备件更换': 'part' };
    return 'archive-type-' + (map[type] || 'maintain');
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  class PumpDetailView extends HTMLElement {
    connectedCallback() {
      this.active = 'basic';
      this._histFilter = 'all';
      this._histSearch = '';
      this._histDetailId = null;
      this._histEditId = null;
      this._editForm = {};
      this.unsubscribe = Terminal.bus.on('pump:update', () => { if (this.active === 'realtime') this.renderPanelOnly(); });
      this.render();
    }

    disconnectedCallback() {
      if (this.unsubscribe) this.unsubscribe();
      this._removeOverlays();
    }

    _removeOverlays() {
      document.querySelectorAll('#archiveDetailOverlay, #archiveEditorOverlay').forEach(el => el.remove());
    }

    setTab(tab) {
      this._removeOverlays();
      this.active = tab;
      this.render();
    }

    _filteredHistories() {
      const records = Terminal.data.archiveRecords || [];
      const kw = this._histSearch.trim().toLowerCase();
      return records
        .filter(r => this._histFilter === 'all' || r.type === this._histFilter)
        .filter(r => {
          if (!kw) return true;
          return (r.title + r.content + r.operator).toLowerCase().includes(kw);
        })
        .sort((a, b) => new Date(b.time) - new Date(a.time));
    }

    render() {
      const d = Terminal.data.pumpDevice;
      this.innerHTML = `<section class="pump-detail"><header class="pump-header glass-card"><div><h2>${d.name}</h2><p>${d.code} · ${d.line} · ${d.station}</p></div><span class="status-badge"><i class="status-dot"></i>MQTT 在线</span><button class="touch-button secondary" data-action="disconnect">断开连接</button></header><nav class="detail-tabs glass-card">${tabs.map(([id, label]) => `<button class="tab-button ${this.active === id ? 'active' : ''}" data-tab="${id}">${label}</button>`).join('')}</nav><main class="detail-panel glass-card" id="detailPanel">${this.renderPanel()}</main></section>`;
      this.bindEvents();
    }

    renderPanelOnly() {
      const panel = this.querySelector('#detailPanel');
      if (panel) panel.innerHTML = this.renderPanel();
    }

    renderPanel() {
      const d = Terminal.data.pumpDevice;
      const sim = Terminal.pumpSimulator;
      const p = sim ? sim.state : {};
      const getLabel = sim ? sim.getLabel.bind(sim) : function(s) { return s === 1 ? '运行' : '停止'; };
      if (this.active === 'basic') return `<div class="info-grid">${[['设备名称', d.name], ['设备编号', d.code], ['线路/车站', d.line + ' / ' + d.station], ['所属专业', d.category], ['安装位置', d.location], ['产品', d.product], ['协议', d.protocol], ['接入时间', d.accessTime], ['负责人', d.owner]].map(row => `<div><span>${row[0]}</span><strong>${row[1]}</strong></div>`).join('')}</div>`;
      if (this.active === 'realtime') return `<div class="metric-grid">${[['当前水位', (p.currentWaterLevel || 0) + ' mm'], ['A泵状态', getLabel(p.pumpAStatus)], ['B泵状态', getLabel(p.pumpBStatus)], ['A泵电流', (p.currentA || 0) + ' A'], ['B泵电流', (p.currentB || 0) + ' A'], ['A泵功率', (p.powerA || 0) + ' kW'], ['B泵功率', (p.powerB || 0) + ' kW'], ['控制箱温度', (p.boxTemp || 0) + ' °C'], ['今日排水量', (p.totalFlow || 0) + ' m³']].map(row => `<article class="metric-card"><span>${row[0]}</span><strong>${row[1]}</strong></article>`).join('')}</div>`;
      if (this.active === 'events') return `<div class="event-list">${['控制状态变化事件', 'A泵运行状态变化事件', 'B泵运行状态变化事件', '超高水位报警事件', '控制箱温度告警事件'].map((name, i) => `<article class="event-card"><strong>${name}</strong><span>${i % 2 ? '信息' : '告警'}</span><p>最近触发：2026-06-08 10:${String(20 + i).padStart(2, '0')}:00</p></article>`).join('')}</div>`;
      if (this.active === 'scada') return '<pump-scada-view></pump-scada-view>';
      if (this.active === 'services') return '<service-invoke-panel></service-invoke-panel>';
      if (this.active === 'tags') return `<div class="tag-grid">${['16号线', '吉溪站', '环控系统', '一控二水泵', 'MQTT', '环控机房', '系统管理员', '一级维护'].map(tag => `<span>${tag}</span>`).join('')}</div>`;
      if (this.active === 'history') return this._renderHistory();
      if (this.active === 'ota') return this._renderOta();
      return '';
    }

    _renderOta() {
      const c = Terminal.data.currentOta || {};
      const records = Terminal.data.otaRecords || [];
      return `<div class="ota-view">
        <div class="ota-current-card">
          <div class="ota-current-main">
            <div class="ota-current-label">当前 OTA 版本</div>
            <div class="ota-current-version">${escapeHtml(c.firmwareVersion || '--')}</div>
            <div class="ota-current-model">${escapeHtml(c.softwareModel || '')}</div>
          </div>
          <div class="ota-current-grid">
            <div><span>升级状态</span><strong>${escapeHtml(c.status || '--')}</strong></div>
            <div><span>最近升级时间</span><strong>${escapeHtml(c.lastUpgradeTime || '--')}</strong></div>
            <div><span>升级方式</span><strong>${escapeHtml(c.method || '--')}</strong></div>
            <div><span>校验结果</span><strong>${escapeHtml(c.checkResult || '--')}</strong></div>
          </div>
        </div>
        <div class="ota-history-card">
          <div class="ota-section-title">历史 OTA 列表</div>
          <table class="ota-table">
            <thead><tr><th>升级时间</th><th>原版本</th><th>目标版本</th><th>升级方式</th><th>结果</th><th>操作人</th><th>说明</th></tr></thead>
            <tbody>${records.map(r => `<tr><td>${escapeHtml(r.time)}</td><td>${escapeHtml(r.fromVersion)}</td><td>${escapeHtml(r.toVersion)}</td><td>${escapeHtml(r.method)}</td><td><span class="ota-result-badge ${r.result === '成功' ? 'success' : 'danger'}">${escapeHtml(r.result)}</span></td><td>${escapeHtml(r.operator)}</td><td>${escapeHtml(r.description || '')}</td></tr>`).join('')}</tbody>
          </table>
        </div>
      </div>`;
    }

    _renderHistory() {
      const records = this._filteredHistories();
      const allRecords = Terminal.data.archiveRecords || [];
      const typeSet = new Set(allRecords.map(r => r.type));
      const typeOptions = ['all', ...ARCHIVE_TYPES];

      let html = '';

      // 统计卡片
      html += `<div class="archive-summary-row">
        <div class="archive-summary-card"><span class="archive-summary-value">${allRecords.length}</span><span class="archive-summary-label">履历总数</span></div>
        <div class="archive-summary-card"><span class="archive-summary-value">${typeSet.size}</span><span class="archive-summary-label">记录类型</span></div>
      </div>`;

      // 工具栏
      html += `<div class="archive-toolbar">
        <div class="archive-filter-group">${typeOptions.map(t => `<button class="archive-filter-btn ${this._histFilter === t ? 'active' : ''}" data-filter="${t}">${t === 'all' ? '全部' : t}</button>`).join('')}</div>
        <div class="archive-actions">
          <input class="archive-search-input" id="histSearchInput" value="${escapeHtml(this._histSearch)}" placeholder="搜索标题 / 内容 / 处理人">
          <button class="touch-button" data-action="addHistory" style="min-height:36px;font-size:12px;padding:0 16px;">新增履历</button>
        </div>
      </div>`;

      // 时间线
      html += `<div class="archive-timeline">`;
      if (records.length) {
        records.forEach(r => {
          const atts = r.attachments || [];
          const imgCount = atts.filter(a => a.type === 'image').length;
          const vidCount = atts.filter(a => a.type === 'video').length;
          const attSummary = [];
          if (imgCount) attSummary.push(`<span class="archive-count-tag img">${imgCount} 图片</span>`);
          if (vidCount) attSummary.push(`<span class="archive-count-tag vid">${vidCount} 视频</span>`);
          html += `<div class="archive-timeline-item ${typeClass(r.type)}">
            <div class="archive-timeline-dot"></div>
            <div class="archive-record-card archive-record-card-clickable" data-detail="${r.id}">
              <div class="archive-record-header">
                <div>
                  <div class="archive-record-time">${escapeHtml(r.time)}</div>
                  <div class="archive-record-title"><span class="archive-type-badge">${escapeHtml(r.type)}</span>${escapeHtml(r.title)}</div>
                </div>
                <div class="archive-record-actions">
                  <button data-edit="${r.id}">编辑</button>
                  <button class="danger" data-delete="${r.id}">删除</button>
                </div>
              </div>
              <div class="archive-record-content">${escapeHtml(r.content)}</div>
              <div class="archive-record-meta"><span>处理人：${escapeHtml(r.operator)}</span>${attSummary.length ? attSummary.join('') : ''}</div>
            </div>
          </div>`;
        });
      } else {
        html += `<div class="archive-empty"><div class="archive-empty-title">暂无履历记录</div><div class="archive-empty-desc">可点击"新增履历"补充设备维护过程记录</div></div>`;
      }
      html += `</div>`;

      return html;
    }

    // 详情弹窗
    _openDetail(id) {
      const record = (Terminal.data.archiveRecords || []).find(r => r.id === id);
      if (!record) return;
      const attachments = record.attachments || [];
      const images = attachments.filter(a => a.type === 'image');
      const videos = attachments.filter(a => a.type === 'video');
      const imgCount = images.length;
      const vidCount = videos.length;
      this._removeOverlays();
      const overlay = document.createElement('div');
      overlay.className = 'archive-detail-overlay';
      overlay.id = 'archiveDetailOverlay';
      overlay.innerHTML = `<div class="archive-detail-dialog glass-card">
        <div class="archive-detail-header">
          <div class="archive-detail-header-left"><h3>${escapeHtml(record.title)}</h3><span class="archive-detail-operator">${escapeHtml(record.operator)}</span></div>
          <button class="archive-detail-close-btn" data-action="closeDetail">×</button>
        </div>
        <div class="archive-detail-body">
          <div class="archive-detail-meta-row">
            <div class="archive-detail-meta-chip"><span class="archive-detail-meta-label">记录时间</span><span class="archive-detail-meta-value">${escapeHtml(record.time)}</span></div>
            <div class="archive-detail-meta-chip"><span class="archive-detail-meta-label">记录类型</span><span class="archive-detail-meta-value">${escapeHtml(record.type)}</span></div>
          </div>
          <div class="archive-detail-section"><div class="archive-detail-section-title">记录内容</div><div class="archive-detail-content-card">${escapeHtml(record.content)}</div></div>
          ${attachments.length ? `<div class="archive-detail-section">
            <div class="archive-detail-section-title">
              附件
              ${imgCount ? `<span class="archive-count-tag img">${imgCount} 图片</span>` : ''}
              ${vidCount ? `<span class="archive-count-tag vid">${vidCount} 视频</span>` : ''}
            </div>
            ${images.length ? `<div class="archive-image-grid">${images.map(img => `<div class="archive-image-thumb" data-img="${escapeHtml(img.url)}" data-name="${escapeHtml(img.name)}"><img src="${escapeHtml(img.url)}" alt="${escapeHtml(img.name)}" loading="lazy"><span>${escapeHtml(img.name)}</span></div>`).join('')}</div>` : ''}
            ${images.length && videos.length ? `<div class="archive-section-divider"></div>` : ''}
            ${videos.length ? `<div class="archive-video-grid">${videos.map(v => `<div class="archive-video-card"><video src="${escapeHtml(v.url)}" controls preload="metadata"></video><span>${escapeHtml(v.name)}</span></div>`).join('')}</div>` : ''}
          </div>` : ''}
        </div>
      </div>`;
      overlay.querySelector('[data-action="closeDetail"]').addEventListener('click', () => this._removeOverlays());
      overlay.addEventListener('click', (e) => { if (e.target === overlay) this._removeOverlays(); });
      overlay.querySelectorAll('.archive-image-thumb').forEach(thumb => {
        thumb.addEventListener('click', () => {
          const idx = images.findIndex(function(i) { return i.url === thumb.dataset.img; });
          this._previewImage(images, idx);
        });
      });
      document.body.appendChild(overlay);
    }

    _previewImage(images, index) {
      const prevOverlay = document.getElementById('archivePreviewOverlay');
      if (prevOverlay) prevOverlay.remove();
      let cur = index;
      let dragging = false, startX = 0, animating = false;
      const overlay = document.createElement('div');
      overlay.className = 'archive-detail-overlay';
      overlay.id = 'archivePreviewOverlay';
      overlay.style.zIndex = '1120';
      overlay.style.background = 'rgba(0,0,0,.25)'; overlay.style.backdropFilter = 'blur(8px)'; overlay.style.webkitBackdropFilter = 'blur(8px)';

      function render(dir) {
        const img = images[cur];
        const animClass = dir === 'left' ? 'preview-slide-left' : dir === 'right' ? 'preview-slide-right' : '';
        overlay.innerHTML = `<div class="archive-image-preview-dialog">
          <div class="preview-img-box ${animClass}"><img src="${img.url}" draggable="false" class="preview-img-el"></div>
          <div class="archive-image-preview-name">${cur + 1} / ${images.length} · ${escapeHtml(img.name)}</div>
        </div>`;
        const box = overlay.querySelector('.preview-img-box');
        const imgEl = box.querySelector('img');
        imgEl.onload = function() {
          const maxW = window.innerWidth * .92;
          const maxH = window.innerHeight * .82;
          const ratio = imgEl.naturalWidth / imgEl.naturalHeight;
          let w, h;
          if (maxW / maxH > ratio) { h = maxH; w = h * ratio; }
          else { w = maxW; h = w / ratio; }
          box.style.width = w + 'px';
          box.style.height = h + 'px';
        };
      }

      function navigate(dir) {
        if (animating) return;
        animating = true;
        cur = (cur - dir + images.length) % images.length;
        render(dir > 0 ? 'left' : 'right');
        setTimeout(function() { animating = false; }, 480);
      }

      function close() {
        document.removeEventListener('keydown', onKey);
        overlay.remove();
      }

      overlay.addEventListener('mousedown', function(e) { dragging = true; startX = e.clientX; });
      overlay.addEventListener('mousemove', function(e) { if (dragging && Math.abs(e.clientX - startX) > 10) e.preventDefault(); });
      overlay.addEventListener('mouseup', function(e) {
        if (!dragging) return;
        dragging = false;
        const dx = e.clientX - startX;
        if (Math.abs(dx) > 50) { navigate(dx > 0 ? 1 : -1); }
        else { close(); }
      });
      overlay.addEventListener('touchstart', function(e) { startX = e.touches[0].clientX; }, { passive: true });
      overlay.addEventListener('touchend', function(e) {
        const dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 50) { navigate(dx > 0 ? 1 : -1); }
        else { close(); }
      });
      overlay.addEventListener('dragstart', function(e) { e.preventDefault(); });

      const onKey = function(e) {
        if (!document.getElementById('archivePreviewOverlay')) { document.removeEventListener('keydown', onKey); return; }
        if (e.key === 'Escape') close();
        if (e.key === 'ArrowLeft') navigate(1);
        if (e.key === 'ArrowRight') navigate(-1);
      };
      document.addEventListener('keydown', onKey);

      render('');
      document.body.appendChild(overlay);
    }

    // 编辑弹窗
    _openEditor(id) {
      const record = id ? (Terminal.data.archiveRecords || []).find(r => r.id === id) : null;
      this._histEditId = id || null;
      this._editForm = record ? { type: record.type, title: record.title, time: record.time, content: record.content } : { type: '日常检修', title: '', time: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'), content: '' };
      this._removeOverlays();
      const form = this._editForm;
      const overlay = document.createElement('div');
      overlay.className = 'archive-detail-overlay';
      overlay.id = 'archiveEditorOverlay';
      overlay.innerHTML = `<div class="archive-detail-dialog glass-card" style="max-width:88vw">
        <div class="archive-detail-header">
          <div class="archive-detail-header-left"><h3>${id ? '编辑履历' : '新增履历'}</h3><span class="archive-detail-operator">admin</span></div>
          <button class="archive-detail-close-btn" data-action="closeEditor">×</button>
        </div>
        <div class="archive-detail-body">
          <div class="archive-editor-field"><div class="archive-editor-label">记录类型</div>
            <div class="archive-type-grid">${ARCHIVE_TYPES.map(t => `<button class="archive-type-option${form.type === t ? ' selected' : ''}" data-etype="${t}">${t}</button>`).join('')}</div>
          </div>
          <div class="archive-editor-field"><div class="archive-editor-label">记录标题</div><input id="editTitle" value="${escapeHtml(form.title)}" placeholder="请输入记录标题"></div>
          <div class="archive-editor-field"><div class="archive-editor-label">记录时间</div><div class="archive-editor-time-row"><input id="editTime" value="${escapeHtml(form.time)}" placeholder="yyyy-MM-dd HH:mm:ss"><button class="archive-editor-now-btn" data-action="nowTime">现在</button></div></div>
          <div class="archive-editor-field"><div class="archive-editor-label">记录内容</div><textarea id="editContent" placeholder="请输入记录内容">${escapeHtml(form.content)}</textarea></div>
          <div class="archive-editor-footer"><span id="editFormError"></span><button class="touch-button secondary" data-action="closeEditor">取消</button><button class="touch-button" data-action="saveRecord">保存</button></div>
        </div>
      </div>`;
      overlay.querySelectorAll('[data-action="closeEditor"]').forEach(btn => btn.addEventListener('click', () => this._removeOverlays()));
      overlay.addEventListener('click', (e) => { if (e.target === overlay) this._removeOverlays(); });
      overlay.querySelector('[data-action="saveRecord"]').addEventListener('click', () => this._saveRecord());
      overlay.querySelector('[data-action="nowTime"]').addEventListener('click', () => {
        const now = new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-');
        const timeInput = overlay.querySelector('#editTime');
        if (timeInput) timeInput.value = now;
      });
      overlay.querySelectorAll('[data-etype]').forEach(btn => btn.addEventListener('click', () => {
        overlay.querySelectorAll('.archive-type-option').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        this._editForm.type = btn.dataset.etype;
      }));
      document.body.appendChild(overlay);
    }

    _saveRecord() {
      const title = document.querySelector('#editTitle')?.value?.trim();
      const time = document.querySelector('#editTime')?.value?.trim();
      const content = document.querySelector('#editContent')?.value?.trim();
      if (!title || !time || !content) {
        const err = document.querySelector('#editFormError');
        if (err) err.textContent = '请完整填写必填项';
        return;
      }
      const records = Terminal.data.archiveRecords || [];
      if (this._histEditId) {
        const idx = records.findIndex(r => r.id === this._histEditId);
        if (idx >= 0) Object.assign(records[idx], { type: this._editForm.type, title, time, content });
      } else {
        records.unshift({ id: 'hist-' + Date.now(), type: this._editForm.type, title, time, content, operator: 'admin' });
      }
      this._removeOverlays();
      this.renderPanelOnly();
    }

    _deleteRecord(id) {
      Terminal.bus.emit('modal:show', {
        title: '删除履历',
        message: '确认删除该履历记录？',
        confirmText: '删除',
        onConfirm: () => {
          Terminal.data.archiveRecords = (Terminal.data.archiveRecords || []).filter(r => r.id !== id);
          this._removeOverlays();
          this.renderPanelOnly();
        }
      });
    }

    bindEvents() {
      this.querySelectorAll('[data-tab]').forEach(btn => btn.addEventListener('click', () => this.setTab(btn.dataset.tab)));
      const disconnect = this.querySelector('[data-action="disconnect"]');
      if (disconnect) disconnect.addEventListener('click', () => Terminal.bus.emit('modal:show', { title: '断开连接', message: '确定断开当前水泵设备连接吗？', confirmText: '断开', onConfirm: () => Terminal.setState({ screen: 'home' }) }));

      // 履历面板事件委托
      const panel = this.querySelector('#detailPanel');
      if (!panel) return;
      panel.addEventListener('click', (e) => {
        const filter = e.target.closest('[data-filter]');
        if (filter) { this._histFilter = filter.dataset.filter; this.renderPanelOnly(); return; }
        const add = e.target.closest('[data-action="addHistory"]');
        if (add) { this._openEditor(null); return; }
        const detail = e.target.closest('[data-detail]');
        if (detail && !e.target.closest('button')) { this._openDetail(detail.dataset.detail); return; }
        const edit = e.target.closest('[data-edit]');
        if (edit) { e.stopPropagation(); this._openEditor(edit.dataset.edit); return; }
        const del = e.target.closest('[data-delete]');
        if (del) { e.stopPropagation(); this._deleteRecord(del.dataset.delete); return; }
      });
      panel.addEventListener('input', (e) => {
        if (e.target.id === 'histSearchInput') {
          this._histSearch = e.target.value;
          this.renderPanelOnly();
          const newInput = this.querySelector('#histSearchInput');
          if (newInput) { newInput.focus(); newInput.setSelectionRange(newInput.value.length, newInput.value.length); }
        }
      });
    }
  }

  customElements.define('pump-detail-view', PumpDetailView);
})(window);
