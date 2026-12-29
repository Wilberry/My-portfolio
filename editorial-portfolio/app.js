'use strict';
document.documentElement.classList.add('js');
const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const letters=$('#letters'),heroTitle=$('.hero-title'), switches=$$('.switch button'); let word='DESIGNER',rolling=false;
function renderWord(next){letters.replaceChildren(...[...next].map((c,i)=>{const el=document.createElement('span');el.className='letter';el.style.setProperty('--i',i);const inner=document.createElement('span');inner.textContent=c;el.append(inner);return el}));heroTitle.setAttribute('aria-label',next);heroTitle.dataset.word=next}
renderWord(word);
let desiredWord=word;
function roll(next){
  desiredWord=next;
  switches.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.word===next)));
  if(rolling||next===word)return;
  if(reduced.matches){word=next;renderWord(next);return}
  rolling=true;
  $$('.letter',letters).forEach(el=>el.classList.add('out'));
  setTimeout(()=>{
    word=desiredWord;renderWord(word);
    setTimeout(()=>{
      rolling=false;
      if(desiredWord!==word)roll(desiredWord);
    },980);
  },350);
}
switches.forEach(b=>b.addEventListener('click',()=>roll(b.dataset.word)));
let autoRolled=false;setTimeout(()=>{if(!reduced.matches&&!autoRolled&&scrollY<innerHeight*.5&&word==='DESIGNER'){autoRolled=true;roll('PORTFOLIO')}},1550);
switches.forEach(b=>b.addEventListener('click',()=>autoRolled=true));
const menu=$('.menu'),nav=$('#nav');function closeMenu(){menu.setAttribute('aria-expanded','false');menu.textContent='Menu';nav.classList.remove('open')}
menu.addEventListener('click',()=>{let open=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!open));menu.textContent=open?'Menu':'Close';nav.classList.toggle('open',!open)});$$('#nav a').forEach(a=>a.addEventListener('click',closeMenu));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){closeMenu();menu.focus()}});
const projects=[
['Basket checkout','Commerce · Mobile app','assets/case-1.webp','Checkout','A simpler journey from basket to payment.','An approachable checkout concept with clear order details, responsive forms and a single next step.'],
['Metric dashboard','Analytics · Web product','assets/case-2.webp','Analytics','Making complex metrics easy to navigate.','An illustrative analytics workspace with organized summaries, contextual filters and readable trends.'],
['Pulse appointment','Health · Booking experience','assets/case-3.webp','Booking','An appointment flow with fewer interruptions.','A mobile-first booking concept for choosing an appointment and confirming the selected time.'],
['Form design system','Product · Design system','assets/case-5.webp','Design system','A cohesive foundation across every screen.','A visual design system exploring repeatable type, spacing and interface patterns across devices.'],
['Studio website','Brand · Web experience','assets/case-4.webp','Brand','An editorial website with space to breathe.','An architectural web experience combining photography, minimal navigation and storytelling.'],
['Counter experience','Retail · Mobile product','assets/case-6.webp','Retail','A clear and useful mobile shopping flow.','A fictional retail experience designed to make the product selection and order summary legible.']
];
const list=$('#workList'), workNav=$('#workNav'),dlg=$('#projectDialog');
projects.forEach((p,i)=>{let card=document.createElement('article');card.className='project'+(i===0?' selected':'');card.style.setProperty('--card-index',i);card.id='case-'+(i+1);card.innerHTML='<div class="project-image"><img src="'+p[2]+'" alt="Illustrative '+p[0]+' interface" loading="lazy" width="623" height="631"><span class="project-category">'+p[1]+'</span><span class="project-label">'+p[3]+'</span></div><div class="project-content"><div><small>CONCEPT PROJECT · '+String(i+1).padStart(2,'0')+'</small><h3>'+p[0]+'</h3><p>'+p[4]+'</p></div><button aria-label="View '+p[0]+' case study">View case study</button></div>';card.querySelector('button').addEventListener('click',()=>{$('#dialogBody').innerHTML='<img class="dialog-image" src="'+p[2]+'" alt=""><div class="dialog-copy"><small>'+p[1]+' · ILLUSTRATIVE</small><h2>'+p[0]+'</h2><p>'+p[5]+'</p><h3>Design approach</h3><p>Clear visual hierarchy, responsive layout, and predictable interactions from the first screen to the final action.</p></div>';dlg.showModal()});list.append(card);let btn=document.createElement('button');btn.textContent=p[0];btn.dataset.index=i;btn.style.setProperty('--offset',Math.abs(i-2)*12+'px');btn.className=i===0?'active':'';btn.addEventListener('click',()=>card.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'}));workNav.append(btn)});
function selectProject(i){workNav.style.setProperty('--selected',i);$$('.project').forEach((e,j)=>e.classList.toggle('selected',i===j));$$('#workNav button').forEach((e,j)=>{e.classList.toggle('active',i===j);e.setAttribute('aria-current',i===j?'true':'false')});$('#workCount').textContent=String(i+1).padStart(2,'0')}
const tools=[
['Figma','F','#a259ff','Design','From the first sketch to a polished design system.'],['VS Code','❯','#138dd0','Development','Writing and refining the interface.'],['React','⚛','#42bfdc','Development','Building composable, stateful interfaces.'],['TypeScript','TS','#3178c6','Development','Making contracts and component behavior explicit.'],['Next.js','N','#171717','Development','Connecting the application to its routes and data.'],['Tailwind CSS','≈','#16b4c8','Styling','A practical system of responsive UI primitives.'],['Git','◆','#ee5c42','Version control','Thoughtful changes, reviewable history.'],['GitHub','◉','#242424','Collaboration','Keeping code review and project work connected.'],['Node.js','⬢','#589e3c','Backend','Building services and server-side logic.'],['AWS','aws','#d99529','Cloud','Deploying and operating application infrastructure.'],['Docker','▦','#2496ed','Infrastructure','Keeping environments repeatable.'],['Vercel','▲','#1e1e1e','Deployment','Taking a prototype from local to live.'],['Firebase','▲','#eeaa16','Backend','Connecting app experiences to service capabilities.'],['Notion','N','#333','Planning','Bringing notes and project decisions together.'],['Framer','◢','#3868ec','Motion','Exploring interactions and visual transitions.'],['Storybook','S','#ef4786','Design systems','Developing reusable components in isolation.']
];
const logoShapes={
'Figma':'<svg viewBox="0 0 40 40"><path fill="#f24e1e" d="M13 1h7v13h-7a6.5 6.5 0 1 1 0-13"/><path fill="#ff7262" d="M20 1h7a6.5 6.5 0 1 1 0 13h-7z"/><path fill="#a259ff" d="M13 14h7v13h-7a6.5 6.5 0 1 1 0-13"/><circle fill="#1abcfe" cx="26.5" cy="20.5" r="6.5"/><path fill="#0acf83" d="M13.5 27H20v6.5a6.5 6.5 0 1 1-6.5-6.5"/></svg>',
'VS Code':'<svg viewBox="0 0 40 40"><path fill="#007acc" d="M29 1 8 21 2 15v9l6 6 21-16v25l10-5V6z"/><path fill="#1ba6ed" d="M29 1 2 27l6 5L29 14v25l10-5V6z"/></svg>',
'React':'<svg viewBox="0 0 40 40" fill="none" stroke="#4bc0d9" stroke-width="2"><ellipse cx="20" cy="20" rx="19" ry="7.5"/><ellipse cx="20" cy="20" rx="19" ry="7.5" transform="rotate(60 20 20)"/><ellipse cx="20" cy="20" rx="19" ry="7.5" transform="rotate(120 20 20)"/><circle cx="20" cy="20" r="3.5" fill="#4bc0d9"/></svg>',
'TypeScript':'<svg viewBox="0 0 40 40"><rect width="40" height="40" rx="3" fill="#3178c6"/><text x="37" y="34" fill="white" font-weight="bold" font-size="24" text-anchor="end">TS</text></svg>',
'Next.js':'<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill="#161616"/><path d="M12 28V12l17 19M26 12v12" stroke="white" stroke-width="2.5" fill="none"/></svg>',
'Tailwind CSS':'<svg viewBox="0 0 40 40"><path fill="#24b9d5" d="M0 16Q8 3 20 11q9 7 16-3-4 15-18 11Q8 11 0 16zm5 13q8-13 20-5 9 7 15-3-4 15-18 11Q13 24 5 29z"/></svg>',
'Git':'<svg viewBox="0 0 40 40"><rect x="6.5" y="6.5" width="27" height="27" rx="3" transform="rotate(45 20 20)" fill="#ea543b"/><path d="M10 12l12 12V14" stroke="white" stroke-width="2.7" fill="none"/><circle cx="10" cy="12" r="3" fill="white"/><circle cx="22" cy="24" r="3" fill="white"/><circle cx="22" cy="14" r="3" fill="white"/></svg>',
'GitHub':'<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#222"/><path fill="white" d="M9 18l1-7 6 4q4-2 8 0l6-4 1 7q4 9-4 12l-3 1v7h-9v-7q-6 0-9-5l3-1q3 4 6 2-9-2-6-9z"/></svg>',
'Node.js':'<svg viewBox="0 0 40 40"><path d="m20 1 17 10v18L20 39 3 29V11z" fill="#66a64b"/><path d="m20 1 17 10-17 28z" fill="#4d9039" opacity=".7"/></svg>',
'Docker':'<svg viewBox="0 0 40 40"><g fill="#2496ed"><path d="M1 23h29q3-6 8-4l2 3-6 4q-6 12-21 9Q3 34 1 23"/><rect x="4" y="16" width="7" height="6" rx="1"/><rect x="12" y="16" width="7" height="6" rx="1"/><rect x="20" y="16" width="7" height="6" rx="1"/><rect x="12" y="9" width="7" height="6" rx="1"/><rect x="20" y="9" width="7" height="6" rx="1"/><rect x="20" y="2" width="7" height="6" rx="1"/></g></svg>',
'Firebase':'<svg viewBox="0 0 40 40"><path d="M5 31 10 3 18 17 23 1 35 31 20 39Z" fill="#ffbf33"/><path d="M5 31 29 13 35 31 20 39Z" fill="#f59e0b"/></svg>',
'Framer':'<svg viewBox="0 0 40 40"><path d="M7 1h27v13H20L7 1Zm0 14h14l13 13H20v11L7 27z" fill="#3578f4"/></svg>',
'Storybook':'<svg viewBox="0 0 40 40"><rect x="6" y="1" width="28" height="38" rx="3" fill="#ef4786"/><path d="M26 2v10l3-3 3 3V2" fill="white"/><text fill="white" x="11" y="31" font-size="26" font-weight="bold">S</text></svg>'
};
const orbit=$('#orbit');let toolBtns=[];function selectTool(i){const t=tools[i];toolBtns.forEach((e,j)=>{e.classList.toggle('active',j===i);e.setAttribute('aria-pressed',String(i===j))});$('#toolIcon').innerHTML=logoShapes[t[0]]||t[1];$('#toolIcon').style.color=t[2];$('#toolCategory').textContent=t[3].toUpperCase()+' · '+String(i+1).padStart(2,'0');$('#toolName').textContent=t[0];$('#toolText').textContent=t[4]}
tools.forEach((t,i)=>{let outer=i<12,n=outer?12:4,idx=outer?i:i-12,angle=2*Math.PI*idx/n-Math.PI/2+(outer?.12:.55),r=outer?42:24;let b=document.createElement('button');b.className='tool';b.style.setProperty('--x',50+r*Math.cos(angle)+'%');b.style.setProperty('--y',50+r*Math.sin(angle)+'%');b.style.setProperty('--color',t[2]);b.setAttribute('aria-label',t[0]);b.style.setProperty('--order',i);b.innerHTML='<span class="symbol">'+(logoShapes[t[0]]||t[1])+'</span><small>'+t[0]+'</small>';b.addEventListener('click',()=>selectTool(i));b.addEventListener('pointerenter',()=>{if(matchMedia('(hover:hover)').matches)selectTool(i)});orbit.append(b);toolBtns.push(b)});selectTool(0);
const cities=[
['San Francisco',15.99,31.63,17,51,25,22,-11,'assets/case-2.webp','Product collaboration'],
['New York',29.44,29.57,27,34,68,19,8,'assets/case-4.webp','Design partnership'],
['London',49.96,22.02,43,44,39,42,-8,'assets/case-3.webp','Design systems'],
['Berlin',53.72,21.31,60,27,72,55,10,'assets/case-2.webp','Frontend collaboration'],
['Dubai',65.35,40.42,64,53,23,76,-6,'assets/case-1.webp','Product concept'],
['Singapore',78.84,57.10,81,65,68,82,10,'assets/case-4.webp','Digital experience']
];let pins=[],cards=[];function selectCity(i){pins.forEach((p,j)=>{p.classList.toggle('active',i===j);p.setAttribute('aria-pressed',String(j===i))});cards.forEach((p,j)=>{p.classList.toggle('active',i===j);p.setAttribute('aria-pressed',String(j===i))})}
cities.forEach((c,i)=>{let b=document.createElement('button');b.className='pin';b.dataset.city=c[0];b.setAttribute('aria-label','Select '+c[0]);b.style.setProperty('--x',c[1]+'%');b.style.setProperty('--y',c[2]+'%');b.addEventListener('click',()=>selectCity(i));$('#mapPins').append(b);pins.push(b);let a=document.createElement('button');a.className='polaroid';a.style.setProperty('--order',i);[['--x',c[3]+'%'],['--y',c[4]+'%'],['--mx',c[5]+'%'],['--my',c[6]+'%'],['--r',c[7]+'deg']].forEach(([k,v])=>a.style.setProperty(k,v));a.innerHTML='<img src="assets/person-'+(i+1)+'.webp" alt="" loading="lazy"><strong>'+c[0]+'</strong><small>'+c[9]+'</small><p>Illustrative collaboration story.</p>';a.addEventListener('click',()=>selectCity(i));$('#polaroids').append(a);cards.push(a)});selectCity(2);
let ticking=false,sections=$$('main>section');function track(){const max=document.documentElement.scrollHeight-innerHeight;$('#progress').style.width=(max>0?100*scrollY/max:0)+'%';let marker=innerHeight*.38,active=sections[0];sections.forEach(s=>{if(s.getBoundingClientRect().top<marker)active=s});$$('#nav a').forEach(a=>{let on=a.hash==='#'+active.id;a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});if(active.id==='work'){let p=$$('.project'),i=0,best=Infinity;p.forEach((e,j)=>{let r=e.getBoundingClientRect(),d=Math.abs((r.top+r.bottom)/2-innerHeight*.52);if(d<best){best=d;i=j}});selectProject(i)}ticking=false}
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(track)}},{passive:true});addEventListener('resize',track);
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.12});$$('.reveal,.footer-name').forEach(e=>observer.observe(e));track();
$$('dialog').forEach(d=>{d.querySelector('.close').addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target===d){let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}})});$('#contactButton').addEventListener('click',()=>$('#contactDialog').showModal());$('#bookButton').addEventListener('click',()=>$('#contactDialog').showModal());$('.close-contact').addEventListener('click',()=>$('#contactDialog').close());
