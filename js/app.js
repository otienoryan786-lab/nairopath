const cards = [
  { title: 'DROP ME AT TOWN', english: 'Please drop me at the Town Stage.', swahili: 'Niteremshie stage ya Town tafadhali.', icon: '⌖' },
  { title: 'HELP ME BOARD', english: 'I need assistance boarding.', swahili: 'Naomba msaada wa kupanda.', icon: '↗' },
  { title: 'I AM DEAF', english: 'I am deaf or hard of hearing. Please write or show me.', swahili: 'Nina changamoto ya kusikia. Tafadhali niandikie.', icon: '✎' },
  { title: 'PLEASE STOP', english: 'Please stop safely here.', swahili: 'Tafadhali simama hapa kwa usalama.', icon: '■' },
  { title: 'WHERE IS THE RAMP?', english: 'Please show me the accessible entrance or ramp.', swahili: 'Tafadhali nionyeshe njia au rampu inayofikika.', icon: '↗' },
  { title: 'CALL MY PERSON', english: 'Please help me contact my support person.', swahili: 'Tafadhali nisaidie kumpigia mtu wangu wa karibu.', icon: '☎' }
];

const STORAGE = { hazards: 'nairopath_hazards', theme: 'nairopath_theme', text: 'nairopath_text' };
const state = { hazards: loadHazards(), route: null, activeCard: null, cardLanguage: 'english' };
const $ = (selector, root = document) => root.querySelector(selector);

function readStorage(key, fallback = null) {
  try { const value = localStorage.getItem(key); return value === null ? fallback : value; }
  catch { return fallback; }
}
function writeStorage(key, value) {
  try { localStorage.setItem(key, value); return true; }
  catch { announce('Your browser could not save this setting on this device.'); return false; }
}
function loadHazards() {
  try {
    const parsed = JSON.parse(readStorage(STORAGE.hazards, '[]'));
    return Array.isArray(parsed) ? parsed.filter(item => item && typeof item.location === 'string') : [];
  } catch { return []; }
}
function announce(message) {
  const live = $('#sr-announcer');
  if (live) { live.textContent = ''; window.setTimeout(() => { live.textContent = message; }, 25); }
}

function init() {
  populateDropdowns();
  setupPreferences();
  setupCards();
  setupHazards();
  setupRoutePlanner();
  createRouter({ navSelector: 'nav .nav-link', defaultView: 'route-planner', onNavigate: (_view, label, shouldAnnounce) => { if (shouldAnnounce) announce(`${label} view`); } });
  updateNetworkStatus();
  window.addEventListener('online', updateNetworkStatus);
  window.addEventListener('offline', updateNetworkStatus);
  registerServiceWorker();
}

function populateDropdowns() {
  const origin = $('#origin-select');
  const destination = $('#destination-select');
  for (const select of [origin, destination]) {
    select.replaceChildren(...NAIROBI_NODES.map(node => {
      const option = document.createElement('option');
      option.value = node.id; option.textContent = node.name; return option;
    }));
  }
  if (NAIROBI_NODES.length > 1) destination.selectedIndex = 1;
}

function setupPreferences() {
  const root = document.documentElement;
  const savedTheme = readStorage(STORAGE.theme);
  const savedText = readStorage(STORAGE.text);
  if (savedTheme === 'dark' || savedTheme === 'solar') root.dataset.theme = savedTheme;
  if (savedText === 'large' || savedText === 'standard') root.dataset.text = savedText;
  updatePreferenceLabels();
  $('#theme-toggle').addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'solar' : 'dark';
    writeStorage(STORAGE.theme, root.dataset.theme); updatePreferenceLabels();
  });
  $('#text-toggle').addEventListener('click', () => {
    root.dataset.text = root.dataset.text === 'large' ? 'standard' : 'large';
    writeStorage(STORAGE.text, root.dataset.text); updatePreferenceLabels();
  });
}
function updatePreferenceLabels() {
  const dark = document.documentElement.dataset.theme === 'dark';
  const large = document.documentElement.dataset.text === 'large';
  $('#theme-toggle').setAttribute('aria-label', dark ? 'Switch to solar theme' : 'Switch to dark theme');
  $('#text-toggle').setAttribute('aria-label', large ? 'Use standard text size' : 'Increase text size');
  $('#text-toggle').setAttribute('aria-pressed', String(large));
}

