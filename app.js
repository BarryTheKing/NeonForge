const API='https://api.modrinth.com/v2/',$=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const TABS={all:'Keşfet',java:'Java',bedrock:'Bedrock',shader:'Shaders'};
const TITLES={all:'Gerçek Minecraft Mod Kataloğu',java:'Java Edition Modları',bedrock:'Bedrock Eklentileri',shader:'Gölgelendirici Paketleri'};
const CATS={'':'Tümü',technology:'Teknoloji',magic:'Büyü',worldgen:'Biyomlar & Dünya',mobs:'Yaratıklar',transportation:'Araçlar',equipment:'Silah & Zırh',optimization:'Optimizasyon',utility:'Harita & Arayüz'};
const load=()=>{try{return JSON.parse(localStorage.nfpack||'[]')}catch(e){return[]}};
let tab='all',cat='',page=0,items=[],pack=load(),onlyPack=false,run=0,timer;
async function get(path){const r=await fetch(API+path);if(!r.ok)throw Error(r.status);return r.json()}
async function search(){
  const id=++run,q=$('q').value.trim();
  $('title').textContent=onlyPack?'Mod Paketim':TITLES[tab];
  $('nav').innerHTML=Object.entries(TABS).map(([k,v])=>`<button data-tab="${k}" class="${k==tab?'on':''}">${v}</button>`).join('');
  $('cats').innerHTML=tab=='bedrock'||tab=='shader'?'':Object.entries(CATS).map(([k,v])=>`<button data-cat="${k}" class="${k==cat?'on':''}">${v}</button>`).join('');
  if(onlyPack){items=pack;return draw(pack.length+' mod')}
  if(tab=='bedrock'){
    items=LOCAL.filter(m=>m.e=='Bedrock'&&(m.n+m.a).toLowerCase().includes(q.toLowerCase()));
    return draw(items.length+' kayıtlı eklenti. <a class="btn" target="_blank" rel="noopener" href="https://www.curseforge.com/minecraft-bedrock/search?search='+encodeURIComponent(q)+'">CurseForge’da tümünü gör</a>');
  }
  $('grid').innerHTML='';$('info').textContent='Yükleniyor…';
  const f=[['project_type:'+(tab=='shader'?'shader':'mod')]];
  if(cat&&tab!='shader')f.push(['categories:'+cat]);
  if($('ver').value)f.push(['versions:'+$('ver').value]);
  if($('ld').value&&tab!='shader')f.push(['categories:'+$('ld').value]);
  try{
    const j=await get(`search?limit=24&offset=${page*24}&index=${$('sort').value}&query=${encodeURIComponent(q)}&facets=${encodeURIComponent(JSON.stringify(f))}`);
    if(id!=run)return;
    items=j.hits.map(h=>({id:h.project_id,n:h.title,d:h.description,a:h.author,dl:h.downloads.toLocaleString('tr'),img:h.icon_url,ban:h.featured_gallery||h.gallery?.[0]}));
    draw(j.total_hits.toLocaleString('tr')+' sonuç, Modrinth’ten canlı',Math.ceil(j.total_hits/24));
  }catch(e){if(id==run)$('info').textContent='Modrinth’e ulaşılamadı. İnternetini kontrol edip tekrar dene.'}
}
function draw(info,pages=0){
  $('info').innerHTML=info;
  $('grid').innerHTML=items.map((m,i)=>`<article><div class="ban" ${m.ban?`style="background-image:url('${esc(m.ban)}')"`:''}></div><div class="in">${m.img?`<img src="${esc(m.img)}" alt="" onerror="this.remove()">`:''}<h3>${esc(m.n)}</h3><p>${esc(m.d)}</p><small>${esc(m.a)} · ${esc(m.dl)} indirme</small><div class="r"><button data-open="${i}">Detaylar ve indir</button><button data-add="${i}">${pack.some(p=>p.n==m.n)?'Çıkar':'Pakete ekle'}</button></div></div></article>`).join('')||'<p>Sonuç yok. Aramayı veya filtreleri değiştir.</p>';
  $('pk').textContent=`Mod Paketim (${pack.length})`;
  $('page').textContent=pages?`Sayfa ${page+1} / ${pages}`:'';
  $('prev').hidden=!pages||!page;$('next').hidden=page+1>=pages;
}
async function detail(m){
  const d=$('dlg'),close='<button data-close>Kapat</button>';
  const site=m.id?'https://modrinth.com/project/'+m.id:(m.e=='Bedrock'?'https://www.curseforge.com/minecraft-bedrock/search?search=':'https://modrinth.com/mods?q=')+encodeURIComponent(m.n);
  const head=`${close}<h2>${esc(m.n)}</h2><p>${esc(m.d)}</p><a class="btn" target="_blank" rel="noopener" href="${site}">Kaynak sayfayı aç</a>`;
  d.innerHTML=head;d.showModal();if(!m.id)return;
  try{
    const [p,v]=await Promise.all([get('project/'+m.id),get('project/'+m.id+'/version')]);
    const text=p.body.replace(/<[^>]+>|!\[[^\]]*\]\([^)]*\)/g,'').replace(/\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/^#+ |\*\*/gm,'').trim();
    d.innerHTML=head+'<h3>İndir</h3>'+v.slice(0,8).map(x=>{const file=x.files.find(f=>f.primary)||x.files[0];return`<p><a class="btn" href="${esc(file.url)}">${esc(x.version_number)}</a> ${esc(x.game_versions.slice(-3).join(', '))} (${esc(x.loaders.join(', '))})</p>`}).join('')+p.gallery.slice(0,3).map(g=>`<img src="${esc(g.url)}" alt="">`).join('')+`<pre>${esc(text)}</pre>`+close;
  }catch(e){d.innerHTML=head+'<p>Detaylar yüklenemedi. Kaynak sayfayı açmayı dene.</p>'}
}
document.onclick=e=>{
  const t=e.target.closest('button');if(!t)return;const s=t.dataset;
  if('close'in s)return $('dlg').close();
  if(s.open)return detail(items[s.open]);
  if(s.add){const m=items[s.add];pack=pack.some(p=>p.n==m.n)?pack.filter(p=>p.n!=m.n):[...pack,m];try{localStorage.nfpack=JSON.stringify(pack)}catch(x){}}
  else if(s.tab){tab=s.tab;cat='';page=0;onlyPack=false}
  else if('cat'in s){cat=s.cat;page=0;onlyPack=false}
  else if(t.id=='pk'){onlyPack=!onlyPack;page=0}
  else if(t.id=='next')page++;else if(t.id=='prev')page--;
  else if(t.id=='th')return document.documentElement.classList.toggle('light');
  else return;
  search();
};
const reset=()=>{page=0;onlyPack=false;search()};
$('q').oninput=()=>{clearTimeout(timer);timer=setTimeout(reset,350)};
$('ver').onchange=$('ld').onchange=$('sort').onchange=reset;
search();
