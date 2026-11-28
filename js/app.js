import { NAIROBI_NODES } from './data.js';
import { calculateRoute } from './routing.js';
import { createRouter } from './router.js';
import { speakText, vibrate } from './speech-haptics.js';

const cards=[
 {title:'DROP ME AT TOWN',english:'Please drop me at the Town Stage.',swahili:'Niteremshie stage ya Town tafadhali.',icon:'PIN'},
 {title:'HELP ME BOARD',english:'I need assistance boarding.',swahili:'Naomba msaada wa kupanda.',icon:'ASSIST'},
 {title:'I AM DEAF',english:'I am deaf or hard of hearing. Please write or show me.',swahili:'Niko na ulemavu wa kusikia. Tafadhali andika.',icon:'WRITE'},
 {title:'PLEASE STOP',english:'Please stop safely here.',swahili:'Acheni hapa kwa usalama tafadhali.',icon:'STOP'},
 {title:'WHERE IS THE RAMP?',english:'Please show me the accessible entrance or ramp.',swahili:'Rampa au njia ya urahisi iko wapi?',icon:'RAMP'},
 {title:'CALL MY PERSON',english:'Please help me contact my support person.',swahili:'Naomba msaada kumwita mtu wangu.',icon:'CALL'}
];

const state={hazards:loadHazards(),route:null};

function loadHazards(){try{return JSON.parse(localStorage.getItem('nairopath_hazards')||'[]').filter(x=>x&&typeof x.location==='string')}catch{return[]}}
function saveHazards(){localStorage.setItem('nairopath_hazards',JSON.stringify(state.hazards))}

function announce(text){speakText(text)}

function init(){
 populateDropdowns();setupPreferences();setupCards();setupHazards();renderHazards();setupRoutePlanner();
 createRouter({navSelector:'nav .nav-link',defaultView:'route-planner',onNavigate:(view,label,announce)=>{if(announce)announce(text)}});
 updateNetworkStatus();window.addEventListener('online',updateNetworkStatus);window.addEventListener('offline',updateNetworkStatus);
 registerServiceWorker();
}

function populateDropdowns(){const origin=document.getElementById('origin-select'),destination=document.getElementById('destination-select');origin.replaceChildren();destination.replaceChildren();for(const node of NAIROBI_NODES){origin.append(new Option(node.name,node.id));destination.append(new Option(node.name,node.id))}destination.selectedIndex=1}

function setupPreferences(){
 const theme=document.getElementById('theme-toggle'),text=document.getElementById('text-toggle');
 const savedTheme=localStorage.getItem('nairopath_theme'),savedText=localStorage.getItem('nairopath_text');
 if(savedTheme)document.documentElement.dataset.theme=savedTheme;if(savedText)document.documentElement.dataset.text=savedText;
 theme.addEventListener('click',()=>{const dark=document.documentElement.dataset.theme==='dark';document.documentElement.dataset.theme=dark?'solar':'dark';localStorage.setItem('nairopath_theme',document.documentElement.dataset.theme);theme.setAttribute('aria-label',dark?'Switch to dark theme':'Switch to solar theme');announce(`Theme changed to ${dark?'solar':'dark'}`)});
 text.addEventListener('click',()=>{const large=document.documentElement.dataset.text==='large';document.documentElement.dataset.text=large?'standard':'large';localStorage.setItem('nairopath_text',document.documentElement.dataset.text);text.setAttribute('aria-label',large?'Increase text size':'Use standard text size');announce(`Text size changed to ${large?'standard':'large'}`)});
}

function setupCards(){const grid=document.getElementById('cards-grid');grid.replaceChildren();for(const card of cards){const article=document.createElement('article');article.className='express-card';article.innerHTML=`<span>${card.icon}</span><h2>${card.title}</h2><p>${card.english}<br><small>${card.swahili}</small></p><button type="button">🔊 Speak / Ongea</button>`;const button=article.querySelector('button');button.addEventListener('click',()=>announce(`${card.english}. ${card.swahili}`));grid.append(article)}}

function setupRoutePlanner(){
 const form=document.getElementById('route-form'),origin=document.getElementById('origin-select'),destination=document.getElementById('destination-select');
 document.getElementById('swap-route').addEventListener('click',()=>{const from=origin.value;origin.value=destination.value;destination.value=from;announce('Origin and destination swapped')});
 form.addEventListener('submit',event=>{event.preventDefault();const profile=form.elements.profile.value;if(origin.value===destination.value){announce('Choose two different locations');return}const route=calculateRoute(origin.value,destination.value,profile);if(!route){showNoRoute(profile);return}renderRoute(route)});
 document.getElementById('read-route').addEventListener('click',()=>{if(!state.route)return;const text=`${document.getElementById('route-summary').textContent}. ${state.route.edges.map((e,i)=>`Step ${i+1}: ${e.description}`).join('. ')}`;announce(text)});
 document.getElementById('share-route').addEventListener('click',shareRoute);document.getElementById('export-route').addEventListener('click',exportRoute);
}

