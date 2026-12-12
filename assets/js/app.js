(()=>{"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
let pref=null; try{pref=localStorage.getItem("motion")}catch(e){}
const calm=pref?pref==="off":matchMedia("(prefers-reduced-motion: reduce)").matches;
const root=document.documentElement; root.classList.add("js"); root.classList.toggle("calm",calm);

// En-tête, progression et parallaxe
const top=$(".top"),bar=$(".progress"),bg=$(".hero-bg");
const onScroll=()=>{const y=scrollY,max=root.scrollHeight-innerHeight;
  top.classList.toggle("solid",y>40); bar.style.transform=`scaleX(${max?y/max:0})`;
  if(!calm&&y<innerHeight) bg.style.transform=`translateY(${y*.25}px)`;};
addEventListener("scroll",onScroll,{passive:true}); onScroll();

const burger=$(".burger");
const menu=open=>{top.classList.toggle("open",open);burger.setAttribute("aria-expanded",open)};
burger.onclick=()=>menu(!top.classList.contains("open"));
$$("nav a").forEach(a=>a.addEventListener("click",()=>menu(false)));
addEventListener("keydown",e=>{if(e.key==="Escape")menu(false)});

// Titre mot par mot
const h=$(".split"); h.setAttribute("aria-label",h.textContent);
let i=0;
const words=(node,parent)=>node.childNodes.forEach(n=>{
  if(n.nodeType===3) n.textContent.split(/(\s+)/).forEach(t=>{
    if(!t.trim()){parent.append(t);return}
    const w=document.createElement("span"),s=document.createElement("span");
    w.className="w";w.setAttribute("aria-hidden","true");[...t].forEach(ch=>{const c=document.createElement("i");c.textContent=ch;c.style.animationDelay=`${.1+i++*.045}s`;s.append(c)});w.append(s);parent.append(w)});
  else{const c=n.cloneNode(false);words(n,c);parent.append(c)}});
const frag=document.createDocumentFragment(); words(h,frag); h.replaceChildren(frag);

if(!calm){const rot=$(".rot"),list=["tresses","ongles","perruques","maquillages","cils"];let k=0,n=list[0].length,del=true;
  const type=()=>{const w=list[k%list.length];n+=del?-1:1;rot.textContent=w.slice(0,n)||"\u200b";let wait=del?55:110;
    if(del&&n===0){del=false;k++}else if(!del&&n===w.length){del=true;wait=1500}setTimeout(type,wait)};setTimeout(type,2500)}

const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.08});
$$(".reveal").forEach(el=>io.observe(el));

// Inclinaison 3D à la souris
if(!calm&&matchMedia("(pointer:fine)").matches) $$(".tilt").forEach(el=>{
  el.addEventListener("pointermove",e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    el.style.transform=`perspective(900px) rotateY(${x*9}deg) rotateX(${-y*9}deg)`});
  el.addEventListener("pointerleave",()=>el.style.transform="")});

// Galerie en anneau 3D
const stage=$(".stage"),ring=$(".ring"),items=$$("li",ring),view=$("#view"),pause=$("#pause");
let angle=0,target=0,step=36,radius=0,drag=null,moved=0,paused=false,hover=false,visible=false,raf=0,last=0;
const shown=()=>items.filter(l=>!l.hidden);
function layout(){
  const list=shown(),grid=stage.classList.contains("grid");
  step=360/list.length; const w=ring.offsetWidth;
  radius=Math.round((w/2+14)/Math.tan(Math.PI/list.length));
  items.forEach(l=>l.style.transform="");
  ring.style.transform="";
  if(!grid){list.forEach((l,n)=>l.style.transform=`rotateY(${n*step}deg) translateZ(${radius}px)`);angle=target=0;paint()}
}
const paint=()=>{if(!stage.classList.contains("grid"))ring.style.transform=`translateZ(${-radius}px) rotateY(${angle}deg)`};
function loop(t){const dt=Math.min(50,t-last||16);last=t;
  if(!paused&&!hover&&!drag&&!calm) target-=dt*.006;
  angle+=(target-angle)*.09; paint(); raf=visible?requestAnimationFrame(loop):0}
