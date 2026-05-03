// Lightweight Tweaks host shared across all pages.
// Reads/writes data-theme and data-density on <html>; persists via host postMessage protocol.
(function () {
  const DEFAULTS = /*EDITMODE-BEGIN*/{
    "theme": "institutional",
    "density": "comfortable",
    "graphNodeStyle": "card"
  }/*EDITMODE-END*/;

  // load saved
  const saved = (() => { try { return JSON.parse(localStorage.getItem('cpd_tweaks') || '{}'); } catch { return {}; } })();
  const state = { ...DEFAULTS, ...saved };

  function apply() {
    const html = document.documentElement;
    html.setAttribute('data-theme', state.theme === 'institutional' ? '' : state.theme);
    html.setAttribute('data-density', state.density);
    html.setAttribute('data-node-style', state.graphNodeStyle);
    localStorage.setItem('cpd_tweaks', JSON.stringify(state));
    window.dispatchEvent(new CustomEvent('cpd-tweaks', { detail: state }));
  }
  apply();

  let panelOpen = false;
  let panelEl = null;

  function buildPanel() {
    if (panelEl) return panelEl;
    panelEl = document.createElement('div');
    panelEl.style.cssText = 'position:fixed; right:18px; bottom:18px; width:280px; background:var(--bg-elev); border:1px solid var(--line); border-radius:12px; box-shadow:0 16px 48px rgba(15,15,58,0.18); z-index:9998; font-family:var(--sans); overflow:hidden;';
    panelEl.innerHTML = `
      <div style="padding:14px 16px; border-bottom:1px solid var(--line); display:flex; align-items:center; gap:8px;">
        <strong style="font-size:13px; letter-spacing:0.04em; text-transform:uppercase;">Tweaks</strong>
        <span class="badge" style="margin-left:auto; font-size:10px;">PoC</span>
        <button id="cpd-tw-close" style="background:none; border:none; cursor:pointer; color:var(--ink-3); font-size:18px; padding:0 4px;">×</button>
      </div>
      <div style="padding:16px; display:flex; flex-direction:column; gap:14px; font-size:12px;">
        <label class="field">Color theme
          <select class="select" id="cpd-tw-theme">
            <option value="institutional">Institutional (default)</option>
            <option value="vibrant">Vibrant — Visit Concord</option>
            <option value="dark">Dark — duty</option>
          </select>
        </label>
        <label class="field">Density
          <select class="select" id="cpd-tw-density">
            <option value="comfortable">Comfortable</option>
            <option value="compact">Compact</option>
          </select>
        </label>
        <label class="field">Graph node style
          <select class="select" id="cpd-tw-graphstyle">
            <option value="card">Card — labeled rectangles</option>
            <option value="orb">Orb — circular w/ icon</option>
            <option value="hex">Hex — tactical hexagons</option>
            <option value="minimal">Minimal — dots + labels</option>
            <option value="badge">Badge — pill chips</option>
          </select>
        </label>
        <div style="font-size:11px; color:var(--ink-3); border-top:1px solid var(--line); padding-top:10px;">Toggle the toolbar's <strong>Tweaks</strong> button to dismiss.</div>
      </div>`;
    document.body.appendChild(panelEl);
    panelEl.querySelector('#cpd-tw-theme').value = state.theme;
    panelEl.querySelector('#cpd-tw-density').value = state.density;
    panelEl.querySelector('#cpd-tw-graphstyle').value = state.graphNodeStyle;
    panelEl.querySelector('#cpd-tw-theme').addEventListener('change', e => set('theme', e.target.value));
    panelEl.querySelector('#cpd-tw-density').addEventListener('change', e => set('density', e.target.value));
    panelEl.querySelector('#cpd-tw-graphstyle').addEventListener('change', e => set('graphNodeStyle', e.target.value));
    panelEl.querySelector('#cpd-tw-close').addEventListener('click', () => {
      hide();
      window.parent.postMessage({ type: '__edit_mode_dismissed' }, '*');
    });
    return panelEl;
  }

  function set(k, v) {
    state[k] = v;
    apply();
    window.parent.postMessage({ type: '__edit_mode_set_keys', edits: { [k]: v } }, '*');
  }

  function show() { buildPanel().style.display = 'block'; panelOpen = true; }
  function hide() { if (panelEl) panelEl.style.display = 'none'; panelOpen = false; }

  window.addEventListener('message', (e) => {
    if (!e.data || typeof e.data !== 'object') return;
    if (e.data.type === '__activate_edit_mode') show();
    if (e.data.type === '__deactivate_edit_mode') hide();
  });
  window.parent.postMessage({ type: '__edit_mode_available' }, '*');
})();
