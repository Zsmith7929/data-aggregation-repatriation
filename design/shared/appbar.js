// Shared shield SVG + appbar renderer
window.CPDChrome = {
  // Uses the official Concord, CA "C" mark from the brand guidelines (blue circle, green C),
  // sitting inside a shield silhouette to read as a police badge.
  shield: function (size = 32, basePath = 'shared/') {
    return `
<span style="display:inline-flex; width:${size}px; height:${size}px; border-radius:8px; background:#0f0f3a; border:1px solid rgba(76,180,231,0.5); padding:3px; box-sizing:border-box; align-items:center; justify-content:center;">
  <img src="${basePath}logo-icon-blue.jpg" alt="Concord" style="width:100%; height:100%; object-fit:contain; border-radius:5px; mix-blend-mode:screen;"/>
</span>`;
  },
  renderAppbar: function (active) {
    const link = (key, label, href) => `<a class="${key === active ? 'active' : ''}" href="${href}">${label}</a>`;
    return `
<header class="appbar">
  <div class="brand">
    ${this.shield(28)}
    <div>
      <div>Concord PD</div>
      <small>Single Pane · v0.6 PoC</small>
    </div>
  </div>
  <nav class="persona-switch" aria-label="Persona switcher">
    ${link('officer','Officer','officer.html')}
    ${link('analyst','Analyst','analyst.html')}
    ${link('command','Command','command.html')}
  </nav>
  <div class="appbar-spacer"></div>
  <div style="display:flex; gap:10px; align-items:center; font-size:12px; color: rgba(255,255,255,0.7);">
    <span class="dot dot-clear" title="System operational"></span>
    <span>All feeds operational</span>
    <span style="opacity:0.4;">·</span>
    <span class="mono" id="appbar-clock"></span>
  </div>
  <div class="user-chip" title="Active user">
    <div class="avatar">${active === 'officer' ? 'OR' : active === 'analyst' ? 'AC' : 'CC'}</div>
    <div>
      <div style="font-weight:600;">${active === 'officer' ? 'Ofc. Reyes' : active === 'analyst' ? 'A. Chu' : 'Capt. Diaz'}</div>
      <div style="opacity:0.65; font-size:10px; line-height:1;">${active === 'officer' ? 'Patrol · 412-088' : active === 'analyst' ? 'Intelligence Unit' : 'Command Staff'}</div>
    </div>
  </div>
</header>
    `;
  },
  startClock: function () {
    const el = document.getElementById('appbar-clock');
    if (!el) return;
    const tick = () => {
      const d = new Date();
      el.textContent = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }) + ' PT';
    };
    tick();
    setInterval(tick, 1000);
  }
};