function setupCards() {
  const grid = $('#cards-grid');
  grid.replaceChildren(...cards.map((card, index) => {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'express-card';
    button.setAttribute('aria-label', `${card.title}. Open express card`);
    const icon = document.createElement('span'); icon.className = 'card-icon'; icon.setAttribute('aria-hidden', 'true'); icon.textContent = card.icon;
    const title = document.createElement('strong'); title.textContent = card.title;
    const message = document.createElement('span'); message.className = 'card-preview'; message.textContent = card.english;
    const hint = document.createElement('span'); hint.className = 'card-hint'; hint.textContent = 'Tap to open';
    button.append(icon, title, message, hint);
    button.addEventListener('click', () => openCard(index));
    return button;
  }));
  $('#card-language').addEventListener('click', toggleCardLanguage);
  $('#card-speak').addEventListener('click', () => {
    const card = state.activeCard;
    if (card) speakText(card[state.cardLanguage], state.cardLanguage === 'swahili' ? 'sw-KE' : 'en-KE');
  });
  $('#card-dialog').addEventListener('close', stopSpeech);
}
function openCard(index) {
  state.activeCard = cards[index]; state.cardLanguage = 'english'; renderActiveCard();
  const dialog = $('#card-dialog');
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');
}
function renderActiveCard() {
  if (!state.activeCard) return;
  $('#card-dialog-title').textContent = state.activeCard.title;
  $('#card-dialog-message').textContent = state.activeCard[state.cardLanguage];
  $('#card-language').textContent = state.cardLanguage === 'english' ? 'Show Kiswahili' : 'Show English';
}
function toggleCardLanguage() {
  state.cardLanguage = state.cardLanguage === 'english' ? 'swahili' : 'english';
  renderActiveCard();
}

