(()=>{
const F=['藍','灰','白','粉','黑','紫','透明','黃','紅','橘','綠'];
const COL={藍:'#2f5fa8',灰:'#8a919e',白:'#fbfbf9',粉:'#ee8fb4',黑:'#1e2026',紫:'#a48fd0',透明:'#e4eef4',黃:'#f0d44c',紅:'#c2364a',橘:'#f08a5d',綠:'#5d8c5a'};
const SW={深灰:'#4a4e59',淺灰:'#c6c9d0',銀灰:'#b4b8c0',淺藍:'#a9cdec'};
const fam=f=>f==='透明'?'透明':f+'色系';
const items=DATA.map(([n,c,f,s,p,g])=>({n,id:String(n).padStart(3,'0'),c,f,s,p,g}));
const sw=d=>SW[d.c]||COL[d.f];
const cname=d=>(d.c==='透明'?'透明':d.c+'色')+(d.p?'・有圖案':'');
const src=(k,d)=>`img/${k}/${d.id}.jpg`;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const count=fn=>items.filter(fn).length;
const PAGES=['home','method','data','atlas','transform','poster'];

/* filters shared by atlas + transform */
const filters=()=>({q:'',f:'',s:'',p:'',g:'',t:''});
const state={atlas:filters(),transform:filters()};
let view='ill';
const match=(d,x)=>{
 if(x.f&&d.f!==x.f)return false; if(x.s&&d.s!==x.s)return false;
 if(x.p!==''&&String(d.p)!==x.p)return false; if(x.g&&d.g!==x.g)return false;
 if(x.t!==''&&String(+(d.f==='透明'))!==x.t)return false;
 let q=x.q.trim().replace(/^#/,'').replace(/摺/g,'折'); if(!q)return true;
 if(/^\d+$/.test(q))return d.id===q.padStart(3,'0')||(q.length<3&&d.id.includes(q));
 const hay=[cname(d),fam(d.f),d.s.replace('摺','折'),d.p?'有圖案':'無圖案',d.g+'性'].join(' ');
 return q.split(/\s+/).every(w=>hay.includes(w));
};
const opt=(v,l)=>`<option value="${v}">${l}</option>`;
function toolbar(key){
 const el=$(`#tools-${key}`);
 el.innerHTML=`<input id="${key}-q" type="search" placeholder="搜尋編號或關鍵字，例如 095、藍色、直傘" aria-label="搜尋">
 <select id="${key}-f" data-k="f" aria-label="顏色">${opt('','全部顏色')}${F.map(f=>opt(f,`${fam(f)}（${count(d=>d.f===f)}）`)).join('')}</select>
 <select id="${key}-s" data-k="s" aria-label="傘型">${opt('','全部傘型')}${opt('摺疊傘','折疊傘（91）')}${opt('直傘','直傘（9）')}</select>
 <select id="${key}-p" data-k="p" aria-label="圖案">${opt('','全部圖案')}${opt('1','有圖案（23）')}${opt('0','無圖案（77）')}</select>
 <select id="${key}-t" data-k="t" aria-label="透明程度">${opt('','全部透明度')}${opt('1','透明（5）')}${opt('0','不透明（95）')}</select>
 <select id="${key}-g" data-k="g" aria-label="使用者">${opt('','全部使用者')}${opt('女','女性（50）')}${opt('男','男性（50）')}</select>
 <button class="dbtn" data-reset>重設</button>${key==='transform'?`<span class="seg" role="group" aria-label="顯示方式"><button data-v="ill">插畫</button><button data-v="photo">照片</button><button data-v="both">對照</button></span>`:''}<span class="count" aria-live="polite"></span>`;
 el.addEventListener('input',e=>{const t=e.target;state[key][t.dataset.k||'q']=t.value;render(key)});
 el.addEventListener('click',e=>{
  if(e.target.closest('[data-reset]'))setFilter(key,{});
  const v=e.target.closest('[data-v]'); if(v){view=v.dataset.v;render(key)}
 });
}
function setFilter(key,x){
 state[key]=Object.assign(filters(),x);
 $(`#${key}-q`).value=state[key].q;
 $$(`#tools-${key} select`).forEach(s=>s.value=state[key][s.dataset.k]);
 render(key);
}
const shown={atlas:items,transform:items};
function render(key){
 const list=shown[key]=items.filter(d=>match(d,state[key]));
 const g=$(`#grid-${key}`);
 $(`#tools-${key} .count`).textContent=`${list.length} / 100`;
 $(`#empty-${key}`).hidden=!!list.length;
 const img=(k,d,l)=>`<div class="ph"><img loading="lazy" class="${k==='t'?'ill':''}" src="${src(k,d)}" alt="${d.id} 號${l}"></div>`;
 if(key==='atlas') g.innerHTML=list.map(d=>`<button class="spec" data-n="${d.n}">${img('p',d,'原始照片')}<div class="no"><span>No. ${d.id}</span><i style="background:${sw(d)}"></i></div><dl><dt>顏色</dt><dd>${cname(d)}</dd><dt>款式</dt><dd>${d.s.replace('摺','折')}</dd><dt>使用者</dt><dd>${d.g}性</dd></dl></button>`).join('');
 else{
  g.classList.toggle('both',view==='both');
  $$('#tools-transform [data-v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===view));
  g.innerHTML=list.map(d=>`<button class="spec" data-n="${d.n}">${view==='both'?`<div class="pair">${img('p',d,'原始照片')}${img('t',d,'插畫')}</div>`:view==='photo'?img('p',d,'原始照片'):img('t',d,'插畫')}<div class="no"><span>No. ${d.id}</span><i style="background:${sw(d)}"></i></div><div class="meta">${cname(d)}／${d.s.replace('摺','折')}／${d.g}性</div></button>`).join('');
 }
}

/* lightbox */
const box=$('#box'), stage=$('#stage');
let cur={list:items,i:0,mode:'both'};
function paint(){
 const d=cur.list[cur.i];
 stage.className='stage';
 $('#dtitle').textContent=`No. ${d.id}　${cname(d)}`;
 $$('#modes [data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===cur.mode));
 const fig=(k,l)=>`<figure><img src="${src(k,d)}" alt="${d.id} 號${l}"><figcaption>${l}</figcaption></figure>`;
 stage.innerHTML=(cur.mode!=='ill'?fig('p','原始照片 PHOTO'):'')+(cur.mode!=='photo'?fig('t','轉化插畫 ILLUSTRATION'):'');
 $('#dinfo').innerHTML=[['顏色分類',fam(d.f)],['傘型結構',d.s.replace('摺','折')],['表面圖案',d.p?'有圖案':'無圖案'],['透明程度',d.f==='透明'?'透明':'不透明'],['使用者',d.g+'性']].map(([a,b])=>`<span><b>${a}</b>${b}</span>`).join('');
 $('#prev').disabled=cur.i===0; $('#next').disabled=cur.i===cur.list.length-1;
}
function show(n,list,mode){
 let i=list.findIndex(d=>d.n===n); if(i<0){list=items;i=n-1}
 cur={list,i,mode};
 $('#modes').hidden=$('#nav2').hidden=$('#dinfo').hidden=false; $('#zoom').hidden=true;
 paint(); box.showModal();
}
function showImage(url,title){
 $('#dtitle').textContent=title;
 $('#modes').hidden=$('#nav2').hidden=$('#dinfo').hidden=true; $('#zoom').hidden=false;
 stage.className='stage poster'; stage.innerHTML=`<figure><img src="${url}" alt="${title}"></figure>`;
 $('#zoom').textContent='原始尺寸'; box.showModal();
}
const toggleZoom=()=>{const z=stage.classList.toggle('zoom');$('#zoom').textContent=z?'符合畫面':'原始尺寸'};
$('#zoom').onclick=toggleZoom;
stage.onclick=()=>{if(stage.classList.contains('poster'))toggleZoom()};
const step=k=>{const i=cur.i+k;if(!$('#nav2').hidden&&i>=0&&i<cur.list.length){cur.i=i;paint()}};
$('#prev').onclick=()=>step(-1); $('#next').onclick=()=>step(1); $('#close').onclick=()=>box.close();
$('#modes').onclick=e=>{const b=e.target.closest('[data-m]');if(b){cur.mode=b.dataset.m;paint()}};
box.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)});
let tx=null;
stage.addEventListener('touchstart',e=>tx=e.touches.length===1?e.touches[0].clientX:null,{passive:true});
stage.addEventListener('touchend',e=>{if(tx===null)return;const dx=e.changedTouches[0].clientX-tx;if(Math.abs(dx)>60)step(dx>0?-1:1);tx=null},{passive:true});
['atlas','transform'].forEach(k=>{
 toolbar(k);render(k);
 $(`#grid-${k}`).addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(b)show(+b.dataset.n,shown[k],k==='atlas'?'photo':'both')});
});

