{
const $=i=>document.getElementById(i),A='assets/',LIVE='https://sefer-bematana.co.il/create?fresh=1';
const arrow='<svg class="ar" viewBox="0 0 27 18" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M25 9H3M10 2 3 9l7 7"/></svg>';
const tri='<svg viewBox="0 0 14 16" aria-hidden="true"><path d="M1 1v14l12-7z"/></svg>';
const playDot='<svg class="pl" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#e8722a"/><path d="M9.5 7v10l8-5z" fill="#fffbf5"/></svg>';
const chipPlay='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#5a2e2b"/><path d="M9.5 7v10l8-5z" fill="#efd3c8"/></svg>';
const hs=[6,12,20,9,16,28,14,22,28,18,24,12,19,8,14,6];
const wave=`<svg class="wv" viewBox="0 0 93 28" fill="currentColor" aria-hidden="true">${hs.map((h,i)=>`<rect x="${i*6}" y="${14-h/2}" width="3" height="${h}" rx="1.5"/>`).join('')}</svg>`;

const ring='<svg class="ring" aria-hidden="true"><rect/><rect/></svg>',root=document.documentElement;
const vidOf=n=>`<video src="${A}v/${n}.mp4" poster="${A}v/${n}.webp" muted loop playsinline preload="metadata"></video>`;
const phone=matchMedia('(max-width:680px)');
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||root.classList.contains('a-still');
const seen=(el,on,off,m='0px')=>new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?on():off&&off()),{rootMargin:m}).observe(el);
// every customer video plays by itself, silently, only while it is on screen
const vio=new IntersectionObserver(es=>es.forEach(({target:v,isIntersecting:i})=>{v.dataset.in=i?1:'';i&&!calm()?v.play().catch(()=>{}):v.pause()}),{threshold:.15});
const watch=el=>el.querySelectorAll('video').forEach(v=>{v.muted=true;vio.observe(v)});
// checker stroke: always a whole number of squares, so nothing is cut at the corners
const fitRings=(r=document)=>r.querySelectorAll('.ring').forEach(s=>{const c=getComputedStyle(s),w=parseFloat(c.getPropertyValue('--w')),d=parseFloat(c.getPropertyValue('--d'))||10,W=s.clientWidth-w,H=s.clientHeight-w;if(W<=0)return;s.lastElementChild.setAttribute('pathLength',2*Math.max(4,Math.round((W+H)/d)))});
// thick checker frames: a full square in every corner and whole cells between them
const frames=new ResizeObserver(es=>es.forEach(({target:s})=>{const W=s.clientWidth,H=s.clientHeight,w=parseFloat(getComputedStyle(s).getPropertyValue('--w'));if(W<w*3||H<w*3)return;
 const odd=(L,k)=>{const n=2*Math.round((L/w-1)/2)+1,o=+s.dataset[k];return s.dataset[k]=o&&Math.abs(o-n)<=2?o:n},nx=odd(W-2*w,'x'),ny=odd(H-2*w,'y'),dx=(W-2*w)/nx,dy=(H-2*w)/ny,R=(x,y,a,b)=>`M${x.toFixed(2)} ${y.toFixed(2)}h${a.toFixed(2)}v${b.toFixed(2)}h${(-a).toFixed(2)}z`;
 let d='';for(const x of [0,W-w]){for(const y of [0,H-w])d+=R(x,y,w,w);for(let i=1;i<ny;i+=2)d+=R(x,w+i*dy,w,dy)}for(const y of [0,H-w])for(let i=1;i<nx;i+=2)d+=R(w+i*dx,y,dx,w);
 s.innerHTML=`<path d="${d}"/>`}));
document.querySelectorAll('.go').forEach(e=>e.insertAdjacentHTML('beforeend',arrow));
document.querySelectorAll('.play').forEach(e=>e.insertAdjacentHTML('afterbegin',playDot));

// covers: one book at a time drops behind the shelf and another pops up
const CV=[['tafrit','cake','יום הולדת לאמא'],['hazmana','glasses','יום נישואין'],['karibim','heart','הפתעה זוגית'],['sheleg','gift','מתנה לסבא'],['maslul','heart','ספר אהבה לזוג'],['perek','book','פרישה לגמלאות'],['maya','cake','יום הולדת לילדה'],['freddy','heart','ספר על הכלב'],['shira','gift','מתנה לילדה'],['after','book','צחוקים לחברים']];
const cover=([c,i,t])=>`<div class="bkc"><img src="${A}cover-${c}.webp" alt="כריכת ספר: ${t}"><span><img src="${A}ic_${i}.svg" alt="" width="23" height="23">${t}</span></div>`;
$('covers').innerHTML=CV.slice(0,6).map(c=>`<li><div class="w">${cover(c)}</div></li>`).join('');
{const ws=[...document.querySelectorAll('#covers .w')],q=CV.slice(6),now=CV.slice(0,6);let vis=0,busy=0;const order=[1,5,0,4,2,3];let n=0;
 const swap=async i=>{if(busy)return;busy=1;const w=ws[i],old=w.firstElementChild,nx=q.shift();q.push(now[i]);now[i]=nx;w.insertAdjacentHTML('beforeend',cover(nx));const nw=w.lastElementChild;
  await nw.firstElementChild.decode().catch(()=>{});
  const o={easing:'cubic-bezier(.45,0,.85,.4)',duration:420,fill:'forwards'};
  old.animate([{transform:'none'},{transform:'translateY(-14px) rotate(3deg)',offset:.3},{transform:'translateY(112%)'}],o);
  await nw.animate([{transform:'translateY(112%)'},{transform:'translateY(-18px) rotate(-3deg)',offset:.55},{transform:'translateY(3px) rotate(1.5deg) scale(1.02,.98)',offset:.8},{transform:'none'}],{duration:760,delay:260,easing:'cubic-bezier(.3,.7,.35,1)',fill:'backwards'}).finished;
  old.remove();busy=0};
 seen($('covers'),()=>vis=1,()=>vis=0);
 setInterval(()=>{if(!vis||document.hidden||calm())return;let i=order[n++%6];for(let k=0;k<6&&(!ws[i].offsetParent||ws[i].matches(':hover'));k++)i=order[n++%6];swap(i)},2800)}

$('occ').innerHTML=[['yomhuledet','יום הולדת','כל הסיפורים, השטויות והרגעים שהצטברו עם השנים. הפעם, במקום ברכה, ספר שלם.'],['haverim','בין חברים','הבדיחות שאף אחד אחר לא מבין, הטיולים והסיפורים שתמיד חוזרים אליהם.'],['nisuin','יום נישואין','מהפגישה הראשונה ועד לדברים הקטנים שרק אתם מכירים. כל מה שהופך אתכם לאתם.'],['yeladim','לילדים','עולם שלם של הרפתקאות, שבו הילד שלכם הוא הגיבור הראשי.'],['hatuna','חתונה','לפני שמתחילים פרק חדש, אפשר להיזכר בכל מה שהוביל אליו.'],['mishpaha','למשפחה','הסיפורים שגדלנו עליהם, האנשים שאנחנו אוהבים והזיכרונות שנרצה להעביר הלאה.'],['mehva','מחווה רומנטית','לכל זוג יש סיפור אהבה משלו. עכשיו אפשר גם לדפדף בו.'],['stam','סתם כי בא לכם','לפעמים מספיק לחשוב על מישהו ולרצות לעשות לו קצת טוב.']]
 .map(([i,t,p])=>`<li><a href="#price">${ring}<span class="il"><img src="${A}occ_${i}.svg" alt="">${ART.occ[i]}</span><div><h3>${t}</h3><p>${p}</p></div></a></li>`).join('');

