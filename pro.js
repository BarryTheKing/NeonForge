(()=>{
const $$=s=>document.querySelector(s),get_=(k,d)=>{try{return JSON.parse(localStorage[k])??d}catch(e){return d}},put=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch(e){}};
const modal=(cls,html)=>{const d=document.createElement('dialog');d.className=cls;d.innerHTML='<form method="dialog"><button aria-label="Kapat">✕</button></form>'+html;document.body.append(d);return d};
let favs=get_('nffav',[]),cmp=[];
const fav=n=>{favs=favs.includes(n)?favs.filter(x=>x!=n):[...favs,n];put('nffav',favs)};

document.body.insertAdjacentHTML('afterbegin','<div id="bar"></div>');
const onScroll=()=>{const h=document.documentElement;$$('#bar').style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight||1)*100)+'%'};
addEventListener('scroll',onScroll,{passive:true});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');io.unobserve(e.target)}}));

const oldDraw=draw;
draw=(...a)=>{oldDraw(...a);document.querySelectorAll('#grid article').forEach((el,i)=>{const n=items[i].n;el.querySelector('.r').insertAdjacentHTML('beforeend',`<button data-fav="${i}" aria-label="Favori">${favs.includes(n)?'♥':'♡'}</button><button data-cmp="${i}" class="${cmp.some(m=>m.n==n)?'on':''}">Karşılaştır</button>`);el.classList.add('rise');io.observe(el)});onScroll()};
const oldDetail=detail;
detail=async m=>{if(!m.id&&m.e!='Bedrock'){try{const j=await get('search?limit=5&query='+encodeURIComponent(m.n));const h=j.hits.find(h=>h.title.toLowerCase()==m.n.toLowerCase());if(h)m={...m,id:h.project_id}}catch(e){}}return oldDetail(m)};

const feat=LOCAL.filter(m=>m.img).slice(0,6);let n=0;
function slide(k){n=(k+feat.length)%feat.length;const m=feat[n];$$('#slide').innerHTML=`<small>Öne Çıkan ${n+1} / ${feat.length}</small><img src="${esc(m.img)}" alt=""><h3>${esc(m.n)}</h3><small>${esc(m.c)} · ${esc(m.dl)} indirme</small><p>${esc(m.d)}</p><div class="f"><button data-h="prev" aria-label="Önceki">‹</button><button data-h="next" aria-label="Sonraki">›</button><button data-h="fav" aria-label="Favori">${favs.includes(m.n)?'♥':'♡'}</button><button data-h="open" class="on">İndir / İncele</button></div><div class="dots">${feat.map((_,i)=>`<i class="${i==n?'on':''}"></i>`).join('')}</div>`}
$$('#slide').onclick=e=>{const h=e.target.dataset.h;if(h=='prev')slide(n-1);if(h=='next')slide(n+1);if(h=='fav'){fav(feat[n].n);slide(n);search()}if(h=='open')detail(feat[n])};
slide(0);setInterval(()=>{if(!document.hidden&&!$$('#slide').matches(':hover,:focus-within'))slide(n+1)},6000);
$$('#hero>div').insertAdjacentHTML('beforeend','<form class="f" id="hs"><input placeholder="Sodium, Create, shader..." aria-label="Ara"><button class="on">Ara</button></form>');
$$('#hs').onsubmit=e=>{e.preventDefault();$$('#q').value=e.target[0].value;reset();$$('#title').scrollIntoView({behavior:'smooth'})};
$$('#info').insertAdjacentHTML('afterend','<button id="ref">↻ Modrinth Yenile</button>');$$('#ref').onclick=()=>search();

const drawer=modal('drawer','<h2>Mod Paketi Oluşturucu</h2><div id="pl"></div><div class="f"><button type="button" data-x="json" class="on">.JSON Dışa Aktar</button><button type="button" data-x="txt">.TXT Dışa Aktar</button></div>');
const list=()=>{$$('#pl').innerHTML=pack.map((m,i)=>`<p>${esc(m.n)} <button type="button" data-rm="${i}">Çıkar</button></p>`).join('')||'<p>Mod paketin henüz boş. Bir karttaki “Pakete ekle” düğmesine bas.</p>';drawer.querySelectorAll('[data-x]').forEach(b=>b.disabled=!pack.length)};
drawer.onclick=e=>{const s=e.target.dataset;if(s.rm){pack=pack.filter((_,i)=>i!=s.rm);put('nfpack',pack);list();search()}if(s.x){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s.x=='json'?JSON.stringify(pack.map(m=>({ad:m.n,yapimci:m.a,modrinth:m.id||null})),null,2):pack.map(m=>m.n).join('\n')]));a.download='neonforge-paket.'+s.x;a.click()}};
const cm=modal('', '<h2>Karşılaştırma</h2><div id="cm"></div>');

