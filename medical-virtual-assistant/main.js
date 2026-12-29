document.documentElement.classList.add('js');
const nav=document.getElementById('navigation'),toggle=document.querySelector('.menu-toggle');
function setMenu(open){nav.classList.toggle('open',open);toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close menu':'Open menu');toggle.querySelector('use').setAttribute('href',open?'#i-close':'#i-menu')}
toggle.addEventListener('click',()=>setMenu(toggle.getAttribute('aria-expanded')!=='true'));
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){setMenu(false);toggle.focus()}});
document.addEventListener('pointerdown',e=>{if(toggle.getAttribute('aria-expanded')==='true'&&!e.target.closest('.nav-wrap'))setMenu(false)});
const els=[...document.querySelectorAll('.reveal')];
if('IntersectionObserver' in window&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
 const reveal=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');reveal.unobserve(entry.target)}}),{threshold:.04});
 document.querySelectorAll('.service-grid,.steps').forEach(group=>[...group.children].forEach((el,i)=>el.style.setProperty('--delay',i*90+'ms')));
 els.forEach(el=>reveal.observe(el));
}else els.forEach(el=>el.classList.add('visible'));
const contact=document.getElementById('contact-form'),status=document.getElementById('form-status'),copy=document.getElementById('copy-inquiry');let draft='',preferredContact='';
contact.addEventListener('submit',e=>{e.preventDefault();const data={get:key=>contact.querySelector('[data-field="'+key+'"]').value};draft=['Healthcare support inquiry','Name: '+data.get('name'),'Email: '+data.get('email'),...(preferredContact?['Preferred contact: '+preferredContact]:[]),'Interest: '+data.get('service'),'Message: '+data.get('message')].join('\n');status.textContent=(preferredContact?'Your '+preferredContact+' inquiry':'Your inquiry')+' is ready to copy. No message has been sent or stored.';status.hidden=false;copy.hidden=false;status.focus()});
copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(draft);status.textContent='Inquiry copied. No message has been sent.'}catch{status.textContent='Select and copy your inquiry:\n\n'+draft}status.focus()});

// Reading position and context-aware navigation.
const pageProgress=document.querySelector('.reading-progress');
const navLinks=[...nav.querySelectorAll('a[href^="#"]')];
const navSections=navLinks.map(link=>({link,section:document.querySelector(link.hash)})).filter(item=>item.section);
let scrollPending=false;
function updateReadingPosition(){
 scrollPending=false;
 const root=document.documentElement,available=root.scrollHeight-innerHeight;
 pageProgress.style.transform='scaleX('+Math.max(0,Math.min(1,available>0?scrollY/available:0))+')';
 const cutoff=document.querySelector('.header').getBoundingClientRect().height+130;
 let current=null;
 for(const item of navSections){if(item.section.getBoundingClientRect().top<=cutoff)current=item.link}
 if(available>0&&scrollY>=available-5)current=navSections[navSections.length-1]?.link;
 for(const item of navSections){if(item.link===current)item.link.setAttribute('aria-current','location');else item.link.removeAttribute('aria-current')}
}
function requestReadingUpdate(){if(!scrollPending){scrollPending=true;requestAnimationFrame(updateReadingPosition)}}
window.addEventListener('scroll',requestReadingUpdate,{passive:true});window.addEventListener('resize',requestReadingUpdate);window.addEventListener('load',requestReadingUpdate);requestReadingUpdate();
if('IntersectionObserver' in window){document.querySelectorAll('.credentials-grid').forEach(group=>[...group.children].forEach((el,i)=>el.style.setProperty('--delay',i*95+'ms')))}
contact.addEventListener('input',()=>{if(draft){draft='';status.hidden=true;copy.hidden=true;status.textContent=''}});

// The contact details remain intentionally empty in this demo.
// Add the portfolio owner's confirmed international WhatsApp number and email to
// the document's data attributes to enable native messaging links.
const quick=document.querySelector('.quick-contact'),fab=quick.querySelector('.contact-fab'),panel=document.getElementById('quick-contact-panel'),channelNotice=document.getElementById('contact-channel');
const whatsappNumber=(document.body.dataset.whatsapp||'').replace(/[^0-9]/g,'');
const emailAddress=(document.body.dataset.email||'').trim();
const validWhatsApp=/^[1-9][0-9]{6,14}$/.test(whatsappNumber);
const validEmail=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailAddress);
document.getElementById('quick-demo-note').hidden=validWhatsApp&&validEmail;
function setQuickContact(open,restoreFocus=false){
 panel.hidden=!open;
 fab.setAttribute('aria-expanded',String(open));
 fab.setAttribute('aria-label',open?'Close contact options':'Open contact options');
 quick.classList.toggle('expanded',open);
 if(open)setMenu(false);
 else if(restoreFocus)fab.focus();
}
fab.addEventListener('click',()=>setQuickContact(panel.hidden));
toggle.addEventListener('click',()=>{if(!panel.hidden)setQuickContact(false)});
document.addEventListener('pointerdown',event=>{if(!panel.hidden&&!quick.contains(event.target))setQuickContact(false)});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!panel.hidden){event.preventDefault();setQuickContact(false,true)}});
quick.addEventListener('focusout',event=>{if(!panel.hidden&&event.relatedTarget&&!quick.contains(event.relatedTarget))setQuickContact(false)});
function chooseContact(channel){
 const label=channel==='whatsapp'?'WhatsApp':'Email';
 setQuickContact(false);
 if(channel==='whatsapp'&&validWhatsApp){
  location.href='https://wa.me/'+whatsappNumber+'?text='+encodeURIComponent('Hello, I would like to discuss medical virtual assistant support.');
  return;
 }
 if(channel==='email'&&validEmail){
  location.href='mailto:'+emailAddress+'?subject='+encodeURIComponent('Medical virtual assistant inquiry');
  return;
 }
 preferredContact=label;
 if(draft){draft='';status.hidden=true;copy.hidden=true;status.textContent=''}
 channelNotice.textContent=label+' contact details are being finalized. Prepare your inquiry below.';
 channelNotice.hidden=false;
 // Bring the notice into view and move keyboard/screen-reader focus to it.
 channelNotice.focus({preventScroll:true});
 channelNotice.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'center'});
 if(location.hash!=='#contact')history.replaceState(null,'','#contact');
}
quick.querySelectorAll('[data-contact-channel]').forEach(button=>button.addEventListener('click',()=>chooseContact(button.dataset.contactChannel)));

// Fail closed: no native form serialization, and enable editing only after the local handlers are installed.
contact.querySelectorAll('[data-field],button[type="submit"]').forEach(control=>{control.disabled=false});
