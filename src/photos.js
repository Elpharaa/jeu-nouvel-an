/* ===== PHOTOS PRIVÉES : gardées dans le navigateur de ce PC, jamais envoyées ni publiées =====
   pile « smash » = Smash ou Pass, pile « cable » = pétage de câble du présentateur */
const Photos={liste:[],
  db(){return this._d=this._d||new Promise((ok,no)=>{const r=indexedDB.open("jeu-nouvel-an",1);r.onupgradeneeded=()=>r.result.createObjectStore("photos",{keyPath:"id"});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})},
  async op(mode,f){const d=await this.db();return new Promise((ok,no)=>{const t=d.transaction("photos",mode),r=f(t.objectStore("photos"));t.oncomplete=()=>ok(r.result);t.onerror=()=>no(t.error)})},
  async charger(){try{this.liste=await this.op("readonly",s=>s.getAll())}catch(e){this.liste=[]}},
  async garder(p){await this.op("readwrite",s=>s.put(p));this.liste=[...this.liste.filter(x=>x.id!==p.id),p]},
  async jeter(id){await this.op("readwrite",s=>s.delete(id));this.liste=this.liste.filter(x=>x.id!==id)},
  pile(k){return this.liste.filter(p=>p.pile===k)},get(id){return this.liste.find(p=>p.id===id)}};
const lirePhoto=f=>new Promise((ok,no)=>{const i=new Image(),u=URL.createObjectURL(f);i.onload=()=>{const k=Math.min(1,1100/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement("canvas");c.width=i.naturalWidth*k;c.height=i.naturalHeight*k;c.getContext("2d").drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL("image/jpeg",.82))};i.onerror=()=>{URL.revokeObjectURL(u);no()};i.src=u});
/* Panneau d'ajout, affiché dans les Coulisses ou dans une fenêtre sur le plateau */
async function panneauPhotos(d,envoi){
  await Photos.charger();
  const bloc=(k,t,s)=>`<section><h3>${t} (${Photos.pile(k).length})</h3><p>${s}</p><label class="btn">Ajouter des photos<input type="file" accept="image/*" multiple data-pile="${k}" hidden></label><div class="vign">${Photos.pile(k).map(p=>`<figure><img src="${p.img}" alt="">${k==="smash"?`<input value="${esc(p.nom)}" data-nom="${p.id}" maxlength="40" placeholder="Nom affiché" aria-label="Nom affiché">`:""}<button class="mini" data-x="${p.id}">Retirer</button></figure>`).join("")}</div></section>`;
  const dessine=msg=>{d.innerHTML=`<p>Tes photos restent dans ce navigateur, sur cet appareil. Elles ne sont jamais publiées sur le site. Demande leur accord aux personnes que tu mets.</p>${msg?`<p class="alerte">${esc(msg)}</p>`:""}${bloc("smash","Smash ou Pass","Le nom sous la photo s'affiche en grand pendant le vote.")}${bloc("cable","Pétage de câble","Le présentateur coupe tout et en montre une au hasard.")}${envoi&&Photos.liste.length?`<section><h3>Envoyer au PC de la soirée</h3><p>Ouvre le plateau sur le PC, tape ici son code, puis accepte sur le PC.</p><form class="envoi"><input maxlength="4" autocapitalize="characters" autocomplete="off" placeholder="ABCD" aria-label="Code du plateau"><button class="btn">Envoyer ${Photos.liste.length} photo${Photos.liste.length>1?"s":""}</button></form><p class="etat" role="status"></p></section>`:""}`;
    $$("[data-pile]",d).forEach(i=>i.onchange=async()=>{let rate=0;for(const f of i.files){try{await Photos.garder({id:rid(),pile:i.dataset.pile,img:await lirePhoto(f),nom:f.name.replace(/\.[^.]+$/,"").replace(/[_-]+/g," ").slice(0,40)})}catch(e){rate++}}dessine(rate?rate+" photo(s) illisible(s). Enregistre-les en JPG ou PNG puis réessaie.":"")});
    $$("[data-nom]",d).forEach(i=>i.onchange=()=>Photos.garder({...Photos.get(i.dataset.nom),nom:i.value.trim()}));
    $$("[data-x]",d).forEach(b=>b.onclick=async()=>{await Photos.jeter(b.dataset.x);dessine()});
    if($(".envoi",d))$(".envoi",d).onsubmit=e=>{e.preventDefault();const c=$(".envoi input",d).value.trim().toUpperCase();if(/^[A-Z]{4}$/.test(c))envoyerPhotos(c,$(".etat",d),$(".envoi button",d));else $(".etat",d).textContent="Le code fait 4 lettres."}};
  dessine()}
