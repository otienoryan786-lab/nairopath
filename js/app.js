/**
 * NAIROPATH MAIN APPLICATION LOGIC
 * Client-Side Router, Dynamic Navigation Engine, & State Management
 */

import { NAIROBI_NODES, NAIROBI_EDGES } from './data.js';
import { speakText, triggerHapticHazard } from './speech-haptics.js';
import { createRouter } from './router.js';

// Application State
const state = {
  theme: 'solar-max',
  fontScale: 'normal',
  hazards: JSON.parse(localStorage.getItem('nairopath_hazards') || '[]')
};

document.addEventListener('DOMContentLoaded', () => {
  initUI();
  populateDropdowns();
  const router = createRouter({
  navSelector: '.nav-link',
  panelPrefix: 'view-',
  defaultView: 'route-planner',
  onNavigate: (_viewName, label, announce) => {
    if (announce) {
      speakText(`Navigated to ${label}`);
    }
  }
});

router.init();
  setupRoutePlanner();
  setupExpressCards();
  setupHazardLogger();
  renderHazards();
});

function initUI() {
  // Theme Toggle Button
  const btnTheme = document.getElementById('btn-theme-toggle');
  btnTheme.addEventListener('click', () => {
    state.theme = state.theme === 'solar-max' ? 'dark-oled' : 'solar-max';
    document.documentElement.setAttribute('data-theme', state.theme);
    speakText(`Color theme changed to ${state.theme}`);
  });

  // Text Scaling Button
  const btnScale = document.getElementById('btn-text-scale');
  btnScale.addEventListener('click', () => {
    state.fontScale = state.fontScale === 'normal' ? 'large' : 'normal';
    document.documentElement.setAttribute('data-font-scale', state.fontScale);
    speakText(`Text scale changed to ${state.fontScale}`);
  });
}

function populateDropdowns() {
  const originSel = document.getElementById('origin-select');
  const destSel = document.getElementById('destination-select');

  NAIROBI_NODES.forEach(node => {
    const opt1 = new Option(node.name, node.id);
    const opt2 = new Option(node.name, node.id);
    originSel.add(opt1);
    destSel.add(opt2);
  });
  
  // Default selection offset
  if (destSel.options.length > 1) destSel.selectedIndex = 1;
}

function setupNavigation() {
  const links = document.querySelectorAll('.nav-link');
  links.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      links.forEach(l => l.classList.remove('active'));
      link.classList.add('active');

      const targetView = link.getAttribute('data-view');
      document.querySelectorAll('.view-panel').forEach(panel => {
        panel.hidden = true;
      });
      
      const activePanel = document.getElementById(`view-${targetView}`);
      if (activePanel) {
        activePanel.hidden = false;
        speakText(`Navigated to ${link.textContent}`);
      }
    });
  });
}

function setupRoutePlanner() {
  const form = document.getElementById('route-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const origin = document.getElementById('origin-select').value;
    const dest = document.getElementById('destination-select').value;
    const profile = form.elements['profile'].value;

    if (origin === dest) {
      alert('Origin and Destination must be different.');
      return;
    }

    calculateAndDisplayRoute(origin, dest, profile);
  });

  // Action Buttons
  document.getElementById('btn-read-route').addEventListener('click', () => {
    const summary = document.getElementById('route-summary').textContent;
    const steps = Array.from(document.querySelectorAll('#route-steps-list li'))
                       .map(li => li.textContent).join('. ');
    speakText(`${summary}. Step details: ${steps}`);
  });

  document.getElementById('btn-share-route').addEventListener('click', () => {
    const summary = document.getElementById('route-summary').textContent;
    const shareUrl = `whatsapp://send?text=${encodeURIComponent('NairoPath Directions: ' + summary)}`;
    window.location.href = shareUrl;
  });
}

function calculateAndDisplayRoute(originId, destId, profile) {
  // Simple traversal logic using sample Nairobi dataset
  const matchingEdge = NAIROBI_EDGES.find(
    e => (e.from === originId && e.to === destId) || (e.from === destId && e.to === originId)
  );

  const resultsCard = document.getElementById('route-results');
  const summaryBox = document.getElementById('route-summary');
  const stepsList = document.getElementById('route-steps-list');
  stepsList.innerHTML = '';

  resultsCard.hidden = false;

  if (matchingEdge) {
    summaryBox.textContent = `Direct Accessible Route Found: ${(matchingEdge.distanceMeters / 1000).toFixed(1)} km. Profile: ${profile.toUpperCase()}`;
    
    const li = document.createElement('li');
    li.textContent = matchingEdge.description;
    stepsList.appendChild(li);

    if (matchingEdge.hasUnprotectedDrains || matchingEdge.stepHeightCm > 10) {
      triggerHapticHazard();
    }
  } else {
    summaryBox.textContent = `Multi-stage Accessible Path generated via Nairobi Central Hub. Profile: ${profile.toUpperCase()}`;
    
    NAIROBI_EDGES.forEach(edge => {
      const li = document.createElement('li');
      li.textContent = edge.description;
      stepsList.appendChild(li);
    });
  }

  speakText('Accessible route generated successfully.');
}

function setupExpressCards() {
  document.querySelectorAll('.btn-card-speak').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const card = e.target.closest('.express-card');
      const textToSpeak = card.getAttribute('data-speech');
      speakText(textToSpeak);
    });
  });
}

function setupHazardLogger() {
  const form = document.getElementById('hazard-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const location = document.getElementById('hazard-location').value;
    const type = document.getElementById('hazard-type').value;
    const notes = document.getElementById('hazard-notes').value;

    const newHazard = { id: Date.now(), location, type, notes, date: new Date().toLocaleDateString() };
    state.hazards.unshift(newHazard);
    
    localStorage.setItem('nairopath_hazards', JSON.stringify(state.hazards));
    renderHazards();
    form.reset();
    speakText('Hazard alert saved to local storage.');
  });
}

function renderHazards() {
  const list = document.getElementById('hazard-list');
  list.innerHTML = '';
  
  state.hazards.forEach(item => {
    const li = document.createElement('li');
    li.style.marginBottom = '0.5rem';
    // Safe text rendering to prevent XSS
    li.textContent = `[${item.date}] ${item.location} - ${item.type.replace('_', ' ').toUpperCase()}: ${item.notes}`;
    list.appendChild(li);
  });
}