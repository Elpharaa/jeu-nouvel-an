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
async function gererPhotos(){
  await Photos.charger();const d=document.createElement("dialog");d.className="photos";document.body.append(d);
  const bloc=(k,t,s)=>`<section><h2>${t}</h2><p>${s}</p><label class="btn">Ajouter des photos<input type="file" accept="image/*" multiple data-pile="${k}" hidden></label><div class="vign">${Photos.pile(k).map(p=>`<figure><img src="${p.img}" alt="">${k==="smash"?`<input value="${esc(p.nom)}" data-nom="${p.id}" maxlength="40" placeholder="Nom affiché" aria-label="Nom affiché">`:""}<button class="mini" data-x="${p.id}">Retirer</button></figure>`).join("")}</div></section>`;
  const dessine=msg=>{d.innerHTML=`<header><h1>Tes photos</h1><button class="btn" id="fin">Fermer</button></header><p>Elles restent dans ce navigateur, sur ce PC. Elles ne sont ni publiées, ni envoyées aux téléphones. Demande leur accord aux personnes que tu mets.</p>${msg?`<p class="alerte">${esc(msg)}</p>`:""}${bloc("smash","Smash ou Pass","Les photos passent avant les cartes de base du jeu.")}${bloc("cable","Pétage de câble","Le présentateur coupe tout et en montre une au hasard. Sans photo, il prend un selfie de la soirée.")}`;
    $("#fin",d).onclick=()=>d.close();
    $$("[data-pile]",d).forEach(i=>i.onchange=async()=>{let rate=0;for(const f of i.files){try{await Photos.garder({id:rid(),pile:i.dataset.pile,img:await lirePhoto(f),nom:f.name.replace(/\.[^.]+$/,"").replace(/[_-]+/g," ").slice(0,40)})}catch(e){rate++}}dessine(rate?rate+" photo(s) illisible(s). Enregistre-les en JPG ou PNG puis réessaie.":"")});
    $$("[data-nom]",d).forEach(i=>i.onchange=()=>Photos.garder({...Photos.get(i.dataset.nom),nom:i.value.trim()}));
    $$("[data-x]",d).forEach(b=>b.onclick=async()=>{await Photos.jeter(b.dataset.x);dessine()})};
  dessine();d.onclose=()=>d.remove();d.showModal()}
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
