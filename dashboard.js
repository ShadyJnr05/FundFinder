/* One persistent UI shell; authorization still belongs in the backend. */
(() => {
  const SESSION_KEY = 'fundfinder_user';
  const icons = {
    home: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    profile: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    applications: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M9 10h6m-6 5h6"/>',
    funding: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2m1-15a3.5 3.5 0 0 1 0 7m2 2a5 5 0 0 1 3 4v2"/>',
    reports: '<path d="M3 3v18h18M7 16v-4m5 4V7m5 9v-6"/>'
  };
  const portals = {
    SMME: { label: 'SMME Portal', links: [
      ['smme-dashboard','Dashboard','home'],
      ['smme-profile','My Profile','profile'],
      ['smme-funding-opportunities','Find Opportunities','search'],
      ['smme-applications','My Applications','applications']
    ]},
    FUNDER: { label: 'Funder Portal', links: [
      ['funder-dashboard','Dashboard','home'],
      ['funder-funding','My Funding','funding'],
      ['funder-applications','Applications','applications']
    ]},
    ADMIN: { label: 'Admin Portal', links: [
      ['admin-dashboard','Dashboard','home'],
      ['admin-users','Manage Users','users'],
      ['admin-funding','Manage Funding','funding'],
      ['admin-reports','Reports','reports']
    ]}
  };
  const byId = id => document.getElementById(id);
  function readSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); }
    catch (_) { return null; }
  }
  function leave() { location.replace('login.html'); }
  const user = readSession();
  const portal = user && portals[user.role];
  if (!portal || !Array.isArray(portal.links)) { leave(); return; }
  const links = new Map(portal.links.map(([id,label,icon]) => [id,{label,icon}]));
  const home = portal.links[0][0];
  const frame = byId('page-frame');
  const shell = byId('shell');
  const loading = byId('loading');
  const nav = byId('navigation');
  let requested = null;
  let current = null;

  function closeDrawer(returnFocus = false) {
    shell.classList.remove('drawer-open');
    byId('menu-toggle').setAttribute('aria-expanded','false');
    if(returnFocus && matchMedia('(max-width:800px)').matches) byId('menu-toggle').focus();
  }

  function mark(route) {
    current = route;
    byId('page-title').textContent = links.get(route).label;
    frame.title = 'FundFinder – ' + links.get(route).label;
    document.title = links.get(route).label + ' | FundFinder';
    nav.querySelectorAll('a').forEach(link => {
      if (link.dataset.route === route) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    });
  }

  function getRoute() {
    let route;
    try { route = decodeURIComponent(location.hash.slice(1)); } catch (_) { route = ''; }
    return links.has(route) ? route : home;
  }

  function go(route) {
    if (!links.has(route)) route = home;
    if (location.hash !== '#' + route) history.replaceState(null,'','#' + route);
    mark(route);
    closeDrawer();
    if (requested === route) return;
    requested = route;
    loading.hidden = false;
    frame.src = route + '.html';
  }

  const email = typeof user.email === 'string' ? user.email : '';
  const name = (typeof user.full_name === 'string' && user.full_name.trim()) ||
               (typeof user.name === 'string' && user.name.trim()) ||
               email.split('@')[0] || 'Account';
  const initial = name.charAt(0).toUpperCase();
  byId('role-label').textContent = portal.label;
  byId('role-pill').textContent = portal.label;
  byId('sidebar-name').textContent = name;
  byId('sidebar-email').textContent = email;
  byId('sidebar-avatar').textContent = initial;
  byId('top-avatar').textContent = initial;
  byId('brand').href = '#' + home;
  for (const [id,label,icon] of portal.links) {
    const link = document.createElement('a');
    link.className = 'nav-link';
    link.href = '#' + id;
    link.dataset.route = id;
    link.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[icon] + '</svg>';
    const text = document.createElement('span');
    text.textContent = label;
    link.appendChild(text);
    nav.appendChild(link);
  }
  nav.addEventListener('click', event => {
    if(event.target.closest('a[data-route]')) closeDrawer();
  });
  byId('logout').addEventListener('click', () => {
    localStorage.removeItem(SESSION_KEY);
    leave();
  });
  byId('menu-toggle').addEventListener('click', () => {
    const open = shell.classList.toggle('drawer-open');
    byId('menu-toggle').setAttribute('aria-expanded', String(open));
    if (open) nav.querySelector('[aria-current="page"]')?.focus();
  });
  byId('scrim').addEventListener('click', () => closeDrawer(true));
  window.addEventListener('keydown', event => {
    if(event.key === 'Escape' && shell.classList.contains('drawer-open')) closeDrawer(true);
  });
  window.addEventListener('hashchange', () => go(getRoute()));
  window.addEventListener('storage', event => {
    if (event.key === SESSION_KEY && (!readSession() || readSession().role !== user.role)) leave();
  });
  frame.addEventListener('load', () => {
    let page;
    try {
      page = frame.contentWindow.location.pathname.split('/').pop();
    } catch (_) {
      loading.hidden = true;
      return;
    }
    if (!page) return; // Ignore initial about:blank.
    if (page === 'login.html' || page === 'index.html') {
      location.replace(page);
      return;
    }
    const route = page.replace(/\.html$/, '');
    if (links.has(route)) {
      requested = route;
      if (location.hash !== '#' + route) history.replaceState(null,'','#' + route);
      mark(route);
      loading.hidden = true;
      return;
    }
    requested = null;
    go(home);
  });
  shell.hidden = false;
  go(getRoute());
})();
