const APPS = [
 { id:'labyrinth', name:'Labyrinth', type:'Maze Puzzle Adventure', label:'Independent',
   icon:'assets/app-icons/labyrinth.jpg', tileBg:'#52785C',
   url:'https://apps.apple.com/app/apple-store/id6831058778?pt=127806462&ct=Portfolio&mt=8',
   summary:'A papercraft maze adventure with 120 levels across 10 worlds. Solve puzzles, take on daily challenges, and build and share your own mazes.' },
 { id:'daybook', name:'Daybook', type:'Daily Planning & Journaling', label:'Independent',
   icon:'assets/app-icons/daybook.jpg', tileBg:'#C8552F',
   url:'https://apps.apple.com/app/apple-store/id6818105743?pt=127806462&ct=Website&mt=8',
   summary:'A daily planner and journal that brings calendar events, tasks, and notes together. Plan your day on a timeline and look back on it with mood check-ins and daily photos.' },
 { id:'recipe-book', name:'Recipe Book', type:'Recipe & Meal Planning', label:'Independent',
   icon:'assets/app-icons/recipe-book.jpg', tileBg:'#E07C7C',
   url:'https://apps.apple.com/app/apple-store/id6745474168?pt=127806462&ct=Personal%20website&mt=8',
   summary:'A digital cookbook and weekly meal planner for organizing recipes, building meal schedules, and automatically turning planned meals into a smart grocery list.' },
 { id:'no-smoke-today', name:'No Smoke Today', type:'Health & Habit Tracking', label:'Independent',
   icon:'assets/app-icons/no-smoke-orange.png', tileBg:'#EE9A45',
   url:'https://apps.apple.com/app/apple-store/id6758665758?pt=127806462&ct=Personal%20website&mt=8',
   summary:'A quit-smoking app that also acts as a playground for modern iOS development: Swift 6, async/await, widgets, Apple Watch, RevenueCat, and analytics tooling.' },
 { id:'ems', name:'EMS', type:'Operational Event Platform', label:'Findwhere',
   icon:'assets/app-icons/ems.png', tileBg:'#1B2A3A',
   url:'https://apps.apple.com/us/app/ems/id1200391379',
   summary:'A safety-focused app designed to save lives with quick incident alerts, location usage, audio and video chat, Bluetooth emergency buttons, and live information.' },
 { id:'findwhere-connect', name:'Findwhere Connect', type:'B2B / Public Service', label:'Findwhere',
   icon:'assets/app-icons/findwhere-connect.png', tileBg:'#356CB5',
   url:'https://apps.apple.com/ca/app/findwhere-connect/id6742739684',
   summary:'A fully operational app commissioned in partnership with Dutch municipalities to give refugees fast access to essential information and communication channels.' },
 { id:'topology', name:'Topology', type:'Shared Mobility Platform', label:'Skopei',
   icon:'assets/app-icons/topology.webp', tileBg:'#15243F',
   url:'https://apps.apple.com/nl/app/topology/id1525860385',
   summary:'Part of the Skopei platform, giving users access to shared assets like cars, bicycles, boats, properties, and other bookable resources through one mobile product.' }
];

