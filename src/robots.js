/* ===== Faux joueurs pour tester seul : ouvrir  ?robots#CODE  dans un autre onglet ===== */
function robots(){
  const code=location.hash.slice(1).toUpperCase();document.body.className="tel";
  const R=["Robot Gigi","Robot Momo","Robot Lulu","Robot Kiki","Robot Dédé"].map((name,i)=>{const c=document.createElement("canvas");c.width=c.height=200;const x=c.getContext("2d");x.fillStyle=["#1d8a5b","#e5352b","#b57a00","#3c6ea8","#8a3f6b"][i];x.fillRect(0,0,200,200);x.fillStyle="#fff3d9";x.font="700 110px sans-serif";x.textAlign="center";x.fillText(name[6],100,138);return{id:"robot-"+rid(),name,photo:c.toDataURL("image/jpeg",.7)}});
  app.innerHTML=`<main class="p"><div class="att"><h1>5 robots jouent</h1><p id="r">Connexion…</p></div></main>`;
  const txt=["Une raclette géante","Mario Kart","22","Un abonnement à la salle","Aucune idée"],pris=a=>a[Math.random()*a.length|0],dit={};let S=null;
  const net=new Net(code,m=>{if(m?.t==="state")S=m},()=>{});
  setInterval(()=>{if(!S)return;$("#r").textContent="Partie "+code+", tu peux laisser cet onglet ouvert.";
    const ids=S.players.map(p=>p[0]),abs=R.find(r=>!ids.includes(r.id));if(abs){net.send({t:"join",...abs});return}
    const q=S.q;if(!q)return;
    for(const r of R){const k=[S.run,S.n,S.phase,r.id].join();if((dit[k]||0)>Date.now()-6000||((S.phase==="q"||S.phase==="res")&&S.done.includes(r.id)))continue;let v;
      if(S.phase==="pick"){if(r.id!==q.X)continue;v=Math.random()*S.texts.length|0}
      else if(S.phase==="judge"){if(r.id!==q.X)continue;v=Math.random()<.5}
      else if(S.phase==="res"){const a=[S.run,S.n].join();dit[a]=dit[a]||Date.now();if(Date.now()-dit[a]<5000)continue;v=true}
      else if(S.phase!=="q")continue;
      else if(q.type==="qui"||q.type==="choix")v=mix(ids).slice(0,q.n);
      else if(q.type==="smash")v=Math.random()<.5;
      else if(q.type==="curseur")v=Math.random()*100|0;
      else if(q.type==="texte"){if(r.id===q.X)continue;v=pris(txt)}
      else v=r.id===q.X||r.id===q.Y?pris(txt):Math.random()<.5;
      dit[k]=Date.now();net.send({t:"ans",id:r.id,run:S.run,n:S.n,phase:S.phase,v});return}},900)}