new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible&&!raf){last=0;raf=requestAnimationFrame(loop)}}).observe(stage);
function setGrid(g){stage.classList.toggle("grid",g);view.setAttribute("aria-pressed",g);view.textContent=g?"Voir en 3D":"Voir en grille";layout()}
view.onclick=()=>setGrid(!stage.classList.contains("grid"));
$$("[data-f]").forEach(b=>b.onclick=()=>{
  $$("[data-f]").forEach(x=>x.setAttribute("aria-pressed",x===b));
  items.forEach(l=>l.hidden=b.dataset.f!=="all"&&l.dataset.cat!==b.dataset.f);layout()});
$("#prev").onclick=()=>target+=step; $("#next").onclick=()=>target-=step;
pause.onclick=()=>{paused=!paused;pause.setAttribute("aria-pressed",paused);pause.textContent=paused?"Lecture":"Pause"};
stage.addEventListener("pointerdown",e=>{drag={x:e.clientX,a:target};moved=0});
addEventListener("pointermove",e=>{if(!drag)return;const d=e.clientX-drag.x;moved=Math.abs(d);target=drag.a+d*.3});
addEventListener("pointerup",()=>drag=null); addEventListener("pointercancel",()=>drag=null);
stage.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")hover=true});
stage.addEventListener("pointerleave",()=>hover=false);
// Au clavier, la photo ciblée vient devant
ring.addEventListener("focusin",e=>{if(!e.target.matches(":focus-visible"))return;hover=true;stage.scrollLeft=0;
  const n=shown().indexOf(e.target.closest("li"));target=-n*step+Math.round((target+n*step)/360)*360});
ring.addEventListener("focusout",()=>hover=false);
addEventListener("resize",layout);
setGrid(calm);

const box=$("#box");
items.forEach(l=>$("button",l).addEventListener("click",()=>{if(moved>8){moved=0;return}
  const im=$("img",l);$("img",box).src=im.src;$("img",box).alt=im.alt;$("figcaption",box).textContent=im.alt;box.showModal()}));
$("button",box).onclick=()=>box.close(); box.addEventListener("click",e=>{if(e.target===box)box.close()});

// Formulaires -> message WhatsApp (aucune donnée stockée)
const today=new Date(); today.setMinutes(today.getMinutes()-today.getTimezoneOffset());
$$("input[type=date]").forEach(d=>d.min=today.toISOString().slice(0,10));
$$("form:not(#pre)").forEach(f=>f.addEventListener("submit",e=>{e.preventDefault();
  const name=f.elements["Nom"]; if(!name.value.trim()){name.value="";f.reportValidity();return}
  const lines=[f.dataset.intro];
  new FormData(f).forEach((v,k)=>{v=String(v).trim();if(v)lines.push(`${k} : ${v}`)});
  const url="https://wa.me/2290197089810?text="+encodeURIComponent(lines.join("\n"));
  const s=$(".status",f),a=document.createElement("a");a.href=url;a.target="_blank";a.rel="noopener";a.textContent="Ouvrir WhatsApp";
  a.dataset.direct="";s.replaceChildren("Message prêt. Si rien ne s’ouvre : ",a); a.click()}));

// ---------- Motion design ----------
const mo=$("#motion"); mo.textContent=calm?"Activer les animations":"Réduire les animations";
mo.onclick=()=>{try{localStorage.setItem("motion",calm?"on":"off")}catch(e){}location.reload()};

// ---------- Son : musique et effets créés en direct (aucun fichier, aucun droit d'auteur) ----------
let ac=null,master=null,soundOn=false,loopId=0,measure=0;
const sb=document.createElement("button");sb.type="button";sb.className="sound";
sb.innerHTML='<span aria-hidden="true"><i></i><i></i><i></i><i></i></span><b></b>';document.body.append(sb);
const label=()=>{$("b",sb).textContent=soundOn?"Couper le son":"Activer le son";sb.classList.toggle("on",soundOn);sb.setAttribute("aria-pressed",soundOn)};
function tone(f,at,dur,vol,type="sine",attack=.02){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;
  g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+attack);g.gain.exponentialRampToValueAtTime(.0001,at+dur);
  o.connect(g).connect(master);o.start(at);o.stop(at+dur+.05)}