const META = { // lookup ids + fallbacks
 "labyrinth": {"trackId": 6831058778, "country": "us", "age": "4+", "genre": "Games", "size": "41.4", "lang": "EN", "langSub": "One language", "seller": "Pavel Bohomolnyi", "title": "Labyrinth: Escape to survive"},
 'daybook':           { trackId:6818105743, country:'us', age:'9+',  genre:'Productivity',     size:'29.9', lang:'EN', langSub:'One language',   seller:'Pavel Bohomolnyi', title:'Daybook: tasks, plans, notes' },
 'recipe-book':       { trackId:6745474168, country:'us', age:'9+',  genre:'Food & Drink',     size:'36.5', lang:'EN', langSub:'+ 18 More', seller:'Pavel Bohomolnyi', title:'Recipe Book: Organize & Plan' },
 'no-smoke-today':    { trackId:6758665758, country:'us', age:'18+', genre:'Health & Fitness', size:'33.5', lang:'EN', langSub:'+ 15 More', seller:'Pavel Bohomolnyi', title:'No Smoke Today: Quit Tracker' },
 'ems':               { trackId:1200391379, country:'us', age:'4+', genre:'Business', size:'112.7', lang:'NL', langSub:'+ 8 More', seller:'FindWhere b.v.' },
 'findwhere-connect': { trackId:6742739684, country:'ca', age:'4+', genre:'Utilities', size:'12.3', lang:'SQ', langSub:'+ 38 More', seller:'FindWhere b.v.' },
 'topology':          { trackId:1525860385, country:'nl', age:'4+', genre:'Business', size:'57.4', lang:'NL', langSub:'+ 2 More', seller:'Skopei Group B.V.' }
};

const grid = document.querySelector('.app-grid');
const store = new Map();
const videoChecks = new Map();
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const panel = document.createElement('section');
panel.className = 'store-panel';
panel.id = 'app-details';
panel.setAttribute('role', 'region');

let activeApp;
let columns = 0;

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}

function image(src, alt = '') {
  const img = element('img');
  img.src = src;
  img.alt = alt;
  return img;
}

const tiles = APPS.map((app, index) => {
  const tile = element('a', 'app-tile');
  tile.id = 'tile-' + app.id;
  tile.href = '#' + app.id;
  tile.style.setProperty('--tile-bg', app.tileBg);
  tile.setAttribute('aria-expanded', 'false');

  const art = element('div', 'tile-art');
  const number = element('span', 'tile-index', String(index + 1).padStart(2, '0'));
  number.setAttribute('aria-hidden', 'true');
  art.append(number, element('span', 'tile-label', app.label), image(app.icon));
  const copy = element('div', 'tile-copy');
  const title = element('div');
  title.append(element('p', 'tile-type', app.type), element('h3', '', app.name));
  const arrow = element('span', 'tile-arrow', '↓');
  arrow.setAttribute('aria-hidden', 'true');
  copy.append(title, arrow);
  tile.append(art, copy);
  tile.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (activeApp === app) closePanel();
    else openPanel(app);
  });
  grid.append(tile);
  return tile;
});

function lookup(app) {
  const { trackId, country } = META[app.id];
  const callback = '__pbLookup_' + app.id.replaceAll('-', '_');
  const script = document.createElement('script');
  function cleanup() {
    script.remove();
    delete window[callback];
  }
  window[callback] = data => {
    const result = data?.results?.find(item => item.trackId === trackId);
    if (result) {
      store.set(app.id, result);
      if (activeApp === app) renderDetails(app);
    }
    cleanup();
  };
  script.src = 'https://itunes.apple.com/lookup?' + new URLSearchParams({
    id: trackId, country, entity: 'software', callback
  });
  script.addEventListener('error', cleanup);
  script.addEventListener('load', cleanup);
  document.head.append(script);
}

function resizeAppleImage(url, size) {
  return url.replace(/\/\d+x\d+[a-z]*\.(png|jpe?g|webp)$/i, '/' + size + '.$1');
}

function videoSources(app) {
  if (!videoChecks.has(app.id)) {
    const sources = [1, 2].map(index => 'assets/videos/' + app.id + '-' + index + '.mp4');
    videoChecks.set(app.id, Promise.all(sources.map(async src => {
      try {
        const response = await fetch(src, { method: 'HEAD' });
        return response.ok && response.headers.get('content-type')?.startsWith('video/') ? src : null;
      } catch {
        return null;
      }
    })).then(results => results.filter(Boolean)));
  }
  return videoChecks.get(app.id);
}

function infoCell(label, value, detail, compact = false) {
  const cell = element('div', 'info-cell');
  cell.append(element('dt', '', label), element('dd', compact ? 'compact' : '', value),
    element('dd', 'info-detail', detail));
  return cell;
}