// phone: no hover, so a different occasion lights up every few seconds
{const as=[...document.querySelectorAll('#occ a')];let i=-1,vis=0,hold=0;const lit=n=>{i=n;as.forEach((a,k)=>a.classList.toggle('on',k===n))};
 as.forEach((a,n)=>a.addEventListener('click',e=>{if(phone.matches){e.preventDefault();hold=Date.now()+9000;lit(n)}}));
 const arm=()=>lit(phone.matches?0:-1);arm();phone.addEventListener('change',arm);
 seen($('occ'),()=>vis=1,()=>vis=0);setInterval(()=>{if(phone.matches&&vis&&!document.hidden&&!calm()&&Date.now()>hold){let n;do n=Math.random()*as.length|0;while(n===i);lit(n)}},3400)}

$('steps').innerHTML=[['01','הכל מתחיל בסיפור שלכם','ספרו לנו על האדם שעבורו נוצר הספר, שתפו אותנו בזיכרונות, בפרטים קטנים ובתמונות שהופכים אותו למי שהוא.',145],['02','יוצרים את הספר שלכם יחד','אנחנו הופכים את הפרטים שלכם לספר שלם, עם עלילה, איורים וכריכה אישית. תוכלו לקרוא ולהתרשם ממנו לפני התשלום.',0],['03','מדפיסים, אורזים ושולחים','אנחנו מדפיסים את הספר באיכות גבוהה ושולחים אותו עד פתח הדלת, מוכן להעניק למישהו שאוהבים.',112]]
 .map(([n,t,p,y],i)=>`<button class="step s${i+1}" aria-pressed="false">${i?'':'<svg class="chk" aria-hidden="true"></svg>'}<span class="t"><b>${n}</b><strong>${t}</strong><span>${p}</span></span><span class="a"></span><span class="pic"><span style="top:${[145,0,124][i]}px">${ART.step[i]}</span></span></button>`).join('');
const steps=[...document.querySelectorAll('.step')],hov=matchMedia('(hover:hover)').matches;
const acts=new Map,setStep=(x,o)=>{if(!phone.matches&&o!==x.classList.contains('open'))acts.get(x)?.(o);x.classList.toggle('open',o);x.setAttribute('aria-pressed',o)},open=s=>phone.matches||steps.forEach(x=>setStep(x,x===s));
// phone: all three cards show their text. The one that reaches the middle of the screen swaps to its picture, and swaps back when the next one does
{const box=$('steps');let on=-1,tap=null;const show=n=>{on=n;steps.forEach((s,i)=>setStep(s,i===n))},pick=()=>{if(!phone.matches)return;if(tap!==null){if(Math.abs(scrollY-tap)<90)return;tap=null}const r=box.getBoundingClientRect(),p=(innerHeight*.5-r.top)/r.height*3-.2,q=p>on+.5?p-.06:p+.06,n=Math.min(2,Math.max(-1,Math.floor(q)));if(n!==on)show(n)};
 steps.forEach((s,i)=>s.addEventListener('click',()=>{if(phone.matches){tap=scrollY;show(on===i?-1:i)}}));
 addEventListener('scroll',pick,{passive:true});addEventListener('resize',pick);phone.addEventListener('change',()=>{show(-1);pick()});setTimeout(pick)}
steps.forEach(s=>{if(hov){s.onpointerenter=()=>open(s);s.onfocus=()=>s.matches(':focus-visible')&&open(s);s.onblur=()=>open()}else s.onclick=()=>phone.matches||open(s.classList.contains('open')?null:s)});
if(hov)$('steps').onpointerleave=()=>open();
steps.forEach(s=>{let g=s.querySelector('.pic svg');while([...g.children].filter(c=>c.tagName!=='defs').length<2)g=g.querySelector(':scope>g');
 const base=document.createElementNS('http://www.w3.org/2000/svg','g'),lead=[];for(const c of [...g.children]){if(c.tagName==='g'||c.tagName==='defs')break;lead.push(c)}
 if(lead.length){g.insertBefore(base,lead[0]);lead.forEach(c=>base.append(c))}
 [...g.children].filter(c=>c.tagName==='g').forEach((c,i)=>{c.classList.add('pc');c.style.setProperty('--i',i);c.style.setProperty('--r',(i%2?16:-16)+'deg')})});
