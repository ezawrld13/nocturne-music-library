const musicData = [
  { id:1, title:'All My Friends', artist:'LCD Soundsystem', year:2007, era:'2000', moods:['nostalgic','restless'], tags:['dance-punk','night drive','build-up'], energy:0.78, language:'EN', color:'#f05d35' },
  { id:2, title:'Cellophane', artist:'FKA twigs', year:2019, era:'2010', moods:['intimate','fragile'], tags:['art pop','piano','vocal'], energy:0.24, language:'EN', color:'#cbc2ff' },
  { id:3, title:'Kiss Me More', artist:'Doja Cat', year:2021, era:'2020', moods:['bright','playful'], tags:['pop','r&b','summer'], energy:0.71, language:'EN', color:'#ff8fb1' },
  { id:4, title:'Seigfried', artist:'Frank Ocean', year:2016, era:'2010', moods:['intimate','nostalgic'], tags:['alternative r&b','guitar','late night'], energy:0.28, language:'EN', color:'#98a77c' },
  { id:5, title:'On the Level', artist:'Mac DeMarco', year:2017, era:'2010', moods:['warm','hazy'], tags:['indie','synth','slow burn'], energy:0.34, language:'EN', color:'#d69e50' },
  { id:6, title:'I Know the End', artist:'Phoebe Bridgers', year:2020, era:'2020', moods:['restless','cathartic'], tags:['indie rock','crescendo','guitar'], energy:0.75, language:'EN', color:'#7cb9bd' },
  { id:7, title:'SAOKO', artist:'ROSALÍA', year:2022, era:'2020', moods:['bold','kinetic'], tags:['experimental pop','club','bass'], energy:0.91, language:'ES', color:'#e2e2d5' },
  { id:8, title:'Archangel', artist:'Burial', year:2007, era:'2000', moods:['nocturnal','melancholic'], tags:['uk garage','rainy','sampled vocal'], energy:0.51, language:'EN', color:'#747780' },
  { id:9, title:'The Less I Know The Better', artist:'Tame Impala', year:2015, era:'2010', moods:['hazy','restless'], tags:['psychedelic pop','bassline','sunset'], energy:0.66, language:'EN', color:'#d8ba35' },
  { id:10, title:'Good Days', artist:'SZA', year:2020, era:'2020', moods:['warm','intimate'], tags:['r&b','soft','daylight'], energy:0.39, language:'EN', color:'#b4c8a5' },
  { id:11, title:'How to Disappear Completely', artist:'Radiohead', year:2000, era:'2000', moods:['fragile','nocturnal'], tags:['art rock','strings','dissolve'], energy:0.31, language:'EN', color:'#87a7a4' },
  { id:12, title:'Be Sweet', artist:'Japanese Breakfast', year:2021, era:'2020', moods:['bright','playful'], tags:['indie pop','synth','upbeat'], energy:0.82, language:'EN', color:'#ee8973' }
];