/* home spectrum */
const sorted=[...items].sort((a,b)=>F.indexOf(a.f)-F.indexOf(b.f)||a.c.localeCompare(b.c)||a.n-b.n);
$('#strip').innerHTML=sorted.map(d=>`<button style="background:${sw(d)}" data-n="${d.n}" title="No. ${d.id} ${cname(d)}" aria-label="No. ${d.id} ${cname(d)}"></button>`).join('');
$('#strip').onclick=e=>{const b=e.target.closest('[data-n]');if(b)show(+b.dataset.n,sorted,'both')};

/* charts */
$('#colorbars').innerHTML=F.map(f=>{const v=count(d=>d.f===f);return `<button class="bar" data-go='{"f":"${f}"}' title="查看${fam(f)} ${v} 把"><span>${fam(f)}</span><span><i style="width:${v/33*100}%;background:${COL[f]}"></i></span><span>${v} 把・${v}%</span></button>`}).join('');
const by=(f,g)=>count(d=>d.f===f&&d.g===g);
$('#butter').innerHTML=F.map(f=>{const w=by(f,'女'),m=by(f,'男');return `<div class="l"><em>${w}</em><i style="width:${w/20*85}%" title="女性 ${fam(f)} ${w} 把"></i></div><div class="k">${f}</div><div class="r"><i style="width:${m/20*85}%" title="男性 ${fam(f)} ${m} 把"></i><em>${m}</em></div>`}).join('');
$('#ctable').innerHTML='<tr><th>色系</th><th>女性</th><th>男性</th><th>合計</th></tr>'+F.map(f=>`<tr><td>${fam(f)}</td><td>${by(f,'女')}</td><td>${by(f,'男')}</td><td>${count(d=>d.f===f)}</td></tr>`).join('')+'<tr><td>合計</td><td>50</td><td>50</td><td>100</td></tr>';
$$('.dots').forEach(e=>{const v=+e.dataset.v;e.innerHTML=Array.from({length:100},(_,i)=>`<i class="${i<v?'':'o'}"></i>`).join('')});
$('#patbars').innerHTML=[['卡通／插畫',7],['幾何／點狀／線條',6],['文字／品牌標誌',6],['花卉／植物',2],['迷彩／特殊紋樣',2]].map(([l,v])=>`<div class="bar" style="grid-template-columns:120px minmax(0,1fr) 40px"><span>${l}</span><span><i style="width:${v/7*100}%;background:var(--navy)"></i></span><span>${v} 把</span></div>`).join('');
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b){e.preventDefault();setFilter('atlas',JSON.parse(b.dataset.go));go('atlas')}});

