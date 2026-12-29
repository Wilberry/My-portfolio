'use strict';
const q=(s,r=document)=>r.querySelector(s),qa=(s,r=document)=>[...r.querySelectorAll(s)];
const media=matchMedia('(prefers-reduced-motion: reduce)');let reduce=media.matches;const paper=q('#paper'),hero=q('#home'),pen=q('#pen'),sig=q('#signature-svg'),strokes=qa('#signature-strokes path'),routeSvg=q('#ink-route'),routeGroup=q('#ink-paths'),allSections=qa('.page'),nav=q('#nav-links'),menu=q('.menu');
let heroStart=performance.now(),heroDone=false,raf=0,lastScroll=scrollY,segments=[],headings=[],lastActive=-1,penAt={x:0,y:0},penVisible=false,manualUntil=0,heroLen=0,drawing=false,doodlePath=null,doodlePoints=[],drawingUntil=0,drawMode=false,drawPointer=null,drawOrigin=null,drawScroll=0;
document.documentElement.classList.add('js');
const svgNS='http://www.w3.org/2000/svg';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const screenPoint=(svg,p)=>{const m=svg.getScreenCTM();if(!m)return null;return new DOMPoint(p.x,p.y).matrixTransform(m)};
function placePen(point,angle=39,visible=true){
 if(!point||reduce||!visible||point.y<25||point.y>innerHeight+55||point.x<-10||point.x>innerWidth+10){pen.classList.remove('visible');penVisible=false;return;}
 if(point.x>innerWidth-90)angle=-Math.abs(angle);penAt=point;if(window.renderPenModel)window.renderPenModel(.21+Math.sin((point.x+point.y)*.009)*.48);pen.style.transform='translate3d('+point.x+'px,'+point.y+'px,0)';q('.pen-body',pen).style.transform='rotate('+angle+'deg) scale(var(--pen-scale))';
 pen.classList.add('visible');penVisible=true;
}
function prepHero(){heroLen=0;strokes.forEach(p=>{p._len=p.getTotalLength();heroLen+=p._len;p.style.strokeDasharray=p._len;p.style.strokeDashoffset=reduce?0:p._len;});if(reduce){heroDone=true;q('.hero-copy').classList.add('show');}}
function updateHero(now){
 const progress=reduce?1:clamp((now-heroStart-190)/2400);let left=heroLen*progress,active=null,activeLen=0;
 for(const p of strokes){let drawn=clamp(left,0,p._len);p.style.strokeDashoffset=p._len-drawn;if(drawn>0&&drawn<p._len){active=p;activeLen=drawn;}left-=p._len;}
 if(progress>.67)q('.hero-copy').classList.add('show');
 if(progress<1&&scrollY<hero.offsetHeight*.7){const p=active||strokes[0];const xy=screenPoint(sig,p.getPointAtLength(activeLen));placePen(xy,39+Math.sin(progress*27)*4);return true;}
 if(progress>=1){heroDone=true;q('.hero-copy').classList.add('show');}
 return !heroDone;
}
prepHero();
for(const el of qa('.written')){
 const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);const texts=[];while(walker.nextNode())texts.push(walker.currentNode);
 for(const txt of texts){const frag=document.createDocumentFragment();for(const part of txt.textContent.split(/(\s+)/)){if(!part)continue;if(/^\s+$/.test(part)){frag.append(document.createTextNode(part));continue;}const span=document.createElement('span');span.className='ink-word';span.textContent=part;frag.append(span);}txt.replaceWith(frag);}
 const spans=qa('.ink-word',el);el.setAttribute('aria-label',Array.from(el.childNodes).map(n=>n.nodeName==='BR'?' ':n.textContent).join('').trim());headings.push({el,spans,start:0,complete:reduce,weights:[],total:0});if(reduce)spans.forEach(s=>s.style.clipPath='none');
}
function paperRect(){return paper.getBoundingClientRect()}
function localPoint(el){const r=el.getBoundingClientRect(),p=paperRect();return{x:r.left-p.left,y:r.top-p.top,w:r.width,h:r.height};}
function addSegment(d,index){const path=document.createElementNS(svgNS,'path');path.setAttribute('d',d);path.setAttribute('class','ink-connector');routeGroup.append(path);const len=path.getTotalLength();path.style.strokeDasharray=len;path.style.strokeDashoffset=reduce?0:len;return{path,len,index,progress:reduce?1:0};}
function buildRoute(){
 routeGroup.replaceChildren();segments=[];const w=paper.clientWidth,h=paper.scrollHeight;routeSvg.setAttribute('viewBox','0 0 '+w+' '+h);routeSvg.setAttribute('width',w);routeSvg.setAttribute('height',h);
 const mobile=innerWidth<=760, rail=mobile?w-15:Math.max(21,w*.054);
 const sr=sig.getBoundingClientRect(),pr=paperRect();let previous={x:sr.left-pr.left+sr.width*.07,y:sr.top-pr.top+sr.height*.88};const homeBottom=hero.offsetHeight;
 for(let i=1;i<allSections.length;i++){
  const section=allSections[i],heading=q('.written',section);const b=localPoint(heading),s=localPoint(section);const targetY=b.y+Math.min(35,b.h*.45);
  let d='M '+previous.x+' '+previous.y;
  if(i===1){d+=' C '+(previous.x-20)+' '+(previous.y+90)+', '+(mobile?w*.75:rail+95)+' '+(homeBottom-28)+', '+rail+' '+(homeBottom+18);}
  else if(section.id==='contact')d+=' C '+previous.x+' '+(previous.y+85)+', '+(w-18)+' '+(s.y-60)+', '+(w-18)+' '+(s.y+36);
  else d+=' C '+previous.x+' '+(previous.y+45)+', '+rail+' '+(s.y-35)+', '+rail+' '+(s.y+36);
  if(section.id==='work'){
   const lineY=b.y+b.h+24;d+=' C '+rail+' '+(b.y-5)+', '+(mobile?rail-13:rail-16)+' '+(b.y-28)+', '+(mobile?w-37:b.x-12)+' '+(b.y-25)+' C '+(w*.48)+' '+(b.y-47)+', '+(w*.78)+' '+(b.y-45)+', '+(w-18)+' '+(b.y-56)+' C '+(w+3)+' '+(b.y-34)+', '+(w-14)+' '+(lineY-15)+', '+(w-20)+' '+lineY+' C '+(w*.65)+' '+(lineY+27)+', '+(w*.25)+' '+(lineY-2)+', '+(mobile?rail:b.x-20)+' '+lineY;
   previous={x:mobile?rail:b.x-20,y:lineY};
  }else if(section.id==='tools'){
   const tr=localPoint(q('.tool-line'));const y=tr.y-35;d+=' C '+rail+' '+(b.y-37)+', '+(mobile?rail-13:rail+27)+' '+(targetY-22)+', '+rail+' '+(targetY+8)+' C '+rail+' '+(y+17)+', '+(w*.45)+' '+(y-6)+', '+(w-20)+' '+y+' Q '+(w+5)+' '+(y+40)+' '+(w-20)+' '+(y+80);
   previous={x:w-20,y:y+80};
  }else if(section.id==='contact'){
   const cr=localPoint(q('.contact-inner'));const x1=Math.max(12,cr.x-18),x2=Math.min(w-12,cr.x+cr.w+12),y1=cr.y-30,y2=cr.y+cr.h+30;d+=' C '+rail+' '+(y1-15)+', '+(x2-20)+' '+(y1-75)+', '+x2+' '+y1+' C '+(x2+6)+' '+(y1+45)+', '+(x2-8)+' '+(y2-10)+', '+(x2-55)+' '+y2+' C '+(w*.62)+' '+(y2+34)+', '+(w*.36)+' '+(y2-13)+', '+(x1+5)+' '+(y2-6)+' Q '+(x1-24)+' '+(y1+70)+' '+x1+' '+(y1+18)+' Q '+(w*.16)+' '+(y1-14)+' '+(w*.33)+' '+(y1-21);
   previous={x:w*.33,y:y1-21};
  }else{
   const nub=mobile?rail-12:Math.min(b.x-10,rail+22);d+=' C '+rail+' '+(targetY-42)+', '+rail+' '+(targetY-10)+', '+nub+' '+targetY+' Q '+rail+' '+(targetY+5)+' '+rail+' '+(targetY+20);
   previous={x:rail,y:targetY+20};
  }
  segments.push(addSegment(d,i));
 }
 for(const h of headings){h.weights=h.spans.map(s=>Math.max(1,s.getBoundingClientRect().width));h.total=h.weights.reduce((a,b)=>a+b,0);}
}
function revealHeading(h,p,showPen=true){
 let remaining=h.total*p,active=null,fraction=0;h.spans.forEach((s,i)=>{const w=h.weights[i],f=clamp(remaining/w);s.style.clipPath='inset(-10% '+((1-f)*100)+'% -10% 0)';if(f>0&&f<1){active=s;fraction=f;}remaining-=w;});
 if(showPen&&active){const r=active.getBoundingClientRect();placePen({x:r.left+r.width*fraction,y:r.top+r.height*(.76+Math.sin(fraction*15)*.07)},40+Math.sin(fraction*9)*4);return true;}
 return false;
}
function updateRoute(now){
 const viewport=innerHeight,pr=paperRect();
 let nearest=0,best=Infinity;allSections.forEach((s,i)=>{const r=s.getBoundingClientRect(),score=Math.abs(r.top+r.height*.35-viewport*.44);if(score<best){best=score;nearest=i;}});
 if(nearest!==lastActive){lastActive=nearest;qa('#nav-links a').forEach(a=>{if(a.getAttribute('href')==='#'+allSections[nearest].id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}
 let current=null,active=false;
 for(const seg of segments){const section=allSections[seg.index],r=section.getBoundingClientRect();const from=allSections[seg.index-1].getBoundingClientRect();const progress=reduce?1:clamp((viewport*.95-r.top)/(viewport*.85));seg.progress=progress;seg.path.style.strokeDashoffset=seg.len*(1-progress);if(progress>0&&progress<1)current=seg;}
 let activeHeading=null,settledHeading=null;
 for(const h of headings){const r=h.el.getBoundingClientRect();if(!h.complete&&r.bottom<10){h.complete=true;}if(!h.complete&&!h.start&&r.top<viewport*.82&&r.bottom>40){h.start=now;h.from=penVisible?{...penAt}:null;}if(h.complete){revealHeading(h,1,false);if(r.top>=60&&r.top<viewport*.75&&r.bottom>60)settledHeading=h;continue;}if(h.start){const travel=220,t=clamp((now-h.start-travel)/Math.min(1800,500+h.total*1.2));if(t>=1){h.complete=true;revealHeading(h,1,false);settledHeading=h;}else{active=true;activeHeading={h,t,travel:clamp((now-h.start)/travel)};}}}
 if(activeHeading&&!reduce){const {h,t,travel}=activeHeading;if(travel<1){const r=h.spans[0].getBoundingClientRect(),dest={x:r.left,y:r.top+r.height*.76},from=h.from||dest,k=travel*travel*(3-2*travel);placePen({x:from.x+(dest.x-from.x)*k,y:from.y+(dest.y-from.y)*k},42);}else revealHeading(h,t,true);}
 else if(current&&!reduce){const p=current.path.getPointAtLength(current.len*current.progress),m=screenPoint(routeSvg,p);placePen(m,42+Math.sin(current.progress*6)*8);}
 else if(heroDone&&now>drawingUntil&&!drawing){if(settledHeading&&settledHeading.el.closest('.page')===allSections[nearest]){const r=settledHeading.spans.at(-1).getBoundingClientRect();placePen({x:r.right,y:r.top+r.height*.77},40);return active;}const finished=[...segments].reverse().find(s=>s.progress>=1);if(finished){placePen(screenPoint(routeSvg,finished.path.getPointAtLength(finished.len)),42);}else if(scrollY<hero.offsetHeight*.72){const last=strokes[strokes.length-1];placePen(screenPoint(sig,last.getPointAtLength(last._len)),39);}else placePen(null);}
 return active;
}
function frame(now){raf=0;const heroActive=!heroDone?updateHero(now):false;let active=false;if(heroDone||scrollY>hero.offsetHeight*.35)active=updateRoute(now);
 if(drawing&&doodlePoints.length){const p=doodlePoints[doodlePoints.length-1],r=hero.getBoundingClientRect();placePen({x:r.left+p.x,y:r.top+p.y},42);}
 if(heroActive||active||drawing||now<drawingUntil)requestTick();
}
function requestTick(){if(!raf)raf=requestAnimationFrame(frame);}
function resize(){buildRoute();if(reduce){for(const h of headings){h.complete=true;revealHeading(h,1,false);}}requestTick();}
document.fonts.ready.then(resize);resize();
addEventListener('scroll',()=>{lastScroll=scrollY;requestTick();},{passive:true});addEventListener('resize',resize,{passive:true});media.addEventListener('change',e=>{reduce=e.matches;if(reduce){heroDone=true;strokes.forEach(p=>p.style.strokeDashoffset=0);q('.hero-copy').classList.add('show');}resize();});
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close menu':'Open menu');nav.classList.toggle('open',open);});const closeMenu=()=>{menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open menu');nav.classList.remove('open');};qa('a',nav).forEach(a=>a.addEventListener('click',closeMenu));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){closeMenu();menu.focus();}});
// Freehand ink is opt-in; never turn a navigation tap or scrolling gesture into a stroke.
const doodle=q('#doodle'),drawToggle=q('#draw-toggle');
function clearGesture(cancel=false){
 const id=drawPointer;if(cancel&&doodlePath)doodlePath.remove();
 drawing=false;drawPointer=null;drawOrigin=null;doodlePath=null;doodlePoints=[];drawingUntil=0;
 if(id!==null&&doodle.hasPointerCapture(id))doodle.releasePointerCapture(id);
 requestTick();
}
function setDrawMode(on){
 clearGesture(true);drawMode=Boolean(on&&!reduce);drawScroll=scrollY;
 hero.classList.toggle('drawing-mode',drawMode);drawToggle.setAttribute('aria-pressed',String(drawMode));
 drawToggle.textContent=drawMode?'Done drawing':'Try the pen';
 if(!drawMode)doodle.replaceChildren();requestTick();
}
drawToggle.addEventListener('click',()=>setDrawMode(!drawMode));
q('#scroll-link').addEventListener('click',()=>{if(drawMode)setDrawMode(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drawMode){setDrawMode(false);drawToggle.focus({preventScroll:true});}});
addEventListener('scroll',()=>{if(drawMode&&Math.abs(scrollY-drawScroll)>5)setDrawMode(false);},{passive:true});
media.addEventListener('change',e=>{if(e.matches&&drawMode)setDrawMode(false);});
doodle.addEventListener('pointerdown',e=>{
 if(!drawMode||reduce||!e.isPrimary||e.button!==0||drawPointer!==null)return;
 const r=hero.getBoundingClientRect();drawPointer=e.pointerId;drawOrigin={x:e.clientX-r.left,y:e.clientY-r.top};
 doodlePoints=[drawOrigin];if(e.cancelable)e.preventDefault();
});
doodle.addEventListener('pointermove',e=>{
 if(!drawMode||e.pointerId!==drawPointer||!drawOrigin)return;
 if(e.pointerType==='mouse'&&(e.buttons&1)===0){clearGesture(true);return;}
 const r=hero.getBoundingClientRect(),p={x:e.clientX-r.left,y:e.clientY-r.top};
 if(!drawing){
  if(Math.hypot(p.x-drawOrigin.x,p.y-drawOrigin.y)<8)return;
  drawing=true;doodlePath=document.createElementNS(svgNS,'path');
  doodlePath.setAttribute('d','M'+drawOrigin.x+' '+drawOrigin.y);doodle.append(doodlePath);
  try{doodle.setPointerCapture(e.pointerId);}catch{/* Synthetic or released pointers cannot capture. */}
 }
 if(e.cancelable)e.preventDefault();doodlePoints.push(p);doodlePath.setAttribute('d',doodlePath.getAttribute('d')+' L'+p.x+' '+p.y);requestTick();
});
doodle.addEventListener('pointerup',e=>{if(e.pointerId===drawPointer)clearGesture(false);});
doodle.addEventListener('pointercancel',e=>{if(e.pointerId===drawPointer)clearGesture(true);});
doodle.addEventListener('lostpointercapture',e=>{if(e.pointerId===drawPointer)clearGesture(true);});
window.addEventListener('pointerup',e=>{if(e.pointerId===drawPointer)clearGesture(false);});
window.addEventListener('blur',()=>{if(drawMode)setDrawMode(false);});
const cases=qa('.case'),stage=q('#card-stage');const clones=cases.map(c=>{const n=c.cloneNode(true);n.setAttribute('aria-hidden','true');n.tabIndex=-1;stage.append(n);return n;});let cardIndex=0,carouselTimer=0,workVisible=false,touchX=null;
function moveCards(i,manual=false){cardIndex=(i+cases.length)%cases.length;const card=cases[cardIndex],g=parseFloat(getComputedStyle(stage).columnGap)||23,step=caseWidth()+g,rail=stage.parentElement.clientWidth;const shift=cardIndex*step;stage.style.transform='translate3d('+(-shift)+'px,0,0)';cases.forEach((c,k)=>c.classList.toggle('is-current',k===cardIndex));q('#work-count').textContent=String(cardIndex+1).padStart(2,'0')+' / 0'+cases.length;if(manual)manualUntil=performance.now()+12000;}
function caseWidth(){return cases[0].offsetWidth;}
stage.addEventListener('focusin',()=>{manualUntil=performance.now()+12000;});stage.addEventListener('pointerenter',()=>{manualUntil=performance.now()+12000;});q('#prev').addEventListener('click',()=>moveCards(cardIndex-1,true));q('#next').addEventListener('click',()=>moveCards(cardIndex+1,true));stage.addEventListener('touchstart',e=>{touchX=e.changedTouches[0].clientX;},{passive:true});stage.addEventListener('touchend',e=>{if(touchX!==null){const dx=e.changedTouches[0].clientX-touchX;if(Math.abs(dx)>45)moveCards(cardIndex+(dx<0?1:-1),true);touchX=null;}},{passive:true});addEventListener('resize',()=>moveCards(cardIndex));
const revealObserver=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('in-view');revealObserver.unobserve(e.target);}},{threshold:.17});allSections.forEach(s=>revealObserver.observe(s));
const observer=new IntersectionObserver(entries=>{entries.forEach(e=>{workVisible=e.isIntersecting;if(workVisible&&!carouselTimer){carouselTimer=setInterval(()=>{if(workVisible&&!reduce&&performance.now()>manualUntil&&!q('#case-dialog').open)moveCards(cardIndex+1);},2600);}else if(!workVisible&&carouselTimer){clearInterval(carouselTimer);carouselTimer=0;}});},{threshold:.45});observer.observe(q('#work'));cases.forEach((c,i)=>c.addEventListener('focus',()=>{const r=c.getBoundingClientRect(),rail=stage.parentElement.getBoundingClientRect();if(r.left<rail.left||r.right>rail.right)moveCards(i,true);}));moveCards(0);
const dialog=q('#case-dialog');let priorFocus=null;const concepts=['A clear reservation management journey that organizes upcoming stays, customer details and booking changes into a focused workspace.','A concept for a helpful assistant that guides visitors toward relevant answers without losing the human touch.','An interactive financial decision design that explains costs and tradeoffs in a simple, readable way.','A dashboard concept for making meaningful decisions from everyday data, emphasizing clarity and the next action.'];[...cases,...clones].forEach(c=>c.addEventListener('click',()=>{const n=Number(c.dataset.case);priorFocus=c.tabIndex<0?cases[n]:c;q('#dialog-title').textContent=q('h3',c).textContent;q('#dialog-copy').textContent=concepts[n];dialog.showModal();manualUntil=performance.now()+15000;}));qa('.dialog-close,.dialog-close-secondary').forEach(b=>b.addEventListener('click',()=>dialog.close()));dialog.addEventListener('close',()=>priorFocus?.focus({preventScroll:true}));dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
const details={Figma:'Figma — thoughtful layouts, component systems and collaboration.',Framer:'Framer — interactive prototypes that communicate the feeling of an idea.',Claude:'Claude — brainstorming, exploration and thoughtful iteration.',Notion:'Notion — a place for questions, notes and the things we learn.',Miro:'Miro — mapping the messy middle before deciding what to build.',HTML:'HTML — semantic structure and accessible foundations.',JavaScript:'JavaScript — making the interface react, write and move.'};qa('.tool').forEach(t=>{t.setAttribute('aria-pressed','false');t.addEventListener('click',()=>{qa('.tool').forEach(o=>{o.classList.toggle('active',o===t);o.setAttribute('aria-pressed',String(o===t));});q('#tool-detail').textContent=details[t.dataset.tool];});});
const envelope=q('#envelope');function openLetter(label){envelope.hidden=false;q('.envelope-letter p:first-child').textContent=label?'Let’s connect via '+label+'.':'Dear future collaborator,';q('.envelope-letter p:nth-child(2)').textContent='Good things begin with a conversation. Contact details will be added when this portfolio is personalized.';requestAnimationFrame(()=>{buildRoute();envelope.scrollIntoView({block:'nearest',behavior:reduce?'auto':'smooth'});});}q('#seal-action').addEventListener('click',()=>openLetter());q('#wax-seal').addEventListener('click',()=>openLetter());qa('[data-contact]').forEach(b=>b.addEventListener('click',()=>openLetter(b.dataset.contact)));q('#close-letter').addEventListener('click',()=>{envelope.hidden=true;buildRoute();q('#wax-seal').focus({preventScroll:true});});
requestTick();