// 02 edits a real page and 03 packs a real parcel: small timelines, running only while the card is open
{const NS='http://www.w3.org/2000/svg',cl=x=>x<0?0:x>1?1:x,io=x=>x<.5?4*x*x*x:1-(2-2*x)**3/2,out=x=>1-(1-x)**3,back=x=>1+2.4*(x-1)**3+1.4*(x-1)**2,at=(t,a,b,e=io)=>e(cl((t-a)/(b-a))),mk=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p&&p.append(e);return e},tf=(e,v)=>e.setAttribute('transform',v),wrap=(els,p=els[0].parentNode)=>{const g=mk('g',{});p.insertBefore(g,els[0]);g.append(...els);return g};
 const run=(s,T,delay,draw)=>{let id=0,t0=0;const f=n=>{t0||=n+delay;const t=(n-t0)/1000;draw(t<0?0:t%T,t<0);id=requestAnimationFrame(f)};draw(null);acts.set(s,o=>{cancelAnimationFrame(id);t0=0;if(o&&!calm())id=requestAnimationFrame(f);else if(calm())draw(null);else setTimeout(()=>s.classList.contains('open')||draw(null),260)})};
 // 02
 {const s=steps[1],$l=n=>s.querySelector(`[data-l="${n}"]`),spread=$l('spread'),copy=spread.cloneNode(true);
  // photo: the cursor drags the corner, the picture and its handles follow
  const ed=$l('illustration-edit'),ek=[...ed.children],pic=ek[1],dash=ek[2],hs=ek.slice(3,7),cur=ek[7],O=[30.6,220.6],H=[[30.6,220.6],[129.5,195.9],[48.1,289],[146.6,264.4]];dash.setAttribute('vector-effect','non-scaling-stroke');const picG=wrap([pic,dash]);
  // pencil: writes the caption under the picture, right to left
  const lines=[...spread.children].filter(e=>e.tagName==='path').filter(e=>/^M205\.87/.test(e.getAttribute('d'))),pen=wrap([$l('pencil-nib-anchor')]),L=[[134,206.9,358.5],[150,206.9,368.6]],cps=lines.map((e,i)=>{const c=mk('clipPath',{id:'wr'+i},spread),b=mk('rect',{x:L[i][0]-3,y:L[i][2]-6,width:80,height:12},c);e.setAttribute('clip-path',`url(#wr${i})`);return b});
  // lens: shows the page that is really under it, enlarged
  const mg=$l('magnify-copy'),lens=wrap([...mg.children]),lc=$l('lens-magnified-content'),C=[318.61,302.81];lc.innerHTML='';mk('rect',{x:280,y:265,width:78,height:78,fill:'#F7B27E'},lc);const big=mk('g',{},lc);copy.removeAttribute('data-l');big.append(copy);
  // covers: the cursor picks one, the panel, the tick and the size change with it
  const cc=[...$l('choose-cover').children],[,p1,p2,o1,o2,r1a,r1b,r1c,r2a,r2b,tick,cur2]=cc,cv1=wrap([o1]),cv2=wrap([o2]),off=mk('g',{transform:'translate(74.24 11.76)'});r2a.before(off);[r1a,r1b,r1c].forEach(e=>off.append(e.cloneNode(true)));const sel=wrap([r2a,r2b,tick]);
  const zoom=(e,x,y,k)=>tf(e,`translate(${x*(1-k)} ${y*(1-k)}) scale(${k})`);
  run(s,7,650,t=>{const still=t===null;t=still?0:t;
   const k=1-.34*at(t,.2,.9)+.34*at(t,1.35,2.05);zoom(picG,O[0],O[1],k);const mv=(e,p)=>tf(e,`translate(${(p[0]-O[0])*(k-1)} ${(p[1]-O[1])*(k-1)})`);hs.forEach((e,i)=>mv(e,H[i]));mv(cur,H[3]);
   const wipe=still?0:at(t,1.9,2.2)-0,w1=at(t,2.3,3.1),w2=at(t,3.3,4);const vis=still||t<1.9?[1,1]:[w1,w2];cps.forEach((r,i)=>{const full=L[i][1]-L[i][0]+6,w=t>=1.9&&t<2.2&&!still?full*(1-wipe):full*vis[i];r.setAttribute('width',Math.max(0,w));r.setAttribute('x',t>=1.9&&t<2.2&&!still?L[i][0]-3:L[i][1]+3-w)});
   const N=[150.3,367.6],P=(i,u)=>[L[i][1]-(L[i][1]-L[i][0])*u,L[i][2]-1];let n=N;if(!still&&t>=1.9&&t<4){if(t<2.3){const u=at(t,1.9,2.3),e=P(0,0);n=[N[0]+(e[0]-N[0])*u,N[1]+(e[1]-N[1])*u-10*Math.sin(u*Math.PI)]}else if(t<3.1)n=P(0,w1);else if(t<3.3){const u=at(t,3.1,3.3),a=P(0,1),e=P(1,0);n=[a[0]+(e[0]-a[0])*u,a[1]+(e[1]-a[1])*u-6*Math.sin(u*Math.PI)]}else n=P(1,w2)}tf(pen,`translate(${n[0]-N[0]} ${n[1]-N[1]})`);
   const path=[[0,0,0],[.2,0,0],[1.3,-62,0],[1.9,-8,22],[3.1,-66,22],[3.7,-14,44],[4.8,-60,44],[5.8,0,0],[7,0,0]];let i=0;while(i<path.length-2&&t>path[i+1][0])i++;const a=path[i],b=path[i+1],u=at(t,a[0],b[0]),x=a[1]+(b[1]-a[1])*u,y=a[2]+(b[2]-a[2])*u;tf(lens,`translate(${x} ${y})`);tf(big,`translate(${C[0]} ${C[1]}) scale(1.7) translate(${-C[0]-x} ${-C[1]-y})`);
   const m=at(t,4,4.6)-at(t,5.6,6.2),one=t>=4.6&&t<6.2,press=1-.18*(Math.sin(cl((t-4.55)/.22)*Math.PI)+Math.sin(cl((t-6.15)/.22)*Math.PI));tf(cur2,`translate(${-74.24*m+375*(1-press)} ${-11.76*m+490*(1-press)}) scale(${press})`);tf(sel,one?'translate(-74.24 -11.76)':'');p1.setAttribute('fill',one?'#F7B27E':'#EFD3C8');p2.setAttribute('fill',one?'#EFD3C8':'#F7B27E');
   const g1=at(t,4.6,4.95,back)-at(t,6.2,6.5),g2=still?0:t<4.6?0:at(t,6.2,6.55,back)-at(t,6.7,7);zoom(cv1,305,417,1+.1*g1);zoom(cv2,378,428,1+.1*g2)})}
 // 03: book in, note, ribbon round it, bow, tag, address label, off it goes
 {const s=steps[2],$l=n=>s.querySelector(`[data-l="${n}"]`),svg=s.querySelector('.pic svg'),gift=$l('gift'),note=$l('Note'),post=$l('Post'),tag=$l('Tag'),bow=$l('Logo bow'),rib=[...gift.querySelector('[data-l="Group"]').children];
  const all=wrap([gift,note,post,tag]),[N,P,G]=[note,post,tag].map(e=>wrap([...e.childNodes].filter(x=>x.nodeType===1))),B=wrap([...bow.children]);
  const R=[['rotate(7.42 229.13 41.66)',222,37,38,302],['rotate(7.42 111.8 162.59)',107,158,234,32]].map(([t,x,y,w,h],i)=>{const c=mk('clipPath',{id:'rb'+i},svg),r=mk('rect',{transform:t,x,y,width:w,height:h},c);rib[i].setAttribute('clip-path',`url(#rb${i})`);return[r,w,h]});
  const about=(e,x,y,k,r=0,dx=0,dy=0)=>tf(e,`translate(${x+dx} ${y+dy}) rotate(${r}) scale(${k}) translate(${-x} ${-y})`);
  run(s,6.2,250,t=>{const st=t===null;t=st?4:t;
   const inn=at(t,0,.6,back),go=at(t,5.35,6.05,x=>x*x*x),hit=Math.sin(cl((t-3.02)/.22)*Math.PI),tie=Math.sin(cl((t-1.95)/.25)*Math.PI);
   about(all,222,190,1-.03*hit+.02*tie,10*(1-inn)-8*go,480*(1-inn)-520*go+14*Math.sin(cl((t-5.05)/.3)*Math.PI),0);
   const n=at(t,.55,1.05,back);about(N,85,55,1,-40*(1-n),-190*(1-n),-60*(1-n));N.style.opacity=t<.55?0:1;
   R[0][0].setAttribute('height',R[0][2]*at(t,1,1.4));R[1][0].setAttribute('width',R[1][1]*at(t,1.3,1.7));
   const b=at(t,1.65,2.15,back);about(B,221,177,Math.max(0,b),-50*(1-b));
   const g=at(t,2.15,2.45,out),w=t-2.35;about(G,267,315,1,w>0?26*Math.exp(-2.6*w)*Math.sin(w*9):0,0,-90*(1-g));G.style.opacity=at(t,2.15,2.3);
   const l=at(t,2.8,3.05,x=>x*x);about(P,363,133,1.7-.7*l,-14*(1-l));P.style.opacity=at(t,2.8,2.92)})}}