const appleLogo = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.37 1.43c0 1.14-.47 2.24-1.17 3.04-.8.91-2.04 1.61-3.19 1.52-.14-1.09.43-2.23 1.14-3 .79-.87 2.01-1.51 3.22-1.56Zm3.7 16.08c-.47 1.08-1.04 2.08-1.82 3.04-.69.85-1.6 1.9-2.79 1.92-1.06.02-1.4-.63-2.84-.63-1.44 0-1.85.61-2.88.65-1.14.05-2.01-1.01-2.71-1.86-1.98-2.43-3.49-6.86-1.98-9.64.75-1.38 2.09-2.24 3.53-2.26 1.13-.02 2.18.76 2.86.76.69 0 1.94-.94 3.27-.8.56.02 2.14.22 3.12 1.64-.08.05-1.86 1.1-1.84 3.27.02 2.61 2.29 3.49 2.31 3.5-.02.06-.36 1.25-1.23 2.28Z"/></svg>';

function renderDetails(app) {
  const fallback = META[app.id];
  const data = store.get(app.id);
  const icon = image(data?.artworkUrl512 ? resizeAppleImage(data.artworkUrl512, '1024x1024bb') : app.icon);
  icon.addEventListener('error', () => { icon.src = app.icon; }, { once: true });
  const header = element('div', 'store-header');
  const title = element('div', 'store-title');
  title.append(element('h3', '', data?.trackName || fallback.title || app.name), element('p', '', app.type));
  const actions = element('div', 'actions');
  const link = element('a', 'button store-link');
  link.href = app.url;
  link.target = '_blank';
  link.rel = 'noopener';
  link.innerHTML = appleLogo;
  link.append('View on App Store');
  const close = element('button', 'store-close', '↑');
  close.type = 'button';
  close.setAttribute('aria-label', 'Collapse');
  close.addEventListener('click', () => closePanel(true));
  actions.append(link, close);
  header.append(icon, title, actions);

  const info = element('dl', 'store-info');
  if (data?.userRatingCount > 0) {
    const rating = data.averageUserRating;
    const stars = Math.round(rating);
    const cell = infoCell(data.userRatingCount.toLocaleString('en') + ' Ratings',
      rating.toFixed(1), '★'.repeat(stars) + '☆'.repeat(5 - stars));
    cell.lastChild.setAttribute('aria-hidden', 'true');
    info.append(cell);
  }
  const languages = data?.languageCodesISO2A;
  const size = Number(data?.fileSizeBytes);
  info.append(
    infoCell('Age Rating', data?.trackContentRating || fallback.age, 'Years'),
    infoCell('Category', data?.primaryGenreName || fallback.genre, 'App Store', true),
    infoCell('Developer', data?.sellerName || fallback.seller, app.label, true),
    infoCell('Language', languages?.[0] || fallback.lang,
      languages?.length ? (languages.length > 1 ? '+ ' + (languages.length - 1) + ' More' : 'One language') : fallback.langSub),
    infoCell('Size', size > 0 ? (size / 1e6).toFixed(1) : fallback.size, 'MB')
  );

  const media = element('div', 'store-media');
  media.setAttribute('aria-label', app.name + ' previews');
  media.tabIndex = 0;
  const screenshots = data?.screenshotUrls?.length ? data.screenshotUrls : data?.ipadScreenshotUrls;
  if (screenshots?.length) {
    screenshots.forEach((src, index) => {
      const shot = image(resizeAppleImage(src, '1290x0w'), app.name + ' screenshot ' + (index + 1));
      shot.loading = 'lazy';
      shot.addEventListener('error', () => { shot.src = src; }, { once: true });
      media.append(shot);
    });
  } else {
    for (let index = 0; index < 3; index++) {
      const placeholder = element('div', 'media-placeholder');
      placeholder.setAttribute('aria-hidden', 'true');
      media.append(placeholder);
    }
  }

  const description = element('div', 'store-description');
  const full = data?.description?.trim() || app.summary;
  const excerpt = full.slice(0, 421).replace(/\s+\S*$/, '').trimEnd();
  const short = full.length > 420 ? (excerpt || full.slice(0, 420)) + '…' : full;
  const copy = element('p', '', short);
  description.append(copy);
  if (short !== full) {
    copy.id = 'app-description';
    const toggle = element('button', 'description-toggle', 'more');
    toggle.type = 'button';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', copy.id);
    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      copy.textContent = expanded ? short : full;
      toggle.textContent = expanded ? 'more' : 'less';
      toggle.setAttribute('aria-expanded', String(!expanded));
    });
    description.append(toggle);
  }

  const focused = document.activeElement;
  const focusedClass = panel.contains(focused) && focused.className;
  panel.replaceChildren(header, info, media, description);
  if (focusedClass) panel.getElementsByClassName(focusedClass)[0]?.focus({ preventScroll: true });

  videoSources(app).then(sources => {
    if (!panel.contains(media) || activeApp !== app) return;
    if (sources.length) media.querySelectorAll('.media-placeholder').forEach(node => node.remove());
    media.prepend(...sources.map((src, index) => {
      const video = element('video');
      video.autoplay = !reduceMotion.matches;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.controls = true;
      video.src = src;
      video.setAttribute('aria-label', app.name + ' preview ' + (index + 1));
      return video;
    }));
  });
}

