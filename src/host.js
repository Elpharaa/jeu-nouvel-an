/* ================= GRAND ÉCRAN ================= */
function hote(){
  document.body.className="hote";
  const L="ABCDEFGHJKLMNPRSTUVWXYZ";
  let G=store(sessionStorage,"na-host")||{code:Array.from({length:4},()=>L[Math.random()*L.length|0]).join(""),players:[],phase:"lobby",n:0,deck:[],hist:[],total:ORDRE.length};
  let left=0,timer=null,paused=false,sentPhoto={},online=false;
  const url=()=>location.href.split("#")[0]+"#"+G.code;
  const pl=id=>G.players.find(p=>p.id===id);
  const nm=id=>pl(id)?.name||"?";
  const save=()=>store(sessionStorage,"na-host",G);
  const net=new Net(G.code,onMsg,ok=>{online=ok;$("#net")?.classList.toggle("off",!ok);if(ok)push()});
  let pres={h:"salut",t:""},dit={},relance=null;
  /* Le présentateur : choisit une réplique (sans répéter la précédente) et la vidéo qui va avec */
  function dire(k,extra={}){const [h,l]=REPLIQUES[k];let i=Math.random()*l.length|0;if(l.length>1&&i===dit[k])i=(i+1)%l.length;dit[k]=i;
    const n={X:G.q&&nm(G.q.X),Y:G.q&&nm(G.q.Y),...extra};pres={h,t:l[i].replace(/\{(\w)\}/g,(m,x)=>n[x]??"").replace(/ ([?!])/g,"\u00a0$1")};
    const b=$("#bulle");if(b){b.textContent=pres.t;b.classList.remove("saute");void b.offsetWidth;b.classList.add("saute");$("#anim").innerHTML=animateur(h);if(G.phase==="res"&&$(".public"))$(".public").outerHTML=foule(h)}}
  function pub(){
    const q=G.q,s={t:"state",phase:G.phase,n:G.n,run:G.run,total:G.total,players:G.players.map(p=>[p.id,p.name])};
    if(q&&G.phase!=="lobby"&&G.phase!=="end"&&G.phase!=="final"){s.q={type:q.type,text:q.text,ja:q.ja,X:q.X,Y:q.Y,n:q.n,a:q.a,b:q.b};s.done=G.phase==="res"?(G.oks||[]):Object.keys(G.ans);
      if(G.phase==="pick")s.texts=q.order.map(id=>G.ans[id])}
    if(G.phase==="end")s.titles=G.titles;
    return s}
  function push(){save();net.send(pub(),true)}
  setInterval(()=>net.send(pub(),true),3000);

  function onMsg(m){
    if(!m||typeof m!=="object"||typeof m.id!=="string"||!/^[\w-]{4,40}$/.test(m.id))return;
    if(m.t==="join"&&okImg(m.photo)){
      let name=String(m.name||"").trim().slice(0,14);if(!name)return;
      let p=pl(m.id);
      if(!p){if(G.players.length>=24)return;const base=name;let k=2;while(G.players.some(x=>x.name.toLowerCase()===name.toLowerCase()))name=base.slice(0,12)+" "+k++;
        p={id:m.id,name,photo:m.photo};G.players.push(p);Son.bip();sendPhoto(p.id);if(G.phase==="lobby"){dire("arrivee",{N:name});lobby()}else toast(name+" entre en jeu")}
      push();
    }
    if(m.t==="perso")recevoirPerso(m);
    if(m.t==="hello")push();
    if(m.t==="need"&&Array.isArray(m.ids))m.ids.slice(0,24).forEach(sendPhoto);
    if(m.t==="ans"&&pl(m.id)&&m.n===G.n&&m.run===G.run)recevoir(m);
  }
  function sendPhoto(id){const p=pl(id);if(!p||Date.now()-(sentPhoto[id]||0)<1500)return;sentPhoto[id]=Date.now();net.send({t:"photo",id,img:p.photo})}

  /* Photos envoyées depuis un téléphone : seulement en salle d'attente, et si le PC accepte */
  const lots={};
  async function recevoirPerso(m){
    if(typeof m.lot!=="string"||typeof m.pid!=="string"||!/^[0-9a-f]{16}$/.test(m.lot+"")||!/^[0-9a-f]{16}$/.test(m.pid)||!["smash","cable"].includes(m.pile)||typeof m.img!=="string"||m.img.length>200000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(m.img))return;
    if(!(m.lot in lots)){if(G.phase!=="lobby")return net.send({t:"refus",lot:m.lot});lots[m.lot]=confirm(`Un téléphone veut ajouter ${+m.nb||1} photo(s) au jeu. Accepter ?`)}
    if(!lots[m.lot])return net.send({t:"refus",lot:m.lot});
    if(Photos.liste.length<200)await Photos.garder({id:m.pid,pile:m.pile,img:m.img,nom:String(m.nom||"").slice(0,40)});
    net.send({t:"recu",lot:m.lot,pid:m.pid});if(G.phase==="lobby"&&$("#photos"))$("#photos").textContent=`Photos (${Photos.liste.length})`}
  function recevoir(m){
    const q=G.q,v=m.v;
    if(G.phase==="q"&&m.phase==="q"&&!(m.id in G.ans)&&attendus().includes(m.id)){
      let ok=false;
      if(q.type==="qui"||q.type==="choix")ok=Array.isArray(v)&&v.length===q.n&&new Set(v).size===v.length&&v.every(x=>pl(x));
      if(q.type==="curseur")ok=Number.isFinite(v)&&v>=0&&v<=100;
      if(q.type==="texte"||(q.type==="foudre"&&(m.id===q.X||m.id===q.Y)))ok=typeof v==="string"&&!!v.trim();
      else if(q.type==="foudre"||q.type==="smash")ok=typeof v==="boolean";
      if(!ok)return;
      G.ans[m.id]=typeof v==="string"?v.trim().slice(0,90):v;Son.bip();push();compteur();
      if(attendus().every(id=>id in G.ans))setTimeout(((n,r)=>()=>{if(G.phase==="q"&&G.n===n&&G.run===r)apresCable(fermer)})(G.n,G.run),700);
    }else if(G.phase==="pick"&&m.phase==="pick"&&m.id===q.X&&Number.isInteger(v)&&q.order[v]){q.best=v;resultat()}
    else if(G.phase==="judge"&&m.phase==="judge"&&m.id===q.X&&typeof v==="boolean"){q.juste=v;resultat()}
    else if(G.phase==="res"&&m.phase==="res"&&!G.oks.includes(m.id)){G.oks.push(m.id);Son.bip();push();prets()}
  }
  /* pour « texte », la personne visée n'écrit pas : elle choisira */
  const attendus=()=>G.players.map(p=>p.id).filter(id=>!(G.q.type==="texte"&&id===G.q.X));

  /* ----- Déroulé ----- */
  function lancer(){
    if(G.players.length<3)return;
    const vus=new Set(store(localStorage,"na-vus")||[]);G.deck=[];
    const sacs={};for(const t in QUESTIONS){
      let pool=QUESTIONS[t].filter(q=>!vus.has(q.q));const need=ORDRE.filter(x=>x===t).length;
      if(pool.length<need){QUESTIONS[t].forEach(q=>vus.delete(q.q));pool=QUESTIONS[t]}
      const mine=mix(pool.filter(q=>q.f)),rest=mix(pool.filter(q=>!q.f)),k=Math.max(Math.min(Math.ceil(need*.6),mine.length),need-rest.length);
      sacs[t]=mix([...mine.slice(0,k),...rest.slice(0,need-k)])}
    /* les photos perso passent avant les cartes de base */
    const ph=mix(Photos.pile("smash")).sort((a,b)=>vus.has(a.id)-vus.has(b.id)).slice(0,sacs.smash.length).map(p=>({q:p.nom||"Et cette photo ?",photo:p.id,cle:p.id}));
    sacs.smash=mix([...ph,...sacs.smash.slice(ph.length)]);
    const h=x=>x[Math.random()*x.length|0];G.cables=[h([3,4,5,7,8]),h([10,11,12,14,15])];
    G.deck=ORDRE.map(t=>({type:t,...sacs[t].pop()}));G.vus=[...vus];
    G.run=rid();G.n=0;G.hist=[];G.vise={};G.total=ORDRE.length;Son.jingle();G.phase="intro";G.q=null;push();intro()}
  function intro(){dire("intro");app.innerHTML=scene("salut","Le Grand Jeu<br>du Nouvel An",pres.t,true);Son.applaudir(4);clearTimeout(relance);relance=setTimeout(suivante,7000)}
  /* Avant chaque question, le présentateur l'annonce sur le plateau */
  function annonce(){const t=G.q.type;dire(t);app.innerHTML=scene(["parle","salut","defi","wow"][G.n%4],esc(LABEL[t]),pres.t);Son.jingle();Son.applaudir(1.4);clearTimeout(relance);relance=setTimeout(poser,3600)}
  function final(){dire("fin");app.innerHTML=scene("fete","C'est la fin !",pres.t);Son.jingle();Son.applaudir(5);clearTimeout(relance);relance=setTimeout(remise,6500)}
  function remise(){clearTimeout(relance);G.phase="end";push();palmares()}
  /* Tout le monde est OK -> on passe. Dès que la moitié est prête, 15 s de sursis pour les autres. */
  function prets(){
    if(G.phase!=="res")return;const ids=G.players.map(p=>p.id),ok=ids.filter(i=>G.oks.includes(i)).length,e=$("#prets");
    if(e)e.innerHTML=`<b>${ok} sur ${ids.length}</b> ${ok>1?"prêts":"prêt"}${left>0&&G.sursis?`, suite dans ${left} s`:""}`;
    if(ok>=ids.length&&!G.part){G.part=true;clearInterval(timer);setTimeout(((n,r)=>()=>{if(G.phase==="res"&&G.n===n&&G.run===r)suivante()})(G.n,G.run),700)}
    else if(ok*2>=ids.length&&!G.sursis){G.sursis=true;left=15;clearInterval(timer);timer=setInterval(()=>{left--;if(left<=0){clearInterval(timer);suivante()}else prets()},1000);prets()}}
  function moinsVu(not){const c=mix(G.players.filter(p=>p.id!==not));c.sort((a,b)=>(G.vise[a.id]||0)-(G.vise[b.id]||0));G.vise[c[0].id]=(G.vise[c[0].id]||0)+1;return c[0].id}
  function suivante(){
    clearTimeout(relance);clearInterval(timer);
    if(G.n>=G.deck.length||G.players.length<3)return fin();
    const d=G.deck[G.n++];G.vus=[...(G.vus||[]),d.cle||d.q];store(localStorage,"na-vus",G.vus);
    const q={type:d.type,n:Math.min(d.n||1,G.players.length-1),a:d.a,b:d.b,t:d.t,photo:d.photo,e:d.e};
    if(["curseur","foudre","texte"].includes(d.type))q.X=moinsVu();
    if(d.type==="foudre")q.Y=moinsVu(q.X);
    q.text=phrase(d.q,{X:nm(q.X),Y:nm(q.Y)});q.ja=(QJ[d.q]||"").replace(/\{([XY])\}/g,(m,k)=>nm(q[k]));
    G.q=q;G.ans={};G.oks=[];G.sursis=G.part=false;
    if(d.type==="foudre"){G.phase="vs";push();versus();relance=setTimeout(poser,5200)}else{G.phase="annonce";push();annonce()}}
  function poser(){clearTimeout(relance);G.phase="q";Son.jingle();dire(G.q.type);push();question();chrono(DUREES[G.q.type],fermer);
    if((G.cables||[]).includes(G.n)){const n=G.n,r=G.run;G.cables=G.cables.filter(x=>x!==n);setTimeout(()=>{if(G.phase==="q"&&G.n===n&&G.run===r)peteCable()},3500+Math.random()*4000)}}
  /* Pétage de câble : le chrono s'arrête, tout reprend après */
  let folie=null;const attente=[];
  function apresCable(f){folie?attente.push(f):f()}
  function peteCable(){if(folie)return;const l=Photos.pile("cable"),p=l.length?l:G.players.map(x=>({img:x.photo}));if(!p.length)return;folie=cable(p[Math.random()*p.length|0].img,()=>{folie=null;attente.splice(0).forEach(f=>f())})}
  function versus(){
    const q=G.q;app.innerHTML=vsHtml(pl(q.Y).photo,nm(q.Y),pl(q.X).photo,nm(q.X));sonDuel()}
  function chrono(s,cb){clearInterval(timer);left=s;const total=s;const draw=()=>{const e=$("#tps");if(e){e.textContent=left;e.parentNode.style.setProperty("--p",left/total);e.parentNode.classList.toggle("vite",left<=5)}};draw();
    timer=setInterval(()=>{if(paused||folie)return;left--;draw();if(left<=5&&left>0)Son.tic();if(left===10&&total>20&&G.phase==="q")dire("vite");if(left<=0){clearInterval(timer);cb()}},1000)}
  function fermer(){
    clearInterval(timer);const q=G.q;
    if(q.type==="texte"){q.order=mix(Object.keys(G.ans));if(q.order.length>1&&pl(q.X)){G.phase="pick";dire("pick");push();textes();chrono(DUREES.choisir,resultat);return}}
    if(q.type==="foudre"&&q.X in G.ans&&q.Y in G.ans){G.phase="judge";dire("juge");push();duel();Son.roul(1.2);chrono(DUREES.juger,resultat);return}
    resultat()}
  function resultat(){
    clearInterval(timer);if(G.phase==="res")return;G.phase="res";G.oks=[];G.sursis=G.part=false;left=0;const q=G.q;
    if(q.type==="qui"||q.type==="choix"){
      const c={};Object.values(G.ans).flat().forEach(id=>c[id]=(c[id]||0)+1);
      q.rank=Object.entries(c).filter(([id])=>pl(id)).sort((a,b)=>b[1]-a[1]);
      const max=q.rank[0]?.[1];q.win=q.rank.filter(r=>r[1]===max).map(r=>r[0]);
      if(max)q.rank.forEach(([id,k])=>G.hist.push({id,t:q.t,k,first:k===max,n:G.n}));
      Son.roul(1.5);setTimeout(()=>Son.ding(),1600)}
    else if(q.type==="smash"){const v=Object.values(G.ans);q.oui=v.filter(Boolean).length;q.non=v.length-q.oui;Son.roul(1);setTimeout(()=>{if(q.oui>q.non){Son.ding();Son.applaudir(2)}else{Son.non();Son.oh()}},1100)}
    else if(q.type==="foudre"){if(q.juste===true){Son.ding();Son.applaudir(2)}else{Son.non();Son.oh()}}
    else Son.ding();
    commenter();push();montrer();prets()}
  function commenter(){const q=G.q;
    if(!Object.keys(G.ans).length)return dire("rien");
    if(q.rank){if(!q.win.length)return dire("rien");const g={G:nm(q.win[0])},v=q.rank[0][1],nb=Object.keys(G.ans).length;pres={h:"suspense",t:"Et la réponse est…"};
      return setTimeout(((n,r)=>()=>{if(G.phase==="res"&&G.n===n&&G.run===r)Son.applaudir(1.8);dire(q.win.length>1?"egalite":nb>2&&v>=nb?"unanime":"gagne",g)})(G.n,G.run),1700)}
    if(q.type==="curseur"){const o=Object.entries(G.ans).filter(e=>e[0]!==q.X).map(e=>e[1]),s=G.ans[q.X];if(s==null||!o.length)return dire("absent");const e=Math.abs(o.reduce((a,b)=>a+b,0)/o.length-s);return dire(e<12?"lucide":"ecart")}
    if(q.type==="smash")return dire(q.oui>q.non?"smashOui":q.oui===q.non?"egalite":"smashNon");
    if(q.type==="texte")return dire("texteFin");
    dire(q.juste===true?"bon":q.juste===false?"rate":"absent")}
  function fin(){
    clearInterval(timer);clearTimeout(relance);G.phase="final";G.q=null;const pris=new Set();G.titles={};
    const c=[...G.hist].sort((a,b)=>b.first-a.first||b.k-a.k);
    for(const h of c)if(h.first&&!G.titles[h.id]&&!pris.has(h.t)&&pl(h.id)){G.titles[h.id]=h.t;pris.add(h.t)}
    const reste=mix(["Trop sage pour être honnête","Profil bas toute la soirée","Zéro dossier, très louche","Mystère de la soirée","Passe entre les gouttes","Discrétion suspecte","Casier vierge","Fantôme du plateau"]);
    G.players.forEach((p,i)=>{if(!G.titles[p.id])G.titles[p.id]=reste[i%reste.length]});
    push();final()}

  /* ----- Affichage ----- */
  const face=(id,cl="",cap=true)=>{const p=pl(id);return p?`<figure class="face ${cl}"><img src="${p.photo}" alt="">${cap?`<figcaption>${esc(p.name)}</figcaption>`:""}</figure>`:""};
  function cadre(html,btns){
    app.innerHTML=`<header class="barre"><span class="logo">Le Grand Jeu du Nouvel An</span><span class="prog">${G.phase==="lobby"||G.phase==="end"?"":`Question ${G.n} sur ${G.total}`}</span><span class="droite"><b id="net" class="${online?"":"off"}">Connexion au serveur…</b>Code <strong>${G.code}</strong><button class="mini" id="son">${Son.on?"Son activé":"Son coupé"}</button></span></header><main class="scene">${G.phase==="lobby"?"":foule(G.phase==="end"?"fete":"")}${html}</main><footer class="regie">${btns}<div id="bulle" class="saute">${esc(pres.t)}</div><div id="anim">${animateur(pres.h)}</div></footer>`;
    $("#son").onclick=e=>{Son.on=!Son.on;e.target.textContent=Son.on?"Son activé":"Son coupé"};
    if($("#go"))$("#go").onclick=avancer;
    if($("#pause"))$("#pause").onclick=e=>{paused=!paused;e.target.textContent=paused?"Reprendre":"Pause";};
    if($("#passer"))$("#passer").onclick=()=>{paused=false;clearInterval(timer);suivante()};
    if($("#stop"))$("#stop").onclick=()=>{if(confirm("Arrêter la partie et passer au palmarès ?")){paused=false;fin()}}}
  const regie=go=>{paused=false;return `<button class="mini" id="stop">Arrêter</button>${G.phase==="res"?`<span id="prets"></span><button class="mini" id="go">${go}</button>`:`<button class="mini" id="pause">Pause</button><button class="mini" id="passer">Passer</button><button class="mini" id="go">${go}</button>`}`};
  function avancer(){Son.init();if(folie)return folie.fin();paused=false;
    if(G.phase==="lobby")lancer();else if(G.phase==="intro")suivante();else if(G.phase==="vs"||G.phase==="annonce")poser();else if(G.phase==="final")remise();else if(G.phase==="q")fermer();else if(G.phase==="pick"||G.phase==="judge")resultat();else if(G.phase==="res")suivante();else if(G.phase==="end"){G.phase="lobby";G.q=null;dire("vide");push();lobby()}}
  document.addEventListener("keydown",e=>{if($("dialog[open]"))return;if(e.key.toLowerCase()==="c"&&G.phase==="q"&&!e.ctrlKey&&!e.metaKey)return peteCable();if((e.code==="Space"||e.code==="Enter"||e.code==="ArrowRight")&&!e.repeat&&e.target.tagName!=="BUTTON"){e.preventDefault();avancer()}});
  const montre=`<div class="chrono"><span id="tps"></span></div>`;
  const panneau=()=>`<section class="panneau"><div class="type">${LABEL[G.q.type]}</div><h1 class="${G.q.text.length>62?"long":""}">${esc(G.q.text)}</h1>${G.q.ja?`<p class="qja" lang="ja">${esc(G.q.ja)}</p>`:""}</section>`;

  function lobby(){
    const qr=qrcode(0,"M");qr.addData(url());qr.make();const n=G.players.length;
    cadre(`<div class="lobby"><section class="panneau inscr"><h1>Scanne, prends ton selfie, entre sur le plateau</h1><div class="qr">${qr.createSvgTag({cellSize:4,margin:2,scalable:true})}</div><p>Pas de scan ? Va sur <b>${esc(location.host+location.pathname.replace(/index\.html$/,""))}</b><br>et tape le code</p><strong class="code">${G.code}</strong></section>
    <section class="gradins"><h2>${n?n+(n>1?" joueurs":" joueur"):"Le plateau est vide"}</h2><div class="faces n${n>12?"3":n>6?"2":"1"}">${G.players.map(p=>`<button class="kick" data-id="${esc(p.id)}" title="Retirer ${esc(p.name)}">${face(p.id)}</button>`).join("")||`<p class="vide">Les selfies apparaîtront ici.</p>`}</div></section></div>`,
    `<span class="note">${n<3?"Il faut au moins 3 joueurs":"Un selfie raté ? Clique dessus pour le refaire"}</span><button class="btn" id="go" ${n<3?"disabled":""}>Lancer la partie</button><button class="mini" id="photos">Photos${Photos.liste.length?` (${Photos.liste.length})`:""}</button>`);$("#photos").onclick=()=>gererPhotos();
    $$(".kick").forEach(b=>b.onclick=()=>{const id=b.dataset.id;if(confirm("Retirer "+nm(id)+" ? La personne pourra reprendre un selfie.")){G.players=G.players.filter(p=>p.id!==id);net.send({t:"kick",id});if(!G.players.length)dire("vide");push();lobby()}})}
  function compteur(){const e=$("#cpt");if(e){const a=attendus();e.innerHTML=a.map(id=>`<span class="pion ${id in G.ans?"ok":""}">${face(id,"xs")}</span>`).join("")}}
  function question(){
    const q=G.q;let x="";
    if(q.type==="curseur")x=`<div class="visé">${face(q.X,"xl")}<div class="ends"><span>${esc(q.a)}</span><i></i><span>${esc(q.b)}</span></div></div>`;
    if(q.type==="texte")x=`<div class="visé">${face(q.X,"xl")}<p class="consigne">Écrivez votre réponse. ${esc(nm(q.X))} choisira sa préférée.</p></div>`;
    if(q.type==="foudre")x=`<div class="duel">${face(q.Y,"xl")}<p class="consigne"><b>${esc(nm(q.Y))}</b> doit deviner ce que <b>${esc(nm(q.X))}</b> est en train d'écrire. Les autres parient.<span class="ja" lang="ja">${esc(nm(q.X))}さんが書いている答えを${esc(nm(q.Y))}さんが当てます。他の人は予想してね。</span></p>${face(q.X,"xl")}</div>`;
    if(q.type==="smash")x=`<div class="smash">${carteSmash()}</div><p class="consigne">Smash ou pass ? Votez, on verra qui a choisi quoi.</p>`;
    if(q.type==="qui"||q.type==="choix")x=`<p class="consigne">${q.n>1?"Choisissez deux personnes":"Votez sur vos téléphones"}. C'est anonyme.</p>`;
    cadre(`${panneau()}${x}<div class="bas"><div id="cpt"></div>${montre}</div>`,regie("Voir le résultat"));compteur()}
  const carteSmash=()=>{const p=G.q.photo&&Photos.get(G.q.photo);return p?`<img src="${p.img}" alt="">`:`<span class="emo">${G.q.e||"❓"}</span>`};
  const cartes=()=>`<div class="cartes c${G.q.order.length>8?"3":G.q.order.length>4?"2":"1"}">${G.q.order.map((id,i)=>`<div class="carte ${G.phase==="res"?(i===G.q.best?"best":G.q.best!=null?"perdu":""):""}" style="--i:${i}">${esc(G.ans[id])}</div>`).join("")}</div>`;
  function textes(){cadre(`${panneau()}${cartes()}<div class="bas"><p class="consigne">${esc(nm(G.q.X))} choisit sa réponse préférée</p>${montre}</div>`,regie("Passer le choix"))}
  function duelHtml(){const q=G.q,r=id=>id in G.ans?esc(G.ans[id]):"Rien écrit";return `<div class="duel rep"><div>${face(q.Y,"xl")}<small>a deviné</small><div class="carte">${r(q.Y)}</div></div><div>${face(q.X,"xl")}<small>avait écrit</small><div class="carte">${r(q.X)}</div></div></div>`}
  function duel(){cadre(`${panneau()}${duelHtml()}<div class="bas"><p class="consigne">${esc(nm(G.q.X))}, c'est bon ou pas ?</p>${montre}</div>`,regie("Sans verdict"))}
  /* Place les selfies au-dessus du curseur sur 3 rangées maximum, sans qu'ils se chevauchent */
  function ranger(vals){
    const E=9,R=[[],[],[]];
    vals.forEach((v,i)=>{let r=R.findIndex(l=>!l.length||v-l.at(-1).x>=E);
      if(r<0)r=R.map((l,k)=>[l.at(-1).x,k]).sort((a,b)=>a[0]-b[0])[0][1];
      R[r].push({i,x:R[r].length?Math.max(v,R[r].at(-1).x+E):v,r})});
    R.forEach(l=>{for(let k=l.length-1,m=100;k>=0;k--,m-=E)l[k].x=Math.min(l[k].x,m),m=Math.min(m,l[k].x)});
    const pos=[];R.flat().forEach(o=>pos[o.i]=o);return{pos,nb:R.filter(l=>l.length).length||1}}
  function montrer(){
    const q=G.q;let h="";
    if(q.type==="qui"||q.type==="choix"){
      const others=q.rank.filter(r=>!q.win.includes(r[0])),v=q.rank[0]?.[1];
      h=q.rank.length?`<div class="podium"><div class="projo"></div><div class="gagnants g${Math.min(q.win.length,4)}">${q.win.map(id=>face(id,q.win.length>3?"lg":"xxl")).join("")}</div><p class="score">${v} ${v>1?"votes":"vote"}${q.win.length>1?" chacun, égalité":""}</p><div class="autres">${others.map(([id,k])=>`<div>${face(id,"md")}<b>${k}</b></div>`).join("")}</div></div>`:`<p class="consigne grand">Personne n'a voté. Bande de lâches.</p>`}
    if(q.type==="curseur"){
      const tous=Object.entries(G.ans).filter(([id])=>id!==q.X&&pl(id)).sort((a,b)=>a[1]-b[1]),moy=tous.length?tous.reduce((a,e)=>a+e[1],0)/tous.length:null,soi=G.ans[q.X];
      const {pos,nb}=ranger(tous.map(e=>e[1]));
      h=`<div class="regle"><span class="bout">${esc(q.a)}</span><div class="rail" style="--nb:${nb}">${tous.map(([id,v],i)=>`<i style="left:${v}%;--i:${i}"></i><div class="posé" style="left:${pos[i].x}%;--r:${pos[i].r};--i:${i}">${face(id,"mini-f")}</div>`).join("")}${moy!=null?`<div class="groupe" style="left:${moy}%"><b>Moyenne du groupe</b></div>`:""}${soi!=null?`<div class="soi" style="left:${soi}%">${face(q.X,"md",false)}<b>${esc(nm(q.X))} se voit ici</b></div>`:""}</div><span class="bout">${esc(q.b)}</span></div>
      ${moy==null||soi==null?`<p class="consigne grand">${moy==null?"Personne n'a osé répondre.":esc(nm(q.X))+" n'a pas osé répondre."}</p>`:""}`}
    if(q.type==="smash"){const n=q.oui+q.non,o=q.oui>q.non;const camp=(b,t)=>{const l=G.players.filter(p=>G.ans[p.id]===b);return `<div class="camp ${b?"":"contre"}"><h2>${t}</h2><div>${l.map((p,i)=>`<span style="--i:${i}">${face(p.id,"mini-f")}</span>`).join("")||`<em>Personne</em>`}</div></div>`};h=n?`<div class="smash camps">${camp(true,"SMASH")}<div class="tampon-zone">${carteSmash()}${q.oui===q.non?"":`<b class="tampon ${o?"bon":""}">${o?"SMASH":"PASS"}</b>`}</div>${camp(false,"PASS")}</div><div class="jauge"><i style="flex:${q.oui}">${q.oui?`${q.oui} (${Math.round(q.oui/n*100)} %)`:""}</i><i style="flex:${q.non}">${q.non?`${q.non} (${Math.round(q.non/n*100)} %)`:""}</i></div>`:`<p class="consigne grand">Personne n'a osé répondre.</p>`}
    if(q.type==="texte")h=q.order.length?cartes()+`<p class="consigne grand">${q.best!=null?"Le choix de "+esc(nm(q.X))+". L'auteur peut se dénoncer.":"Pas de réponse préférée. Débattez."}</p>`:`<p class="consigne grand">Aucune réponse. Pauvre ${esc(nm(q.X))}.</p>`;
    if(q.type==="foudre"){const paris=Object.entries(G.ans).filter(([id])=>id!==q.X&&id!==q.Y),oui=paris.filter(e=>e[1]).length;
      h=duelHtml()+`<div class="verdict ${q.juste===true?"bon":"faux"}">${q.juste===true?"Trouvé !":q.juste===false?"Raté !":"Sans verdict"}</div>${paris.length?`<p class="consigne">${oui===0?"Personne ne croyait":oui+" sur "+paris.length+(oui>1?" croyaient":" croyait")} en ${esc(nm(q.Y))}.</p>`:""}`}
    cadre(panneau()+h,regie(G.n>=G.total?"Voir le palmarès":"Passer sans attendre"))}
  function palmares(){cadre(`<div class="palmares"><h1>Le palmarès</h1><div class="prix p${G.players.length>8?"3":"2"}">${G.players.map((p,i)=>`<div style="--i:${i}">${face(p.id,"lg")}<p>${esc(G.titles[p.id]||"")}</p></div>`).join("")}</div></div>`,`<span class="note">Les questions déjà posées ne ressortiront pas à la prochaine partie.</span><button class="btn" id="go">Rejouer</button>`)}
  function toast(t){const d=document.createElement("div");d.className="toast";d.textContent=t;document.body.append(d);setTimeout(()=>d.remove(),3000)}
  /* reprise après un rechargement de la page */
  Photos.charger().then(()=>{if(G.phase==="lobby"&&$("#photos")&&Photos.liste.length)$("#photos").textContent=`Photos (${Photos.liste.length})`;if(G.phase==="q"||G.phase==="res"){const z=$(".smash");if(z&&G.q.photo)G.phase==="res"?montrer():question()}});
  if(G.phase==="intro")intro();else if(G.phase==="vs"||G.phase==="annonce"||G.phase==="q")poser();else if(G.phase==="final")final();else if(G.phase==="pick"){dire("pick");textes();chrono(20,resultat)}else if(G.phase==="judge"){dire("juge");duel();chrono(20,resultat)}
  else if(G.phase==="res"){G.sursis=G.part=false;commenter();montrer();prets()}else if(G.phase==="end"){dire("fin");palmares()}else{dire("vide");lobby()}
  awake();addEventListener("beforeunload",e=>{if(G.players.length&&!TEST)e.preventDefault()});
}