const hz=n=>440*Math.pow(2,(n-69)/12);
const chords=[[53,60,64,69],[50,57,60,65],[46,53,57,62],[48,55,58,64]];
function music(){const c=chords[measure++%4],t0=ac.currentTime+.05;
  c.forEach(n=>tone(hz(n),t0,4.4,.05,"triangle",1.1));tone(hz(c[0]-12),t0,3.8,.09,"sine",.2);
  [0,1,2,3,2,1,3,2].forEach((k,s)=>tone(hz(c[k]+12),t0+s*.5,.9,s%2?.035:.06))}
const chime=()=>{if(soundOn)[76,81,88].forEach((n,k)=>tone(hz(n),ac.currentTime+k*.06,.5,.12))};
const tick=()=>{if(soundOn)tone(hz(93),ac.currentTime,.25,.05)};
function setSound(v){
  if(v&&!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();master=ac.createGain();master.gain.value=.7;master.connect(ac.destination)}
  soundOn=v&&!!ac;clearInterval(loopId);
  if(soundOn){ac.resume();music();loopId=setInterval(music,4000)}else if(ac)ac.suspend();
  label()}
sb.onclick=()=>{setSound(!soundOn);chime()};label();
document.addEventListener("visibilitychange",()=>{if(!soundOn)return;if(document.hidden){clearInterval(loopId);ac.suspend()}else setSound(true)});

// Le son démarre sans question ; si le navigateur le bloque, au tout premier toucher
const gestures=["pointerup","touchend","click","keydown"];
const unlock=e=>{gestures.forEach(g=>removeEventListener(g,unlock,true));if(!soundOn&&!(e&&sb.contains(e.target)))setSound(true)};
gestures.forEach(g=>addEventListener(g,unlock,true));
try{const C=window.AudioContext||window.webkitAudioContext,probe=new C();if(probe.state==="running")unlock();probe.close()}catch(e){}

// Ouverture
if(!location.hash&&!calm){const c=document.createElement("div");c.className="curtain";c.setAttribute("aria-hidden","true");
  const logo=$(".brand img").cloneNode();logo.alt="";const p=document.createElement("p");p.textContent="La beauté au bout des doigts";
  const hint=document.createElement("small");hint.textContent="♪ Touchez l’écran";
  c.append(logo,p,hint);document.body.append(c);root.classList.add("loading");
  let done=false;const open=()=>{if(done)return;done=true;root.classList.remove("loading");c.classList.add("go");setTimeout(()=>c.remove(),1100)};
  c.onclick=open;setTimeout(open,2600)}

// Écritures animées en permanence
function waves(el,spoken){let n=0;if(spoken)el.setAttribute("aria-label",el.textContent);
  const walk=node=>{[...node.childNodes].forEach(c=>{
    if(c.nodeType!==3){walk(c);return}
    const f=document.createDocumentFragment();
    c.textContent.split(/(\s+)/).forEach(w=>{if(!w.trim()){f.append(w);return}
      const s=document.createElement("span");s.className="wd";s.setAttribute("aria-hidden","true");
      [...w].forEach(ch=>{const i=document.createElement("i");i.textContent=ch;i.style.setProperty("--i",n++);s.append(i)});f.append(s)});
    c.replaceWith(f)})};
  walk(el);el.classList.add("wave")}
$$("main h2,.service h3,.card h3,.ideas h3,.course h3,.track h3,.pack h3,footer em,.kicker,.quote").forEach(el=>waves(el,true));
$$(".ring button>span").forEach(el=>waves(el,false));
const still=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle("off",!e.isIntersecting)));
$$("main>section,.marquee,footer").forEach(el=>still.observe(el));

