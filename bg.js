(()=>{const c=document.getElementById('bg'),x=c.getContext('2d'),W=289,H=152;c.width=W;c.height=H;
const R=(col,a,b,w,h)=>{x.fillStyle=col;x.fillRect(a|0,b|0,w,h)};
function cloud(a,b){R('#fff',a,b+4,42,6);R('#fff',a+8,b,20,4);R('#e3f4ff',a+4,b+10,34,3)}
function tree(a,b,l,d){R('#8d6e63',a+9,b+9,4,22);R(l,a,b,22,11);R(l,a+4,b-5,14,5);R(d,a+14,b+7,8,4)}
function hill(col,top,base,amp,step){for(let i=0;i<W;i+=3){const y=base+Math.round(Math.sin(i/step)*amp);R(top,i,y,3,3);R(col,i,y+3,3,H-y)}}
function draw(t){
 ['#8ed5ff','#a2dcff','#b8e5ff','#ccefff','#dcf5ff'].forEach((col,i)=>R(col,0,i*25,W,i<4?25:52));
 [[20,14],[120,38],[215,8],[75,66],[250,54]].forEach(([a,b],i)=>cloud((a+t*(.002+i%3*.001))%(W+50)-45,b));
 const f=Math.sin(t/900)*2;R('#7ee8a2',205,36+f,34,5);R('#a1887f',208,41+f,28,5);R('#8d6e63',214,46+f,16,4);
 R('#7fd4f7',225,50+f,3,75);for(let y=(t/45)%9;y<72;y+=9)R('#fff',226,50+y+f,1,4);
 hill('#a5f0d1','#c5fadf',113,7,34);
 tree(12,95,'#f472b6','#e75a9c');tree(262,98,'#56d68b','#3fb873');tree(180,106,'#f8a5cd','#f472b6');
 hill('#62dba0','#7ee8a2',130,4,19);
 for(let i=4;i<W;i+=11)R('#39b978',i,127+Math.sin(i/19)*4,1,4);
 R('#4fc3f7',0,142,W,10);for(let i=0;i<W;i+=23)R('#fff',(i+t/90)%W,145+i%3*2,6,1);
 for(let i=0;i<22;i++)if((t/400+i)%4<3)R(['#fff','#ffe98a','#ffb3d9'][i%3],(i*67)%W,(i*41+t/120)%125,2,2);
}
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;let last=-99;
function loop(t){if(t-last>60){draw(t);last=t}if(!still)requestAnimationFrame(loop)}
draw(0);if(!still)requestAnimationFrame(loop)})();