function showNoRoute(profile){const box=document.getElementById('route-results');box.hidden=false;document.getElementById('route-summary').textContent=`No suitable ${profile.replace('-',' ')} route is available in the local dataset.`;document.getElementById('route-steps').replaceChildren();vibrate([80,60,80]);announce('No suitable route was found')}

function renderRoute(route){const box=document.getElementById('route-results'),steps=document.getElementById('route-steps');state.route=route;box.hidden=false;document.getElementById('route-summary').textContent=`${formatDistance(route.distance)} · ${route.edges.length} accessible link${route.edges.length===1?'':'s'} · ${labelProfile(route.profile)}`;document.getElementById('route-confidence').textContent='LOCAL';steps.replaceChildren();route.edges.forEach((edge,index)=>{const li=document.createElement('li');li.dataset.step=String(index+1);li.textContent=edge.description;steps.append(li);if(edge.drain||edge.stepCm>10||edge.stairs)vibrate([100,50,100])});announce(`Route found. ${formatDistance(route.distance)}. ${route.edges.length} steps.`)}

function labelProfile(profile){return ({wheelchair:'Wheelchair', 'low-vision':'Low vision','low-sensory':'Low sensory','low-stamina':'Low stamina'})[profile]||profile}
function formatDistance(meters){return meters>=1000?`${(meters/1000).toFixed(1)} km`:`${Math.round(meters)} m`}

async function shareRoute(){if(!state.route)return;const text=`NairoPath journey: ${document.getElementById('route-summary').textContent}\n${state.route.edges.map(e=>e.description).join('\n')}`;try{if(navigator.share)await navigator.share({title:'NairoPath accessible journey',text});else if(navigator.clipboard){await navigator.clipboard.writeText(text);announce('Journey copied to clipboard')}else{location.href=`whatsapp://send?text=${encodeURIComponent(text)}`}}catch(error){if(error.name!=='AbortError')announce('Unable to share this journey')}}

function exportRoute(){if(!state.route)return;const nodes=new Map(NAIROBI_NODES.map(n=>[n.id,n])),coordinates=[];let start=document.getElementById('origin-select').value;coordinates.push([nodes.get(start).lng,nodes.get(start).lat]);for(const edge of state.route.edges){const name=edge.to;coordinates.push([nodes.get(name).lng,nodes.get(name).lat]);start=name}downloadFile('nairopath-route.geojson',JSON.stringify({type:'FeatureCollection',features:[{type:'Feature',properties:{profile:state.route.profile,distanceMeters:state.route.distance},geometry:{type:'LineString',coordinates}}]},null,2),'application/geo+json')}

function setupHazards(){document.getElementById('hazard-form').addEventListener('submit',event=>{event.preventCompleted?.;event.preventDefault();const location=document.getElementById('hazard-location').value.trim(),type=document.getElementById('hazard-type').value,severity=document.getElementById('hazard-severity').value,notes=document.getElementById('hazard-notes').value.trim();if(!location)return;state.hazards.unshift({id:crypto.randomUUID?.()||Date.now(),location,type,severity,notes,createdAt:new Date().toISOString()});saveHazards();renderHazards();event.target.reset();announce('Hazard saved locally')});document.getElementById('export-hazards').addEventListener('click',()=>downloadFile('nairopath-hazards.geojson',JSON.stringify({type:'FeatureCollection',features:state.hazards.map(h=>({type:'Feature',properties:{location:h.location,type:h.type,severity:h.severity,notes:h.notes,createdAt:h.createdAt},geometry:null}))},null,2),'application/geo+json'))}

function renderHazards(){const list=document.getElementById('hazard-list');list.replaceChildren();if(!state.hazards.length){const li=document.createElement('li');li.textContent='No saved hazards yet.';list.append(li);return}for(const hazard of state.hazards){const li=document.createElement('li');const title=document.createElement('strong');title.textContent=hazard.location;title.className=hazard.severity==='high'?'severity-high':'';const detail=document.createElement('span');detail.textContent=`${hazard.type.replaceAll('-',' ')} · ${hazard.severity}${hazard.notes?' · '+hazard.notes:''}`;li.append(title,detail);list.append(li)}}

function downloadFile(filename,text,type){const url=URL.createObjectURL(new Blob([text],{type})),link=document.createElement('a');link.href=url;link.download=filename;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}

function updateNetworkStatus(){const status=document.getElementById('network-status'),online=navigator.onLine;status.textContent=online?'● Online · data ready':'● Offline · local data ready';status.className='offline-badge'}
function registerServiceWorker(){if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{})}

document.addEventListener('DOMContentLoaded',init);