// Éclats dorés et son au toucher
document.addEventListener("click",e=>{const b=e.target.closest("button,.btn,summary,.link");if(!b||b===sb||b.closest(".curtain"))return;
  b.matches(".btn")?chime():tick();
  if(calm||!b.matches(".btn")||!e.clientX)return;
  const host=b.closest("dialog")||document.body;
  for(let k=0;k<14;k++){const s=document.createElement("i");s.className="spark";s.textContent="✦";s.style.left=e.clientX+"px";s.style.top=e.clientY+"px";
    const an=k/14*6.283,d=50+Math.random()*60;s.style.setProperty("--x",Math.cos(an)*d+"px");s.style.setProperty("--y",Math.sin(an)*d+"px");host.append(s);setTimeout(()=>s.remove(),900)}});

// Si l'appareil réduit les animations, le proposer clairement
if(calm&&!pref){const n=document.createElement("div");n.className="notice";n.setAttribute("role","status");
  n.append("Votre appareil réduit les animations. ");const x=document.createElement("button");x.type="button";x.textContent="Les activer";
  x.onclick=()=>mo.click();n.append(x);document.body.append(n)}

// Texte qui s'illumine au défilement
const fill=$(".fill");fill.setAttribute("aria-label",fill.textContent);
fill.replaceChildren(...fill.textContent.split(" ").map(w=>{const s=document.createElement("span");s.textContent=w+" ";s.setAttribute("aria-hidden","true");return s}));
const spans=$$("span",fill),path=$(".path"),track=$(".track"),mq=$(".marquee"),figs=$$(".service figure img"),hero=$(".hero-text");
const clamp=v=>Math.max(0,Math.min(1,v));
let prevY=scrollY,skew=0,ticking=false;
function scrub(){ticking=false;const H=innerHeight,r=fill.getBoundingClientRect();
  const k=clamp((H*.85-r.top)/(r.height+H*.35))*spans.length; spans.forEach((s,n)=>s.classList.toggle("lit",n<k));
  const pr=path.getBoundingClientRect(),p=clamp(-pr.top/(pr.height-H));
  track.style.transform=`translateX(${-p*Math.max(0,track.scrollWidth-root.clientWidth)}px)`; path.style.setProperty("--p",p);
  if(scrollY<H){hero.style.transform=`translateY(${scrollY*-.12}px)`;hero.style.opacity=1-clamp(scrollY/(H*.8))}
  figs.forEach(im=>{const b=im.parentElement.getBoundingClientRect();if(b.bottom>0&&b.top<H)im.style.objectPosition=`50% ${35+clamp(1-(b.top+b.height)/(H+b.height))*30}%`});
  skew=Math.max(-12,Math.min(12,(scrollY-prevY)*.25));prevY=scrollY;mq.style.transform=`skewX(${-skew}deg)`;
  clearTimeout(scrub.t);scrub.t=setTimeout(()=>mq.style.transform="",140)}
if(!calm){addEventListener("scroll",()=>{if(!ticking){ticking=true;requestAnimationFrame(scrub)}},{passive:true});addEventListener("resize",scrub);scrub()}
else spans.forEach(s=>s.classList.add("lit"));

// Mini-film des 7 métiers
const reel=$(".reel"),scenes=$$(".scene",reel),dots=$$(".dots button",reel),play=$("#reel-play");
let cur=0,timer=0,stopped=calm,seen=false;
const show=n=>{cur=(n+scenes.length)%scenes.length;
  scenes.forEach((s,k)=>{s.classList.toggle("on",k===cur);s.setAttribute("aria-hidden",k!==cur)});
  dots.forEach((d,k)=>{d.classList.remove("on","done");d.classList.toggle("done",k<cur);d.setAttribute("aria-current",k===cur)});
  void dots[cur].offsetWidth;dots[cur].classList.add("on");if(seen)tick()};
const run=()=>{clearInterval(timer);const go=seen&&!stopped;reel.classList.toggle("playing",go);if(go)timer=setInterval(()=>show(cur+1),3200);
  play.textContent=stopped?"Lecture":"Pause";play.setAttribute("aria-pressed",stopped)};
