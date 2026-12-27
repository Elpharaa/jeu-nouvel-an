/* ================= TÉLÉPHONE ================= */
function joueur(code){
  document.body.className="tel";
  const K="na-moi"+SFX;let moi=store(localStorage,K)||{};if(!moi.id){moi.id=rid();store(localStorage,K,moi)}
  let S=null,photos={},vue="",dans=false,last=0,veut=false,rep=null,flux=null,essai=0;
  if(moi.code!==code){moi.code=null}else veut=!!moi.photo;
  const net=new Net(code,onMsg,ok=>{if(ok){net.send({t:"hello",id:moi.id},true)}});
  function join(){net.send({t:"join",id:moi.id,name:moi.name,photo:moi.photo},true)}
  function onMsg(m){
    if(!m)return;
    if(m.t==="kick"&&m.id===moi.id){veut=false;dans=false;moi.code=null;store(localStorage,K,moi);vue="";inscription("Ton selfie a été refusé. Refais-en un.");return}
    if(m.t==="photo"&&okImg(m.img)){photos[m.id]=m.img;$$(`img[data-id="${CSS.escape(m.id)}"]`).forEach(i=>i.src=m.img)}
    if(m.t!=="state")return;
    S=m;last=Date.now();dans=S.players.some(p=>p[0]===moi.id);
    if(veut&&!dans&&Date.now()-essai>2500){essai=Date.now();join()}
    if(dans){const need=S.players.map(p=>p[0]).filter(i=>!photos[i]);if(need.length&&Math.random()<.6)net.send({t:"need",id:moi.id,ids:need},true)}
    /* si le PC n'a pas reçu ma réponse, on la renvoie */
    if(rep&&rep.run===S.run&&rep.n===S.n&&rep.phase===S.phase&&!((S.phase==="q"||S.phase==="res")&&(S.done||[]).includes(moi.id)))net.send(rep,true);
    rendre()}
  setInterval(()=>{const perdu=last&&Date.now()-last>9000;$("#perdu")?.toggleAttribute("hidden",!perdu);
    if(perdu&&Date.now()-(net.re||0)>9000){net.re=Date.now();net.reopen()}},1500);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)net.send({t:"hello",id:moi.id},true)});
  const nom=id=>S.players.find(p=>p[0]===id)?.[1]||"?";
  const img=(id,c="")=>`<img class="${c}" data-id="${esc(id)}" alt="" ${photos[id]?`src="${photos[id]}"`:""}>`;
  function page(h){app.innerHTML=`<div id="perdu" hidden>Connexion perdue, je réessaie…</div><main class="p">${h}</main>`;scrollTo(0,0)}

  /* ----- Selfie + prénom ----- */
  function coupe(){flux?.getTracks().forEach(t=>t.stop());flux=null}
  function reduire(src,w,h,miroir){const c=document.createElement("canvas"),s=Math.min(w,h);c.width=c.height=260;const x=c.getContext("2d");if(miroir){x.translate(260,0);x.scale(-1,1)}x.drawImage(src,(w-s)/2,(h-s)/2,s,s,0,0,260,260);return c.toDataURL("image/jpeg",.72)}
  function inscription(msg){
    coupe();let photo=null;
    page(`<h1 class="petit">Le Grand Jeu du Nouvel An</h1><p class="info">${esc(msg||"Un selfie maintenant, ton prénom, et tu entres sur le plateau.")}</p>
    <div class="cam"><video playsinline muted autoplay hidden></video><img id="ap" alt="Ton selfie" hidden><span id="ph">Ta tête ici</span></div>
    <input type="file" id="f" accept="image/*" capture="user" hidden>
    <button class="btn plein" id="cam">Prendre mon selfie</button>
    <form id="ins"><label for="n">Ton prénom</label><input id="n" maxlength="14" autocomplete="given-name" value="${esc(moi.name||"")}"><button class="buzz" id="ok" disabled>J'entre</button></form>
    <p class="aide">Ta photo sert uniquement au jeu : elle passe de ton téléphone aux autres écrans et n'est enregistrée sur aucun serveur.</p>`);
    const v=$("video"),ap=$("#ap"),b=$("#cam"),maj=()=>$("#ok").disabled=!(photo&&$("#n").value.trim());
    const montre=d=>{photo=d;coupe();v.hidden=true;$("#ph").hidden=true;ap.src=d;ap.hidden=false;b.textContent="Refaire";maj()};
    b.onclick=async()=>{
      if(flux){if(!v.videoWidth)return;return montre(reduire(v,v.videoWidth,v.videoHeight,true))}
      try{flux=await navigator.mediaDevices.getUserMedia({video:{facingMode:"user"},audio:false});v.srcObject=flux;await v.play();v.hidden=false;ap.hidden=true;$("#ph").hidden=true;photo=null;maj();b.textContent="Clic-clac !"}
      catch(e){coupe();$("#f").click()}};
    $("#f").onchange=e=>{const f=e.target.files[0];if(!f)return;const i=new Image();i.onload=()=>{montre(reduire(i,i.naturalWidth,i.naturalHeight));URL.revokeObjectURL(i.src)};i.onerror=()=>{$(".info").textContent="Cette photo ne s'ouvre pas. Essaie encore."};i.src=URL.createObjectURL(f)};
    $("#n").oninput=maj;
    $("#ins").onsubmit=e=>{e.preventDefault();if(!photo||!$("#n").value.trim())return;moi.name=$("#n").value.trim();moi.photo=photo;moi.code=code;photos[moi.id]=photo;store(localStorage,K,moi);veut=true;essai=Date.now();join();awake();vue="att";attente("Tu entres sur le plateau…","Garde un œil sur le grand écran.")}}
  function attente(t,s,face){page(`<div class="att">${face||(moi.photo?`<img src="${moi.photo}" alt="">`:"")}<h1>${esc(t)}</h1><p>${esc(s||"")}</p></div>`)}

  /* ----- Écrans de jeu ----- */
  function envoyer(v){rep={t:"ans",id:moi.id,run:S.run,n:S.n,phase:S.phase,v};net.send(rep,true);navigator.vibrate?.(40);vue="";rendre()}
  const fait=()=>(rep&&rep.run===S.run&&rep.n===S.n&&rep.phase===S.phase)||((S.phase==="q"||S.phase==="res")&&(S.done||[]).includes(moi.id));
  const cle=()=>[S.run,S.phase,S.n,dans,fait()].join("|");
  function rendre(){
    if(!dans){if(!veut&&vue!=="ins"){vue="ins";inscription()}return}
    if(!moi.photo)moi.photo=photos[moi.id];
    const k=cle();if(k===vue)return;vue=k;const q=S.q;
    if(S.phase==="lobby")return attente("Tu es sur le plateau, "+nom(moi.id)+" !","La partie va commencer.");
    if(S.phase==="end")return attente((S.titles||{})[moi.id]||"C'est fini !","Ton titre officiel pour toute l'année prochaine.");
    if(S.phase==="intro")return attente("C'est parti !","Regarde le grand écran.");
    if(S.phase==="annonce")return attente("Question "+S.n,"Regarde le grand écran.");
    if(S.phase==="final")return attente("C'est la fin !","Le palmarès arrive.");
    if(S.phase==="vs")return attente(moi.id===q.X||moi.id===q.Y?"C'est ton duel !":"Duel !",nom(q.Y)+" contre "+nom(q.X));
    if(S.phase==="res"){if(fait())return attente("On attend les autres","La suite arrive dès que tout le monde est OK.");
      attente("Résultat","Regarde le grand écran, puis dis quand tu es OK pour la suite.");
      const b=document.createElement("button");b.className="buzz";b.textContent=S.n>=S.total?"OK, le palmarès !":"OK, suivante !";b.disabled=true;setTimeout(()=>b.disabled=false,2500);b.onclick=()=>envoyer(true);$(".att").append(b);return}
    if(fait())return attente("C'est envoyé !","Regarde le grand écran.");
    const tete=`<div class="type">${LABEL[q.type]}</div><h1 class="quest">${esc(q.text)}</h1>${q.ja?`<p class="qja" lang="ja">${esc(q.ja)}</p>`:""}`;
    if(S.phase==="pick"){
      if(moi.id!==q.X)return attente(nom(q.X)+" choisit","Les réponses sont sur le grand écran.",img(q.X));
      page(`${tete}<p class="info">Touche ta réponse préférée.</p><div class="liste">${S.texts.map((t,i)=>`<button class="prop" data-i="${i}">${esc(t)}</button>`).join("")}</div>`);
      $$(".prop").forEach(b=>b.onclick=()=>envoyer(+b.dataset.i));return}
    if(S.phase==="judge"){
      if(moi.id!==q.X)return attente("Verdict","C'est "+nom(q.X)+" qui décide.",img(q.X));
      page(`${tete}<p class="info">Les deux réponses sont sur le grand écran. ${esc(nom(q.Y))} a trouvé ?</p><div class="deux"><button class="oui">C'est bon</button><button class="non">C'est raté</button></div>`);
      $(".oui").onclick=()=>envoyer(true);$(".non").onclick=()=>envoyer(false);return}
    if(q.type==="qui"||q.type==="choix"){
      const l=S.players;let sel=[];
      page(`${tete}<p class="info">${q.n>1?"Choisis deux personnes. C'est anonyme.":"Tu peux te choisir. C'est anonyme."}</p><div class="grille">${l.map(p=>`<button data-id="${esc(p[0])}" aria-pressed="false">${img(p[0])}<span>${esc(p[1])}</span></button>`).join("")}</div><div class="colle"><button class="buzz" id="v" disabled>Valider</button></div>`);
      $$(".grille button").forEach(b=>b.onclick=()=>{const i=b.dataset.id;sel=sel.includes(i)?sel.filter(x=>x!==i):[...sel,i].slice(-q.n);$$(".grille button").forEach(x=>x.setAttribute("aria-pressed",sel.includes(x.dataset.id)));$("#v").disabled=sel.length!==q.n});
      $("#v").onclick=()=>envoyer(sel);return}
    if(q.type==="smash"){page(`${tete}<p class="info">Regarde la photo sur le grand écran. Ton selfie sera affiché dans ton camp.</p><div class="deux"><button class="oui">SMASH</button><button class="non">PASS</button></div>`);$(".oui").onclick=()=>envoyer(true);$(".non").onclick=()=>envoyer(false);return}
    if(q.type==="curseur"){
      const m=moi.id===q.X;
      page(`${tete}<div class="tete">${img(q.X)}</div><p class="info">${m?"C'est toi ! Place-toi honnêtement.":"Place le curseur. Ton selfie s'affichera à cet endroit."}</p><div class="curs"><input type="range" min="0" max="100" value="50" id="r" aria-label="${esc(q.a+" ou "+q.b)}"><div><span>${esc(q.a)}</span><span>${esc(q.b)}</span></div></div><button class="buzz" id="v">Valider</button>`);
      $("#v").onclick=()=>envoyer(+$("#r").value);return}
    if(q.type==="texte"&&moi.id===q.X)return attente("On parle de toi","Les autres écrivent. Tu choisiras ta réponse préférée.");
    if(q.type==="foudre"&&moi.id!==q.X&&moi.id!==q.Y){
      page(`${tete}<div class="tete">${img(q.Y)}</div><p class="info">${esc(nom(q.Y))} va trouver la bonne réponse ?</p><div class="deux"><button class="oui">Oui, facile</button><button class="non">Aucune chance</button></div>`);
      $(".oui").onclick=()=>envoyer(true);$(".non").onclick=()=>envoyer(false);return}
    const inf=q.type==="texte"?"Réponse anonyme. Lâche-toi.":moi.id===q.X?"C'est toi ! Écris la vraie réponse, sans la dire. "+nom(q.Y)+" doit la deviner.":"À toi de deviner ce que "+nom(q.X)+" écrit en ce moment.";
    page(`${tete}<p class="info">${esc(inf)}</p><form id="tx"><textarea id="t" maxlength="90" rows="3" aria-label="Ta réponse"></textarea><button class="buzz" id="v" disabled>Valider</button></form>`);
    $("#t").oninput=()=>$("#v").disabled=!$("#t").value.trim();$("#tx").onsubmit=e=>{e.preventDefault();const t=$("#t").value.trim();if(t)envoyer(t)}}
  if(veut){vue="att";attente("On te reconnecte…","Garde un œil sur le grand écran.")}else{vue="ins";inscription()}
}
/* ---------- Démarrage ---------- */
if(P.has("robots"))robots();else if(P.has("coulisses"))coulisses();else {const c=location.hash.slice(1).toUpperCase();if(/^[A-Z]{4}$/.test(c))joueur(c);else if(store(sessionStorage,"na-host")){hote();addEventListener("pointerdown",()=>Son.init(),{once:true})}else accueil();
if(!P.has("coulisses"))addEventListener("hashchange",()=>location.reload())}
