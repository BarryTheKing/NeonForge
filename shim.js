// AI Studio sunucusunun yerini tutar: Modrinth ve Gemini doğrudan tarayıcıdan çağrılır.
(()=>{
const real=window.fetch.bind(window),M='https://api.modrinth.com/v2/';
const json=(d,status=200)=>new Response(JSON.stringify(d),{status,headers:{'Content-Type':'application/json'}});
const get=async u=>{const r=await real(M+u);if(!r.ok)throw Error(r.status);return r.json()};
const CATS={technology:['Teknoloji','tech','ice'],magic:['Büyü','magic','violet'],worldgen:['Biyomlar & Dünya','biome','emerald'],mobs:['Yaratıklar & Korku','horror','crimson'],transportation:['Araçlar & Uçaklar','vehicle','amber'],equipment:['Silah & Zırh','weapon','crimson'],optimization:['Optimizasyon & FPS','tech','ice'],utility:['Harita & Arayüz','tech','ice']};
function mod(h){
  const shader=h.project_type=='shader',c=shader?['Shaders','biome','amber']:CATS[h.categories.find(x=>CATS[x])]||CATS.utility;
  const loaders=Object.entries({forge:'Forge',fabric:'Fabric',neoforge:'NeoForge',quilt:'Quilt'}).filter(([k])=>h.categories.includes(k)).map(x=>x[1]);
  if(!loaders.length)loaders.push('Fabric');
  const groups=[['Java 1.21+',/^(1\.21|2\d\.)/],['Java 1.20.1',/^1\.20\.1$/],['Java 1.19.2',/^1\.19\.2$/],['Java 1.16.5',/^1\.16\.5$/]].filter(([,r])=>h.versions.some(v=>r.test(v))).map(x=>x[0]);
  const date=h.date_modified.slice(0,10),version=h.versions.at(-1)||'-';
  return{id:'mr-'+h.project_id,title:h.title,slug:h.slug,summary:h.description,description:h.description,platform:'Java',category:c[0],loaders,supportedVersionGroups:groups,
  versions:[{version,mcVersions:groups,loader:loaders.join(' / '),fileName:h.slug+(shader?'.zip':'.jar'),fileFormat:shader?'.zip':'.jar',sizeMB:1,releaseDate:date}],
  authorName:h.author,authorId:'mr-'+h.author,authorVerified:false,downloads:h.downloads,baseRating:4.5,featured:false,createdAt:h.date_created.slice(0,10),updatedAt:date,
  coverTheme:c[2],coverMotif:c[1],iconUrl:h.icon_url||undefined,bannerUrl:h.featured_gallery||h.gallery?.[0]||undefined,externalUrl:`https://modrinth.com/${h.project_type}/${h.slug}`,source:'modrinth',modrinthProjectId:h.project_id,tags:[c[0],...loaders.slice(0,2)],highlights:[],reviews:[]};
}
async function list(){
  const q=(t,n)=>get(`search?limit=${n}&index=downloads&facets=${encodeURIComponent(`[["project_type:${t}"]]`)}`);
  try{const[a,b]=await Promise.all([q('mod',100),q('shader',24)]);return json({live:true,mods:[...a.hits,...b.hits].map(mod)})}catch(e){return json({live:false,mods:[]})}
}
async function download(id){
  try{const v=(await get(`project/${id}/version`))[0],f=v.files.find(x=>x.primary)||v.files[0];
  return json({downloadUrl:f.url,version:v.version_number,fileName:f.filename,sizeMB:+(f.size/1048576).toFixed(2)})}catch(e){return json({},502)}
}
async function assistant({message,history=[],lang}){
  let key='';try{key=localStorage.nfGeminiKey||''}catch(e){}
  if(!key)key=(prompt(lang=='en'?'Your Gemini API key (stored only in this browser):':'Gemini API anahtarın (yalnızca bu tarayıcıda saklanır):')||'').trim();
  if(!key)return json({error:lang=='en'?'The assistant needs a Gemini API key.':'Yapay zeka asistanı için Gemini API anahtarı gerekiyor.'},401);
  const call=async(path,body)=>{const r=await real('https://generativelanguage.googleapis.com/v1beta/'+path,{method:body?'POST':'GET',headers:{'x-goog-api-key':key,'Content-Type':'application/json'},body:body&&JSON.stringify(body)}),j=await r.json();if(!r.ok){if([400,401,403].includes(r.status))try{delete localStorage.nfGeminiKey}catch(e){}throw Error(j.error?.message||r.status)}return j};
  try{
    const m=(await call('models?pageSize=200')).models.filter(x=>/gemini-[\d.]+-flash$/.test(x.name)).sort((a,b)=>b.name.localeCompare(a.name,'en',{numeric:true}))[0];
    if(!m)throw Error('Model bulunamadı');
    const j=await call(m.name+':generateContent',{systemInstruction:{parts:[{text:'NeonForge Minecraft mod asistanısın. Kısa cevap ver. Dil: '+(lang=='en'?'English':'Türkçe')}]},
      contents:[...history.filter(h=>h.content&&h.content!=message).slice(-8).map(h=>({role:h.role=='assistant'?'model':'user',parts:[{text:h.content}]})),{role:'user',parts:[{text:message}]}]});
    try{localStorage.nfGeminiKey=key}catch(e){}
    return json({reply:j.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('')});
  }catch(e){return json({error:'Gemini: '+e.message},502)}
}
window.fetch=(input,opt)=>{
  const u=typeof input=='string'?input:'';
  if(u.startsWith('/api/mods/modrinth')){const d=u.match(/modrinth\/([^/?]+)\/download/);return d?download(d[1]):list()}
  if(u=='/api/assistant')return assistant(JSON.parse(opt.body));
  return real(input,opt);
};
})();