$$(".big",reel).forEach(b=>{const txt=b.textContent;b.setAttribute("aria-label",txt);let n=0;
  b.replaceChildren(...txt.split(" ").flatMap(w=>{const s=document.createElement("span");s.setAttribute("aria-hidden","true");
    [...w].forEach(ch=>{const c=document.createElement("i");c.textContent=ch;c.style.setProperty("--d",n++);s.append(c)});return[s," "]}))});
dots.forEach((d,k)=>d.onclick=()=>{show(k);run()});play.onclick=()=>{stopped=!stopped;run()};
new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(seen)show(cur);run()},{threshold:.35}).observe(reel);show(0);

// Formations : formule, compteurs, inscription
const fmt=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,"\u202f");
function count(el){const end=+el.dataset.count;if(calm){el.textContent=fmt(end);return}
  const t0=performance.now();const f=t=>{if(+el.dataset.count!==end)return;const k=clamp((t-t0)/900);el.textContent=fmt(end*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
const cio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){count(e.target);cio.unobserve(e.target)}}),{threshold:1});
$$("[data-count]").forEach(el=>cio.observe(el));
const courses=$$(".course");let plan="p";
$$("[data-plan]").forEach(b=>b.onclick=()=>{plan=b.dataset.plan;$$("[data-plan]").forEach(x=>x.setAttribute("aria-pressed",x===b));
  courses.forEach(c=>{const s=$("[data-count]",c);s.dataset.count=c.dataset[plan];$(".dur",c).textContent=c.dataset[plan==="a"?"da":"dp"];count(s)})});
// Pré-inscription en 3 étapes
const pre=$("#pre"),sets=$$("fieldset",pre),marks=$$(".steps li",pre),sel=pre.elements["Formation"],formula=pre.elements["Formule"],back=$("#back"),go=$("#go");
let preStep=0,priceText="";
function summary(){const c=courses[sel.selectedIndex];formula.disabled=!c;const k=formula.value==="Accélérée"?"a":"p";
  priceText=c?`${fmt(c.dataset[k])} FCFA · ${c.dataset[k==="a"?"da":"dp"]}`:"500 000 FCFA · 18 mois";
  $("#pre-name").textContent=sel.value;$("#pre-price").textContent=priceText}
function goStep(n,focus){preStep=n;sets.forEach((s,k)=>s.hidden=k!==n);marks.forEach((m,k)=>{m.classList.toggle("done",k<n);m.classList.toggle("now",k===n)});
  back.hidden=!n;go.textContent=n<2?"Continuer":"Envoyer ma pré-inscription";if(focus)$("select,input",sets[n]).focus({preventScroll:true})}
sel.onchange=formula.onchange=summary;back.onclick=()=>goStep(preStep-1,true);
pre.addEventListener("submit",e=>{e.preventDefault();
  const fields=$$("input,select,textarea",sets[preStep]);
  fields.forEach(f=>{if(f.required&&f.type!=="checkbox")f.value=f.value.trim()});
  const bad=fields.find(f=>!f.checkValidity());if(bad){bad.reportValidity();return}
  if(preStep<2){goStep(preStep+1,true);return}
  const lines=["Bonjour Chez Lena, voici ma pré-inscription à une formation."];
  new FormData(pre).forEach((v,k)=>{v=String(v).trim();if(v&&v!=="on")lines.push(`${k} : ${v}`)});
  lines.push(`Tarif affiché : ${priceText}`);
  const a=document.createElement("a");a.href="https://wa.me/2290197089810?text="+encodeURIComponent(lines.join("\n"));a.target="_blank";a.rel="noopener";a.dataset.direct="";a.textContent="Ouvrir WhatsApp";
  $(".status",pre).replaceChildren("Message prêt. Si rien ne s’ouvre : ",a);a.click()});