const slides=[['song','הספר שלכם יכול להגיע גם עם <em>שיר</em>',`${chipPlay}השיר של נועה · 3:12${wave}`,'יוצרים ספר עם שיר'],['hard','הספר שלכם יכול להגיע גם <em>בכריכה קשה</em>','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6.99978C3.00004 5.99988 3.49385 5.58002 4.48047 5.74002L9.51953 6.56033C10.5061 6.72031 10.9999 7.29979 11 8.29959V18.1004C10.9999 19.1 10.506 19.5201 9.51953 19.3601L4.48047 18.5398C3.4938 18.3798 3 17.7996 3 16.7996V6.99978Z" fill="#5A2E2B"/><path d="M19.5195 5.74002C20.5062 5.58002 21 5.99988 21 6.99978V16.7996C21 17.7996 20.5062 18.3798 19.5195 18.5398L14.4805 19.3601C13.494 19.5201 13.0001 19.1 13 18.1004V8.29959C13.0001 7.29979 13.4939 6.72031 14.4805 6.56033L19.5195 5.74002Z" fill="#5A2E2B"/><path d="M10.7998 19.9996V7.40003C10.7998 6.73733 11.3373 6.19983 12 6.19983C12.6627 6.19983 13.2002 6.73733 13.2002 7.40003V19.9996C13.2002 20.6623 12.6627 21.1998 12 21.1998C11.3373 21.1998 10.7998 20.6623 10.7998 19.9996Z" fill="#EFD3C8"/></svg>50–80 עמודים','יוצרים ספר'],['trailer','הספר שלכם יכול להגיע גם עם <em>טריילר</em>',`${chipPlay}טריילר לדוגמה · 0:44`,'יוצרים ספר עם טריילר']];
const track=$('track');
track.innerHTML=slides.map(([k,h,c,b])=>`<div class="slide"><div class="wrap card"><div class="ill i-${k}" aria-hidden="true">${ART.strip[k]}</div><h2>${h}</h2><div class="row"><a class="btn" href="#price">${b}${arrow}</a><span class="chip">${c}</span></div><span class="seal org new"><i>חדש</i></span></div></div>`).join('');
// the book sits in the same centred spot on every slide
const slideEls=[...track.children],place=()=>slideEls.forEach(s=>{const il=s.querySelector('.ill'),sv=il.firstElementChild,bk=sv.querySelector('[data-l="hardcover-book"]')||sv.querySelector('g'),b=bk.getBBox();
 const cd=s.firstElementChild,W=innerWidth,wide=W>1020,k=wide?(W>1240?1:.84):W>680?.8:.64,solo=il.classList.contains('i-hard'),cx=wide?(solo?18+b.width*k/2:W>1240?268:225):cd.clientWidth/2+(solo?0:34*k),cy=wide?cd.clientHeight/2:cd.clientHeight-60-b.height*k/2;
 const m=bk.getCTM?bk.getBoundingClientRect():0;il.style.transform='none';il.style.left=il.style.top='0';const o=il.getBoundingClientRect(),r=bk.getBoundingClientRect();
 il.style.transform=`translate(${cx-(r.left-o.left+r.width/2)*k}px,${cy-(r.top-o.top+r.height/2)*k}px) scale(${k})`});
$('dots').innerHTML=slides.map((s,i)=>`<button aria-label="שקופית ${i+1}" aria-current="${!i}"><i></i></button>`).join('');
const dots=[...$('dots').children];let cur=0,timer;
const mark=()=>{dots.forEach((d,i)=>d.setAttribute('aria-current',i===cur));slideEls.forEach((s,i)=>s.classList.toggle('on',i===cur))};
const goTo=i=>{cur=(i+slides.length)%slides.length;track.scrollTo({left:-cur*track.clientWidth,behavior:calm()?'auto':'smooth'})};
let hold=0;const stop=()=>hold=Date.now()+9000;
track.addEventListener('scroll',()=>{cur=Math.round(Math.abs(track.scrollLeft)/track.clientWidth);mark()},{passive:true});
dots.forEach((d,i)=>d.onclick=()=>{stop();goTo(i)});
track.onkeydown=e=>{const d={ArrowLeft:1,ArrowRight:-1}[e.key];if(d){e.preventDefault();stop();goTo(cur+d)}};
for(const e of ['pointerdown','touchstart'])$('strip').addEventListener(e,stop,{passive:true});
{let vis=0;seen($('strip'),()=>{vis=1;mark()},()=>vis=0,'-20% 0px');timer=setInterval(()=>{if(vis&&!document.hidden&&!calm()&&Date.now()>hold)goTo(cur+1)},4800);place();addEventListener('resize',place);document.fonts.ready.then(place)}

$('mid').innerHTML=[['סאלי ו','0:16','אני ממליצה עליהם חד משמעית, היה מהמם.',{איכות:10,מחיר:10,זמנים:10,יחס:10}],['עדי ת','0:14','לדעתי זו אחלה מתנה, אני גם שלחתי לחברות שלי. האיכות ממש טובה.',{איכות:10,מחיר:10,זמנים:10,יחס:10}],['ולריה נ','0:12','האתר היה נוח לעבודה, הזמנתי ספר לבן הזוג שלי והוא ממש התרגש.',{איכות:10,מחיר:9,זמנים:10}]]
 .map(([n,l,t,d])=>`<li><div class="c"><h3><b>10</b>${n}</h3><div class="clip"><i>${tri}</i>קטע מחוות הדעת${wave}<span>${l}</span></div><p>${t}</p></div><dl>${Object.entries(d).map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></li>`).join('');

$('packs').innerHTML=[[1,'25% הנחה · חוסכים ₪95','עותק אחד','₪280','','במקום ₪375'],[2,'עותק שני בתוספת ₪80 בלבד','2 עותקים','₪180','לעותק','סה"כ ₪360'],[3,'46% הנחה','3 עותקים','₪150','לעותק','סה"כ ₪450']]
 .map(([n,g,h,p,u,s])=>`<div class="pack${n===2?' hot':''}">${ART.st[n]}<div><span class="tag">${g}</span><h3>${h}</h3><p class="p"><b>${p}</b>${u}</p><small>${s}</small><a class="btn${n===2?'':' lt'}" href="${LIVE}">צרו ספר${arrow}</a></div></div>`).join('');
document.querySelectorAll('.pack>svg').forEach(s=>[...s.querySelectorAll('.bk')].forEach((b,i)=>b.style.setProperty('--k',i*.07+'s')));