const acc=modal('','<h2 id="at">Hesap</h2><p id="who"></p><form id="af" class="col"><input id="an" placeholder="Görünen ad (kayıt için)"><label>Avatar rengi <input id="ac" type="color" value="#00f0ff"></label><input id="ae" type="email" placeholder="E-posta" required><input id="ap" type="password" placeholder="Şifre (en az 6)" minlength="6" required><button value="in" class="on">Giriş Yap</button><button value="up">Kayıt Ol</button><button type="button" id="demo">Demo Hesap (Eren Kaya)</button></form><button id="out">Çıkış Yap</button><p id="am"></p><small>Hesaplar yalnızca bu cihazda saklanır. Gerçek bir şifreni kullanma.</small>');
$$('header').insertAdjacentHTML('beforeend','<button id="me"></button><button id="menu" aria-label="Menü">☰</button>');
let user=get_('nfuser',null);
function who(){$$('#me').textContent=user?user.name:'Giriş Yap';$$('#me').style.borderColor=user?user.color:'';$$('#who').textContent=user?user.name+' olarak giriş yaptın.':'';$$('#af').hidden=!!user;$$('#out').hidden=!user}
const login=u=>{user=u;put('nfuser',u);$$('#am').textContent='';who()};
const hash=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].join('.');
$$('#af').onsubmit=async e=>{e.preventDefault();const mail=$$('#ae').value.trim().toLowerCase(),h=await hash(mail+$$('#ap').value),all=get_('nfaccs',{});
if(e.submitter.value=='up'){const name=$$('#an').value.trim();if(!name)return $$('#am').textContent='Görünen ad yaz.';if(all[mail])return $$('#am').textContent='Bu e-posta kayıtlı. Giriş yap.';all[mail]={name,color:$$('#ac').value,h};put('nfaccs',all)}
else if(all[mail]?.h!==h)return $$('#am').textContent='E-posta veya şifre yanlış.';
login({name:all[mail].name,color:all[mail].color});e.target.reset()};
$$('#demo').onclick=()=>login({name:'Eren Kaya',color:'#00ff88'});$$('#out').onclick=()=>login(null);
$$('#me').onclick=()=>acc.showModal();who();
$$('#menu').onclick=()=>$$('#nav').classList.toggle('open');

const ai=[...document.querySelectorAll('dialog')].find(d=>d.textContent.includes('Kurulum Asistanı'));
ai.insertAdjacentHTML('beforeend','<h3>Yapay zekaya sor (Gemini)</h3><div class="col"><input id="key" type="password" placeholder="Kendi Gemini API anahtarın"><textarea id="ask" rows="3" placeholder="Sorunu yaz..."></textarea><button type="button" id="send" class="on">Gönder</button><pre id="out2"></pre><small>Anahtar yalnızca bu tarayıcıda saklanır ve Google’a gönderilir.</small></div>');
$$('#key').value=get_('nfkey','');
$$('#send').onclick=async()=>{const key=$$('#key').value.trim(),text=$$('#ask').value.trim(),o=$$('#out2'),b=$$('#send');if(!key||!text)return o.textContent='Anahtarını ve sorunu yaz.';put('nfkey',key);b.disabled=true;o.textContent='Düşünüyor…';
try{const base='https://generativelanguage.googleapis.com/v1beta/',h={'x-goog-api-key':key,'Content-Type':'application/json'};
const call=async(u,opt)=>{const r=await fetch(base+u,{headers:h,...opt}),j=await r.json();if(!r.ok)throw Error(j.error?.message||r.status);return j};
const ms=(await call('models?pageSize=200')).models.filter(m=>m.supportedGenerationMethods.includes('generateContent')&&/gemini-[\d.]+-flash$/.test(m.name)).sort((a,b)=>b.name.localeCompare(a.name,'en',{numeric:true}));
if(!ms.length)throw Error('Uygun model bulunamadı');
const j=await call(ms[0].name+':generateContent',{method:'POST',body:JSON.stringify({systemInstruction:{parts:[{text:'Minecraft mod kurulum asistanısın. Kısa ve Türkçe cevap ver.'}]},contents:[{parts:[{text}]}]})});
o.textContent=j.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('')||'Boş cevap geldi.'}catch(e){o.textContent='Hata: '+e.message}b.disabled=false};

document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const s=t.dataset;
if(t.id=='pk'){e.stopPropagation();list();drawer.showModal()}
if(s.fav){fav(items[s.fav].n);search()}
if(s.cmp){const m=items[s.cmp];cmp=cmp.some(x=>x.n==m.n)?cmp.filter(x=>x.n!=m.n):[...cmp,m].slice(-2);t.classList.toggle('on');document.querySelectorAll('[data-cmp]').forEach(b=>b.classList.toggle('on',cmp.some(x=>x.n==items[b.dataset.cmp].n)));
if(cmp.length==2){$$('#cm').innerHTML='<div class="two">'+cmp.map(m=>`<div><h3>${esc(m.n)}</h3><p>${esc(m.d)}</p><small>${esc(m.a)} · ${esc(m.dl)} indirme</small></div>`).join('')+'</div>';cm.showModal()}}},true);
search();
})();