$$("[data-enrol]").forEach(b=>b.addEventListener("click",()=>{sel.value=b.dataset.enrol;formula.value=plan==="a"?"Accélérée":"Professionnelle";summary();goStep(0);
  $("#preinscription").scrollIntoView({behavior:calm?"auto":"smooth"})}));
summary();goStep(0);

// Messages WhatsApp proposés selon l'endroit cliqué
const wad=$("#wa"),wat=$("#wa-text"),send=$("#wa-send"),choices=$(".choices",wad);
const title=el=>{const h=el&&$("h3",el);return h?h.getAttribute("aria-label")||h.textContent:""};
const H="Bonjour Chez Lena, ";
const sets_={
  general:[["Prendre rendez-vous",H+"je souhaite prendre rendez-vous. Quelles sont vos disponibilités ?"],["Demander les prix",H+"pouvez-vous me communiquer vos tarifs ?"],["Horaires",H+"quels sont vos jours et heures d’ouverture ?"],["Où vous trouver",H+"pouvez-vous m’indiquer comment arriver au salon ?"]],
  service:x=>[["Rendez-vous",H+`je souhaite un rendez-vous pour : ${x}. Quand êtes-vous disponibles ?`],["Prix",H+`quel est le prix pour : ${x} ?`],["Cette semaine",H+`avez-vous une place cette semaine pour : ${x} ?`],["Envoyer un modèle",H+`je voudrais : ${x}. Je vous envoie la photo du modèle que j’aime.`]],
  style:x=>[["Je veux ce style",H+`le style « ${x} » m’inspire. Pouvez-vous me le réaliser ?`],["Son prix",H+`combien coûte le style « ${x} » ?`],["Sa durée",H+`combien de temps faut-il pour réaliser le style « ${x} » ?`],["Pour un événement",H+`je voudrais le style « ${x} » pour un événement. La date est le : `]],
  course:x=>[["Infos formation",H+`je voudrais des informations sur la formation ${x}.`],["Prochaine session",H+`quand commence la prochaine session de la formation ${x} ?`],["Paiement",H+`comment payer la formation ${x} en plusieurs tranches ?`],["Visiter",H+`puis-je passer voir le centre avant de m’inscrire en ${x} ?`]],
  visit:[["Itinéraire",H+"je veux venir au salon. Pouvez-vous m’envoyer votre position ?"],["Rendez-vous",H+"je souhaite prendre rendez-vous."],["Mariage ou cérémonie",H+"je prépare une cérémonie et je voudrais un devis. La date est le : "],["Horaires",H+"à quelle heure puis-je passer ?"]]};
const pick=text=>{wat.value=text;$$("button",choices).forEach(b=>b.setAttribute("aria-pressed",b.dataset.t===text));link()};
const link=()=>send.href="https://wa.me/2290197089810?text="+encodeURIComponent(wat.value.trim()||H);
wat.oninput=link;
function openWa(list,sub){$(".wa-sub",wad).textContent=sub;
  choices.replaceChildren(...list.map(([l,text])=>{const b=document.createElement("button");b.type="button";b.textContent=l;b.dataset.t=text;b.onclick=()=>pick(text);return b}));
  pick(list[0][1]);wad.showModal()}
document.addEventListener("click",e=>{const a=e.target.closest('a[href^="https://wa.me/"]');if(!a||"direct" in a.dataset)return;
  if(a.closest(".ideas")&&a.closest("li").getAttribute("aria-hidden")==="true"){e.preventDefault();return}
  e.preventDefault();
  let x;
  if(a.dataset.model)openWa(sets_.style(a.dataset.model),"À propos de : "+a.dataset.model);
  else if(a.dataset.course)openWa(sets_.course(a.dataset.course),"Formation : "+a.dataset.course);
  else if((x=a.closest(".ideas li")))openWa(sets_.style(title(x)),"Style : "+title(x));
  else if((x=a.closest(".service,.card")))openWa(sets_.service(title(x)),"Prestation : "+title(x));
  else{let s=a.closest("section");
    if(a.classList.contains("float")){const el=document.elementFromPoint(innerWidth/2,innerHeight/2);s=el&&el.closest("section")}
    const id=s?s.id:"";
    if(id==="formations"||id==="preinscription"||id==="parcours")openWa(sets_.course(sel.value),"Formations");
    else if(id==="salon"||id==="contact")openWa(sets_.visit,"Nous rendre visite");
    else openWa(sets_.general,"Choisissez, puis envoyez")}});