const AD=[['שיר במתנה',80,'נוצר אוטומטית מהסיפור · קוד QR בסוף הספר'],['תמונות אישיות ואיורים',60,'עד 10 תמונות אישיות בתוך הספר'],['עריכה מלאה לפני ההדפסה',30,'עריכה של כל הפרקים · 100% שביעות רצון או כסף בחזרה'],['גרסה דיגיטלית',25,'קריאה, שיתוף והורדה בטלפון ובמחשב'],['סרטון אישי בתוך הספר',30,'סרטון שלכם שנפתח בסריקת קוד מהספר'],['ברכות ממשפחה וחברים',35,'ברכות אישיות מודפסות בסוף הספר'],['ספר אודיו',60,'הקראה מלאה בקול קריין או בקול שלכם'],['כריכה קשה',45,'שדרוג לכריכה קשיחה ועמידה לשנים']];
$('adds').innerHTML=[AD.slice(0,4),AD.slice(4)].map(c=>`<div>${c.map(([t,p,d])=>`<div class="it"><button aria-expanded="false"><i class="pm"></i>${t}<b>+₪${p}</b></button><div class="fold"><div><p>${d}</p></div></div></div>`).join('')}</div>`).join('');
$('adds').onclick=e=>{const b=e.target.closest('button');if(!b)return;const o=b.parentElement.classList.toggle('open');b.setAttribute('aria-expanded',o)};

const FQ=[['כמה זמן לוקח ליצור את הספר?','התחלת היצירה אורכת כ־5 דקות. עונים על שאלות קצרות, והמערכת בונה ספר אישי עם פרקים, כריכה ואיורים.'],['מתי הספר צפוי להגיע?','3 עד 10 ימי עסקים, משלוח חינם עד הבית. כריכה קשה לוקחת קצת יותר.'],['מה כלול במחיר ₪280?','ספר מודפס אישי בכריכה רכה, כתיבה, עיצוב וכריכה אישית, תצוגה מקדימה לפני התשלום ומשלוח חינם עד הבית.'],['האם אפשר לערוך את הספר לפני ההדפסה?','כן. אפשר לשנות את מתווה הפרקים, או להוסיף עריכה מלאה של כל הפרקים ב־₪30. במקרה כזה ההדפסה ממתינה לאישור שלכם.'],['האם אפשר להוסיף תמונות ולקבל גרסה דיגיטלית?','כן. עד 10 תמונות אישיות בתוך הספר ב־₪60, וגרסה דיגיטלית לקריאה, שיתוף והורדה ב־₪25.'],['אפשר להוסיף שיר אישי?','כן, ב־₪80. השיר נוצר אוטומטית מתוך הסיפור, ובסוף הספר נוסף קוד QR שפותח אותו.'],['כמה עמודים יש בספר ואיך הוא מודפס?','50 עד 80 עמודים, בהדפסה צבעונית ובכריכה רכה. אפשר לשדרג לכריכה קשה ב־₪45.'],['מה קורה אם הספר מגיע פגום?','מחליפים אותו בספר חדש בלי עלות. כותבים לנו בתוך 14 ימים מקבלת הספר ומצרפים תמונות ברורות של הפגם.']];
$('faqs').innerHTML=FQ.map(([q,a])=>`<div class="fq">${ring}<button aria-expanded="false">${q}<i class="pm"></i></button><div class="fold"><div><p>${a}</p></div></div></div>`).join('');
{const box=$('faqs'),fs=[...box.children];let t;
 const show=f=>{clearTimeout(t);fs.forEach(x=>{const o=x===f;x.classList.toggle('open',o);x.children[1].setAttribute('aria-expanded',o)})};
 if(hov){fs.forEach(f=>f.onpointerenter=()=>{clearTimeout(t);t=setTimeout(()=>show(f),70)});box.onpointerleave=()=>{clearTimeout(t);t=setTimeout(()=>show(),180)}}
 fs.forEach(f=>{f.children[1].onfocus=()=>f.children[1].matches(':focus-visible')&&show(f);f.children[1].onclick=()=>hov?show(f):show(f.classList.contains('open')?null:f)});
 }

$('cols').innerHTML=[['הפלטפורמה',{'כל המוצרים':'#books','שיר במתנה':'#strip','הספרים שלי':'https://sefer-bematana.co.il/','מעקב הזמנה':'https://sefer-bematana.co.il/'}],['לגלות',{'גלריית ספרים':'https://sefer-bematana.co.il/gallery','ביקורות לקוחות':'#reviews','הבלוג':'https://sefer-bematana.co.il/blog','הזמנות קבוצתיות / עסקיות':'https://sefer-bematana.co.il/'}],['ספרים לפי אירוע',{'יום הולדת':'#occasions','יום נישואין':'#occasions','חתונה':'#occasions','לילדים':'#occasions'}],['יצירת קשר',{'055-248-6748':'tel:0552486748','שאלות נפוצות':'#faq','מדיניות החזרות':'https://sefer-bematana.co.il/return-policy','הצהרת נגישות':'https://sefer-bematana.co.il/accessibility-statement'}]]
 .map(([h,l])=>`<div><h3>${h}</h3>${Object.entries(l).map(([t,u])=>`<a href="${u}">${t}</a>`).join('')}</div>`).join('');

const nav=$('nav'),bg=document.querySelector('.burger'),tog=o=>{nav.classList.toggle('on',o);bg.setAttribute('aria-expanded',o)};
bg.onclick=()=>tog(!nav.classList.contains('on'));nav.onclick=()=>tog(false);

document.querySelectorAll('.btn').forEach(b=>b.insertAdjacentHTML('afterbegin',ring));

// counter: the number shown on the live site today
const COUNT=6993,ct=$('count');let ran=0;
seen(ct,()=>{if(ran++||calm())return;const t0=performance.now(),f=t=>{const p=Math.min(1,(t-t0)/1600);ct.textContent=Math.round(COUNT*(1-(1-p)**4)).toLocaleString('en-US');p<1&&requestAnimationFrame(f)};requestAnimationFrame(f)});

// final shelf: still
{const P=$('pile');for(const g of 'LMR')P.querySelector('.'+g).innerHTML=ART.cta[g].map(([f,l,b,w,h])=>`<span style="left:${l}%;bottom:${b}%;width:${w}%;height:${h}%"><img src="${A}sh/${f}" alt=""></span>`).join('');}