function setupRoutePlanner() {
  const form = $('#route-form');
  const origin = $('#origin-select'); const destination = $('#destination-select');
  $('#swap-route').addEventListener('click', () => {
    const previousOrigin = origin.value; origin.value = destination.value; destination.value = previousOrigin;
    announce('Starting point and destination swapped.');
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const profile = form.elements.profile.value;
    if (!origin.value || !destination.value || origin.value === destination.value) {
      clearRoute(); $('#route-results').hidden = false;
      $('#route-summary').textContent = 'Choose two different places to plan a route.';
      $('#route-confidence').textContent = ''; announce('Choose two different places to plan a route.'); return;
    }
    const route = calculateRoute(origin.value, destination.value, profile);
    if (!route) { showNoRoute(profile); return; }
    renderRoute(route);
  });
  $('#read-route').addEventListener('click', () => {
    if (!state.route) return;
    const summary = $('#route-summary').textContent;
    const steps = state.route.edges.map((edge, index) => `Step ${index + 1}: ${edge.description}`).join('. ');
    speakText(`${summary}. ${steps}`);
  });
  $('#share-route').addEventListener('click', shareRoute);
  $('#export-route').addEventListener('click', exportRoute);
}
function clearRoute() { state.route = null; $('#route-steps').replaceChildren(); }
function showNoRoute(profile) {
  clearRoute(); $('#route-results').hidden = false;
  $('#route-summary').textContent = `No ${labelProfile(profile).toLowerCase()} route is available between these places in the current sample data.`;
  $('#route-confidence').textContent = ''; announce($('#route-summary').textContent);
}
function renderRoute(route) {
  state.route = route;
  const origin = NAIROBI_NODES.find(node => node.id === $('#origin-select').value);
  const destination = NAIROBI_NODES.find(node => node.id === $('#destination-select').value);
  $('#route-results').hidden = false;
  $('#route-summary').textContent = `${formatDistance(route.distance)} · ${labelProfile(route.profile)} route`;
  $('#route-confidence').textContent = 'Illustrative data';
  const steps = route.edges.map((edge, index) => {
    const item = document.createElement('li');
    const heading = document.createElement('strong'); heading.textContent = `${index + 1}. ${formatDistance(edge.meters)}`;
    const description = document.createElement('p'); description.textContent = edge.description;
    item.append(heading, description); return item;
  });
  $('#route-steps').replaceChildren(...steps);
  announce(`Route from ${origin?.name || 'starting point'} to ${destination?.name || 'destination'} found. ${formatDistance(route.distance)}.`);
}
function labelProfile(profile) {
  return ({ wheelchair: 'Wheelchair', 'low-vision': 'Low vision', 'low-sensory': 'Low sensory', 'low-stamina': 'Low stamina' })[profile] || profile;
}
function formatDistance(meters) { return meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${Math.round(meters)} m`; }

function routeShareText() {
  return `NairoPath journey: ${$('#route-summary').textContent}\n${state.route.edges.map((edge, index) => `${index + 1}. ${edge.description}`).join('\n')}`;
}
async function shareRoute() {
  if (!state.route) return;
  const text = routeShareText();
  try {
    if (navigator.share) await navigator.share({ title: 'NairoPath journey', text });
    else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); announce('Journey copied to clipboard.'); }
    else { downloadFile('nairopath-journey.txt', text, 'text/plain'); announce('Journey downloaded as a text file.'); }
  } catch (error) {
    if (error?.name !== 'AbortError') announce('Could not share the journey. You can export it instead.');
  }
}
function exportRoute() {
  if (!state.route) return;
  const nodes = new Map(NAIROBI_NODES.map(node => [node.id, node]));
  const originId = $('#origin-select').value; const destinationId = $('#destination-select').value;
  const coordinates = [];
  let current = originId;
  const first = nodes.get(current);
  if (!first) return;
  coordinates.push([first.lng, first.lat]);
  for (const edge of state.route.edges) {
    current = edge.from === current ? edge.to : edge.from;
    const node = nodes.get(current); if (!node) return;
    coordinates.push([node.lng, node.lat]);
  }
  const geojson = { type: 'Feature', properties: { name: 'NairoPath accessible route', profile: state.route.profile, distance_m: state.route.distance, origin: originId, destination: destinationId, data_quality: 'illustrative' }, geometry: { type: 'LineString', coordinates } };
  downloadFile('nairopath-route.geojson', JSON.stringify(geojson, null, 2), 'application/geo+json');
}

function setupHazards() {
  $('#hazard-form').addEventListener('submit', event => {
    event.preventDefault();
    const location = $('#hazard-location').value.trim();
    if (!location) { $('#hazard-location').focus(); return; }
    state.hazards.unshift({ id: createId(), location, type: $('#hazard-type').value, severity: $('#hazard-severity').value, notes: $('#hazard-notes').value.trim(), createdAt: new Date().toISOString() });
    persistHazards(); renderHazards(); event.currentTarget.reset(); announce('Hazard saved on this device.');
  });
  $('#export-hazards').addEventListener('click', () => {
    if (!state.hazards.length) { announce('There are no saved alerts to export.'); return; }
    downloadFile('nairopath-hazards.json', JSON.stringify(state.hazards, null, 2), 'application/json');
  });
  renderHazards();
}
function createId() { return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`; }
function persistHazards() {
  try { localStorage.setItem(STORAGE.hazards, JSON.stringify(state.hazards)); }
  catch { announce('Alert shown for this session, but browser storage is unavailable.'); }
}
function renderHazards() {
  const list = $('#hazard-list');
  if (!state.hazards.length) {
    const empty = document.createElement('li'); empty.className = 'empty-state'; empty.textContent = 'No saved alerts yet. Your reports will appear here.';
    list.replaceChildren(empty); return;
  }
  list.replaceChildren(...state.hazards.map(hazard => {
    const item = document.createElement('li'); item.className = 'hazard-item';
    const title = document.createElement('strong'); title.textContent = hazard.location;
    const badge = document.createElement('span'); badge.className = `severity severity-${safeToken(hazard.severity)}`; badge.textContent = `${capitalize(hazard.severity || 'low')} severity`;
    const meta = document.createElement('p'); meta.textContent = `${humanize(hazard.type)} · ${formatDate(hazard.createdAt)}`;
    item.append(title, badge, meta);
    if (hazard.notes) { const notes = document.createElement('p'); notes.textContent = hazard.notes; item.append(notes); }
    const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'text-button remove-hazard'; remove.textContent = 'Remove'; remove.setAttribute('aria-label', `Remove hazard at ${hazard.location}`);
    remove.addEventListener('click', () => { state.hazards = state.hazards.filter(entry => entry.id !== hazard.id); persistHazards(); renderHazards(); announce('Hazard removed.'); });
    item.append(remove); return item;
  }));
}
function safeToken(value) { return /^[a-z-]+$/.test(value || '') ? value : 'low'; }
function capitalize(value) { return value ? value[0].toUpperCase() + value.slice(1) : ''; }
function humanize(value) { return (value || 'other').split('-').join(' ').replace(/^./, char => char.toUpperCase()); }
function formatDate(value) { const date = new Date(value); return Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleString(); }
function downloadFile(filename, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a'); link.href = url; link.download = filename; link.style.display = 'none';
  document.body.append(link); link.click(); link.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function updateNetworkStatus() {
  const status = $('#network-status'); const online = navigator.onLine;
  status.textContent = online ? '● Online · local data ready' : '● Offline · local data ready';
  status.classList.toggle('is-offline', !online);
}
function registerServiceWorker() {
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('./sw.js').catch(() => {});
}
function stopSpeech() { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); }
function speakText(text, language = 'en-KE') {
  announce(text);
  if (!('speechSynthesis' in window) || !text) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text); utterance.lang = language;
  window.speechSynthesis.speak(utterance);
}

import { NAIROBI_NODES } from './data.js';
import { calculateRoute } from './routing.js';
import { createRouter } from './router.js';

document.addEventListener('DOMContentLoaded', init, { once: true });