send.addEventListener("click",()=>setTimeout(()=>wad.close(),300));
$(":scope>button",wad).onclick=()=>wad.close();wad.addEventListener("click",e=>{if(e.target===wad)wad.close()});
const model=document.createElement("a");model.className="btn";model.textContent="Je veux ce modèle";model.target="_blank";model.rel="noopener";model.href="https://wa.me/2290197089810";$("figure",box).append(model);
items.forEach(l=>$("button",l).addEventListener("click",()=>model.dataset.model=$("img",l).alt));

// Idées de styles : carrousel 3D
const deck=$(".deck"),cards=$$(".ideas li"),dp=$("#d-pause");let at=0,auto=0,inView=false,held=false,off=false,sx=null,swiped=false;
function place(){const n=cards.length;cards.forEach((c,k)=>{let d=((k-at)%n+n)%n;if(d>n/2)d-=n;const m=Math.abs(d);
  c.style.transform=`translateX(-50%) translateX(${d*66}%) translateZ(${-m*190}px) rotateY(${-d*34}deg)`;
  c.style.opacity=m>2?0:1-m*.22;c.style.zIndex=10-m;c.classList.toggle("front",d===0);c.setAttribute("aria-hidden",d!==0);$("a",c).tabIndex=d?-1:0})}
const turn=k=>{at=(at+k+cards.length)%cards.length;place();tick()};
const spinDeck=()=>{clearInterval(auto);if(inView&&!off)auto=setInterval(()=>{if(!held&&!wad.open){at=(at+1)%cards.length;place()}},3400)};
if(calm){deck.classList.add("flat");$(".deck-nav").hidden=true}
else{place();
  $("#d-prev").onclick=()=>turn(-1);$("#d-next").onclick=()=>turn(1);
  dp.onclick=()=>{off=!off;dp.textContent=off?"Lecture":"Pause";dp.setAttribute("aria-pressed",off);spinDeck()};
  deck.addEventListener("pointerdown",e=>{sx=e.clientX;swiped=false;held=true});
  addEventListener("pointerup",e=>{if(sx===null)return;const d=e.clientX-sx;sx=null;held=false;if(Math.abs(d)>40){swiped=true;turn(d<0?1:-1)}});
  addEventListener("pointercancel",()=>{sx=null;held=false});
  deck.addEventListener("click",e=>{const li=e.target.closest("li");if(swiped){e.preventDefault();e.stopPropagation();swiped=false;return}
    if(li&&!li.classList.contains("front")){e.preventDefault();e.stopPropagation();at=cards.indexOf(li);place()}},true);
  deck.addEventListener("pointermove",e=>{if(e.pointerType!=="mouse")return;const r=deck.getBoundingClientRect();
    $(".ideas").style.transform=`rotateY(${((e.clientX-r.left)/r.width-.5)*10}deg) rotateX(${(.5-(e.clientY-r.top)/r.height)*7}deg)`});
  deck.addEventListener("pointerleave",()=>$(".ideas").style.transform="");
  deck.addEventListener("focusin",()=>held=true);deck.addEventListener("focusout",()=>held=false);
  new IntersectionObserver(([e])=>{inView=e.isIntersecting;spinDeck()},{threshold:.25}).observe(deck)}

// Boutons magnétiques et halo du curseur
if(!calm&&matchMedia("(pointer:fine)").matches){
  $$(".btn").forEach(b=>{b.addEventListener("pointermove",e=>{const r=b.getBoundingClientRect();b.style.translate=`${(e.clientX-r.left-r.width/2)*.18}px ${(e.clientY-r.top-r.height/2)*.3}px`});b.addEventListener("pointerleave",()=>b.style.translate="")});
  const halo=document.createElement("div");halo.className="halo";halo.setAttribute("aria-hidden","true");document.body.append(halo);
  addEventListener("pointermove",e=>halo.style.transform=`translate(${e.clientX}px,${e.clientY}px)`,{passive:true})}