// hero: a home shelf where single objects trade places
{const O=SHELF.obj,F=A+'sh/',W=k=>Math.max(...O[k].p.map(p=>p.x+p.w)),HT=k=>Math.max(...O[k].p.map(p=>p.b+p.h));
 const one=(p,k)=>p.v?`<div class="pf" style="transform:rotate(${p.rot}deg);--f:${(p.w/248).toFixed(3)}">${vidOf(p.v)}</div>`:p.sway?`<img class="po" src="${F+p.f}" alt="" style="--y:${p.sway*100}%"><img class="pl" src="${F+p.f}" alt="" style="--y:${p.sway*100}%">`:`<img src="${F+p.f}" alt=""${p.r?` style="border-radius:${p.r}px"`:''}>`;
 const draw=(s,k)=>{const d=document.createElement('div'),z=s.z?Math.min(O[k].t==='video'?1.25:1.6,s.w/W(k),s.h/HT(k)):s.q?Math.min(1,s.w/W(k),s.h/HT(k)):1;d.className='ob';d.style.cssText=`width:${W(k)}px;height:${HT(k)}px;transform:translateX(-50%) scale(${z});transform-origin:50% 100%`;
  d.innerHTML=O[k].p.map(p=>`<div style="left:${p.x}px;bottom:${p.b}px;width:${p.w}px;height:${p.h}px"><div>${one(p)}</div></div>`).join('');s.el.append(d);watch(d);return d};
 // phone: two shelves only, laid out for a narrow screen, with a customer video on each
 if(phone.matches){SHELF.top={fix:[{f:'4734.svg',x:323,b:0,w:39,h:218},{f:'4679.svg',x:1063,b:0,w:41,h:207}],slots:[[370,560,'husband'],[580,690,'flower'],[715,850,'sp1'],[872,1048,'perek']]};SHELF.bot={fix:[{f:'4741.svg',x:333,b:0,w:44,h:230},{f:'4745.svg',x:381,b:0,w:39,h:196}],slots:[[440,612,'tafrit'],[632,756,'record'],[776,966,'sis'],[984,1110,'sp5']]}}
 const S=[],spr=p=>`<div class="sp${p.f==='4808.svg'?' edge':''}" style="left:${p.x}px;bottom:${p.b}px;width:${p.w}px;height:${p.h}px"><img src="${F+p.f}" alt=""></div>`;
 const side=o=>{let x=0,h='',i=o;while(x<860){const [f,w,hh]=SHELF.spines[i%11];h+=`<div class="sp" style="left:${x}px;bottom:0;width:${w}px;height:${hh}px"><img src="${F+f}.svg" alt=""></div>`;x+=w+(i%4===3?34:3);i+=o%2?5:3}return h};
 const row=(el,d,n)=>{el.innerHTML=`<div class="stage"><div class="cut">${d.fix.map(spr).join('')}${n?'<div class="sp edge" style="left:1410px;bottom:0;width:129px;height:175px;transform:rotate(-3deg)"><img src="assets/cover-karibim.webp" alt="" style="border-radius:8px"></div>':''}</div><div class="side a">${side(n)}</div><div class="side b">${side(n+3)}</div></div>`;const cut=el.querySelector('.cut');
  d.slots.forEach(([a,b,k])=>{const e=document.createElement('div');e.className='slot';e.style.cssText=`left:${a}px;width:${b-a}px`;cut.append(e);S.push({el:e,w:b-a+16,h:250,k,r:1})})};
 row($('sTop'),SHELF.top,0);row($('sBot'),SHELF.bot,1);
 [['sL',280,'savta',129,364],['sR',230,'airport',116,294]].forEach(([id,w,k,c,h])=>{const el=$(id);el.innerHTML='<div class="stage"><div class="slot"></div></div>';const e=el.querySelector('.slot');e.style.cssText=`left:${c-w/2-120}px;width:240px;height:${h}px`;S.push({el:e,w:w-14,h:h-8,k,z:1})});
 // on wide screens the middle shelf carries on past the frames, out to the edges
 [['l','maya',5],['r','freddy',2]].forEach(([d,k,n])=>{const el=document.createElement('div');el.className='out '+d;el.setAttribute('aria-hidden','true');el.innerHTML=`<div class="slot"></div><div class="side">${side(n)}</div>`;$('sL').parentNode.append(el);S.push({el:el.firstChild,w:142,h:250,k})});
 // small things between the frames and the headline, and one on top of the lying books
 {const add=(par,css,o)=>{const e=document.createElement('div');e.className='slot';e.style.cssText=css;par.append(e);S.push({el:e,...o})},m=document.createElement('div');m.className='inn';m.setAttribute('aria-hidden','true');$('sL').parentNode.append(m);
  add(m,'left:-432px;width:92px',{w:92,h:150,k:'jar',q:1});add(m,'left:348px;width:134px',{w:134,h:172,k:'bouquet',q:1});
  add($('sBot').querySelector('.cut'),'left:8px;width:100px;bottom:120px;height:140px',{w:100,h:130,k:'pencils',q:2})}
 const fit=()=>{for(const [id,h] of [['sTop',250],['sBot',270]])$(id).firstChild.style.setProperty('--s',$(id).clientHeight/h);for(const [id,w] of [['sL',280],['sR',230]])$(id).firstChild.style.setProperty('--s',$(id).clientWidth/w)};
 fit();addEventListener('resize',fit);
 S.forEach(s=>{s.o=draw(s,s.k);s.t=performance.now()-Math.random()*4000;s.past=[]});
 const T0=H=>`translateY(${H}px)`,E={
  book:H=>[{transform:T0(H)},{transform:'translateY(-18px) rotate(-3deg)',offset:.55},{transform:'translateY(0) rotate(1.5deg) scale(1.03,.97)',offset:.78},{transform:'none'}],
  gift:H=>[{transform:T0(H)},{transform:'translateY(-60px) rotate(-14deg)',offset:.45},{transform:'translateY(-34px) rotate(8deg)',offset:.62},{transform:'translateY(0) scale(1.08,.88)',offset:.8},{transform:'translateY(-6px) scale(.97,1.04)',offset:.9},{transform:'none'}],
  mug:H=>[{transform:T0(H)},{transform:'translateY(-40px) rotate(12deg)',offset:.5},{transform:'rotate(-4deg) scale(1.08,.9)',offset:.78},{transform:'none'}],
  flower:H=>[{transform:T0(H)},{transform:'translateY(-14px)',offset:.45},{transform:'rotate(7deg)',offset:.6},{transform:'rotate(-5deg)',offset:.76},{transform:'none'}],
  vase:H=>[{transform:T0(H)},{transform:'translateY(-16px)',offset:.5},{transform:'rotate(-6deg)',offset:.66},{transform:'rotate(4deg)',offset:.82},{transform:'none'}],
  record:H=>[{transform:T0(H)},{transform:'translateY(-30px) rotate(-10deg)',offset:.55},{transform:'rotate(5deg)',offset:.78},{transform:'none'}],
  card:H=>[{transform:T0(H)},{transform:'translateY(-20px) rotate(3deg)',offset:.55},{transform:'translateY(3px) rotate(-2deg) scale(1.02,.97)',offset:.78},{transform:'none'}]};
 const ok=(s,k)=>{const o=O[k],u=O[s.k];const at=S.indexOf(s),near=[S[at-1],S[at+1]].some(x=>x&&x.r&&s.r&&O[x.k].t===o.t);const cnt=t=>S.filter(x=>O[x.k].t===t).length;if(near||u.t==='cover'&&cnt('cover')<5||o.t==='cover'&&cnt('cover')>6||u.t==='video'&&cnt('video')<3||o.t==='video'&&cnt('video')>3)return 0;if(o.t===u.t||s.past.includes(k)||S.some(x=>x.k===k))return 0;if(s.z)return o.t==='video'||o.t==='cover';if(s.q)return s.q===2?['pencils','frame'].includes(k):['pencils','frame','flower','bouquet','vase','jar','record'].includes(k);if(HT(k)>264)return 0;const w=W(k);return w<=s.w&&w>=s.w*(s.w>150?.68:.58)&&HT(k)<=264};
 const load=k=>Promise.all(O[k].p.map(p=>{const i=new Image;i.src=p.v?A+'v/'+p.v+'.webp':F+p.f;return i.decode().catch(()=>{})}));
 let last=0;
 const swap=async s=>{if(s.busy)return 0;const c=Object.keys(O).filter(k=>ok(s,k));if(!c.length)return 0;s.busy=1;const k=c[Math.random()*c.length|0],was=s.k;s.k=k;s.past=[was,...s.past].slice(0,1);last=performance.now();
  await Promise.race([load(k),new Promise(r=>setTimeout(r,1500))]);const old=s.o,Ho=HT(was)+70,H=HT(k)+70,nw=draw(s,k);s.o=nw;
  const outs=[...old.children].reverse().map((d,i)=>d.firstChild.animate([{transform:'none'},{transform:`translateY(-16px) rotate(${i%2?-4:4}deg)`,offset:.32},{transform:T0(Ho)}],{duration:440,delay:i*70,easing:'cubic-bezier(.45,0,.85,.4)',fill:'both'}).finished);
  const ins=[...nw.children].map((d,i)=>{const g=O[k].k==='gift'||O[k].k==='mug';return d.firstChild.animate(E[g&&i<2?'book':O[k].k](H),{duration:O[k].k==='gift'?960:800,delay:(s.z?340:240)+Math.min(old.children.length,4)*50+i*90,easing:'cubic-bezier(.3,.7,.35,1)',fill:'backwards'}).finished});
  await Promise.all([Promise.all(outs).then(()=>old.remove()),...ins]);s.t=performance.now();s.busy=0;return 1};
 const dwell={cover:8000,video:14000};let vis=1;
 seen(document.querySelector('.hero'),()=>vis=1,()=>vis=0);
 setInterval(()=>{const n=performance.now();if(!vis||document.hidden||calm()||n-last<3000)return;const c=S.filter(s=>!s.busy&&s.el.offsetParent&&n-s.t>(dwell[O[s.k].t]||5000)&&!s.el.matches(':hover')&&Math.abs(s.el.getBoundingClientRect().left+s.el.offsetWidth/2-innerWidth/2)<innerWidth/2);c.sort((a,b)=>a.t-b.t);for(const s of [...c.slice(0,4).sort(()=>Math.random()-.5),...c.slice(4)])if(Object.keys(O).some(k=>ok(s,k))){swap(s);break}},700);
 if(hov)S.forEach(s=>s.el.onpointerenter=()=>!calm()&&performance.now()-s.t>1200&&swap(s));
 window.heroShelf=S}

