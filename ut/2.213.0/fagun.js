/* Fágun (2.69.0): tákn við fyrirsagnir spjalda og KPI-reiti, númer pantana/verkefna í merki. Skraut ofan á DOM – engin gögn. Útlit í fagun.css. */
(()=>{const P={cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',alert:'<path d="M12 3l9.5 17h-19z"/><path d="M12 10v4M12 17.2v.1"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 4.6a3.5 3.5 0 0 1 0 6.8M21 20c0-2.6-1.6-4.8-4-5.6"/>',pulse:'<path d="M3 12h4l3-7 4 14 3-7h4"/>',list:'<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',bell:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',inbox:'<path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1 3h6l1-3h5"/>',check:'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',out:'<path d="M4 12h14M13 6l6 6-6 6"/>',back:'<path d="M20 12H6M11 6l-6 6 6 6"/>',box:'<path d="M3 7.5l9-4.5 9 4.5v9l-9 4.5-9-4.5z"/><path d="M3 7.5l9 4.5 9-4.5M12 12v9"/>',spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',folder:'<path d="M3 6h6l2 2h10v11H3z"/>'};
const svg=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${P[k]}</svg>`;
const H=[[/Samþykkt/,'check','g'],[/Bíða svars/,'clock','a'],[/Opin tilboð/,'list'],[/Með opin/,'folder'],[/^Viðskiptavinir|Án viðskipta/,'users'],[/Selt|Hlutfall/,'pulse'],[/Vikan|Stimpil|Klukka|Tímar/,'clock'],[/Viðvar|komnar fram/,'alert','r'],[/Hver er/,'users'],[/Rekstrar|Afkoma/,'pulse'],[/Óklárað/,'list'],[/Framundan|Dagskrá|Næstu 7|Dagatal/,'cal'],[/Tilkynn/,'bell'],[/Nýjar|Ný /,'inbox','a'],[/Afhend/,'out'],[/Bíða skila|Skil/,'back'],[/Leiga|Sala|Þjónusta|Búnað/,'box'],[/Staðfest/,'check','g'],[/Úti/,'out'],[/Verkefn/,'folder'],[/Loka/,'check'],[/Bíður/,'inbox'],[/Undirverk|Drög|Opin/,'list'],[/Dagurinn/,'cal'],[/Eftir stöðu|Velta/,'pulse'],[/Pantanir|Reikning/,'list']]; /* 2.135.5: ekkert „spark“-tákn (minnti á hleðslutákn) – óþekkt fyrirsögn fær ekkert tákn */
const pick=t=>H.find(([r])=>r.test(t));
function deco(){const v=document.querySelector('#view');if(!v)return;
 v.querySelectorAll('.uhch h3:not([data-g])').forEach(h=>{h.dataset.g=1;const m=pick(h.textContent);if(!m)return;h.insertAdjacentHTML('afterbegin',`<span class="gic ${m[2]||''}">${svg(m[1])}</span>`)});
 v.querySelectorAll('.ukps>.ukp:not([data-g]),.ukps>.kp:not([data-g]),.usvc>*:not([data-g])').forEach(k=>{k.dataset.g=1;if(k.clientWidth<230)return;const t=(k.querySelector('small')||k).textContent;const m=pick(t);if(!m)return; /* 2.213.0: ekkert sjálfgefið tákn – skraut án merkingar */k.insertAdjacentHTML('beforeend',`<span class="gic ${m[2]||''}">${svg(m[1])}</span>`)});
 v.querySelectorAll('.uhrow b:not([data-g]),.udsx b:not([data-g])').forEach(b=>{b.dataset.g=1;const m=b.textContent.match(/^([A-ZÁÉÍÓÚÝÞÆÖ]{1,2}-\d{3,5}|\d{4}-\d{2,3}(?:-\d{2})?)\s+(.*)$/);if(m){const g=document.createElement("span");g.className="gnr";g.textContent=m[1];b.replaceChildren(g,document.createTextNode(m[2]));} /* 2.168.1: textContent → texti (ekki innerHTML: annars verður hreinsaður texti að HTML – XSS) */});}
/* ---------- U3 (2.173.0): línutákn í stað tákna úr letri (✓ ▶ ■ ✎ ⚠ ✉ 📁 ↻ ✕ 🔒 📎 📷 ↵) ----------
   Fremsta tákn í texta er tekið út og <svg class="gly"> sett í staðinn (DOM-einingar, ekki HTML-strengur). Slóðirnar eru fastar hér. */
const G={'✓':'<path d="M5 12.5l4.5 4.5L19 7.5"/>','✔':'<path d="M5 12.5l4.5 4.5L19 7.5"/>','▶':'<path d="M8 5.5v13l10.5-6.5z"/>','■':'<rect x="6.5" y="6.5" width="11" height="11" rx="2"/>',
 '✎':'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>','✏':'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>','⚠':P.alert,'✉':'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/>',
 '📁':P.folder,'↻':'<path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/>','✕':'<path d="M6 6l12 12M18 6L6 18"/>','✖':'<path d="M6 6l12 12M18 6L6 18"/>',
 '🔒':'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>','📎':'<path d="M20 11.5l-7.8 7.8a5 5 0 0 1-7.1-7.1l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4l7.8-7.8"/>',
 '📷':'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>','↵':'<path d="M19 5v7H6M10 8l-4 4 4 4"/>'};
const GEND=/\s+(✎|✏|✓|⚠|🔒)\uFE0F?\s*$/u, GRE=/^(\s*)(✓|✔|▶|■|✎|✏|⚠|✉|📁|↻|✕|✖|🔒|📎|📷|↵)️?(?:\s+|$)/u, SKIP=/^(SCRIPT|STYLE|TEXTAREA|INPUT|OPTION|SELECT|svg|title)$/i;
const mkG=k=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('aria-hidden','true');s.setAttribute('class','gly');s.innerHTML=G[k];return s;};
function glyphs(){const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentNode;if(!p||SKIP.test(p.nodeName)||p.isContentEditable||p.closest?.('svg,[contenteditable],.nogly'))return 2;return GRE.test(n.data)||GEND.test(n.data)?1:2;}});
 const L=[];for(let n=w.nextNode();n;n=w.nextNode())L.push(n);
 for(const n of L){const m=n.data.match(GRE);if(!m||!n.parentNode)continue;const rest=n.data.slice(m[0].length);n.data=m[1]+rest;const g=mkG(m[2]);n.parentNode.insertBefore(g,n);
  if(!rest.trim()&&!n.nextSibling)n.parentNode.classList?.add('gly-solo');}
 for(const n of L){const m=n.data.match(GEND);if(!m||!n.parentNode)continue;n.data=n.data.slice(0,m.index)+' ';const g=mkG(m[1]);g.classList.add('gly-aft');n.parentNode.insertBefore(g,n.nextSibling);}}
/* ---------- U3 (2.173.0): viðbrögð þar sem smellt var ----------
   1) Táknið skiptir með mýkt (blur) þegar hnappurinn sem notandinn ýtti á teiknast upp á nýtt (t.d. Byrja ↔ Stöðva) – ekki við flipaskipti.
   2) Stutt jákvæð staðfesting („Afritað“, „Vistað“, „Skráð“) birtist á hnappnum sjálfum í stað tilkynningar neðst; annars venjuleg tilkynning. */
const KORT='.ucard,.card,.spdet,.sheet,#sheet,.smcard,section';let LC=null;document.addEventListener('pointerdown',e=>{const b=e.target.closest?.('button,.btn,[data-act],[data-open],a');if(!b)return;const r=b.getBoundingClientRect();LC={el:b,t:performance.now(),x:r.left+r.width/2,y:r.top+r.height/2,act:b.getAttribute('data-act'),kort:b.closest(KORT)};LC.ki=LC.kort?[...document.querySelectorAll(KORT)].indexOf(LC.kort):-1;},true);
const nyr=ms=>LC&&performance.now()-LC.t<ms;
const finna=()=>{if(!LC)return null;if(LC.el.isConnected)return LC.el;const a=LC.act&&document.querySelector(`[data-act="${CSS.escape(LC.act)}"]`);if(a)return a;const p=document.elementFromPoint(LC.x,LC.y);return p?.closest?.('button,.btn,[data-act]')||null;};
function swap(){if(!nyr(900)||LC.el.isConnected)return;const merkja=b=>{if(!b||b.dataset.u3s)return;b.dataset.u3s=1;b.classList.add('u3swap');setTimeout(()=>b.classList.remove('u3swap'),400);};
 merkja(finna());const k=LC.ki>=0?document.querySelectorAll(KORT)[LC.ki]:null;if(k&&k!==LC.kort&&!k.dataset.u3k){k.dataset.u3k=1;k.querySelectorAll('button,.btn').forEach(merkja);}}
const STUTT=[[/afrit/i,'Afritað'],[/^vistað|vistaðar?$/i,'Vistað'],[/^skráð|skráð$/i,'Skráð'],[/sótt/i,'Sótt']], NEI=/ekki|tókst|villa|aðeins|veldu|skráðu|hætt|vantar|fann/i;
const t0=window.toast;if(typeof t0==='function'){window.toast=function(t,undo,lbl){try{
  if(!undo&&typeof t==='string'&&t.length<=48&&!NEI.test(t)&&nyr(1500)){const s=STUTT.find(([r])=>r.test(t));
   if(s){const go=()=>{const b=finna();if(!b||!b.isConnected||b.closest('#toast')||!b.offsetWidth)return t0.call(this,t,undo,lbl);
     const was=[...b.childNodes],w=b.getBoundingClientRect().width;b.style.minWidth=w+'px';b.classList.add('u3ok','u3ok-on');b.replaceChildren(mkG('✓'),document.createTextNode(s[1]));b.setAttribute('aria-live','polite');
     setTimeout(()=>{if(b.isConnected){b.replaceChildren(...was);b.classList.remove('u3ok','u3ok-on');b.style.minWidth='';b.removeAttribute('aria-live');}},1600);};
    requestAnimationFrame(()=>requestAnimationFrame(go));return;}}
 }catch(e){}return t0.apply(this,arguments);};}
/* ---------- 2.174.0 (ráð 2 úr „10 design tips“): verkefni vex úr línunni ----------
   Þegar færsla er opnuð úr lista og ekkert hliðarspjald er opið, vex línan sem smellt var á í spjaldið (View Transitions).
   Ekki þegar skipt er á milli færslna með spjaldið opið (tugir sinnum á dag), ekki án stuðnings vafra og ekki með prefers-reduced-motion. */
(()=>{const od=window.openDetail;if(typeof od!=='function'||!document.startViewTransition)return;const RM=matchMedia('(prefers-reduced-motion: reduce)');
 window.openDetail=function(key){let row=null;try{if(!RM.matches&&(typeof DETAIL==='undefined'||!DETAIL)&&key&&nyr(800)){row=[...document.querySelectorAll('#view [data-open]')].find(e=>e.dataset.open===key&&e.offsetParent);}}catch(e){}
  if(!row)return od.apply(this,arguments);const args=arguments,self=this,R=document.documentElement;
  row.style.viewTransitionName='atr-opna';R.classList.add('vt-opna');
  const t=document.startViewTransition(()=>{row.style.viewTransitionName='';od.apply(self,args);const p=document.querySelector('#view .spdet')||document.querySelector('#view .dbody')||document.querySelector('#view');p.style.viewTransitionName='atr-opna';});
  t.finished.catch(()=>{}).finally(()=>{R.classList.remove('vt-opna');document.querySelectorAll('[style*="view-transition-name"]').forEach(e=>e.style.viewTransitionName='');});};
 try{openDetail=window.openDetail;}catch(e){}})();
/* ---------- 2.176.0 (álagspróf): stórar tölur passa, styttur texti læsilegur ----------
   1) Lykiltala (≥ 22 px, tala með einingu) sem kemst ekki fyrir: letrið minnkar í skrefum (minnst 16 px) í stað þess að flæða eða styttast.
   2) Texti sem styttist með … fær title með öllum textanum þegar músin fer yfir (ódýrt – aðeins við hover). */
// passa(): stórar tölur – og stök orð í lykilflísum (t.d. „Starfsmaður“) – minnka um 1 px í senn (minnst 16 px) í stað þess að styttast
const TALA=/^[\s\-−+]*[\d.,]+\s*(kr\.?|klst\.?|%|stk\.?)?\s*$/;
function passa(){for(const e of document.querySelectorAll('#view b,#view strong,#view .ubig,#view .vs3tx b,#view .ukp b,#view .yfk b,#view [class*="num"]')){const t=e.textContent;if(e.dataset.fit===t||!(TALA.test(t)||(/^\S{1,24}$/.test(t.trim())&&e.matches('.yfk b,.ukp b,.vs3tx b,.ubig'))))continue;e.dataset.fit=t;e.style.fontSize='';
  const cs=getComputedStyle(e);let fs=parseFloat(cs.fontSize);const box=e.parentElement;if(fs<18||!box||!box.clientWidth)continue;let n=0;
  const of=()=>box.scrollWidth>box.clientWidth+1||(e.clientWidth&&e.scrollWidth>e.clientWidth+1)||e.getBoundingClientRect().right>box.getBoundingClientRect().right+1;
  while(of()&&fs>16&&n++<12){fs-=1;e.style.fontSize=fs+'px';}}}
document.addEventListener('mouseover',e=>{const el=e.target.closest?.('#view *,#sheet *');if(!el||el.title||el.children.length>2)return;const cs=getComputedStyle(el);
  if(cs.textOverflow==='ellipsis'&&el.scrollWidth>el.clientWidth+1){const t=el.textContent.trim();if(t)el.title=t;}},{passive:true});
let q=0;const run=()=>{try{passa()}catch(e){}q=0;try{deco()}catch(e){}try{glyphs()}catch(e){}try{swap()}catch(e){}};new MutationObserver(()=>{if(!q)q=requestAnimationFrame(run)}).observe(document.body,{childList:true,subtree:true,characterData:true});run();})();
