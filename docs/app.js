const imageNames = {jan:'얀',luca:'루카',haram:'하람',andre:'안드레',marta:'마르타',shiori:'시오리',teresa:'테레사',lucy:'루시',shanti:'샨티',sea:'세아',ria:'리아',linxiao:'린샤오',madeline:'매들린',hanbom:'한봄',mephistopheles:'메피스토텔레스'};
const noImage = new Set();
const groupById = new Map(GROUPS.map(g=>[g.id,g]));
const characterById = new Map(CHARACTERS.map(c=>[c.id,c]));
const state = {side:'all',group:'all',query:''};
const catalog = document.querySelector('#catalog');
const dialog = document.querySelector('#character-dialog');
const search = document.querySelector('#search');
const select = document.querySelector('#group-filter');
const escapeHTML = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cloudflarePortraits = new Set(["jan","luca","haram","andre","marta","shiori","teresa","lucy","shanti","sea","ria","linxiao","madeline","hanbom","michael"]);
const imagePath = c => {
  if(noImage.has(c.id)) return null;
  const folder = encodeURIComponent(imageNames[c.id] || c.name);
  return cloudflarePortraits.has(c.id)
    ? `https://i.cpvw.uk/AVD/${folder}/${encodeURIComponent('통상.webp')}`
    : `assets/${folder}.webp`;
};
const imageLabel = () => '이미지 미등록';
function portrait(c,lazy=true){const src=imagePath(c);return src?`<img src="${src}" alt="${escapeHTML(c.name)}" ${lazy?'loading="lazy"':''} decoding="async" width="1024" height="1024">`:`<div class="placeholder"><span class="placeholder-symbol" aria-hidden="true">${escapeHTML(c.name.slice(0,1))}</span><span class="placeholder-text">${imageLabel(c)}</span></div>`;}
function card(c,index){const g=groupById.get(c.group);return `<button type="button" class="character-card" data-character="${c.id}" aria-label="${escapeHTML(c.name)} 상세 설정"><div class="portrait-wrap">${portrait(c)}<span class="portrait-index" aria-hidden="true">${String(index+1).padStart(2,'0')} / ${SIDE_NAMES[g.side]}</span>${c.watching?`<span class="portrait-tag">눈여겨보는 인간 · ${escapeHTML(c.watching)}</span>`:''}</div><div class="card-copy"><div class="card-topline"><h3>${escapeHTML(c.name)}</h3><span class="card-open" aria-hidden="true">↗</span></div><p class="card-role">${c.age?`${c.age}세 · `:''}${escapeHTML(c.role)}</p><div class="card-keywords">${c.keywords.map(t=>`<span>${escapeHTML(t)}</span>`).join('')}</div></div></button>`;}
function matching(c){const group=groupById.get(c.group);if(state.side!=='all'&&group.side!==state.side)return false;if(state.group!=='all'&&c.group!==state.group)return false;if(!state.query)return true;const text=[...Object.values(c).flat(),group.name,SIDE_NAMES[group.side]].join(' ').toLocaleLowerCase();return state.query.split(/\s+/).every(word=>text.includes(word));}
function render(){const filtered=CHARACTERS.filter(matching);const firstDemon=GROUPS.find(g=>g.side==='demon'&&filtered.some(c=>c.group===g.id));catalog.innerHTML=GROUPS.map(g=>{const chars=filtered.filter(c=>c.group===g.id);if(!chars.length)return '';return `<section class="faction-section" aria-labelledby="heading-${g.id}"><header class="faction-header"><div class="faction-heading"><span class="faction-number" aria-hidden="true">${g.number}</span><h2 id="heading-${g.id}">${g.name}<span class="faction-count">${chars.length}</span></h2></div><p class="faction-description">${escapeHTML(g.description)}</p></header>${firstDemon?.id===g.id?`<p class="side-note">${SIDE_NOTES.demon}</p>`:''}<div class="cards">${chars.map(c=>card(c,CHARACTERS.indexOf(c))).join('')}</div></section>`}).join('');document.querySelector('#result-count').textContent=`${filtered.length}명의 인물`;document.querySelector('#empty').hidden=filtered.length!==0;document.querySelector('#reset').hidden=state.side==='all'&&state.group==='all'&&!state.query;document.querySelectorAll('.side-tab').forEach(button=>{const active=button.dataset.side===state.side;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active))});}
function updateGroups(){select.innerHTML='<option value="all">모든 소속</option>'+GROUPS.filter(g=>state.side==='all'||g.side===state.side).map(g=>`<option value="${g.id}">${g.name}</option>`).join('');select.value=state.group;}
function reset(){state.side='all';state.group='all';state.query='';search.value='';updateGroups();render();}
function openCharacter(id){const c=characterById.get(id);if(!c)return;const g=groupById.get(c.group);const fields=[['기본',[c.age?`${c.age}세`:'',c.gender,c.origin].filter(Boolean).join(' · ')],['성향',c.type],['외형',c.appearance],['인물',c.profile],['회피',c.avoidance],['사적 모습',c.private],['연애',c.romance],['말투',c.speech],['관계',c.relations],['무기',c.weapon],['주시',c.watching?`눈여겨보는 인간 → ${c.watching}`:c.group==='heaven'?'눈여겨보는 인간: 미지정':'']];document.querySelector('#dialog-content').innerHTML=`<div class="detail-layout"><div class="detail-visual">${portrait(c,false)}</div><div class="detail-body"><div class="detail-breadcrumb">${SIDE_NAMES[g.side]}${g.id==='heaven'?'':` / ${g.name}`}</div><h2 id="dialog-name">${escapeHTML(c.name)}</h2><p class="detail-role">${escapeHTML(c.role)}</p><div class="detail-tags">${c.keywords.map(t=>`<span>${escapeHTML(t)}</span>`).join('')}</div><dl class="detail-facts">${fields.filter(([,v])=>v).map(([label,value])=>`<div><dt>${label}</dt><dd>${escapeHTML(value)}</dd></div>`).join('')}</dl><p class="detail-note">${escapeHTML(g.side==='demon'?SIDE_NOTES.demon:g.description)}</p></div></div>`;dialog.showModal();document.body.style.overflow='hidden';dialog.scrollTop=0;}
function closeCharacter(){dialog.close();}
document.querySelectorAll('.side-tab').forEach(button=>button.addEventListener('click',()=>{state.side=button.dataset.side;state.group='all';updateGroups();render()}));
select.addEventListener('change',()=>{state.group=select.value;render()});
search.addEventListener('input',()=>{state.query=search.value.trim().toLocaleLowerCase();render()});
document.querySelector('#reset').addEventListener('click',reset);
document.querySelector('#empty-reset').addEventListener('click',reset);
catalog.addEventListener('click',event=>{const button=event.target.closest('[data-character]');if(button)openCharacter(button.dataset.character)});
dialog.querySelector('.close-dialog').addEventListener('click',closeCharacter);
dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)closeCharacter()}});
dialog.addEventListener('close',()=>{document.body.style.overflow='';});
document.addEventListener('error',event=>{if(event.target instanceof HTMLImageElement){const name=event.target.alt;event.target.outerHTML=`<div class="placeholder"><span class="placeholder-symbol" aria-hidden="true">${escapeHTML(name.slice(0,1))}</span><span class="placeholder-text">이미지를 불러오지 못했습니다</span></div>`;}},true);
updateGroups();render();