/* compare panel */
const picks=[95,37,22,66,89,96];
function compare(n){
 const d=items[n-1];
 $('#cmp').innerHTML=`<figure><button data-n="${n}"><img src="${src('p',d)}" alt="${d.id} 號原始照片"></button><figcaption><span class="mono">No. ${d.id}</span>　原始照片</figcaption></figure><div class="arr" aria-hidden="true">→</div><figure><button data-n="${n}"><img src="${src('t',d)}" alt="${d.id} 號轉化插畫"></button><figcaption><span class="mono">No. ${d.id}</span>　轉化插畫</figcaption></figure>`;
 $$('#picker button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.n===n));
}
$('#picker').innerHTML=picks.map(n=>`<button data-n="${n}">${items[n-1].id}</button>`).join('');
$('#picker').onclick=e=>{const b=e.target.closest('[data-n]');if(b)compare(+b.dataset.n)};
$('#cmp').onclick=e=>{const b=e.target.closest('[data-n]');if(b)show(+b.dataset.n,items,'both')};
compare(95);

/* poster */
$('#poster-open').onclick=()=>showImage('img/s/poster.jpg','成果海報');

/* router */
const nav=$('#nav'), menu=$('#menu');
function view_(p){
 PAGES.forEach(id=>$('#page-'+id).hidden=id!==p);
 $$('nav a').forEach(a=>a.getAttribute('href')==='#'+p?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 nav.classList.remove('open');menu.setAttribute('aria-expanded','false');
 window.scrollTo(0,0);
}
let page='';
function go(p){ if(!PAGES.includes(p))p='home'; page=p; view_(p); try{if(location.hash!=='#'+p)location.hash=p}catch(e){} }
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&!a.dataset.go){e.preventDefault();go(a.getAttribute('href').slice(1))}});
addEventListener('hashchange',()=>{const p=location.hash.slice(1)||'home';if(p!==page)go(p)});
menu.onclick=()=>menu.setAttribute('aria-expanded',nav.classList.toggle('open'));
go(location.hash.slice(1)||'home');
})();