const customTracks=JSON.parse(localStorage.getItem('nocturne-library')||'[]'); musicData.push(...customTracks);
const state = { ratings: JSON.parse(localStorage.getItem('nocturne-ratings') || '{}'), queue:JSON.parse(localStorage.getItem('nocturne-queue')||'[]') };
const $ = selector => document.querySelector(selector);
const average = values => values.length ? values.reduce((a,b) => a+b,0) / values.length : 0;
function profile() {
  const rated = musicData.filter(song => state.ratings[song.id] >= 7);
  const source = rated.length ? rated : musicData.filter(song => [2,4,8].includes(song.id));
  const tagCounts = {}; const moodCounts = {};
  source.forEach(song => { const weight = state.ratings[song.id] || 7; song.tags.forEach(t => tagCounts[t]=(tagCounts[t]||0)+weight); song.moods.forEach(m => moodCounts[m]=(moodCounts[m]||0)+weight); });
  return { tags:tagCounts, moods:moodCounts, energy:average(source.map(s => s.energy)), count:rated.length };
}
function similarity(song, p) {
  const tagScore = song.tags.reduce((sum,t) => sum + (p.tags[t] || 0),0) / Math.max(1,Object.values(p.tags).reduce((a,b)=>a+b,0));
  const moodScore = song.moods.reduce((sum,m) => sum + (p.moods[m] || 0),0) / Math.max(1,Object.values(p.moods).reduce((a,b)=>a+b,0));
  const energyScore = 1 - Math.abs(song.energy-p.energy);
  return Math.min(.98, .34 + tagScore*1.5 + moodScore*.6 + energyScore*.18);
}
function reason(song, p) {
  const commonTag = song.tags.find(t => p.tags[t]); const commonMood = song.moods.find(m => p.moods[m]);
  return commonTag ? `因为你常给「${commonTag}」相关的音乐高分，且它保留了${commonMood || '相近'}的情绪线索。` : `它的能量与近期高分歌曲接近，适合用来拓展你的听感边界。`;
}
function renderRecommendations() {
  const p=profile(); const candidates=musicData.filter(s=>!state.ratings[s.id]).sort((a,b)=>similarity(b,p)-similarity(a,p)).slice(0,3); const target=$('#recommendations'); const template=$('#recommendationTemplate'); target.innerHTML='';
  candidates.forEach((song,index)=> { const node=template.content.cloneNode(true); const card=node.querySelector('.recommendation-card'); card.style.setProperty('--cover',song.color); card.querySelector('.cover-code').textContent=`N-${String(song.id).padStart(3,'0')}`; card.querySelector('.rec-number').textContent=`0${index+1} / 03`; card.querySelector('.match').textContent=`${Math.round(similarity(song,p)*100)}% MATCH`; card.querySelector('h3').textContent=song.title; card.querySelector('.artist').textContent=`${song.artist} — ${song.year}`; card.querySelector('.reason').textContent=reason(song,p); card.querySelector('.tags').innerHTML=song.tags.slice(0,2).map(t=>`<span>${t}</span>`).join(''); const group=card.querySelector('.rating-buttons'); for(let r=1;r<=10;r++){ const b=document.createElement('button');b.type='button';b.textContent=r;b.title=`评分 ${r}/10`;b.addEventListener('click',()=>setRating(song.id,r));group.appendChild(b); } target.appendChild(node); });
}
function renderArchive() { const form=new FormData($('#filters')); const p=profile(); const items=musicData.filter(song=> { const score=state.ratings[song.id]; const energy=song.energy<.4?'low':song.energy<.72?'mid':'high'; return (form.get('mood')==='all'||song.moods.includes(form.get('mood'))) && (form.get('era')==='all'||song.era===form.get('era')) && (form.get('energy')==='all'||energy===form.get('energy')) && (form.get('status')==='all'||(form.get('status')==='rated'?score:!score)); }); $('#archiveCount').textContent=`${items.length} RECORDS`; $('#archiveList').innerHTML=items.map((s,i)=>`<div class="archive-row"><span class="num">${String(i+1).padStart(2,'0')}</span><strong>${s.title}</strong><span class="song-meta">${s.artist}</span><span class="song-meta">${s.tags[0]} / ${s.moods[0]}</span><span class="score">${state.ratings[s.id]?`SCORE <b>${state.ratings[s.id]}</b>`:`${Math.round(similarity(s,p)*100)}% MATCH`}</span></div>`).join(''); }
function renderDashboard() { const p=profile(); const tags=Object.entries(p.tags).sort((a,b)=>b[1]-a[1]); const moods=Object.entries(p.moods).sort((a,b)=>b[1]-a[1]); const allRated=Object.keys(state.ratings).length; $('#ratedCount').textContent=allRated; $('#topTag').textContent=tags[0]?.[0]||'探索中'; $('#energyLabel').textContent=p.energy<.4?'低气压':p.energy<.7?'游移':'高张力'; $('#tasteScore').textContent=Math.min(98,42+allRated*5).toFixed(0); $('#nextCalibration').textContent=Math.max(0,10-(allRated%10||10)); }
function setRating(id,score) { state.ratings[id]=score; localStorage.setItem('nocturne-ratings',JSON.stringify(state.ratings)); renderDashboard(); renderRecommendations(); renderArchive(); }
function saveQueue(){localStorage.setItem('nocturne-queue',JSON.stringify(state.queue));}
function renderQueue(){const q=$('#queueList');$('#queueCount').textContent=state.queue.length;q.innerHTML=state.queue.length?state.queue.map((id,i)=>{const s=musicData.find(x=>x.id===id);return `<div class="queue-item"><span>${i+1}. ${s.title} — ${s.artist}</span><button data-play="${s.id}">PLAY</button></div>`}).join(''):'队列为空。将曲目加入队列。';q.querySelectorAll('button').forEach(b=>b.onclick=()=>play(+b.dataset.play));}
function play(id){const s=musicData.find(x=>x.id===id);$('#playerTitle').textContent=s.title;$('#playerArtist').textContent=s.artist;$('#listenLink').href=`https://www.youtube.com/results?search_query=${encodeURIComponent(s.artist+' '+s.title)}`;}
function addRecord(data){const id=Date.now();const s={id,title:data.title,artist:data.artist,year:+data.year,era:+data.year>=2020?'2020':'2010',moods:(data.moods||data.tags).split(',').map(x=>x.trim()),tags:data.tags.split(',').map(x=>x.trim()),energy:(+data.energy||50)/100,language:'—',color:'#b9c5aa'};musicData.push(s);customTracks.push(s);localStorage.setItem('nocturne-library',JSON.stringify(customTracks));renderDashboard();renderRecommendations();renderArchive();}
function init(){ $('#date').textContent=new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',year:'numeric'}).format(new Date()).toUpperCase(); const moods=[...new Set(musicData.flatMap(s=>s.moods))]; const moodSelect=$('[name=mood]'); moods.forEach(m=>moodSelect.insertAdjacentHTML('beforeend',`<option value="${m}">${m}</option>`)); $('#filters').addEventListener('change',renderArchive); $('#importButton').onclick=()=>$('#fileInput').click();$('#addTrackButton').onclick=()=>$('#trackDialog').showModal();$('#trackForm').onsubmit=e=>{e.preventDefault();addRecord(Object.fromEntries(new FormData(e.target)));$('#trackDialog').close();};$('#fileInput').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const rows=JSON.parse(await f.text());(Array.isArray(rows)?rows:[rows]).forEach(addRecord);}catch{alert('请导入 JSON 数组，例如 [{"title":"...","artist":"...","year":2024,"tags":"indie, night"}]');}};$('#exportButton').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({library:musicData,ratings:state.ratings},null,2)],{type:'application/json'}));a.download='nocturne-library.json';a.click();};$('#queueButton').onclick=()=>document.querySelector('.workspace').scrollIntoView(); $('#surpriseButton').onclick=()=>{const s=musicData[Math.floor(Math.random()*musicData.length)];state.queue.push(s.id);saveQueue();renderQueue();play(s.id);}; renderDashboard();renderRecommendations();renderArchive();renderQueue(); }
init();