// reviews: three different bentos of real material. One column at a time moves on to its next arrangement, and the others make room for it
{const st='<s class="star"></s>'.repeat(5),Q=(n,t,i)=>`<figure><blockquote>${t}</blockquote><figcaption><span>${n}<em aria-label="5 כוכבים">${st}</em></span><img src="${A}${i?'party':'gift'}Tile.svg" alt=""></figcaption></figure>`,I=(f,a,c='')=>`<img class="im ${c}" src="${A}${f}.webp" alt="${a}">`,X=c=>`<i class="tx ${c}"></i>`,V=vidOf;
 // each scene: four columns [width, [slot, kind, height, content]...], heights share 715
 const S=[
  [[1,[0,'v',528,V('husband')],[2,'p',171,Q('רוני','התרגש עד דמעות!',0)]],[1,[0,'q',338,Q('נעמה','לירון עפה על הספר!! אמרה שהיא קוראת אותו ונקרעת מצחוק!',1)],[2,'d',361,I('rev-dm','הודעת אינסטגרם: הוא לא מפסיק לקרוא','fit')]],[1,[0,'s',524,I('rev-story','סטורי של אנסטסיה טלאן עם שני ספרים')],[2,'t',175,X('c')]],[1,[0,'w',158,I('rev-whatsapp','הודעת וואטסאפ: הבאתי לחמי את הספר, הוא התרגש עד דמעות','fit')],[2,'v',541,V('grandma')]]],
  [[1.4,[0,'w',222,I('m-service','הודעה: תודה על הטיפול המהיר והשירות המדהים','fit')],[2,'v',477,V('sisters')]],[.84,[0,'v',420,V('catman')],[2,'p',279,Q('קרן','מקורי ואיכותי',0)]],[.92,[0,'q',410,Q('רונית','עדיין לא נתתי לו, אבל אני והבת שלי קראנו את הספר ונקרענו מצחוק... זה גדול!!!',1)],[2,'d',289,I('m-mom','הודעת תודה: אמא התרגשה והגיעה עד דמעות','fit')]],[.84,[0,'t',150,X('b')],[2,'v',549,V('balcony')]]],
  [[.86,[0,'v',455,V('friends')],[2,'t',244,X('a')]],[1.34,[0,'q',240,Q('ליאור','פתחתי את הספר ולא הצלחתי להפסיק לקרוא.',0)],[1,'w',238,I('m-husband','הודעה: בעלי ממש התרגש','fit')],[2,'p',205,Q('נאוריי','מי שקיבל את הספר התרגש מאוד',1)]],[.9,[0,'d',155,I('m-eilat','הודעה: הספר הגיע במהירות עד אילת','fit')],[1,'q',338,Q('מגי','השירות מהרגע הראשון היה הכי מקצועי שיש, והספר יצא מושלם!',0)],[2,'t',190,X('c')]],[.9,[0,'p',190,Q('הפרלמנט','מצחיק מרגש כתוב נהדר מתנה נפלאה',1)],[2,'v',509,V('surprise')]]]];
 const box=$('tiles'),T=[...Array(12)].map(()=>{const e=document.createElement('div');e.className='tl';box.append(e);return e});let cur=[0,0,0,0],busy=0,vis=0,rest=0;const age=[-6,-1,4,1]; // the opening order: left, middle, middle, right
 const rects=st=>{const M=st.map((n,c)=>S[n][c]);const W=box.clientWidth,two=W<700,g=two?10:16,per=two?2:4,ch=(W-g*(per-1))/per*715/297,out=[];M.forEach(([,...sl],c)=>{const row=two?c>>1:0,grp=M.slice(row*per,row*per+per),sum=grp.reduce((a,x)=>a+x[0],0),i=c-row*per,U=(W-g*(per-1))/sum,w=M[c][0]*U,right=grp.slice(0,i).reduce((a,x)=>a+x[0]*U+g,0),tot=sl.reduce((a,x)=>a+x[2],0),k=(ch-g*(sl.length-1))/tot;let y=row*(ch+g);
   for(let s=0;s<3;s++){const it=sl.find(x=>x[0]===s),h=it?it[2]*k:0;out[c*3+s]={x:W-right-w,y,w,h,it};if(it)y+=h+g}});box.style.height=(two?2*ch+g:ch)+'px';return out};
 const put=R=>T.forEach((t,i)=>{const r=R[i];t.style.cssText=`left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px`});
 const ct=it=>{const e=document.createElement('div');e.className='ct k-'+it[1];e.innerHTML=it[3];const v=e.querySelector('video');if(v){v.loop=false;v.preload='auto';v.onended=()=>{const c=T.indexOf(e.parentNode)/3|0;if(age[c]<need[cur[c]][c]||over(c))v.play().catch(()=>{})}}return e};
 {const R=rects(cur);put(R);R.forEach((r,i)=>r.it&&T[i].append(ct(r.it)));watch(box)}
 S.flat(2).forEach(x=>Array.isArray(x)&&(x[3].match(/src="([^"]+webp)"/g)||[]).forEach(m=>{new Image().src=m.slice(5,-1)}));
 const swap=async c=>{busy=1;const st=cur.map((n,i)=>i===c?(n+1)%S.length:n),R=rects(st),mine=[0,1,2].map(s=>c*3+s),E='cubic-bezier(.65,0,.2,1)',done=[];cur=st;
  const old=mine.map(i=>{const o=T[i].firstElementChild;if(o){o.style.width=o.offsetWidth+'px';o.style.height=o.offsetHeight+'px'}return o}),nw=mine.map(i=>{const r=R[i];if(!r.it)return;const e=ct(r.it);e.style.width=r.w+'px';e.style.height=r.h+'px';T[i].append(e);watch(e);return e});
  box.classList.add('go');box.offsetWidth;put(R);
  mine.forEach((_,s)=>{const o={duration:800,delay:s*60,easing:E,fill:'both'},m=k=>`translateY(${k}%)`;
   if(old[s])done.push(old[s].animate([{transform:'none'},{transform:m(-104)}],o).finished);if(nw[s])done.push(nw[s].animate([{transform:m(104)},{transform:'none'}],o).finished)});
  await Promise.all(done);age[c]=0;rest=0;warm(c);
  old.forEach(o=>{if(o){o.querySelectorAll('video').forEach(v=>vio.unobserve(v));o.remove()}});nw.forEach(e=>{if(e){e.getAnimations().forEach(a=>a.cancel());e.style.cssText=''}});box.classList.remove('go');put(rects(cur));busy=0};
 let W0=box.clientWidth;new ResizeObserver(()=>{if(box.clientWidth!==W0&&!busy){W0=box.clientWidth;put(rects(cur))}}).observe(box);
 seen(box,()=>vis=1,()=>vis=0,'-15% 0px');
 // a column moves on only when its video has played to the end and there was time to read everything in it
 const W={'rev-dm':52,'rev-story':34,'rev-whatsapp':13,'m-service':18,'m-mom':80,'m-husband':34,'m-eilat':36};
 const need=S.map(sc=>sc.map(([,...it])=>{const w=it.reduce((a,x)=>{const f=x[3].match(/assets\/([\w-]+)\.webp" alt="[^"]/),t=x[3].replace(/<[^>]+>/g,' ').trim();return a+(f?W[f[1]]||0:t?t.split(/\s+/).length:0)},0);return Math.min(16,Math.max(7,3+w/3.5))}));
 const warm=c=>{const m=S[(cur[c]+1)%S.length][c].slice(1).map(x=>x[3].match(/src="([^"]+mp4)"/)).find(Boolean);if(m){const v=document.createElement('video');v.muted=true;v.preload='auto';v.src=m[1];warm[c]=v}};
 const over=c=>hov&&[0,1,2].some(s=>T[c*3+s].matches(':hover'));
 const ready=c=>{if(over(c))return false;const v=box.querySelectorAll('.tl'),vid=[0,1,2].map(s=>v[c*3+s].querySelector('video')).find(Boolean);return age[c]>=need[cur[c]][c]&&(!vid||vid.ended||age[c]>22)};
 setInterval(()=>{if(!vis||busy||document.hidden||calm())return;rest+=.25;age.forEach((_,c)=>age[c]+=.25);if(rest<2.5)return;
  const c=[0,1,2,3].filter(ready).sort((a,b)=>(age[b]-need[cur[b]][b])-(age[a]-need[cur[a]][a]))[0];if(c!==undefined)swap(c)},250)}

// phone: the floating buttons step aside while reading down and come back on the way up
{let y=scrollY;const k=document.querySelector('.stick');addEventListener('scroll',()=>{const d=scrollY-y;if(Math.abs(d)<8)return;y=scrollY;k.classList.toggle('off',phone.matches&&d>0&&y>300)},{passive:true})}

// Midrag badge
{const RV=[['סאלי ו','אני ממליצה עליהם חד משמעית, היה מהמם.'],['עדי ת','לדעתי זו אחלה מתנה, אני גם שלחתי לחברות שלי. האיכות ממש טובה.'],['ולריה נ','האתר היה נוח לעבודה, הזמנתי ספר לבן הזוג שלי והוא ממש התרגש.']],p=$('mpop'),b=$('mb');let i=0,t;
 const put=()=>{const [n,x]=RV[i++%3];p.innerHTML=`<b>10</b><strong>${n}</strong><p>${x}</p><a class="link" target="_blank" rel="noopener" href="https://trust.midrag.co.il/CompanyCard/7ede5f69-02b2-4b81-9d18-a51a62ee0819">לכל חוות הדעת${arrow}</a>`};
 b.onclick=()=>{$('accm').hidden=true;p.hidden=!p.hidden;b.setAttribute('aria-expanded',!p.hidden);clearInterval(t);if(!p.hidden){put();t=setInterval(()=>p.matches(':hover,:focus-within')||put(),5000)}};
 $('mx').onclick=()=>{clearInterval(t);$('mbadge').remove()}}

// accessibility menu
{const m=$('accm'),b=$('accb');b.onclick=()=>{if($('mpop')&&!$('mpop').hidden)$('mb').click();m.hidden=!m.hidden;b.setAttribute('aria-expanded',!m.hidden)};
 m.onclick=e=>{const x=e.target.dataset.a;if(!x)return;if(x==='reset'){['big','con','und','still'].forEach(k=>root.classList.remove('a-'+k));m.querySelectorAll('[aria-pressed]').forEach(k=>k.setAttribute('aria-pressed','false'))}else e.target.setAttribute('aria-pressed',root.classList.toggle('a-'+x));dispatchEvent(new Event('resize'));document.querySelectorAll('video').forEach(v=>calm()?v.pause():v.dataset.in&&v.play().catch(()=>{}))};
 addEventListener('keydown',e=>{if(e.key==='Escape'&&!m.hidden){m.hidden=true;b.setAttribute('aria-expanded','false');b.focus()}})}
fitRings();addEventListener('resize',()=>fitRings());document.fonts.ready.then(()=>fitRings());new ResizeObserver(()=>fitRings($('faqs'))).observe($('faqs'));
document.querySelectorAll('.chk').forEach(s=>frames.observe(s));
}
