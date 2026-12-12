/* ROOT86 — interactive console demo. Simulated data only, no network. */
(() => {
  const root = document.getElementById('r86');
  if (!root) return;
  const $ = (s, r = root) => r.querySelector(s);
  const $$ = (s, r = root) => [...r.querySelectorAll(s)];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pad = (n, l = 2) => String(n).padStart(l, '0');

  /* ---------- icons (from the mockups) ---------- */
  const P = {
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    screen: 'M3 4h18v12H3zM8 20h8M12 16v4',
    folder: 'M3 5h7l2 2h9v12H3z',
    file: 'M6 3h9l4 4v14H6zM14 3v5h5',
    proc: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
    term: 'M4 5h16v14H4zM8 10l3 2-3 2M13 15h4',
    net: 'M12 3v6M5 21v-6h14v6M12 9v6M3 21h4M10 21h4M17 21h4M9 3h6v6H9z',
    search: 'M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM15 15l5 5',
    plus: 'M12 5v14M5 12h14',
    win: 'M3 5l8-1v8H3zM13 4l8-1v9h-8zM3 13h8v7l-8-1zM13 13h8v8l-8-1z',
    tux: 'M12 3a4 4 0 0 0-4 4v4l-3 6h14l-3-6V7a4 4 0 0 0-4-4z',
    up: 'M12 19V5M6 11l6-6 6 6',
    down: 'M12 5v14M6 13l6 6 6-6',
    stop: 'M6 6h12v12H6z',
    play: 'M7 5l12 7-12 7z',
    x: 'M6 6l12 12M18 6L6 18',
    min: 'M6 12h12',
    max: 'M6 6h12v12H6z',
    save: 'M5 3h12l4 4v14H5zM8 3v6h8V3M8 21v-7h8v7',
    shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
    restart: 'M4 12a8 8 0 1 0 3-6.2M4 4v5h5'
  };
  const ic = (k, s = 16, extra = '') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square" aria-hidden="true" ${extra}><path d="${P[k]}"/></svg>`;

  /* ---------- data ---------- */
  const devices = [
    { id: 'rog', name: 'ROG-STRIX-B650E-F', loc: 'Ljubljana · this PC', os: 'Windows 11 Pro 24H2', build: '26100.2605', kind: 'win', ip: '192.168.1.20', cpu: 23, mem: 58, up: '2 d 6 h', st: 'ok', gui: true, user: 'Leon' },
    { id: 'prime', name: 'PRIME-Z790-P', loc: 'Ljubljana · office', os: 'Windows 11 Pro 23H2', build: '22631.4602', kind: 'win', ip: '192.168.1.31', cpu: 9, mem: 41, up: '11 d 3 h', st: 'ok', gui: true, user: 'office' },
    { id: 'tuf', name: 'tuf-gaming-x670e-plus', loc: 'Maribor · web', os: 'Ubuntu 24.04.1 LTS', build: '6.8.0-49-generic', kind: 'linux', ip: '89.143.12.77', cpu: 91, mem: 74, up: '38 d 14 h', st: 'cpu', gui: false, user: 'root' },
    { id: 'proart', name: 'ProArt-X870E-CREATOR', loc: 'Celje · database', os: 'Windows Server 2022', build: '20348.2849', kind: 'win', ip: '89.143.40.18', cpu: 31, mem: 66, up: '17 d 9 h', st: 'ok', gui: true, user: 'Administrator' },
    { id: 'hero', name: 'rog-maximus-z790-hero', loc: 'Koper · build', os: 'Debian 12.8', build: '6.1.0-28-amd64', kind: 'linux', ip: '89.143.96.203', cpu: 54, mem: 89, up: '5 d 21 h', st: 'ram', gui: false, user: 'root' },
    { id: 'b760', name: 'PRIME-B760M-A', loc: 'Kranj · reception', os: 'Windows 10 Pro 22H2', build: '19045.5247', kind: 'win', ip: '89.143.151.9', cpu: 0, mem: 0, up: 'last seen 3 d ago', st: 'off', gui: true, user: 'reception' }
  ];
  const D = id => devices.find(d => d.id === id);

  const procsLinux = () => [
    { n: 'node', c: '/srv/eshop-api/dist/server.js', pid: 48213, u: 'www-data', cpu: 87.4, mem: 1228 },
    { n: 'postgres', c: '16/main: eshop eshop 127.0.0.1(51822) SELECT', pid: 1201, u: 'postgres', cpu: 6.1, mem: 640 },
    { n: 'nginx', c: 'nginx: worker process', pid: 980, u: 'www-data', cpu: 1.8, mem: 48 },
    { n: 'redis-server', c: '/usr/bin/redis-server 127.0.0.1:6379', pid: 1144, u: 'redis', cpu: 0.9, mem: 112 },
    { n: 'rar86g-agent', c: '/opt/rar86g/agent --service', pid: 702, u: 'root', cpu: 0.4, mem: 22 },
    { n: 'systemd-journald', c: '/usr/lib/systemd/systemd-journald', pid: 312, u: 'root', cpu: 0.3, mem: 36 },
    { n: 'sshd', c: 'sshd: /usr/sbin/sshd -D', pid: 845, u: 'root', cpu: 0.0, mem: 9 },
    { n: 'cron', c: '/usr/sbin/cron -f', pid: 611, u: 'root', cpu: 0.0, mem: 3 }
  ];
  const procsWin = () => [
    { n: 'sqlservr.exe', c: 'C:\\Program Files\\Microsoft SQL Server\\MSSQL16\\Binn', pid: 4120, u: 'NT SERVICE\\MSSQLSERVER', cpu: 14.2, mem: 6144 },
    { n: 'explorer.exe', c: 'C:\\Windows\\explorer.exe', pid: 7344, u: 'Leon', cpu: 1.1, mem: 182 },
    { n: 'msedge.exe', c: '--type=renderer', pid: 9021, u: 'Leon', cpu: 3.4, mem: 410 },
    { n: 'MsMpEng.exe', c: 'Antimalware Service Executable', pid: 3388, u: 'SYSTEM', cpu: 2.2, mem: 236 },
    { n: 'rar86g-agent.exe', c: 'C:\\Program Files\\RAR86G\\agent.exe --service', pid: 2896, u: 'SYSTEM', cpu: 0.6, mem: 24 },
    { n: 'dwm.exe', c: 'Desktop Window Manager', pid: 1452, u: 'DWM-1', cpu: 1.9, mem: 96 },
    { n: 'svchost.exe', c: '-k netsvcs -p', pid: 1680, u: 'SYSTEM', cpu: 0.3, mem: 58 },
    { n: 'Discord.exe', c: '--type=gpu-process', pid: 11520, u: 'Leon', cpu: 0.8, mem: 290 }
  ];

  // tiny fake file systems
  const fsLocal = {
    'C:': { 'Users': { 'Leon': {
      'Downloads': { 'BIOS': {}, 'Drivers': {}, 'ROG-STRIX-B650E-F-GAMING-WIFI-ASUS-3222.CAP': 33554432, 'rar86g-agent-0.4.2-x64.msi': 8493465, 'AMD_Chipset_Software_6.10.17.152.exe': 69939814, 'Racun_december_2026.pdf': 219136 },
      'Documents': { 'Projekte': { 'root86-notes.md': 18432 }, 'rar86g-brand.zip': 104857 },
      'Desktop': { 'ROOT86.lnk': 2048 }
    } } }
  };
  const fsLinux = {
    '/': { 'srv': { 'eshop-api': { 'dist': { 'server.js': 284211 }, 'package.json': 1840, '.env': 412 } },
      'var': { 'log': { 'syslog': 18874368, 'nginx': { 'access.log': 52428800, 'error.log': 81920 } } },
      'etc': { 'nginx': { 'nginx.conf': 2654 }, 'hosts': 221 },
      'root': { 'backup.sh': 1204, 'capture-enp7s0.pcapng': 10276044 } }
  };
  const fsWinSrv = {
    'D:': { 'Backups': { 'SQL': { 'Daily': {}, 'Weekly': {}, 'SQL_Backup_2026-12-12.bak': 2469606195, 'ERP_Celje_full_2026-12-11.bak': 20078808268, 'restore-erp.ps1': 3072 } }, 'Shares': { 'Racuni': {} } },
    'C:': { 'Windows': {}, 'Program Files': { 'RAR86G': { 'agent.exe': 9216000 } } }
  };
  const fsFor = d => d.kind === 'linux' ? structuredCloneSafe(fsLinux) : d.id === 'proart' ? structuredCloneSafe(fsWinSrv) : structuredCloneSafe({ 'C:': { 'Users': { [d.user]: { 'Desktop': { 'Notes.txt': 1024 }, 'Documents': { 'Ponudba_2026.docx': 48211 } } } } });
  function structuredCloneSafe(o) { return JSON.parse(JSON.stringify(o)); }
  const size = b => b == null || typeof b === 'object' ? '–' : b > 1e9 ? (b / 1073741824).toFixed(1) + ' GB' : b > 1e6 ? (b / 1048576).toFixed(1) + ' MB' : b > 1e3 ? Math.round(b / 1024) + ' KB' : b + ' B';

  /* ---------- state ---------- */
  const S = {
    screen: 'overview', dev: 'rog', visible: false,
    procs: {}, sort: { k: 'cpu', asc: false }, selProc: null,
    fs: { local: { tree: fsLocal, path: ['C:', 'Users', 'Leon', 'Downloads'], sel: null }, remote: null },
    capture: true, packets: [], pno: 0, selPk: null, filter: '', proto: { TLS: 0, TCP: 0, DNS: 0, QUIC: 0, Other: 0 }, bytes: 0, t0: Date.now(),
    session: Date.now() - (14 * 60 + 32) * 1000, quality: 'Balanced', display: 'Display 1', ended: false,
    term: { hist: [], hi: -1 }
  };
  const dev = () => D(S.dev);
  const screens = [
    ['overview', 'Devices', 'grid', '1'],
    ['remote', 'Remote Screen', 'screen', '2'],
    ['files', 'Files', 'folder', '3'],
    ['procs', 'Processes', 'term', '4'],
    ['net', 'Network', 'net', '5']
  ];

  /* ---------- shell ---------- */
  root.innerHTML = `
    <div class="r86-title">
      <img src="assets/img/seal.svg" alt="">
      <span class="r86-title__name">ROOT86 Console</span>
      <span class="r86-title__relay"><i></i>Relay Ljubljana · connected · <b class="mono" data-lat>14 ms</b></span>
      <span class="r86-title__btns" aria-hidden="true"><span>${ic('min')}</span><span>${ic('max')}</span><span>${ic('x')}</span></span>
    </div>
    <div class="r86-body">
      <nav class="r86-side" aria-label="ROOT86 Navigation">
        <div class="r86-side__brand"><img src="assets/img/wordmark-white.svg" alt="RAR86G"><img src="assets/img/root86-logo.svg" alt="ROOT86"></div>
        ${screens.map(([k, t, i, n]) => `<button class="r86-nav" data-go="${k}" data-cursor="${t}">${ic(i)}<span>${t}</span><kbd>${n}</kbd></button>`).join('')}
        <div class="r86-side__user"><b>L</b><span><strong>Leon</strong>Owner · passkey</span></div>
      </nav>
      <div class="r86-main">
        ${screens.map(([k]) => `<section class="r86-screen" data-screen="${k}"></section>`).join('')}
        <div class="r86-toast" role="status"></div>
      </div>
    </div>`;

  let toastT;
  function toast(msg) {
    const t = $('.r86-toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600);
  }
  function header(sub, title, actions = '') {
    return `<div class="r86-h"><div class="r86-h__t"><small>${sub}</small><h4>${title}</h4></div><div class="r86-h__a">${actions}</div></div>`;
  }
  function devSub(d) { return `${esc(d.name)} · ${esc(d.os)} · ${esc(d.loc.split(' · ')[0])}`; }
  function offline(d, what) {
    return `<div class="r86-empty"><div>${ic('screen', 28)}<h5>${esc(d.name)} is offline</h5>
      <p>${what} needs a running agent. Last seen 3 days ago in ${esc(d.loc)}.</p>
      <div class="r86-h__a"><button class="r86-btn" data-wake>Send Wake-on-LAN</button><button class="r86-btn r86-btn--pri" data-go="overview">Pick another device</button></div></div></div>`;
  }
  const devPicker = () => `<label class="r86-search" style="width:auto"><span class="mut" style="font-size:11px">Device</span>
      <select data-devsel style="background:none;border:0;outline:0;color:inherit;font:inherit;font-size:12px">
      ${devices.map(d => `<option value="${d.id}" ${d.id === S.dev ? 'selected' : ''} style="background:#151515">${esc(d.name)}</option>`).join('')}</select></label>`;

  /* ---------- OVERVIEW ---------- */
  const feed = [
    ['17:02', 'Started remote screen', 'ROG-STRIX-B650E-F'],
    ['16:48', 'Uploaded SQL_Backup_2026-12-12.bak (2.3 GB)', 'ProArt-X870E-CREATOR'],
    ['16:31', 'Ended process node (PID 48213)', 'tuf-gaming-x670e-plus'],
    ['16:05', 'Started packet capture on enp7s0', 'tuf-gaming-x670e-plus']
  ];
  function logAct(what, who) {
    const d = new Date(); feed.unshift([`${pad(d.getHours())}:${pad(d.getMinutes())}`, what, who]); feed.length = Math.min(feed.length, 7);
    const ul = $('[data-feed]'); if (ul) { ul.innerHTML = feedHTML(); ul.firstElementChild?.classList.add('new'); }
  }
  const feedHTML = () => feed.map(([t, w, d]) => `<li><span>${t}</span><span>${esc(w)}<small>${esc(d)}</small></span></li>`).join('');
  const bar = (v, hot) => `<div class="r86-bar ${hot ? 'hot' : ''}"><s><i style="width:${v}%"></i></s><em>${Math.round(v)}%</em></div>`;
  function rowHTML(d) {
    const st = { ok: ['', 'Online'], cpu: ['warn', 'High CPU'], ram: ['warn', 'High RAM'], off: ['off', 'Offline'] }[d.st];
    return `<tr data-dev="${d.id}" class="${d.id === S.dev ? 'sel' : ''}" data-cursor="Select">
      <td><span class="name">${esc(d.name)}</span><span class="sub">${esc(d.loc)}</span></td>
      <td><span style="display:inline-flex;gap:8px;align-items:center">${ic(d.kind === 'win' ? 'win' : 'tux', 14, 'style="opacity:.6"')}${esc(d.os)}</span><span class="sub mono">${esc(d.build)}</span></td>
      <td class="num">${d.ip}</td>
      <td data-cpu>${d.st === 'off' ? '<span class="mut">–</span>' : bar(d.cpu, d.cpu > 85)}</td>
      <td data-mem>${d.st === 'off' ? '<span class="mut">–</span>' : bar(d.mem, d.mem > 85)}</td>
      <td class="r86-up">${esc(d.up)}</td>
      <td><span class="r86-badge ${st[0]}"><i></i>${st[1]}</span></td>
      <td><div class="r86-acts">
        <button class="r86-ico" data-open="remote" aria-label="Remote screen ${esc(d.name)}" data-cursor="Screen">${ic('screen', 14)}</button>
        <button class="r86-ico" data-open="files" aria-label="Files ${esc(d.name)}" data-cursor="Files">${ic('folder', 14)}</button>
        <button class="r86-ico" data-open="procs" aria-label="Terminal ${esc(d.name)}" data-cursor="Shell">${ic('term', 14)}</button>
      </div></td></tr>`;
  }
  function renderOverview() {
    const el = $('[data-screen=overview]');
    const on = devices.filter(d => d.st !== 'off').length;
    el.innerHTML = header('6 devices · 5 sites in Slovenia', 'Devices',
      `<label class="r86-search">${ic('search', 14)}<input data-q placeholder="Search devices, IPs, OS" aria-label="Search devices"></label>
       <button class="r86-btn r86-btn--pri" data-add>${ic('plus', 14)}Add device</button>`) +
      `<div class="r86-tiles">
        <div class="r86-tile"><span>Online</span><b>${on} of ${devices.length}</b><span>PRIME-B760M-A offline since Wednesday</span></div>
        <div class="r86-tile"><span>Alerts</span><b>2</b><span>CPU on tuf-gaming, RAM on rog-maximus</span></div>
        <div class="r86-tile"><span>Active sessions</span><b>1</b><span>Remote screen on ROG-STRIX-B650E-F</span></div>
        <div class="r86-tile"><span>Agent updates</span><b>3</b><span>Version 0.4.2 available</span></div>
      </div>
      <div class="r86-panel" style="overflow:auto"><table class="r86-tbl r86-devtbl">
        <thead><tr><th>Device</th><th>System</th><th>Address</th><th>CPU</th><th>Memory</th><th class="r86-up">Uptime</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody data-devrows>${devices.map(rowHTML).join('')}</tbody></table></div>
      <div class="r86-grid2">
        <div class="r86-panel"><div class="r86-panel__h">Recent activity<span class="mono" style="font-size:10px">AUDIT LOG</span></div><ul class="r86-feed" data-feed>${feedHTML()}</ul></div>
        <div class="r86-panel"><div class="r86-panel__h">${ic('shield', 14)}Connection<span class="r86-badge"><i></i>Secure</span></div>
          <p style="padding:12px 14px 4px;margin:0;font-size:12px;color:var(--mut)">QUIC via relay Ljubljana. Mutual TLS, end-to-end encrypted. No open ports on any agent.</p>
          <p style="padding:4px 14px 12px;margin:0;font-size:12px;color:var(--mut)">Click a row to pick a device · double-click opens remote screen · keys 1–5 switch windows.</p></div>
      </div>`;
    $('[data-q]', el).addEventListener('input', e => {
      const q = e.target.value.toLowerCase();
      $$('[data-devrows] tr', el).forEach(tr => { tr.style.display = tr.textContent.toLowerCase().includes(q) ? '' : 'none'; });
    });
    $('[data-add]', el).addEventListener('click', () => toast('Enrollment code: 86-4K7-Q2M · valid 10 min (demo)'));
  }
  function tickOverview() {
    devices.forEach(d => {
      if (d.st === 'off') return;
      const base = { rog: 23, prime: 9, tuf: 90, proart: 31, hero: 54 }[d.id];
      d.cpu = clamp(base + rnd(-6, 6), 1, 99);
      d.mem = clamp(d.mem + rnd(-.6, .6), 5, 97);
      const tr = $(`[data-devrows] tr[data-dev=${d.id}]`); if (!tr) return;
      const ci = $('[data-cpu]', tr), mi = $('[data-mem]', tr);
      $('i', ci).style.width = d.cpu + '%'; $('em', ci).textContent = Math.round(d.cpu) + '%';
      $('i', mi).style.width = d.mem + '%'; $('em', mi).textContent = Math.round(d.mem) + '%';
    });
  }

  /* ---------- REMOTE SCREEN ---------- */
  let tmCanvas, tmData = Array.from({ length: 60 }, () => rnd(15, 30));
  function renderRemote() {
    const el = $('[data-screen=remote]'), d = dev();
    const head = header(`Remote screen · session <span class="mono" data-sess>00:00:00</span>`, esc(d.name),
      `${devPicker()}<span class="r86-badge live"><i></i>Live</span><button class="r86-btn r86-btn--red" data-end>${ic('stop', 12)}End session</button>`);
    if (d.st === 'off') { el.innerHTML = head + offline(d, 'Remote screen'); return; }
    if (!d.gui) {
      el.innerHTML = head + `<div class="r86-empty"><div>${ic('tux', 28)}<h5>No desktop on ${esc(d.name)}</h5>
        <p>${esc(d.os)} runs headless. Servers without a GUI get terminal and files. On Wayland desktops the portal asks for consent first.</p>
        <div class="r86-h__a"><button class="r86-btn r86-btn--pri" data-go="procs">${ic('term', 14)}Open terminal</button><button class="r86-btn" data-go="files">${ic('folder', 14)}Files</button></div></div></div>`;
      return;
    }
    const now = new Date();
    el.innerHTML = head + `<div class="r86-rs">
      <div class="r86-rs__view">
        <div class="r86-rs__bar"><div class="r86-seg" data-disp>${['Display 1', 'Display 2', 'All'].map(x => `<button class="${x === S.display ? 'on' : ''}">${x}</button>`).join('')}</div>
          <span class="mono" data-res>2560 × 1440 · scaled to 62%</span><span style="margin-left:auto" class="mut">Drag windows, move the mouse</span></div>
        <div class="r86-desk ${S.display === 'Display 2' ? 'd2' : ''} q-${S.quality.toLowerCase()} ${S.ended ? 'ended' : ''}" data-desk data-cursor="Remote">
          <div class="r86-desk__wall"></div>
          <div class="r86-desk__icons"><span><i></i>Recycle Bin</span><span><i></i>Edge</span><span><i></i>ROOT86 Agent</span><span><i></i>Downloads</span></div>
          <div class="r86-win r86-win--ex" data-win>
            <div class="r86-win__t" data-cursor="Drag"><span>Downloads</span><span><i>–</i><i>▢</i><i>✕</i></span></div>
            <div class="r86-win__b r86-ex"><div class="r86-ex__path">This PC › Local Disk (C:) › Users › ${esc(d.user)} › Downloads</div>
              <div class="r86-ex__row"><span>Name</span><span>Modified</span><span>Size</span></div>
              ${[['ROG-STRIX-B650E-F-GAMING-WIFI-ASUS-3222.CAP', '10.12. 21:14', '32 MB'], ['ArmouryCrateInstaller.zip', '10.12. 21:10', '6.4 MB'], ['AMD_Chipset_Software_6.10.17.152.exe', '08.12. 18:42', '66.7 MB'], ['rar86g-agent-0.4.2-x64.msi', '12.12. 16:20', '8.1 MB'], ['Racun_december_2026.pdf', '05.12. 09:03', '214 KB'], ['Realtek_Audio_Driver_6.0.9733.1.zip', '28.11. 19:57', '402 MB']]
                .map(r => `<div class="r86-ex__row" data-exrow><span>${r[0]}</span><span>${r[1]}</span><span>${r[2]}</span></div>`).join('')}
            </div></div>
          <div class="r86-win r86-win--tm top" data-win>
            <div class="r86-win__t" data-cursor="Drag"><span>Task Manager</span><span><i>–</i><i>▢</i><i>✕</i></span></div>
            <div class="r86-win__b r86-tm">
              <div class="r86-tm__list"><div class="on">CPU<small data-tmcpu>23% 4,71 GHz</small></div><div>Memory<small>18,4/31,2 GB (59%)</small></div><div>Disk 0 (C:)<small>SSD (NVMe) 2%</small></div><div>Ethernet<small>S: 48 R: 312 Kbps</small></div><div>GPU 0<small>RTX 4070 SUPER 9%</small></div></div>
              <div class="r86-tm__g"><b>CPU</b><span style="color:#9a9a9a;font-size:10px">AMD Ryzen 7 7800X3D 8-Core Processor</span><canvas data-tm></canvas>
                <p><span>Utilization<b data-tmu>23%</b></span><span>Speed<b>4,71 GHz</b></span><span>Processes<b>214</b></span><span>Up time<b>2:06:14</b></span></p></div>
            </div></div>
          <div class="r86-task"><i></i><i class="on"></i><i class="on"></i><i></i><i></i><span class="r86-task__clock" data-clock>${pad(now.getHours())}:${pad(now.getMinutes())}<br>${now.toLocaleDateString('de-DE')}</span></div>
          <svg class="r86-rptr" data-rptr viewBox="0 0 14 20"><path d="M1 1v15l4-4 3 7 3-1-3-7h5z" fill="#fff" stroke="#000"/></svg>
          <span class="r86-desk__blank">REMOTE SCREEN BLANKED</span>
          <div class="r86-desk__ended"><div><b style="font-size:16px">Session ended</b><p>The connection to ${esc(d.name)} was closed and written to the audit log.</p><button class="r86-btn r86-btn--pri" data-reconnect>${ic('play', 12)}Reconnect</button></div></div>
        </div>
      </div>
      <div class="r86-rs__side">
        <div class="r86-panel r86-kv">
          <div><span>Latency</span><b data-k="lat">18 ms</b></div><div><span>Frame rate</span><b data-k="fps">60 fps</b></div>
          <div><span>Codec</span><b>H.264 · NVENC</b></div><div><span>Bitrate</span><b data-k="br">8.4 Mbit/s</b></div><div><span>Path</span><b>${d.ip.startsWith('192.') ? 'Direct (LAN)' : 'Relay'}</b></div>
        </div>
        <div class="r86-panel"><div class="r86-panel__h">Quality</div><div style="padding:10px 14px"><div class="r86-seg" data-q style="width:100%">${['Speed', 'Balanced', 'Sharp'].map(x => `<button style="flex:1" class="${x === S.quality ? 'on' : ''}">${x}</button>`).join('')}</div></div></div>
        <div class="r86-panel">
          <label class="r86-chk">Hardware encoder<input type="checkbox" checked></label>
          <label class="r86-chk">Blank remote screen<input type="checkbox" data-blank></label>
          <label class="r86-chk">Lock local input<input type="checkbox"></label>
          <label class="r86-chk">Stream audio<input type="checkbox" checked></label>
        </div>
        <div class="r86-panel r86-kv"><div><span>User</span><b>${esc(d.user)}</b></div><div><span>System</span><b>${esc(d.os)}</b></div></div>
      </div></div>`;

    tmCanvas = $('[data-tm]', el);
    const desk = $('[data-desk]', el), ptr = $('[data-rptr]', el);
    desk.addEventListener('pointermove', e => {
      const r = desk.getBoundingClientRect();
      const k = r.width / desk.offsetWidth || 1;
      ptr.style.transform = `translate(${(e.clientX - r.left) / k}px,${(e.clientY - r.top) / k}px)`;
    });
    $$('[data-exrow]', el).forEach(r => r.addEventListener('click', () => { $$('[data-exrow]', el).forEach(x => x.classList.toggle('on', x === r)); }));
    // draggable windows inside the remote desktop
    $$('[data-win]', el).forEach(w => {
      const t = $('.r86-win__t', w);
      w.addEventListener('pointerdown', () => { $$('[data-win]', el).forEach(x => x.classList.toggle('top', x === w)); });
      t.addEventListener('pointerdown', e => {
        e.preventDefault(); t.setPointerCapture(e.pointerId);
        const dr = desk.getBoundingClientRect(), wr = w.getBoundingClientRect(), k = dr.width / desk.offsetWidth || 1;
        const ox = (e.clientX - wr.left) / k, oy = (e.clientY - wr.top) / k, dw = dr.width / k, dh = dr.height / k, ww = wr.width / k;
        const mv = ev => {
          w.style.left = clamp((ev.clientX - dr.left) / k - ox, -ww + 60, dw - 60) + 'px';
          w.style.top = clamp((ev.clientY - dr.top) / k - oy, 0, dh - 56) + 'px';
        };
        const up = () => { t.removeEventListener('pointermove', mv); t.removeEventListener('pointerup', up); };
        t.addEventListener('pointermove', mv); t.addEventListener('pointerup', up);
      });
    });
    $$('[data-disp] button', el).forEach(b => b.addEventListener('click', () => {
      S.display = b.textContent; $$('[data-disp] button', el).forEach(x => x.classList.toggle('on', x === b));
      desk.classList.toggle('d2', S.display === 'Display 2');
      $('[data-res]', el).textContent = S.display === 'Display 2' ? '1920 × 1080 · scaled to 83%' : S.display === 'All' ? '4480 × 1440 · scaled to 36%' : '2560 × 1440 · scaled to 62%';
    }));
    $$('[data-q] button', el).forEach(b => b.addEventListener('click', () => {
      S.quality = b.textContent; $$('[data-q] button', el).forEach(x => x.classList.toggle('on', x === b));
      desk.classList.remove('q-speed', 'q-balanced', 'q-sharp'); desk.classList.add('q-' + S.quality.toLowerCase());
    }));
    $('[data-blank]', el).addEventListener('change', e => desk.classList.toggle('blank', e.target.checked));
    $('[data-end]', el).addEventListener('click', () => { S.ended = true; desk.classList.add('ended'); logAct('Ended remote screen', d.name); });
    $('[data-reconnect]', el).addEventListener('click', () => { S.ended = false; S.session = Date.now(); desk.classList.remove('ended'); logAct('Started remote screen', d.name); });
  }
  function tickRemote() {
    const el = $('[data-screen=remote]');
    const s = Math.floor((Date.now() - S.session) / 1000);
    const se = $('[data-sess]', el); if (se) se.textContent = S.ended ? 'ended' : `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
    if (!tmCanvas || !tmCanvas.isConnected || S.ended) return;
    const v = clamp(tmData[tmData.length - 1] + rnd(-5, 5), 8, 48); tmData.push(v); tmData.shift();
    $('[data-tmu]', el).textContent = Math.round(v) + '%'; $('[data-tmcpu]', el).textContent = Math.round(v) + '% 4,71 GHz';
    const k = (q => ({ Speed: [4.1, 30], Balanced: [8.4, 60], Sharp: [16.2, 60] }[q]))(S.quality);
    $('[data-k=lat]', el).textContent = Math.round(rnd(14, 22)) + ' ms';
    $('[data-k=fps]', el).textContent = Math.round(k[1] - rnd(0, 2)) + ' fps';
    $('[data-k=br]', el).textContent = (k[0] + rnd(-.4, .4)).toFixed(1) + ' Mbit/s';
    drawGraph(tmCanvas, tmData, 100, '#6aa8ff', 'rgba(106,168,255,.18)', true);
  }
  function drawGraph(c, data, max, stroke, fill, grid) {
    const dpr = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight; if (!w || !h) return;
    if (c.width !== Math.round(w * dpr)) { c.width = w * dpr; c.height = h * dpr; }
    const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
    if (grid) { x.strokeStyle = 'rgba(255,255,255,.06)'; x.lineWidth = 1; for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(i * w / 6, 0); x.lineTo(i * w / 6, h); x.stroke(); } for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(0, i * h / 4); x.lineTo(w, i * h / 4); x.stroke(); } }
    x.beginPath(); data.forEach((v, i) => { const px = i / (data.length - 1) * w, py = h - v / max * h; i ? x.lineTo(px, py) : x.moveTo(px, py); });
    x.lineTo(w, h); x.lineTo(0, h); x.closePath(); x.fillStyle = fill; x.fill();
    x.beginPath(); data.forEach((v, i) => { const px = i / (data.length - 1) * w, py = h - v / max * h; i ? x.lineTo(px, py) : x.moveTo(px, py); });
    x.strokeStyle = stroke; x.lineWidth = 1.5; x.stroke();
  }

  /* ---------- FILES ---------- */
  const transfers = [
    { n: 'ERP_Celje_full_2026-12-11.bak', dir: 'ProArt-X870E-CREATOR → this PC', p: 64, sp: 94 },
    { n: 'rar86g-agent-0.4.2-x64.msi', dir: 'this PC → 3 devices', p: 100, sp: 0 }
  ];
  function remoteFS() {
    const d = dev();
    if (!S.fs.remote || S.fs.remote.dev !== d.id) {
      const tree = fsFor(d);
      const path = d.kind === 'linux' ? ['/', 'srv', 'eshop-api'] : d.id === 'proart' ? ['D:', 'Backups', 'SQL'] : ['C:', 'Users', d.user, 'Documents'];
      S.fs.remote = { dev: d.id, tree, path, sel: null };
    }
    return S.fs.remote;
  }
  const nodeAt = (pane) => pane.path.reduce((n, k) => n[k], pane.tree);
  function paneHTML(side, title, pane) {
    const n = nodeAt(pane), entries = Object.entries(n).sort((a, b) => (typeof b[1] === 'object') - (typeof a[1] === 'object') || a[0].localeCompare(b[0]));
    const sep = pane.tree['/'] ? '/' : '\\';
    return `<div class="r86-panel__h">${side === 'local' ? 'Local' : 'Remote'} · <span style="color:var(--tx)">${esc(title)}</span><span class="mono" style="font-size:10px">${entries.length} items</span></div>
      <div class="r86-crumbs">${pane.path.map((p, i) => `<button data-crumb="${i}">${esc(p === '/' ? '/' : p)}</button>${i < pane.path.length - 1 && p !== '/' ? `<span>${sep}</span>` : ''}`).join('')}</div>
      <div class="scroll"><table class="r86-tbl"><thead><tr><th>Name</th><th>Size</th><th>Access</th></tr></thead><tbody>
      ${pane.path.length > 1 ? `<tr class="r86-file" data-up><td>${ic('folder', 14, 'style="opacity:.5"')}..</td><td>–</td><td>–</td></tr>` : ''}
      ${entries.map(([k, v]) => `<tr class="r86-file ${pane.sel === k ? 'sel' : ''}" data-f="${esc(k)}" ${typeof v === 'object' ? 'data-dir data-cursor="Open"' : 'draggable="true" data-cursor="Drag"'}>
        <td>${ic(typeof v === 'object' ? 'folder' : 'file', 14, 'style="opacity:.7"')}<span>${esc(k)}</span></td><td class="num">${size(v)}</td><td class="mut">${side === 'local' ? 'Full' : dev().kind === 'linux' ? 'root' : 'SYSTEM, Admins'}</td></tr>`).join('')}
      </tbody></table></div>`;
  }
  function renderFiles() {
    const el = $('[data-screen=files]'), d = dev();
    const head = header('Files · side by side', 'File manager',
      `${devPicker()}<button class="r86-btn" data-mkdir>${ic('plus', 14)}New folder</button><button class="r86-btn" data-up-btn>${ic('up', 14)}Upload</button><button class="r86-btn r86-btn--pri" data-dl-btn>${ic('down', 14)}Download</button>`);
    if (d.st === 'off') { el.innerHTML = head + offline(d, 'The file manager'); return; }
    const rem = remoteFS();
    el.innerHTML = head + `<div class="r86-fm">
      <div class="r86-panel r86-pane" data-pane="local">${paneHTML('local', 'ROG-STRIX-B650E-F (this PC)', S.fs.local)}</div>
      <div class="r86-panel r86-pane" data-pane="remote">${paneHTML('remote', d.name, rem)}</div></div>
      <div class="r86-panel"><div class="r86-panel__h">Transfers · <span data-trn>${transfers.length}</span><span class="mono" style="font-size:10px">Resumable · BLAKE3 per block</span></div><div class="r86-tr" data-tr></div></div>`;
    renderTransfers();
    ['local', 'remote'].forEach(side => bindPane(side));
    $('[data-up-btn]', el).addEventListener('click', () => S.fs.local.sel ? startTransfer('local', S.fs.local.sel) : toast('Pick a file on the left first'));
    $('[data-dl-btn]', el).addEventListener('click', () => rem.sel ? startTransfer('remote', rem.sel) : toast('Pick a file on the right first'));
    $('[data-mkdir]', el).addEventListener('click', () => {
      const n = nodeAt(rem); let name = 'New folder', i = 2; while (n[name]) name = `New folder (${i++})`;
      n[name] = {}; rem.sel = name; rerenderPane('remote'); logAct(`Created folder ${name}`, d.name);
    });
  }
  function paneObj(side) { return side === 'local' ? S.fs.local : remoteFS(); }
  function rerenderPane(side) {
    const el = $(`[data-pane=${side}]`); if (!el) return;
    el.innerHTML = paneHTML(side, side === 'local' ? 'ROG-STRIX-B650E-F (this PC)' : dev().name, paneObj(side)); bindPane(side);
  }
  function bindPane(side) {
    const el = $(`[data-pane=${side}]`), pane = paneObj(side);
    $$('[data-crumb]', el).forEach(b => b.addEventListener('click', () => { pane.path = pane.path.slice(0, +b.dataset.crumb + 1); pane.sel = null; rerenderPane(side); }));
    $('[data-up]', el)?.addEventListener('dblclick', () => { pane.path.pop(); pane.sel = null; rerenderPane(side); });
    $('[data-up]', el)?.addEventListener('click', e => { if (matchMedia('(pointer:coarse)').matches) { pane.path.pop(); pane.sel = null; rerenderPane(side); } });
    $$('[data-f]', el).forEach(tr => {
      tr.addEventListener('click', () => {
        if (tr.hasAttribute('data-dir') && matchMedia('(pointer:coarse)').matches) { pane.path.push(tr.dataset.f); pane.sel = null; return rerenderPane(side); }
        pane.sel = tr.dataset.f; $$('[data-f]', el).forEach(x => x.classList.toggle('sel', x === tr));
      });
      if (tr.hasAttribute('data-dir')) tr.addEventListener('dblclick', () => { pane.path.push(tr.dataset.f); pane.sel = null; rerenderPane(side); });
      else tr.addEventListener('dragstart', e => { e.dataTransfer.setData('text/plain', JSON.stringify({ side, f: tr.dataset.f })); e.dataTransfer.effectAllowed = 'copy'; });
    });
    el.ondragover = e => { e.preventDefault(); el.classList.add('drop'); };
    el.ondragleave = () => el.classList.remove('drop');
    el.ondrop = e => {
      e.preventDefault(); el.classList.remove('drop');
      try { const d = JSON.parse(e.dataTransfer.getData('text/plain')); if (d.side !== side) startTransfer(d.side, d.f); } catch (_) { }
    };
  }
  function startTransfer(from, name) {
    const src = paneObj(from), dst = paneObj(from === 'local' ? 'remote' : 'local');
    const v = nodeAt(src)[name]; if (typeof v === 'object') return toast('Folder transfers are off in the demo');
    const dname = dev().name;
    const t = { n: name, dir: from === 'local' ? `this PC → ${dname}` : `${dname} → this PC`, p: 0, sp: Math.round(rnd(60, 110)), size: v, dst, dstPath: dst.path.slice() };
    transfers.unshift(t); if (transfers.length > 5) transfers.pop();
    renderTransfers(); logAct(`${from === 'local' ? 'Uploaded' : 'Downloaded'} ${name} (${size(v)})`, dname);
  }
  function renderTransfers() {
    const box = $('[data-tr]'); if (!box) return;
    $('[data-trn]').textContent = transfers.length;
    box.innerHTML = transfers.map(t => `<div class="r86-tr__i"><span>${esc(t.n)}<small>${esc(t.dir)}</small></span>
      <div class="r86-bar ${t.p < 100 ? 'hot' : ''}"><s><i style="width:${t.p}%"></i></s></div>
      <span class="num">${t.p >= 100 ? 'Done' : Math.floor(t.p) + '% · ' + t.sp + ' MB/s'}</span></div>`).join('');
  }
  function tickFiles() {
    let changed = false;
    transfers.forEach(t => {
      if (t.p >= 100) return;
      t.p = Math.min(100, t.p + (t.size && t.size < 5e7 ? 35 : rnd(3, 9))); t.sp = Math.round(clamp(t.sp + rnd(-8, 8), 40, 120)); changed = true;
      if (t.p >= 100 && t.dst) {
        const node = t.dstPath.reduce((n, k) => n && n[k], t.dst.tree); if (node) node[t.n] = t.size;
        rerenderPane(t.dst === S.fs.local ? 'local' : 'remote'); toast(`${t.n} transferred · checksum ok`);
      }
    });
    if (changed) renderTransfers();
  }

  /* ---------- PROCESSES + TERMINAL ---------- */
  let cpuCanvas, cpuData = Array.from({ length: 90 }, (_, i) => 30 + i * .65 + rnd(-4, 4));
  function procs() { const d = dev(); if (!S.procs[d.id]) S.procs[d.id] = d.kind === 'linux' ? procsLinux() : procsWin(); return S.procs[d.id]; }
  function procRows() {
    const list = procs().slice().sort((a, b) => { const k = S.sort.k; const r = typeof a[k] === 'string' ? a[k].localeCompare(b[k]) : a[k] - b[k]; return S.sort.asc ? r : -r; });
    return list.map(p => `<tr data-pid="${p.pid}" class="${S.selProc === p.pid ? 'sel' : ''}" data-cursor="Select"><td><span class="name">${esc(p.n)}</span><span class="sub mono" style="max-width:260px;overflow:hidden;text-overflow:ellipsis">${esc(p.c)}</span></td>
      <td class="num">${p.pid}</td><td class="mut">${esc(p.u)}</td><td class="num" style="${p.cpu > 50 ? 'color:var(--signal);font-weight:600' : ''}">${p.cpu.toFixed(1)} %</td><td class="num">${p.mem >= 1024 ? (p.mem / 1024).toFixed(1) + ' GB' : p.mem + ' MB'}</td></tr>`).join('');
  }
  let cpuFor = null;
  function renderProcs() {
    const el = $('[data-screen=procs]'), d = dev();
    if (cpuFor !== d.id) { cpuFor = d.id; cpuDrop = false; cpuData = d.st === 'cpu' ? Array.from({ length: 90 }, (_, i) => 30 + i * .65 + rnd(-4, 4)) : Array.from({ length: 90 }, () => clamp(d.cpu + rnd(-6, 6), 1, 99)); }
    const hot = procs().find(p => p.cpu > 50);
    const head = header(devSub(d), 'Processes and terminal',
      `${devPicker()}${d.st === 'cpu' ? '<span class="r86-badge warn"><i></i>High CPU</span>' : ''}<button class="r86-btn" data-restart>${ic('restart', 14)}Restart service</button><button class="r86-btn r86-btn--red" data-kill ${S.selProc ? '' : 'disabled'}>${ic('x', 12)}End process</button>`);
    if (d.st === 'off') { el.innerHTML = head + offline(d, 'The process list'); return; }
    el.innerHTML = head + `<div class="r86-pt">
        <div class="r86-panel"><div class="r86-panel__h"><span data-pcount>${200 + procs().length * 2} processes</span><span class="mono" style="font-size:10px">Click a column to sort</span></div>
          <div class="scroll"><table class="r86-tbl"><thead><tr>
            <th data-sort="n">Process</th><th data-sort="pid">PID</th><th data-sort="u">User</th><th data-sort="cpu">CPU</th><th data-sort="mem">Memory</th></tr></thead><tbody data-prows>${procRows()}</tbody></table></div></div>
        <div class="r86-panel r86-cpu"><span class="mut" style="font-size:12px">CPU · last 15 minutes</span><b data-cpuv>${Math.round(cpuData.at(-1))}%</b><canvas data-cpu></canvas>
          <p>${hot ? `Most load comes from ${esc(hot.n)} (PID ${hot.pid}).` : 'No process above 50 %.'}</p></div>
      </div>
      <div class="r86-term">
        <div class="r86-term__tabs"><button class="on">${d.kind === 'linux' ? 'bash' : 'PowerShell'} · ${esc(d.name)}</button><span>${ic('shield', 12)}Root shell · audit log</span></div>
        <div class="r86-term__out" data-out></div>
        <div class="r86-term__in"><span data-prompt></span><input data-in aria-label="Terminal input" autocomplete="off" spellcheck="false" placeholder="type help…"></div>
      </div>`;
    cpuCanvas = $('[data-cpu]', el);
    $$('th[data-sort]', el).forEach(th => {
      th.classList.toggle('sorted', th.dataset.sort === S.sort.k); th.classList.toggle('asc', th.dataset.sort === S.sort.k && S.sort.asc);
      th.addEventListener('click', () => {
        const k = th.dataset.sort; S.sort = { k, asc: S.sort.k === k ? !S.sort.asc : (k === 'n' || k === 'u') };
        $$('th[data-sort]', el).forEach(x => { x.classList.toggle('sorted', x === th); x.classList.toggle('asc', x === th && S.sort.asc); });
        $('[data-prows]', el).innerHTML = procRows();
      });
    });
    $('[data-prows]', el).addEventListener('click', e => {
      const tr = e.target.closest('tr'); if (!tr) return;
      S.selProc = +tr.dataset.pid; $$('[data-prows] tr', el).forEach(x => x.classList.toggle('sel', x === tr));
      $('[data-kill]', el).disabled = false;
    });
    $('[data-kill]', el).addEventListener('click', () => kill(S.selProc));
    $('[data-restart]', el).addEventListener('click', () => {
      const svc = d.kind === 'linux' ? 'eshop-api' : 'MSSQLSERVER';
      runCmd(d.kind === 'linux' ? `systemctl restart ${svc}` : `Restart-Service ${svc}`);
    });
    setupTerm();
  }
  function kill(pid) {
    const d = dev(), list = procs(), i = list.findIndex(p => p.pid === pid); if (i < 0) return toast(`PID ${pid} not found`);
    const p = list[i];
    const tr = $(`[data-prows] tr[data-pid="${pid}"]`); if (tr) tr.classList.add('dead');
    setTimeout(() => {
      list.splice(i, 1); S.selProc = null;
      const rows = $('[data-prows]'); if (rows) rows.innerHTML = procRows();
      const k = $('[data-kill]'); if (k) k.disabled = true;
      if (p.cpu > 50) { d.cpu = 12; d.st = d.st === 'cpu' ? 'ok' : d.st; cpuDrop = true; }
    }, 380);
    print(`<span class="m">[root86] sent ${d.kind === 'linux' ? 'SIGTERM' : 'TerminateProcess'} to ${esc(p.n)} (PID ${pid})</span>`);
    logAct(`Ended process ${p.n} (PID ${pid})`, d.name); toast(`${p.n} ended · logged in audit log`);
  }
  let cpuDrop = false;
  function tickProcs() {
    if (!cpuCanvas || !cpuCanvas.isConnected) return;
    const last = cpuData.at(-1), target = dev().st === 'off' ? 0 : cpuDrop || dev().cpu < 50 ? dev().cpu : 90;
    cpuData.push(clamp(last + (target - last) * .25 + rnd(-3, 3), 1, 100)); cpuData.shift();
    $('[data-cpuv]').textContent = Math.round(cpuData.at(-1)) + '%';
    drawGraph(cpuCanvas, cpuData, 100, '#FF4A3D', 'rgba(255,74,61,.12)', false);
    procs().forEach(p => { p.cpu = Math.max(0, p.cpu + (p.cpu > 50 ? rnd(-3, 3) : rnd(-.3, .3))); });
  }

  /* terminal */
  function promptHTML() {
    const d = dev();
    return d.kind === 'linux' ? `<span class="p">root@${esc(d.name)}<em>:</em>~#</span>` : `<span class="p">PS C:\\Users\\${esc(d.user)}<em>&gt;</em></span>`;
  }
  function print(html) { const o = $('[data-out]'); if (!o) return; o.insertAdjacentHTML('beforeend', html + '\n'); o.scrollTop = o.scrollHeight; }
  function setupTerm() {
    const d = dev(), out = $('[data-out]'), inp = $('[data-in]');
    $('[data-prompt]').innerHTML = promptHTML();
    out.innerHTML = '';
    print(`<span class="m">ROOT86 shell · ${esc(d.name)} · ${esc(d.os)} · QUIC stream 7 · end-to-end encrypted</span>`);
    print(`<span class="m">Type "help" for commands.</span>`);
    if (d.kind === 'linux' && d.id === 'tuf') {
      print(`${promptHTML()} journalctl -u eshop-api -n 2 --no-pager`);
      print(`<span class="m">Dec 12 17:13:58 ${d.name} node[48213]:</span> <span class="r">warn: event loop lag 412 ms</span>\n<span class="m">Dec 12 17:14:03 ${d.name} node[48213]:</span> <span class="r">warn: event loop lag 530 ms</span>`);
    }
    out.onclick = () => { if (!getSelection().toString()) inp.focus({ preventScroll: true }); };
    inp.onkeydown = e => {
      if (e.key === 'Enter') { const v = inp.value; inp.value = ''; if (v.trim()) { S.term.hist.unshift(v); S.term.hi = -1; } runCmd(v); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); S.term.hi = Math.min(S.term.hist.length - 1, S.term.hi + 1); inp.value = S.term.hist[S.term.hi] || ''; }
      else if (e.key === 'ArrowDown') { e.preventDefault(); S.term.hi = Math.max(-1, S.term.hi - 1); inp.value = S.term.hi < 0 ? '' : S.term.hist[S.term.hi]; }
      else if (e.key === 'Tab') { e.preventDefault(); const c = ['help', 'ps', 'top', 'kill', 'whoami', 'uname -a', 'uptime', 'df -h', 'ip a', 'ls', 'systemctl status eshop-api', 'neofetch', 'clear', 'exit'].find(x => x.startsWith(inp.value)); if (c) inp.value = c; }
    };
  }
  function runCmd(raw) {
    const d = dev(), lin = d.kind === 'linux', cmd = raw.trim(), [c0, ...args] = cmd.split(/\s+/), c = (c0 || '').toLowerCase();
    print(`${promptHTML()} ${esc(raw)}`);
    if (!cmd) return;
    const o = s => print(s);
    switch (c) {
      case 'help': o(`<span class="g">Available commands</span>\n  ps / ${lin ? 'top' : 'Get-Process'}      list processes\n  kill &lt;PID&gt;           end a process\n  whoami, hostname, uname -a, uptime, date\n  ls, df -h, ip a, ${lin ? 'systemctl status eshop-api' : 'Get-Service MSSQLSERVER'}\n  neofetch            system info\n  clear               clear the output\n<span class="m">↑/↓ history · Tab completes</span>`); break;
      case 'clear': case 'cls': $('[data-out]').innerHTML = ''; break;
      case 'whoami': o(lin ? 'root' : `nt authority\\system`); break;
      case 'hostname': o(d.name); break;
      case 'date': case 'get-date': o(new Date().toString().replace(/ \(.*\)/, '')); break;
      case 'uname': o(lin ? `Linux ${d.name} ${d.build} #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux` : `<span class="r">uname: The term 'uname' is not recognized.</span> Try: <span class="g">systeminfo</span>`); break;
      case 'systeminfo': o(`Host Name:     ${d.name}\nOS Name:       Microsoft ${d.os}\nOS Version:    10.0.${d.build}\nSystem Model:  ${d.name}\nTotal Memory:  32.768 MB`); break;
      case 'uptime': o(lin ? ` ${new Date().toTimeString().slice(0, 8)} up ${d.up.replace(' d ', ' days, ').replace(' h', ':12')},  1 user,  load average: 7.82, 6.10, 3.44` : `Uptime: ${d.up}`); break;
      case 'ps': case 'top': case 'get-process': case 'tasklist': {
        const L = procs().slice().sort((a, b) => b.cpu - a.cpu);
        o(`<span class="m">${'PID'.padStart(6)}  ${'USER'.padEnd(12)} ${'%CPU'.padStart(5)}  ${'MEM'.padStart(7)}  COMMAND</span>\n` + L.map(p => `${String(p.pid).padStart(6)}  ${p.u.slice(0, 12).padEnd(12)} ${(p.cpu > 50 ? '<span class="r">' : '') + p.cpu.toFixed(1).padStart(5) + (p.cpu > 50 ? '</span>' : '')}  ${(p.mem + 'M').padStart(7)}  ${esc(p.n)}`).join('\n')); break;
      }
      case 'kill': case 'stop-process': case 'taskkill': {
        const pid = +(args.find(a => /^\d+$/.test(a)) || NaN);
        if (!pid) { o('<span class="r">usage: kill &lt;PID&gt;</span>'); break; }
        if (!procs().some(p => p.pid === pid)) { o(`<span class="r">kill: (${pid}) - No such process</span>`); break; }
        kill(pid); break;
      }
      case 'ls': case 'dir': case 'get-childitem': {
        const pane = remoteFS(), n = nodeAt(pane);
        o(Object.entries(n).map(([k, v]) => typeof v === 'object' ? `<span class="g">${esc(k)}/</span>` : esc(k)).join('  ') || '<span class="m">(empty)</span>'); break;
      }
      case 'df': o(lin ? `Filesystem      Size  Used Avail Use% Mounted on\n/dev/nvme0n1p2  1.8T  1.1T  640G  63% /\n/dev/nvme0n1p1  511M  6.1M  505M   2% /boot/efi` : `Name  Used (GB)  Free (GB)\nC     412,7      1449,3\nD     6120,2     1879,8`); break;
      case 'ip': case 'ipconfig': o(lin ? `2: enp7s0: &lt;BROADCAST,MULTICAST,UP,LOWER_UP&gt; mtu 1500 state UP\n    inet <span class="g">${d.ip}/24</span> brd ${d.ip.replace(/\d+$/, '255')} scope global enp7s0` : `Ethernet adapter Ethernet:\n   IPv4 Address. . . . . : <span class="g">${d.ip}</span>\n   Default Gateway . . . : ${d.ip.replace(/\d+$/, '1')}`); break;
      case 'systemctl': {
        const svc = args.at(-1) || 'eshop-api';
        if (!lin) { o('<span class="r">systemctl: command not found.</span> Versuch: Get-Service'); break; }
        if (args[0] === 'restart') { o(`<span class="m">Restarting ${esc(svc)}.service …</span>`); setTimeout(() => print(`<span class="g">● ${esc(svc)}.service restarted</span>`), 700); logAct(`Restarted service ${svc}`, d.name); break; }
        o(`<span class="g">●</span> ${esc(svc)}.service - E-Shop API (Node.js)\n     Loaded: loaded (/etc/systemd/system/${esc(svc)}.service; enabled)\n     Active: <span class="g">active (running)</span> since Sat 2026-12-12 16:31:04 CET\n   Main PID: 48213 (node)\n     Memory: 1.2G (peak: 1.4G)`); break;
      }
      case 'restart-service': o(`<span class="m">WARNING: Waiting for service '${esc(args[0] || 'MSSQLSERVER')}' to stop...</span>`); setTimeout(() => print('<span class="g">Service restarted.</span>'), 700); logAct(`Restarted service ${args[0] || 'MSSQLSERVER'}`, d.name); break;
      case 'get-service': o(`Status   Name           DisplayName\n------   ----           -----------\n<span class="g">Running</span>  ${esc(args[0] || 'MSSQLSERVER')}    SQL Server (MSSQLSERVER)`); break;
      case 'neofetch': case 'fastfetch': o(`<span class="r">  ▄▄▄▄▄▄  </span>  <span class="g">${lin ? 'root' : d.user}@${esc(d.name)}</span>\n<span class="r">  █ ▄▄ █  </span>  OS: ${esc(d.os)}\n<span class="r">  █ ▀▀▄▄  </span>  Kernel: ${esc(d.build)}\n<span class="r">  █   ▀█  </span>  Uptime: ${esc(d.up)}\n<span class="r">  ▀    ▀  </span>  Agent: rar86g-agent 0.4.1 · QUIC`); break;
      case 'sudo': o('<span class="m">You are already root.</span>'); break;
      case 'exit': case 'logout': o('<span class="m">Session stays open (demo). Nice try.</span>'); break;
      case 'rm': o(args.join(' ').includes('-rf') ? '<span class="r">ROOT86: command blocked in the demo. In the real tool this lands in the audit log.</span>' : '<span class="r">rm: the demo is read-only</span>'); break;
      default: o(`<span class="r">${esc(c0)}: command not found</span> <span class="m">· "help" lists the demo commands</span>`);
    }
  }

  /* ---------- NETWORK ---------- */
  const H = { me: () => dev().ip, peers: ['89.143.201.45', '89.143.88.130', '89.143.40.18', '1.1.1.1', '89.143.12.80', '192.168.1.1', '89.143.96.203'] };
  function genPacket() {
    const me = H.me(), peer = pick(H.peers), port = 40000 + Math.floor(rnd(0, 25000)), r = Math.random();
    const pk = { no: ++S.pno, t: ((Date.now() - S.t0) / 1000 + S.pno * 0.0137).toFixed(6) };
    if (r < .38) Object.assign(pk, { src: peer, dst: me, pr: 'TLSv1.3', len: Math.floor(rnd(80, 1514)), info: pick(['Application Data', 'Application Data, Application Data', 'Client Hello (SNI=shop.rar86g.si)', 'Server Hello, Change Cipher Spec']) });
    else if (r < .6) Object.assign(pk, { src: pick([me, peer]), dst: pick([peer, me]), pr: 'TCP', len: 66, info: `${port} → 443 [ACK] Seq=${Math.floor(rnd(1, 9e4))} Ack=${Math.floor(rnd(1, 9e4))} Win=64256` });
    else if (r < .72) Object.assign(pk, { src: me, dst: '1.1.1.1', pr: 'DNS', len: Math.floor(rnd(70, 110)), info: `Standard query 0x${Math.floor(rnd(4096, 65535)).toString(16)} A ${pick(['cdn.rar86g.si', 'api.rar86g.si', 'relay.rar86g.si', 'ocsp.digicert.com'])}` });
    else if (r < .86) Object.assign(pk, { src: me, dst: '89.143.12.80', pr: 'QUIC', len: Math.floor(rnd(60, 1350)), info: 'Protected Payload (KP0), DCID=8a4f…c1 · rar86g relay' });
    else if (r < .93) Object.assign(pk, { src: me, dst: '89.143.40.18', pr: 'TDS', len: Math.floor(rnd(120, 1514)), info: pick(['SQL batch', 'Response', 'RPC request']) });
    else if (r < .97) Object.assign(pk, { src: '89.143.88.130', dst: me, pr: 'TCP', len: 66, info: `[TCP Retransmission] ${port} → 443 [ACK] Seq=1 Ack=1`, retx: true });
    else Object.assign(pk, { src: '192.168.1.1', dst: 'ff02::1', pr: 'ARP', len: 60, info: `Who has ${me}? Tell 192.168.1.1` });
    const k = pk.pr.startsWith('TLS') ? 'TLS' : pk.pr === 'TCP' ? 'TCP' : pk.pr === 'DNS' ? 'DNS' : pk.pr === 'QUIC' ? 'QUIC' : 'Other';
    S.proto[k]++; S.bytes += pk.len; return pk;
  }
  const pkMatch = pk => !S.filter || (pk.pr + ' ' + pk.src + ' ' + pk.dst + ' ' + pk.info).toLowerCase().includes(S.filter);
  const pkRow = pk => `<tr data-pk="${pk.no}" class="${pk.retx ? 'retx' : ''} ${S.selPk === pk.no ? 'sel' : ''}"><td>${pk.no}</td><td>${pk.t}</td><td>${pk.src}</td><td>${pk.dst}</td><td>${pk.pr}</td><td>${pk.len}</td><td>${pk.retx ? '▲ ' : ''}${esc(pk.info)}</td></tr>`;
  function renderNet() {
    const el = $('[data-screen=net]'), d = dev();
    const iface = d.kind === 'linux' ? 'enp7s0 · Realtek RTL8125 2.5GbE' : 'Ethernet · Intel I226-V (Npcap)';
    const head = header(`${esc(d.name)} · packet capture`, 'Network',
      `${devPicker()}<span class="r86-badge ${S.capture ? 'live' : 'off'}" data-capst><i></i>${S.capture ? 'Capturing' : 'Stopped'}</span>
       <button class="r86-btn" data-save>${ic('save', 14)}Save as .pcapng</button>
       <button class="r86-btn ${S.capture ? 'r86-btn--red' : 'r86-btn--pri'}" data-cap>${S.capture ? ic('stop', 12) + 'Stop capture' : ic('play', 12) + 'Start capture'}</button>`);
    if (d.st === 'off') { el.innerHTML = head + offline(d, 'Packet capture'); return; }
    if (!S.packets.length) for (let i = 0; i < 24; i++) S.packets.push(genPacket());
    el.innerHTML = head + `<div class="r86-net">
        <div class="r86-tile"><span>Interface</span><b style="font-size:13px;font-weight:500">${iface}</b></div>
        <label class="r86-tile" style="cursor:text"><span>Display filter</span><input data-filter value="${esc(S.filter)}" placeholder="tls, dns, 1.1.1.1 …" style="background:none;border:0;border-bottom:1px solid var(--ln);outline:0;font-family:var(--f-mono);font-size:13px;padding:2px 0"></label>
        <div class="r86-tile"><span>Packets · bytes</span><b class="mono" data-pstat>0</b></div>
        <div class="r86-tile"><span>Running</span><b class="mono" data-ptime>00:00:00</b></div>
      </div>
      <div class="r86-panel r86-pk"><div class="scroll" data-pscroll><table class="r86-tbl" style="min-width:820px"><thead><tr><th>No.</th><th>Time</th><th>Source</th><th>Destination</th><th>Protocol</th><th>Length</th><th>Info</th></tr></thead>
        <tbody data-pkrows>${S.packets.filter(pkMatch).map(pkRow).join('')}</tbody></table></div></div>
      <div class="r86-pd">
        <div class="r86-panel"><div class="r86-panel__h" data-pdh>Packet details</div><pre data-pdet><span class="mut">Click a packet for details.</span></pre></div>
        <div class="r86-panel"><div class="r86-panel__h">Protocols</div><div class="r86-proto" data-proto></div><div class="r86-legend" data-legend></div>
          <div class="r86-panel__h" style="border-top:1px solid var(--ln2)">Bytes</div><pre data-hex style="max-height:96px"></pre></div>
      </div>`;
    const sc = $('[data-pscroll]', el); sc.scrollTop = sc.scrollHeight;
    $('[data-pkrows]', el).addEventListener('click', e => { const tr = e.target.closest('tr'); if (tr) selectPk(+tr.dataset.pk); });
    $('[data-filter]', el).addEventListener('input', e => { S.filter = e.target.value.trim().toLowerCase(); $('[data-pkrows]', el).innerHTML = S.packets.filter(pkMatch).map(pkRow).join(''); });
    $('[data-cap]', el).addEventListener('click', () => { S.capture = !S.capture; logAct(`${S.capture ? 'Started' : 'Stopped'} packet capture`, d.name); renderNet(); });
    $('[data-save]', el).addEventListener('click', () => toast(`capture-${d.name}.pcapng saved (demo) · opens in Wireshark`));
    netStats();
    if (S.selPk) selectPk(S.selPk);
  }
  function selectPk(no) {
    const pk = S.packets.find(p => p.no === no); if (!pk) return;
    S.selPk = no; $$('[data-pkrows] tr').forEach(tr => tr.classList.toggle('sel', +tr.dataset.pk === no));
    const tcp = pk.pr !== 'DNS' && pk.pr !== 'QUIC' && pk.pr !== 'ARP';
    $('[data-pdh]').textContent = `Packet ${no} · details`;
    $('[data-pdet]').innerHTML = [
      `▸ Frame ${no}: ${pk.len} bytes on wire (${pk.len * 8} bits)`,
      `▸ Ethernet II, Src: ASUSTekC_3a:9f:12, Dst: Routerboardc_6e:41:d0`,
      `▸ Internet Protocol Version 4, Src: <b>${pk.src}</b>, Dst: <b>${pk.dst}</b>`,
      tcp ? `▸ Transmission Control Protocol, Dst Port: ${pk.pr === 'TDS' ? 1433 : 443}, Len: ${Math.max(0, pk.len - 66)}` : `▸ User Datagram Protocol, Dst Port: ${pk.pr === 'DNS' ? 53 : 443}`,
      `▾ <b>${pk.pr}</b>`, `    ${esc(pk.info)}`,
      pk.info.includes('SNI') ? '    Server Name: shop.rar86g.si\n    ALPN: h2, http/1.1\n    Supported Groups: x25519, secp256r1' : ''
    ].filter(Boolean).join('\n');
    // deterministic-ish hex dump
    const bytes = [0x48, 0x8f, 0x5a, 0x6e, 0x41, 0xd0, 0x04, 0x42, 0x1a, 0x3a, 0x9f, 0x12, 0x08, 0x00, 0x45, 0x00];
    const txt = pk.info + ' ' + pk.src + ' ' + pk.dst;
    for (let i = 0; bytes.length < 64; i++) bytes.push((txt.charCodeAt(i % txt.length) * (i + 7) + no) & 255);
    let s = '';
    for (let i = 0; i < bytes.length; i += 16) {
      const row = bytes.slice(i, i + 16);
      s += `<b>${i.toString(16).padStart(4, '0')}</b>  ${row.map(b => b.toString(16).padStart(2, '0')).join(' ')}  ${esc(row.map(b => b > 31 && b < 127 ? String.fromCharCode(b) : '.').join(''))}\n`;
    }
    $('[data-hex]').innerHTML = s;
  }
  function netStats() {
    const el = $('[data-screen=net]');
    const tot = Object.values(S.proto).reduce((a, b) => a + b, 0) || 1;
    const pr = $('[data-proto]', el); if (!pr) return;
    pr.innerHTML = Object.entries(S.proto).map(([k, v]) => `<i style="flex-grow:${v}" title="${k}"></i>`).join('');
    $('[data-legend]', el).innerHTML = Object.entries(S.proto).map(([k, v]) => `<span>${k}<b>${Math.round(v / tot * 100)}%</b></span>`).join('');
    $('[data-pstat]', el).textContent = `${S.pno.toLocaleString('de-DE')} · ${(S.bytes / 1048576).toFixed(1)} MB`;
    const s = Math.floor((Date.now() - S.t0) / 1000);
    $('[data-ptime]', el).textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
  }
  function tickNet() {
    if (!S.capture || dev().st === 'off') return;
    const body = $('[data-pkrows]'), sc = $('[data-pscroll]'); if (!body) return;
    const atBottom = sc.scrollHeight - sc.scrollTop - sc.clientHeight < 40;
    const n = Math.floor(rnd(1, 4)), frag = [];
    for (let i = 0; i < n; i++) { const pk = genPacket(); S.packets.push(pk); if (pkMatch(pk)) frag.push(pkRow(pk)); }
    body.insertAdjacentHTML('beforeend', frag.join(''));
    if (frag.length) $$('tr', body).slice(-frag.length).forEach(tr => tr.classList.add('in'));
    while (S.packets.length > 300) S.packets.shift();
    while (body.children.length > 300) body.firstElementChild.remove();
    if (atBottom) sc.scrollTop = sc.scrollHeight;
    netStats();
  }

  /* ---------- routing ---------- */
  const renders = { overview: renderOverview, remote: renderRemote, files: renderFiles, procs: renderProcs, net: renderNet };
  function go(k) {
    if (k === 'files' && S.dev === 'rog') setDev('proart'); // local pane is already this PC
    S.screen = k;
    $$('.r86-nav').forEach(b => b.classList.toggle('on', b.dataset.go === k));
    $$('.r86-screen').forEach(s => s.classList.toggle('on', s.dataset.screen === k));
    renders[k]();
  }
  function setDev(id) {
    S.dev = id; S.selProc = null; S.selPk = null;
    if (dev().st !== 'off' && dev().gui) { S.ended = false; S.session = Date.now(); }
  }
  root.addEventListener('click', e => {
    const g = e.target.closest('[data-go]'); if (g) return go(g.dataset.go);
    const o = e.target.closest('[data-open]');
    if (o) { const tr = o.closest('tr'); setDev(tr.dataset.dev); return go(o.dataset.open); }
    const tr = e.target.closest('[data-devrows] tr');
    if (tr) { setDev(tr.dataset.dev); $$('[data-devrows] tr').forEach(x => x.classList.toggle('sel', x === tr)); return; }
    if (e.target.closest('[data-wake]')) { toast('Magic packet sent to ' + dev().name + ' (demo)'); }
  });
  root.addEventListener('dblclick', e => { const tr = e.target.closest('[data-devrows] tr'); if (tr && !e.target.closest('button')) { setDev(tr.dataset.dev); go('remote'); } });
  root.addEventListener('change', e => { if (e.target.matches('[data-devsel]')) { setDev(e.target.value); renders[S.screen](); } });
  // 1–5 jumps between windows while focus is inside the demo (not in inputs)
  root.addEventListener('keydown', e => {
    if (e.target.matches('input,select,textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
    const s = screens[+e.key - 1]; if (s) go(s[0]);
  });

  /* ---------- clock: only while visible ---------- */
  let timer = null;
  function tick() {
    const lat = $('[data-lat]'); if (lat && Math.random() < .3) lat.textContent = Math.round(rnd(12, 19)) + ' ms';
    if (S.screen === 'overview') tickOverview();
    if (S.screen === 'remote') tickRemote();
    if (S.screen === 'procs') tickProcs();
    if (S.screen === 'net') tickNet();
    tickFiles(); // transfers continue in the background
    const clk = $('[data-clock]'); if (clk) { const n = new Date(); clk.innerHTML = `${pad(n.getHours())}:${pad(n.getMinutes())}<br>${n.toLocaleDateString('de-DE')}`; }
  }
  new IntersectionObserver(([en]) => {
    if (en.isIntersecting && !timer) { timer = setInterval(tick, 700); tick(); }
    else if (!en.isIntersecting && timer) { clearInterval(timer); timer = null; }
  }).observe(root);

  go('overview');

  /* ---------- MOBILE: scale the desktop window + lock the page on the demo ---------- */
  const demo = root.closest('.r86-demo'), fitEl = root.parentElement;
  const mq = matchMedia('(max-width: 900px)');
  function fit() {
    if (!mq.matches) { demo.classList.remove('m'); fitEl.style.width = fitEl.style.height = root.style.width = root.style.height = ''; root.style.transform = ''; unlock(); return; }
    demo.classList.add('m');
    const hint = demo.querySelector('.r86-demo__hint'), nav = demo.querySelector('.r86-demo__nav');
    const cs = getComputedStyle(demo);
    const availW = demo.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const availH = demo.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - hint.offsetHeight - nav.offsetHeight - 20;
    // portrait: a narrower desktop window that fills the height; landscape: the full desktop size
    let bw, bh, k;
    if (availW / availH > 1.2) { bw = 1000; bh = 680; k = Math.min(availW / bw, availH / bh); }
    else { bw = 760; k = availW / bw; bh = clamp(availH / k, 560, 1400); k = Math.min(k, availH / bh); }
    root.style.width = bw + 'px'; root.style.height = bh + 'px';
    fitEl.style.width = bw * k + 'px'; fitEl.style.height = bh * k + 'px';
    root.style.transform = `scale(${k})`;
  }
  let locked = false, released = false;
  function lock() {
    if (locked) return; locked = true;
    demo.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => { if (!locked) return; window.scrollTo({ top: demo.getBoundingClientRect().top + scrollY, behavior: 'instant' }); document.documentElement.classList.add('r86-lock'); }, 450);
  }
  function unlock() { locked = false; document.documentElement.classList.remove('r86-lock'); }
  function leave(target) {
    unlock(); released = true;
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  demo.querySelector('[data-r86-down]').addEventListener('click', () => leave(document.querySelector('.r86-feats')));
  demo.querySelector('[data-r86-up]').addEventListener('click', () => leave(document.querySelector('.r86-hero')));
  document.addEventListener('click', e => { const a = e.target.closest('a[href]'); if (a && locked && !demo.contains(a)) { unlock(); released = true; } }, true);
  new IntersectionObserver(([en]) => {
    if (!mq.matches) return;
    if (en.intersectionRatio === 0) released = false;
    else if (en.intersectionRatio > 0.55 && !released) lock();
  }, { threshold: [0, 0.55] }).observe(demo);
  fit(); addEventListener('resize', fit); mq.addEventListener?.('change', fit);
  document.fonts?.ready.then(fit);
})();
