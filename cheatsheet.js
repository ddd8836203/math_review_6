/* =========================================================
   國小 1～6 年級數學必背重點手冊 控制器 (cheatsheet.js)
   - 支援 1～10 頁單頁/全選、完整速查/挖空自測/雙面配對印
   - 支援 ★ 競賽區顯示切換與 🎨彩色 / 🖨️省墨黑白切換
   ========================================================= */
(function (global) {
  'use strict';

  const DEFAULT_IDS = ['cs-p1', 'cs-p2', 'cs-p3', 'cs-p4', 'cs-p5', 'cs-p6', 'cs-p7', 'cs-p8', 'cs-p9', 'cs-p10'];

  const state = {
    selectedIds: [...DEFAULT_IDS],
    mode: 'full', // 'full' | 'quiz' | 'duplex'
    showStars: true,
    colorMode: 'color', // 'color' | 'mono'
    userName: 'Rex',
  };

  function getPages() {
    const data = global.MATH_CHEATSHEET_DATA;
    return data && Array.isArray(data.PAGES) ? data.PAGES : [];
  }

  function buildSinglePageHtml(page, opts) {
    const mode = opts.mode === 'quiz' ? 'quiz' : 'full';
    const showStars = opts.showStars !== false;
    const userName = opts.userName || state.userName || 'Rex';
    const totalPages = opts.totalPages || getPages().length || 10;
    const isQuiz = mode === 'quiz';

    const styleVars = `--cs-accent:${page.themeColor};--cs-tint:${page.themeTint};--cs-border:${page.themeBorder};`;
    const bodyHtml = page.render({ mode, showStars });

    return `
      <section class="cs-page" data-page-id="${page.id}" data-page-mode="${mode}" style="${styleVars}">
        <header class="cs-page-head">
          <div class="cs-head-left">
            <span class="cs-page-badge">P${page.no}</span>
            <div>
              <h2 class="cs-page-title">${page.title}</h2>
              <p class="cs-page-sub">${page.subtitle}</p>
            </div>
          </div>
          <div class="cs-head-right">
            <span class="cs-mode-tag ${isQuiz ? 'is-quiz' : ''}">${isQuiz ? '✍️ 挖空自測版' : '📖 完整速查版'}</span>
            <span class="cs-user-tag">國小 1～6 年級必背手冊｜${userName} 專用</span>
          </div>
        </header>
        <div class="cs-body">
          ${bodyHtml}
        </div>
        <footer class="cs-page-foot">
          <span>第 ${page.no} 頁（共 ${totalPages} 主題）｜建議搭配雙面列印：正面速查記憶、背面挖空抽考</span>
          <span>${isQuiz ? '自測計時：＿＿分＿＿秒　自評：⬜ 全熟 ⬜ 再看一次' : '★＝私中・AMC 8 提速　⚠️＝段考必死陷阱'}</span>
        </footer>
      </section>
    `;
  }

  function buildPagesHtml(config) {
    const cfg = Object.assign({}, state, config || {});
    const pages = getPages();
    const selSet = new Set(Array.isArray(cfg.selectedIds) && cfg.selectedIds.length > 0 ? cfg.selectedIds : DEFAULT_IDS);
    const chosen = pages.filter(p => selSet.has(p.id));

    const sheets = [];
    const totalPages = pages.length;
    chosen.forEach(page => {
      if (cfg.mode === 'duplex') {
        sheets.push(buildSinglePageHtml(page, { mode: 'full', showStars: cfg.showStars, userName: cfg.userName, totalPages }));
        sheets.push(buildSinglePageHtml(page, { mode: 'quiz', showStars: cfg.showStars, userName: cfg.userName, totalPages }));
      } else {
        sheets.push(buildSinglePageHtml(page, { mode: cfg.mode, showStars: cfg.showStars, userName: cfg.userName, totalPages }));
      }
    });

    const monoClass = cfg.colorMode === 'mono' ? ' cs-mono' : '';
    return `<div class="cs-pages-wrap${monoClass}">${sheets.join('')}</div>`;
  }

  function calcTotalSheets() {
    const count = state.selectedIds.length;
    return state.mode === 'duplex' ? count * 2 : count;
  }

  function renderPreview(previewEl) {
    if (!previewEl) return;
    previewEl.innerHTML = buildPagesHtml(state);
  }

  function mount(container, opts) {
    if (!container) return;
    const options = opts || {};
    if (options.userName) state.userName = options.userName;
    const pages = getPages();

    const checklistHtml = pages.map(p => {
      const checked = state.selectedIds.includes(p.id) ? 'checked' : '';
      return `
        <label class="cs-page-chk">
          <input type="checkbox" value="${p.id}" ${checked} data-cs-page-chk>
          <span class="cs-dot" style="background:${p.themeColor};"></span>
          <span>P${p.no} ${p.title}</span>
        </label>
      `;
    }).join('');

    container.innerHTML = `
      <div class="cs-layout">
        <aside class="cs-panel no-print">
          <h3>📚 必背重點手冊設定</h3>

          <div class="cs-field">
            <div class="cs-field-head">
              <span class="cs-field-label">1. 選擇列印主題（共 ${pages.length} 頁）：</span>
              <div class="cs-mini-actions">
                <button type="button" class="cs-mini-btn" id="cs-pick-all">全選</button>
                <button type="button" class="cs-mini-btn" id="cs-pick-one">只印P1</button>
              </div>
            </div>
            <div class="cs-page-checklist">${checklistHtml}</div>
          </div>

          <div class="cs-field">
            <span class="cs-field-label">2. 複習與列印模式：</span>
            <div class="cs-seg">
              <button type="button" class="cs-chip ${state.mode === 'full' ? 'on' : ''}" data-cs-mode="full">📖 完整速查版（拿著看就會）</button>
              <button type="button" class="cs-chip ${state.mode === 'quiz' ? 'on' : ''}" data-cs-mode="quiz">✍️ 挖空自測版（主動回憶抽考）</button>
              <button type="button" class="cs-chip ${state.mode === 'duplex' ? 'on' : ''}" data-cs-mode="duplex">🔄 雙面配對印（正速查＋背自測）</button>
            </div>
          </div>

          <div class="cs-field">
            <span class="cs-field-label">3. 私中・AMC 8 秒殺加值區（★）：</span>
            <div class="cs-seg cs-seg-2">
              <button type="button" class="cs-chip ${state.showStars ? 'on' : ''}" data-cs-stars="on">★ 顯示加值</button>
              <button type="button" class="cs-chip ${!state.showStars ? 'on' : ''}" data-cs-stars="off">僅校內必背</button>
            </div>
          </div>

          <div class="cs-field">
            <span class="cs-field-label">4. 印表機色彩配置：</span>
            <div class="cs-seg cs-seg-2">
              <button type="button" class="cs-chip ${state.colorMode === 'color' ? 'on' : ''}" data-cs-color="color">🎨 彩色視覺</button>
              <button type="button" class="cs-chip ${state.colorMode === 'mono' ? 'on' : ''}" data-cs-color="mono">🖨️ 省墨黑白</button>
            </div>
          </div>

          <div class="cs-summary-pill" id="cs-sheet-summary">
            目前共 <b>${calcTotalSheets()}</b> 頁 A4${state.mode === 'duplex' ? '（建議印表機選「雙面列印・長邊翻轉」）' : ''}
          </div>

          <button type="button" class="btn btn-primary btn-lg btn-block" id="cs-btn-print">
            🖨️ 立即列印重點手冊 (A4)
          </button>
          <button type="button" class="btn btn-ghost btn-block" id="cs-btn-back" style="margin-top:8px;">
            ← 返回首頁
          </button>
        </aside>

        <section class="cs-preview-wrap">
          <div id="cs-preview-host"></div>
        </section>
      </div>
    `;

    const previewHost = container.querySelector('#cs-preview-host');
    const summaryEl = container.querySelector('#cs-sheet-summary');
    const updateAll = () => {
      if (summaryEl) {
        summaryEl.innerHTML = `目前共 <b>${calcTotalSheets()}</b> 頁 A4${state.mode === 'duplex' ? '（建議印表機選「雙面列印・長邊翻轉」）' : ''}`;
      }
      renderPreview(previewHost);
    };

    updateAll();

    container.querySelectorAll('[data-cs-page-chk]').forEach(chk => {
      chk.addEventListener('change', () => {
        const id = chk.value;
        if (chk.checked) {
          if (!state.selectedIds.includes(id)) state.selectedIds.push(id);
        } else {
          if (state.selectedIds.length <= 1) {
            chk.checked = true;
            if (options.onToast) options.onToast('至少勾選 1 頁重點整理喔！');
            return;
          }
          state.selectedIds = state.selectedIds.filter(x => x !== id);
        }
        updateAll();
      });
    });

    const pickAll = container.querySelector('#cs-pick-all');
    if (pickAll) {
      pickAll.addEventListener('click', () => {
        state.selectedIds = pages.map(p => p.id);
        container.querySelectorAll('[data-cs-page-chk]').forEach(c => { c.checked = true; });
        updateAll();
      });
    }

    const pickOne = container.querySelector('#cs-pick-one');
    if (pickOne) {
      pickOne.addEventListener('click', () => {
        state.selectedIds = ['cs-p1'];
        container.querySelectorAll('[data-cs-page-chk]').forEach(c => { c.checked = c.value === 'cs-p1'; });
        updateAll();
      });
    }

    container.querySelectorAll('[data-cs-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.mode = btn.getAttribute('data-cs-mode') || 'full';
        container.querySelectorAll('[data-cs-mode]').forEach(b => b.classList.remove('on'));
        btn.classList.add('on');
        updateAll();
      });
    });

    container.querySelectorAll('[data-cs-stars]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.showStars = btn.getAttribute('data-cs-stars') === 'on';
        container.querySelectorAll('[data-cs-stars]').forEach(b => b.classList.remove('on'));
        btn.classList.add('on');
        updateAll();
      });
    });

    container.querySelectorAll('[data-cs-color]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.colorMode = btn.getAttribute('data-cs-color') === 'mono' ? 'mono' : 'color';
        container.querySelectorAll('[data-cs-color]').forEach(b => b.classList.remove('on'));
        btn.classList.add('on');
        updateAll();
      });
    });

    const printBtn = container.querySelector('#cs-btn-print');
    if (printBtn) {
      printBtn.addEventListener('click', () => global.print && global.print());
    }

    const backBtn = container.querySelector('#cs-btn-back');
    if (backBtn && typeof options.onBack === 'function') {
      backBtn.addEventListener('click', options.onBack);
    }
  }

  global.MathCheatsheet = {
    state,
    buildPagesHtml,
    renderPanelAndPreview: mount,
    mount,
  };
})(window);