// Étoile 3D en poussière d'or (WebGL), écho du plafond du salon
const cv=$("#star"),gl=cv.getContext("webgl",{alpha:true,antialias:false,powerPreference:"low-power"});
if(!gl)return;
const N=innerWidth<700?1800:4200,data=new Float32Array(N*4);
const pts=Array.from({length:10},(_,k)=>{const a=Math.PI/2+k*Math.PI/5,r=k%2?.4:1;return[Math.cos(a)*r,Math.sin(a)*r]});
for(let n=0;n<N;n++){let x,y,z;
  if(n<N*.88){const e=Math.random()*10|0,t=Math.random(),a=pts[e],b=pts[(e+1)%10],s=n<N*.62?1:.62,j=()=>(Math.random()-.5)*.035;
    x=(a[0]+(b[0]-a[0])*t)*s+j();y=(a[1]+(b[1]-a[1])*t)*s+j();z=(Math.random()<.5?-.13:.13)*s+j()}
  else{x=(Math.random()-.5)*2.8;y=(Math.random()-.5)*2.8;z=(Math.random()-.5)*2}
  data.set([x,y,z,Math.random()],n*4)}
const sh=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return s};
const pr=gl.createProgram();
gl.attachShader(pr,sh(gl.VERTEX_SHADER,`attribute vec4 p;uniform float t,ry,rx,asp,dpr,form;varying float a;
void main(){vec3 v=p.xyz;vec3 far=normalize(v+vec3(.01,.02,.03))*(2.+p.w*2.);v=mix(far,v,form);v.y+=sin(t+p.w*40.)*.012;
float c=cos(ry),s=sin(ry);v.xz=mat2(c,s,-s,c)*v.xz;c=cos(rx);s=sin(rx);v.yz=mat2(c,s,-s,c)*v.yz;
float k=2.6/(2.6-v.z);float f=.82*min(1.,asp);gl_Position=vec4(v.x*k*f/asp,v.y*k*f,0.,1.);
gl_PointSize=(1.5+p.w*2.8)*k*dpr;a=(.35+.65*pow(.5+.5*sin(t*2.+p.w*60.),2.))*clamp(k-.35,.2,1.);}`));
gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision mediump float;varying float a;
void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(1.,.8,.45,1.)*a*smoothstep(.5,.05,d);}`));
gl.linkProgram(pr); if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return; gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
const loc=gl.getAttribLocation(pr,"p");gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,4,gl.FLOAT,false,0,0);
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
const U=n=>gl.getUniformLocation(pr,n),ut=U("t"),uy=U("ry"),ux=U("rx"),ua=U("asp"),ud=U("dpr"),uf=U("form");
let px=0,py=0,on=true,id=0,start=0;
addEventListener("pointermove",e=>{px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5},{passive:true});
function draw(ms){start=start||ms;const t=(ms-start)/1000,d=Math.min(devicePixelRatio||1,1.75),w=cv.clientWidth*d|0,hh=cv.clientHeight*d|0;
  if(cv.width!==w||cv.height!==hh){cv.width=w;cv.height=hh;gl.viewport(0,0,w,hh)}
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform1f(ut,t);gl.uniform1f(uy,calm?.4:Math.sin(t*.35)*.75+px*.8+scrollY*.003);gl.uniform1f(ux,py*.5-.08);
  gl.uniform1f(ua,w/hh);gl.uniform1f(ud,d);gl.uniform1f(uf,calm?1:1-Math.pow(1-Math.min(1,t/2.2),3));
  gl.drawArrays(gl.POINTS,0,N); id=on&&!calm?requestAnimationFrame(draw):0}
new IntersectionObserver(([e])=>{on=e.isIntersecting;if(on&&!id)id=requestAnimationFrame(draw)}).observe(cv);
})();