function columnCount() {
  const width = grid.clientWidth;
  return Math.max(1, Math.floor((width + 20) / (Math.min(width, 340) + 20)));
}

function placePanel() {
  columns = columnCount();
  if (!activeApp) return;
  const rowEnd = Math.min(tiles.length, (Math.floor(APPS.indexOf(activeApp) / columns) + 1) * columns);
  const lastTile = tiles[rowEnd - 1];
  if (lastTile.nextElementSibling !== panel) {
    const focused = panel.contains(document.activeElement) ? document.activeElement : null;
    if (panel.parentNode === grid && typeof grid.moveBefore === 'function') {
      grid.moveBefore(panel, lastTile.nextSibling);
    } else {
      lastTile.after(panel);
      focused?.focus({ preventScroll: true });
    }
  }
}

function closePanel(restoreFocus = false, clearHash = true) {
  if (!activeApp) return;
  const tile = tiles[APPS.indexOf(activeApp)];
  tile.setAttribute('aria-expanded', 'false');
  tile.removeAttribute('aria-controls');
  panel.getAnimations().forEach(animation => animation.cancel());
  panel.remove();
  panel.replaceChildren();
  if (clearHash && location.hash === '#' + activeApp.id) {
    history.replaceState(null, '', location.pathname + location.search);
  }
  activeApp = undefined;
  if (restoreFocus) {
    tile.focus({ preventScroll: true });
    tile.scrollIntoView({ block: 'start' });
  }
}

function openPanel(app) {
  closePanel(false, false);
  activeApp = app;
  const tile = tiles[APPS.indexOf(app)];
  tile.setAttribute('aria-expanded', 'true');
  tile.setAttribute('aria-controls', panel.id);
  panel.setAttribute('aria-label', app.name);
  renderDetails(app);
  placePanel();
  history.replaceState(null, '', '#' + app.id);
  tile.scrollIntoView({ block: 'start' });
}

function syncHash() {
  const app = APPS.find(item => '#' + item.id === location.hash);
  if (app && app !== activeApp) openPanel(app);
  else if (!app) closePanel(false, false);
}

new ResizeObserver(() => {
  if (columns !== columnCount()) placePanel();
}).observe(grid);

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && activeApp) closePanel(true);
});
window.addEventListener('hashchange', syncHash);
syncHash();
APPS.forEach(lookup);
