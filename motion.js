/* Reference motion choreography: each sequence is local to its own visible scene. */
(()=>{
  const one=(s,p=document)=>p.querySelector(s),all=(s,p=document)=>Array.from(p.querySelectorAll(s));
  const reduce=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width:900px)');
  const svgNS='http://www.w3.org/2000/svg';
  const el=(name,attrs)=>{const n=document.createElementNS(svgNS,name);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n};
  const activeArea=(node,fn,threshold=.28)=>new IntersectionObserver(es=>es.forEach(e=>fn(e.isIntersecting)),{threshold}).observe(node);

  // The work index follows the card stack like a curved list, rather than a fixed list.
  const navItems=all('#workNav button');
  let workIndex=-1;
  function syncWheel(){
    const i=all('.project').findIndex(p=>p.classList.contains('selected'));
    if(i<0||i===workIndex)return;workIndex=i;
    navItems.forEach((b,j)=>{const d=j-i;b.style.setProperty('--distance',d);b.style.setProperty('--arc',Math.min(92,Math.pow(Math.abs(d),1.6)*14)+'px');b.style.setProperty('--dim',Math.max(.10,1-Math.abs(d)*.27));});
  }
  syncWheel();const workObserver=new MutationObserver(syncWheel);
  all('.project').forEach(p=>workObserver.observe(p,{attributes:true,attributeFilter:['class']}));
  all('.project').forEach((p,i)=>{let tab=document.createElement('span');tab.className='card-tab';tab.textContent=p.querySelector('.project-category').textContent.toUpperCase();p.prepend(tab);p.style.setProperty('--card-index',i);});

  // The experience scene is a six-company rotating story; the five data rows are replaced together.
  const experiences=[
    {mark:'↗',name:'Independent',color:'#5146e9',role:'Senior Product Designer',company:'Independent design studio',period:'2024 — Present',summary:'Taking product experiences from research and early concepts to refined, accessible interfaces.',shipped:'Responsive product screens, design systems and production-ready prototypes.'},
    {mark:'◭',name:'Orbit Digital',color:'#f27b2c',role:'Product Designer',company:'Orbit Digital',period:'2022 — 2024',summary:'Shaping thoughtful user journeys and creating systems that connect design with engineering.',shipped:'Interactive dashboards, design-system components and mobile product flows.'},
    {mark:'◎',name:'Form & Function',color:'#18b45f',role:'UI Engineer',company:'Form & Function',period:'2020 — 2022',summary:'Bringing visual design and interaction together, refining details across screen sizes.',shipped:'Responsive interfaces, reusable UI patterns and prototypes.'},
    {mark:'N',name:'Studio North',color:'#4a70c8',role:'Visual Designer',company:'Studio North',period:'2019 — 2020',summary:'Developing brand-led design language and editorial web experiences.',shipped:'Visual identities, website concepts and component libraries.'},
    {mark:'S',name:'Signal',color:'#8e68e4',role:'Design Collaborator',company:'Signal Studio',period:'Illustrative engagement',summary:'Exploring coherent interface motion and useful feedback for digital products.',shipped:'Interaction studies and motion-guided interface concepts.'},
    {mark:'✣',name:'Common',color:'#df5c68',role:'Creative Developer',company:'Common Studio',period:'Illustrative engagement',summary:'Transforming design ideas into polished, interactive browser experiences.',shipped:'Responsive layouts, motion prototypes and reusable visual elements.'}
  ];
  const companyButtons=one('#companyButtons'),progress=one('#experienceProgress'),experience=one('#experience');
  let expIndex=0,expVisible=false,manualExp=false,expStart=0,expRAF=null;
  experiences.forEach((e,i)=>{const b=document.createElement('button');b.className='company-option';b.textContent=e.mark;b.style.setProperty('--company-color',e.color);b.title=e.name;b.setAttribute('aria-label','Show '+e.name+' experience');b.addEventListener('click',()=>chooseExp(i,true));companyButtons.append(b)});
  function chooseExp(i,manual=false){
    expIndex=(i+experiences.length)%experiences.length;const v=experiences[expIndex];
    if(manual)manualExp=true;
    one('.experience-data').setAttribute('aria-live',manual?'polite':'off');
    all('.company-option').forEach((b,j)=>{b.classList.toggle('active',j===expIndex);b.setAttribute('aria-pressed',String(j===expIndex))});
    const fields=[['#experienceRole',v.role],['#experienceCompany',v.company],['#experiencePeriod',v.period],['#experienceSummary',v.summary],['#experienceShipped',v.shipped]];
    fields.forEach(([s,value],j)=>{const n=one(s);n.textContent=value;n.style.setProperty('--line-index',j);n.classList.remove('data-roll');void n.offsetWidth;n.classList.add('data-roll')});
    const badge=one('#companyBadge');badge.textContent=v.mark;badge.style.background=v.color;badge.classList.remove('logo-roll');void badge.offsetWidth;badge.classList.add('logo-roll');
    one('#companyName').textContent=v.name;one('#companyDetail').textContent=v.role;one('#companyStep').textContent=String(expIndex+1).padStart(2,'0')+' / 06';
    one('#companyChoice').textContent='';one('.experience-layout').style.setProperty('--company-color',v.color);
    all('.connections path').forEach(p=>{p.classList.remove('line-flash');void p.getBoundingClientRect();p.classList.add('line-flash')});
    expStart=performance.now();progress.style.width=manual?'100%':'0%';
  }
  function expTick(now){
    if(!expVisible||reduce.matches){expRAF=null;return}
    if(!manualExp&&!experience.matches(':focus-within')){
      const p=Math.min(1,(now-expStart)/2100);progress.style.width=(100*p)+'%';
      if(p===1)chooseExp(expIndex+1);
    }
    expRAF=requestAnimationFrame(expTick)
  }
  chooseExp(0);
  one('#prevCompany').addEventListener('click',()=>chooseExp(expIndex-1,true));one('#nextCompany').addEventListener('click',()=>chooseExp(expIndex+1,true));
  activeArea(one('.experience-layout'),visible=>{expVisible=visible;if(visible&&!expRAF&&!reduce.matches){expStart=performance.now();expRAF=requestAnimationFrame(expTick)}else if(!visible){manualExp=false;if(expRAF)cancelAnimationFrame(expRAF);expRAF=null}});
 
  // Desktop uses the reference's radial spoke diagram with logos split left/right.
  // On compact screens two orbit rings rotate independently and the detail strip follows.
  const orbit=one('#orbit'),spokes=one('#radialSpokes'),toolButtons=all('.tool'),toolSection=one('#skills');
  const desktopXY=[[77,12],[90,23],[79,33],[94,45],[76,55],[89,65],[79,77],[93,88],[24,90],[10,77],[23,25],[5,13],[20,67],[25,47],[11,36],[8,56]];
  toolButtons.forEach((b,i)=>{b.style.setProperty('--dx',desktopXY[i][0]+'%');b.style.setProperty('--dy',desktopXY[i][1]+'%');b.dataset.index=i;
    const outer=i<12,n=outer?12:4,a=2*Math.PI*(outer?i:i-12)/n-Math.PI/2+(outer?.12:.55);
    b.dataset.baseAngle=a;
  });
  for(let i=0;i<16;i++){const a=(i/16)*Math.PI*2-Math.PI/2;const x=Math.cos(a),y=Math.sin(a);
    const g=el('g',{'class':'spoke','style':'--order:'+i});g.append(el('line',{x1:250+x*88,y1:250+y*88,x2:250+x*175,y2:250+y*175}),el('circle',{cx:250+x*175,cy:250+y*175,r:5}));spokes.append(g)}
  let toolVisible=false,toolManual=false,startTime=0,toolRAF=null,lastCycle=-1,elapsedBefore=0,orbitAngle=0,orbitW=0,orbitH=0;
  const measureOrbit=()=>{orbitW=orbit.clientWidth;orbitH=orbit.clientHeight;};
  new ResizeObserver(measureOrbit).observe(orbit);
  const orbitPosition=angle=>{orbit.classList.add('orbit-live');toolButtons.forEach((b,i)=>{let outer=i<12,a=Number(b.dataset.baseAngle)+(outer?angle:-angle*.72),r=outer?.42:.24;b.style.transform='translate(-50%,-50%) translate3d('+(r*orbitW*Math.cos(a)).toFixed(2)+'px,'+(r*orbitH*Math.sin(a)).toFixed(2)+'px,0)'})};
  function clearOrbit(){orbit.classList.remove('orbit-live');toolButtons.forEach(b=>b.style.removeProperty('transform'))}
  function animateTools(ts){
    if(!toolVisible||reduce.matches||!mobile.matches){toolRAF=null;return}
    const elapsed=ts-startTime;
    if(!toolManual&&!toolSection.matches(':focus-within')){
      orbitAngle=elapsed*.00022+elapsedBefore;
      orbitPosition(orbitAngle);
      const cycle=Math.floor(elapsed/1450);
      if(cycle!==lastCycle){lastCycle=cycle;selectTool((cycle+10)%16)}
    }
    toolRAF=requestAnimationFrame(animateTools)
  }
  toolButtons.forEach(b=>{b.addEventListener('pointerdown',()=>{if(mobile.matches)toolManual=true});b.addEventListener('click',()=>{toolManual=true;toolSection.classList.add('tool-chosen')});b.addEventListener('keydown',()=>{toolManual=true;toolSection.classList.add('tool-chosen')});b.addEventListener('pointerenter',()=>{if(!mobile.matches)toolSection.classList.add('tool-chosen')})});
  activeArea(orbit,visible=>{toolVisible=visible;if(visible){measureOrbit();orbit.classList.add('orbit-on');if(!toolRAF&&mobile.matches&&!reduce.matches){startTime=performance.now();lastCycle=-1;toolRAF=requestAnimationFrame(animateTools)}}else{toolManual=false;elapsedBefore=orbitAngle;if(toolRAF)cancelAnimationFrame(toolRAF);toolRAF=null}});
  mobile.addEventListener('change',()=>{measureOrbit();if(!mobile.matches){clearOrbit();if(toolRAF)cancelAnimationFrame(toolRAF);toolRAF=null;}else if(toolVisible&&!toolRAF&&!reduce.matches){startTime=performance.now();toolRAF=requestAnimationFrame(animateTools)}});
 
  // Map scene: cards rise individually, become the featured card, then shrink onto
  // the correct pin with a drawn connecting line. Click a pin or settled card to inspect it.
  const map=one('#mapStage'),mapLinks=one('#mapLinks'),mapCards=all('.polaroid'),mapPins=all('.pin');
  const pinXY=cities.map(c=>[c[1],c[2]]),settledDesktop=[[16,74],[29,78],[42,73],[54,77],[67,81],[81,83]],settledMobile=[[10,71],[25,76],[40,71],[55,76],[70,71],[85,76]];
  const colors=['#d29b80','#8899d6','#a2b5bd','#91bba5','#d7a77c','#a0a2aa'];
  let mapVisible=false,mapManual=false,mapTimer=null,mapIndex=0,featured=-1,played=false;
  const links=mapCards.map((_,i)=>{const l=el('line',{'class':'map-link','stroke':colors[i],'pathLength':'1'});mapLinks.append(l);return l});
  function setGeometry(){
    const sm=mobile.matches,settled=sm?settledMobile:settledDesktop;
    mapCards.forEach((c,i)=>{c.style.setProperty('--settle-x',settled[i][0]+'%');c.style.setProperty('--settle-y',settled[i][1]+'%');c.style.setProperty('--pin-color',colors[i]);
      const px=pinXY[i][0],py=sm?(6+pinXY[i][1]*.50):pinXY[i][1];
      mapPins[i].style.setProperty('--pin-x',px+'%');mapPins[i].style.setProperty('--pin-y',py+'%');mapPins[i].style.setProperty('--pin-color',colors[i]);
      const l=links[i];l.setAttribute('x1',px*10);l.setAttribute('y1',py*5);l.setAttribute('x2',settled[i][0]*10);l.setAttribute('y2',(settled[i][1]-(sm?6:7))*5)
    });
  }
  setGeometry();addEventListener('resize',setGeometry);
  const setCard=(i,state)=>{
    const c=mapCards[i];c.dataset.stage=state;c.classList.toggle('active',state==='featured');c.tabIndex=state==='hidden'?-1:0;c.setAttribute('aria-pressed',String(state==='featured'));
    mapPins[i].classList.toggle('active',state!=='hidden');mapPins[i].setAttribute('aria-pressed',String(state==='featured'));
    links[i].classList.toggle('drawn',state==='settled');
  };
  const resetMap=()=>{mapCards.forEach((_,i)=>setCard(i,'hidden'));mapIndex=0;featured=-1;played=false};
  function settle(i){if(i>=0)setCard(i,'settled');if(featured===i)featured=-1}
  function feature(i,fromHidden){
    if(featured>=0&&featured!==i)settle(featured);
    featured=i;
    if(fromHidden){setCard(i,'incoming');requestAnimationFrame(()=>requestAnimationFrame(()=>{if(featured===i)setCard(i,'featured')}))}
    else setCard(i,'featured');
  }
  function nextMap(){
    if(!mapVisible||mapManual||reduce.matches)return;
    if(mapIndex>=mapCards.length){played=true;mapTimer=setTimeout(()=>{if(!mapManual)settle(featured)},1750);return}
    const i=mapIndex++;
    feature(i,true);
    mapTimer=setTimeout(()=>{settle(i);mapTimer=setTimeout(nextMap,220)},1070)
  }
  // Existing click handlers use this binding, retaining keyboard and touch controls.
  selectCity=function(i){
    mapManual=true;played=true;if(mapTimer)clearTimeout(mapTimer);
    mapCards.forEach((c,j)=>{if(j!==i&&c.dataset.stage==='hidden')setCard(j,'settled')});
    if(featured===i){settle(i);return}
    feature(i,mapCards[i].dataset.stage==='hidden');
  };
  if(reduce.matches){mapCards.forEach((_,i)=>setCard(i,'settled'));played=true}
  else resetMap();
  activeArea(map,visible=>{
    mapVisible=visible;
    if(visible&&!played&&!mapManual&&!reduce.matches){clearTimeout(mapTimer);mapTimer=setTimeout(nextMap,450)}
    else if(!visible){clearTimeout(mapTimer);if(featured>=0)settle(featured);if(mapManual){mapManual=false;mapIndex=0;mapCards.forEach((c,i)=>{if(c.dataset.stage!=='hidden')mapIndex=Math.max(mapIndex,i+1)})}}
  },.24);
 
  reduce.addEventListener('change',()=>{if(reduce.matches){if(mapTimer)clearTimeout(mapTimer);mapCards.forEach((_,i)=>setCard(i,'settled'));played=true;featured=-1;if(expRAF)cancelAnimationFrame(expRAF);expRAF=null;if(toolRAF)cancelAnimationFrame(toolRAF);toolRAF=null;clearOrbit();}});

  // The contact lines and footer wordmark roll independently, in order.
  const foot=one('.footer-name');foot.replaceChildren(...Array.from('ALEX STUDIO',(ch,i)=>{const clip=document.createElement('span');clip.className='footer-letter';clip.style.setProperty('--i',i);let inner=document.createElement('span');inner.textContent=ch===' '?'\u00a0':ch;clip.append(inner);return clip}));
})();
