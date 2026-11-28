/** Profile-aware Dijkstra routing for a directed/undirected local graph. */
import { NAIROBI_NODES, NAIROBI_EDGES } from './data.js';

export function buildGraph(){const graph=new Map();for(const n of NAIROBI_NODES)graph.set(n.id,[]);for(const e of NAIROBI_EDGES){graph.get(e.from)?.push({...e,to:e.to});graph.get(e.to)?.push({...e,from:e.to,to:e.from});}return graph}

export function calculateRoute(origin,destination,profile){
 const graph=buildGraph(),dist=new Map(),previous=new Map(),queue=new Set([origin]);
 for(const n of NAIROBI_NODES)dist.set(n.id,Infinity);dist.set(origin,0);
 while(queue.size){let current=null,currentDist=Infinity;for(const id of queue){if(dist.get(id)<currentDist){current=id;currentDist=dist.get(id)}}if(!current)break;queue.delete(current);if(current===destination)break;
  for(const edge of graph.get(current)||[]){const weight=weightEdge(edge,profile);if(!Number.isFinite(weight))continue;const candidate=currentDist+weight;if(candidate<dist.get(edge.to)){dist.set(edge.to,candidate);previous.set(edge.to,{id:current,edge});queue.add(edge.to)}}}
 if(!previous.has(destination)&&origin!==destination)return null;
 const edges=[];let cursor=destination;if(origin!==destination)while(cursor!==origin){const step=previous.get(cursor);if(!step)return null;edges.unshift(step.edge);cursor=step.id}
 return {edges,distance:edges.reduce((sum,e)=>sum+e.meters,0),score:edges.reduce((sum,e)=>sum+e.meters*weightMultiplier(e,profile),0),profile};
}

function weightMultiplier(e,p){let m=1;if(p==='wheelchair'){if(e.stairs||e.stepCm>5||e.gradient>8)return Infinity;if(e.surface==='unpaved_dirt')m*=3.5;if(e.gradient>6)m*=2.2;if(e.drain)m*=5;if(e.surface==='broken_pavement')m*=1.8}else if(p==='low-vision'){if(e.tactile)m*=.65;if(e.drain)m*=5;if(e.surface==='broken_pavement')m*=2}else if(p==='low-sensory'){m+=e.decibels/20+e.crowd/3}else if(p==='low-stamina'){if(!e.seating)m*=1.45;if(!e.shade)m*=1.15;if(e.gradient>5)m*=1.8}return m}
function weightEdge(e,p){const m=weightMultiplier(e,p);return Number.isFinite(m)?e.meters*m:Infinity}