async function gererPhotos(){const d=document.createElement("dialog");d.className="photos";d.innerHTML=`<header><h1>Tes photos</h1><button class="btn">Fermer</button></header><div></div>`;document.body.append(d);await panneauPhotos($("div",d));$("header .btn",d).onclick=()=>d.close();d.onclose=()=>d.remove();d.showModal()}
/* Téléphone -> PC : une photo à la fois, avec accusé de réception. Rien n'est stocké en route. */
const alleger=src=>new Promise(ok=>{const i=new Image();i.onload=()=>{let m=900,q=.75,u;do{const k=Math.min(1,m/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement("canvas");c.width=i.naturalWidth*k;c.height=i.naturalHeight*k;c.getContext("2d").drawImage(i,0,0,c.width,c.height);u=c.toDataURL("image/jpeg",q);m*=.85;q=Math.max(.5,q-.05)}while(u.length>170000);ok(u)};i.src=src});
async function envoyerPhotos(code,etat,bouton){
  bouton.disabled=true;etat.textContent="Connexion au plateau…";const lot=rid(),recus=new Set();let refus=false,vu=false;
  const net=new Net(code,m=>{if(m?.t==="state")vu=true;if(m?.t==="recu"&&m.lot===lot)recus.add(m.pid);if(m?.t==="refus"&&m.lot===lot)refus=true},()=>{});
  const att=(f,s)=>new Promise(r=>{const t=Date.now(),k=setInterval(()=>{if(f()||Date.now()-t>s*1000){clearInterval(k);r(!!f())}},150)});
  const fin=t=>{etat.textContent=t;bouton.disabled=false;net.fermer()};
  if(!await att(()=>vu,12))return fin("Aucun plateau trouvé avec ce code. Vérifie qu'il est ouvert sur le PC.");
  const l=[...Photos.liste];let n=0;
  for(const p of l){const img=await alleger(p.img);let ok=false;
    for(let e=0;e<4&&!ok&&!refus;e++){etat.textContent=n?`Photo ${n+1} sur ${l.length}…`:"Accepte sur le PC…";net.send({t:"perso",id:"envoi-"+lot,lot,pid:p.id,pile:p.pile,nom:p.nom,img,nb:l.length});ok=await att(()=>recus.has(p.id)||refus,n?7:25)&&!refus}
    if(refus)return fin("Envoi refusé sur le PC.");if(!ok)return fin(`Connexion coupée : ${n} photo(s) sur ${l.length} envoyée(s). Réessaie, il n'y aura pas de doublon.`);n++}
  fin(`C'est bon, ${n} photo${n>1?"s sont":" est"} sur le PC !`)}
/* Le présentateur pète un câble : coupe le jeu, montre une photo, puis reprend comme si de rien n'était */
function cable(img,fini){
  const cris=["STOP ! STOP STOP STOP !","COUPEZ TOUT ! COUPEZ !","JE N'EN PEUX PLUS !","SILENCE ! J'AI UN TRUC À MONTRER !"],apres=["Je voulais juste vous montrer ça.","Regardez-moi cette MERVEILLE.","Je n'ai AUCUNE explication.","J'y pense tous les soirs avant de dormir.","Voilà. C'est tout. C'est sublime."],reprise=["Bref. On en était où ?","Pardon. Je suis calme.","Ça va mieux. Reprenons."];
  const au=a=>a[Math.random()*a.length|0],d=document.createElement("div");d.className="cable";let t=[],clos=false;
  d.innerHTML=`<div class="folie"><img src="presentateur/tetes/defi.webp" alt=""><h1>${au(cris)}</h1></div>`;document.body.append(d);
  Son.non();[0,.45,.9].forEach((x,i)=>Son.note(300+i*140,x,.42,"sawtooth",.1));
  const fin=()=>{if(clos)return;clos=true;t.forEach(clearTimeout);d.remove();fini&&fini()};d.fin=fin;d.onclick=fin;
  t.push(setTimeout(()=>{d.innerHTML=`<div class="expo"><img src="${img}" alt=""><p>${au(apres)}</p></div>`;Son.ding();Son.applaudir(2)},2300));
  t.push(setTimeout(()=>{d.innerHTML=`<div class="folie calme"><img src="presentateur/tetes/neutre.webp" alt=""><h1>${au(reprise)}</h1></div>`},8300));
  t.push(setTimeout(fin,10300));return d}
