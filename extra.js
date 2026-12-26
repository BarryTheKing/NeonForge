(()=>{
const q=s=>document.querySelector(s);
const dlg=html=>{const d=document.createElement('dialog');d.innerHTML='<form method="dialog"><button>✕</button></form>'+html;document.body.append(d);return d};

q('#th').insertAdjacentHTML('beforebegin','<input id="hq" placeholder="Mod, shader veya yapımcı ara.."><button id="lang">🌐 TR</button>');
q('header').insertAdjacentHTML('beforeend','<button class="studio on">Mod & Eklenti Stüdyosu</button>');
q('#hq').oninput=e=>{q('#q').value=e.target.value;q('#q').dispatchEvent(new Event('input'))};
const root=document.documentElement,icon=()=>q('#th').textContent=root.classList.contains('light')?'🌙':'☀️';
try{if(localStorage.nftheme=='dark')root.classList.remove('light')}catch(e){}
icon();q('#th').addEventListener('click',()=>setTimeout(()=>{icon();try{localStorage.nftheme=root.classList.contains('light')?'light':'dark'}catch(e){}}));

q('main').insertAdjacentHTML('afterbegin','<section id="hero"><div><small>236+ gerçek Java ve Bedrock modu tek merkezde</small><h2>Efsanevi Minecraft modlarını anında keşfet ve indir.</h2><p>Sürüm ve yükleyiciye göre filtrele.</p></div><div id="slide"></div></section>');
let n=0;const feat=LOCAL.filter(m=>m.img).slice(0,6);
const slide=step=>{n=(n+step+feat.length)%feat.length;const m=feat[n];q('#slide').innerHTML=`<small>${n+1} / ${feat.length}</small><img src="${esc(m.img)}" alt=""><h3>${esc(m.n)}</h3><p>${esc(m.d)}</p><div class="f"><button data-s="-1" aria-label="Önceki">‹</button><button data-s="1" aria-label="Sonraki">›</button></div>`};
slide(0);q('#slide').onclick=e=>{if(e.target.dataset.s)slide(+e.target.dataset.s)};

q('main').insertAdjacentHTML('afterend','<section id="cta"><div><h2>Kendi modunu veya eklentini yaptın mı?</h2><p>Stüdyo ile sıfırdan kendi eklentini oluştur.</p></div><button class="studio on">Sıfırdan Oluştur</button></section><footer><div><h3>NeonForge</h3><small>Minecraft Java ve Bedrock gerçek mod keşif platformu. © 2026 NeonForge</small></div><nav><button data-tab="java">Java Modları</button><button data-tab="bedrock">Bedrock Eklentileri</button><button data-tab="shader">Gölgelendiriciler</button><button class="ai">AI Mod Asistanı</button><button class="studio">Mod & Eklenti Stüdyosu</button></nav></footer>');

const studio=dlg('<h2>Mod & Eklenti Stüdyosu</h2><p>Bedrock için bir silah oluştur ve .mcaddon olarak indir.</p><div class="col"><input id="sn" value="Neon Kılıç" aria-label="Eşya adı"><label>Hasar <input id="sd" type="number" value="11"></label><label>Dayanıklılık <input id="su" type="number" value="1800"></label><label>Renk <input id="sc" type="color" value="#00f0ff"></label><button type="button" id="make" class="on">Dosya Olarak İndir</button><p id="sm"></p></div>');
q('#make').onclick=async()=>{
 if(!window.JSZip)return q('#sm').textContent='Paketleyici yüklenemedi. İnternetini kontrol et.';
 const name=q('#sn').value.trim()||'Neon Kılıç',id=name.toLowerCase().replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'_')||'esya',key='neonforge_'+id;
 const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');
 x.fillStyle=q('#sc').value;for(let i=0;i<10;i++)x.fillRect(5+i,9-i,2,2);x.fillStyle='#795548';for(let i=0;i<4;i++)x.fillRect(1+i,13-i,2,2);x.fillRect(3,9,2,2);x.fillRect(5,11,2,2);
 const rp=crypto.randomUUID(),man=(uuid,type,dep)=>JSON.stringify({format_version:2,header:{name,description:'NeonForge Stüdyo',uuid,version:[1,0,0],min_engine_version:[1,21,50]},modules:[{type,uuid:crypto.randomUUID(),version:[1,0,0]}],...dep},null,2);
 const z=new JSZip();
 z.file('behavior_pack/manifest.json',man(crypto.randomUUID(),'data',{dependencies:[{uuid:rp,version:[1,0,0]}]}));
 z.file('resource_pack/manifest.json',man(rp,'resources'));
 z.file(`behavior_pack/items/${id}.json`,JSON.stringify({format_version:'1.21.50','minecraft:item':{description:{identifier:'neonforge:'+id,menu_category:{category:'equipment'}},components:{'minecraft:icon':key,'minecraft:display_name':{value:name},'minecraft:damage':Math.max(0,parseInt(q('#sd').value)||0),'minecraft:durability':{max_durability:Math.max(1,parseInt(q('#su').value)||1)},'minecraft:max_stack_size':1,'minecraft:hand_equipped':true}}},null,2));
 z.file('resource_pack/textures/item_texture.json',JSON.stringify({resource_pack_name:'neonforge',texture_name:'atlas.items',texture_data:{[key]:{textures:'textures/items/'+id}}}));
 z.file(`resource_pack/textures/items/${id}.png`,c.toDataURL().split(',')[1],{base64:true});
 const a=document.createElement('a');a.href=URL.createObjectURL(await z.generateAsync({type:'blob'}));a.download=id+'.mcaddon';a.click();
 q('#sm').textContent='İndirildi: '+a.download;
};

const ANS={'FPS artıran modlar':'Fabric: Sodium, Lithium, FerriteCore, Entity Culling, ImmediatelyFast. Forge/NeoForge: Embeddium, FerriteCore, Entity Culling.','Bedrock eklentisi kurulumu':'.mcaddon veya .mcpack dosyasına dokun, Minecraft içe aktarır. Sonra dünya ayarlarında paketleri etkinleştir. Bazı eklentiler Beta APIs ister.','Shader kurulumu':'Fabric ile Sodium ve Iris kur. Shader .zip dosyasını shaderpacks klasörüne koy.','Oyun çöküyor':'logs/latest.log dosyasına bak. Modların sürümü ve yükleyicisi aynı olmalı. Modların yarısını çıkarıp sorunlu olanı bul.'};
const ai=dlg('<h2>Mod Kurulum Asistanı</h2><p>Hazır cevaplar verir. Bir konu seç:</p><div class="f">'+Object.keys(ANS).map(k=>`<button type="button">${k}</button>`).join('')+'</div><p id="ans"></p>');
ai.querySelector('.f').onclick=e=>{if(ANS[e.target.textContent]||e.target.dataset.k){e.target.dataset.k??=e.target.textContent;q('#ans').textContent=ANS[e.target.dataset.k]}};
document.addEventListener('click',e=>{const t=e.target.closest('.studio,.ai');if(t)(t.matches('.ai')?ai:studio).showModal()});

const EN={'Keşfet':'Discover','AI Asistan':'AI Assistant','Mod & Eklenti Stüdyosu':'Mod & Add-on Studio','Gerçek Minecraft Mod Kataloğu':'Real Minecraft Mod Catalog','Java Edition Modları':'Java Edition Mods','Bedrock Eklentileri':'Bedrock Add-ons','Gölgelendirici Paketleri':'Shader Packs','Gölgelendiriciler':'Shaders','Java Modları':'Java Mods','Tümü':'All','Teknoloji':'Technology','Büyü':'Magic','Biyomlar & Dünya':'Biomes & World','Yaratıklar':'Mobs','Araçlar':'Vehicles','Silah & Zırh':'Weapons & Armor','Optimizasyon':'Optimization','Harita & Arayüz':'Map & UI','Tüm Sürümler':'All Versions','Tüm Yükleyiciler':'All Loaders','En Çok İndirilen':'Most Downloaded','En Popüler':'Most Popular','En Yeni':'Newest','Detaylar ve indir':'Details & download','Pakete ekle':'Add to pack','Çıkar':'Remove','‹ Önceki':'‹ Previous','Sonraki ›':'Next ›','236+ gerçek Java ve Bedrock modu tek merkezde':'236+ Java and Bedrock mods in one place','Efsanevi Minecraft modlarını anında keşfet ve indir.':'Discover and download legendary Minecraft mods.','Sürüm ve yükleyiciye göre filtrele.':'Filter by version and loader.','Kendi modunu veya eklentini yaptın mı?':'Made your own mod or add-on?','Stüdyo ile sıfırdan kendi eklentini oluştur.':'Create your own add-on in the Studio.','Sıfırdan Oluştur':'Create from scratch','AI Mod Asistanı':'AI Mod Assistant','Minecraft Java ve Bedrock gerçek mod keşif platformu. © 2026 NeonForge':'Minecraft Java and Bedrock mod discovery. © 2026 NeonForge','Mod, shader veya yapımcı ara..':'Search mods, shaders or creators..','Mod, shader veya yapımcı ara...':'Search mods, shaders or creators...'};
let en=false;try{en=localStorage.nflang=='en'}catch(e){}
function paint(){
 q('#lang').textContent=en?'🌐 EN':'🌐 TR';root.lang=en?'en':'tr';
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let t;
 while(t=w.nextNode()){if(t._tr===undefined&&EN[t.nodeValue])t._tr=t.nodeValue;if(t._tr)t.nodeValue=en?EN[t._tr]:t._tr}
 document.querySelectorAll('[placeholder]').forEach(i=>{i.dataset.tr??=i.placeholder;i.placeholder=en&&EN[i.dataset.tr]||i.dataset.tr});
}
function sync(){
 if(!q('#nav .ai'))q('#nav').insertAdjacentHTML('beforeend','<button class="ai">AI Asistan</button>');
 q('#hero').hidden=!q('#nav [data-tab="all"].on');paint();
}
q('#lang').onclick=()=>{en=!en;try{localStorage.nflang=en?'en':'tr'}catch(e){}paint()};
const mo=new MutationObserver(()=>{mo.disconnect();sync();watch()}),watch=()=>mo.observe(document.body,{childList:true,subtree:true});
sync();watch();
})();
