// Vanillistic UI: düz renkler, köşeli "bloklu" düğmeler. Açık ve koyu modda çalışır.
(()=>{
const V='html.vanillistic';
const css=`
@import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Nunito:wght@600;700;800&display=swap');
${V}{--bg:#eef3ff;--card:#fff;--line:#d5dff2;--ink:#14213d;--blue:#3b5bdb;--dk:#2a429f}
${V}.dark{--bg:#10152a;--card:#1a2140;--line:#2d3763;--ink:#eef3ff;--blue:#5573f0;--dk:#32479e}
${V} body{background:var(--bg)!important;color:var(--ink)!important;font-family:Nunito,sans-serif}
${V} canvas[aria-hidden],${V} .fixed.pointer-events-none[aria-hidden]{display:none!important}
${V} h1,${V} h2,${V} h3,${V} button{font-family:Fredoka,sans-serif!important}
${V} header{background:var(--card)!important;border-bottom:4px solid var(--line)!important}
${V} [class*="rounded"]{border-radius:2px!important}
${V} [class*="rounded-2xl"],${V} [class*="rounded-3xl"]{box-shadow:0 5px 0 var(--line)!important}
${V} input,${V} select,${V} textarea{background:var(--card)!important;color:var(--ink)!important;border:2px solid var(--line)!important}
${V} button[class*="border"]{box-shadow:0 4px 0 var(--line)}
${V} button[class*="gradient"],${V} a[class*="gradient"]{background:var(--blue)!important;color:#fff!important;box-shadow:0 5px 0 var(--dk)!important}
${V} button[class*="gradient"] *{color:#fff!important}
${V} header button[class*="gradient"]{background:#ffc93c!important;color:#3a2a00!important;box-shadow:0 5px 0 #d9a414!important}
${V} header button[class*="gradient"] *{color:#3a2a00!important}
${V} button:active{transform:translateY(3px);box-shadow:none!important}
${V} #root>div{background:var(--bg)!important}
${V}.dark [class*="rounded-2xl"],${V}.dark [class*="rounded-3xl"]{background-color:var(--card)!important}
${V}.dark{--bg:#121a3a;--card:#1e2852}
${V}.dark body{background:#121a3a radial-gradient(circle,#ffffff38 1.6px,transparent 2.2px) 0 0/173px 98px fixed!important}
${V}.dark body::before{content:"";position:fixed;inset:0;pointer-events:none;background:radial-gradient(circle,#ffffff24 1.4px,transparent 2px) 67px 41px/173px 131px}
${V}.dark #root>div{background:transparent!important}
#vui{position:fixed;left:14px;bottom:14px;z-index:60;padding:10px 14px;font:600 14px Fredoka,sans-serif;background:#3b5bdb;color:#fff;border:0;box-shadow:0 4px 0 #2a429f;cursor:pointer}`;
const root=document.documentElement;
let on=false;try{on=localStorage.nfVanilla=='1'}catch(e){}
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
const b=document.createElement('button');b.id='vui';
const paint=()=>{root.classList.toggle('vanillistic',on);b.textContent=on?'Vanillistic UI ✓':'Vanillistic UI';b.setAttribute('aria-pressed',on)};
b.onclick=()=>{on=!on;try{localStorage.nfVanilla=on?'1':'0'}catch(e){}paint()};
addEventListener('DOMContentLoaded',()=>{document.body.append(b);paint()});
// React html sınıfını değiştirirse temayı koru.
new MutationObserver(()=>{if(on&&!root.classList.contains('vanillistic'))root.classList.add('vanillistic')}).observe(root,{attributes:true,attributeFilter:['class']});
})();
