const CFG={url:"https://zpxkizajcgyshtqzahrq.supabase.co",key:"sb_publishable_7QzrmTqJDI6hk7gUn67rXw_MkmbCzqI"};
const P=new URLSearchParams(location.search),TEST=P.has("test"),SFX=P.get("p")||"";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const app=$("#app");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const rid=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,"0")).join("");
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const store=(s,k,v)=>{try{if(v===undefined)return JSON.parse(s.getItem(k));v===null?s.removeItem(k):s.setItem(k,JSON.stringify(v))}catch(e){return null}};
const okImg=s=>typeof s==="string"&&s.length<90000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(s);
const LABEL={qui:"Qui est le plus…",choix:"À toi de choisir",curseur:"Le curseur",foudre:"Question foudre",texte:"Réponse libre",smash:"Smash ou pass ?"};
/* « de Aicha » -> « d'Aicha » */
function phrase(q,names){return q.replace(/ ([?!»])/g,'\u00a0$1').replace(/« /g,'«\u00a0').replace(/\b([dq]u?e) \{([XY])\}/gi,(m,w,k)=>/^[aeiouyàâéèêëîïôöùû]/i.test(names[k]||"")?w.slice(0,-1)+"'"+names[k]:w+" "+names[k]).replace(/\{([XY])\}/g,(m,k)=>names[k]||"?")}

/* ---------- Liaison temps réel ---------- */
class Net{
  constructor(code,on,status){this.code=code;this.on=on;this.status=status;this.q=[];this.ok=false;this.open();
    setInterval(()=>{if(this.ok&&this.q.length)this.raw(this.q.shift())},110)}
  open(){
    if(TEST){this.bc=new BroadcastChannel("na-"+this.code);this.bc.onmessage=e=>this.on(e.data);this.ok=true;setTimeout(()=>this.status(true));return}
    this.sb=this.sb||supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:false,autoRefreshToken:false,storageKey:"jeu-nouvel-an"}});
    const ch=this.ch=this.sb.channel("jeu-nouvel-an-"+this.code,{config:{broadcast:{self:false}}});
    ch.on("broadcast",{event:"m"},m=>{if(ch===this.ch)this.on(m.payload)}).subscribe(s=>{
      if(ch!==this.ch)return;
      this.ok=s==="SUBSCRIBED";this.status(this.ok);
      if(!this.ok)this.retry()});
  }
  retry(){clearTimeout(this.rt);this.rt=setTimeout(()=>{if(!this.ok)this.reopen()},4000)}
  async reopen(){if(TEST)return;const old=this.ch;this.ch=null;this.ok=false;try{await this.sb.removeChannel(old)}catch(e){}this.open()}
  fermer(){this.ok=false;this.retry=()=>{};if(this.bc)this.bc.close();else if(this.ch){const c=this.ch;this.ch=null;this.sb.removeChannel(c)}}
  raw(m){TEST?this.bc.postMessage(m):this.ch.send({type:"broadcast",event:"m",payload:m})}
  send(m,only){if(only)this.q=this.q.filter(x=>x.t!==m.t);this.q.push(m)}
}
async function awake(){try{await navigator.wakeLock?.request("screen")}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(!document.hidden)awake()});

/* ---------- Sons (fabriqués, aucun fichier) ---------- */
const Son={on:true,init(){try{this.c=this.c||new AudioContext();this.c.resume()}catch(e){}},
  note(f,t,d,type="square",v=.07){if(!this.on||!this.c)return;const c=this.c,o=c.createOscillator(),g=c.createGain(),s=c.currentTime+t;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g).connect(c.destination);o.start(s);o.stop(s+d)},
  roul(d){if(!this.on||!this.c)return;const c=this.c,n=c.sampleRate*d|0,b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++){const t=i/c.sampleRate;a[i]=(Math.random()*2-1)*Math.exp(-((t*24)%1)*5)*(.25+.75*t/d)}const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();f.type="lowpass";f.frequency.value=900;g.gain.value=.4;s.buffer=b;s.connect(f).connect(g).connect(c.destination);s.start()},
  jingle(){[523,659,784,1047].forEach((f,i)=>this.note(f,i*.09,.25))},
  bip(){this.note(880,0,.09,"triangle",.12)},
  ding(){[784,988,1175,1568].forEach((f,i)=>this.note(f,i*.07,.5,"triangle",.13))},
  non(){this.note(150,0,.6,"sawtooth",.1);this.note(142,0,.6,"sawtooth",.1)},
  tic(){this.note(1200,0,.04,"square",.05)}};

/* ---------- Accueil ---------- */
function accueil(){
  document.body.className="accueil";
  app.innerHTML=`<main class="home"><div class="enseigne"><h1>Le Grand Jeu<br>du Nouvel An</h1></div>
  <p class="sous">Les questions portent sur vous. Désolé d'avance.</p>
  <button class="buzz" id="h">Ouvrir le plateau</button><p class="aide">Sur le PC relié au grand écran</p>
  <form id="j"><label for="c">Tu joues ? Tape le code affiché sur le grand écran</label><div><input id="c" maxlength="4" autocomplete="off" autocapitalize="characters" placeholder="ABCD"><button class="btn">Rejoindre</button></div></form><a class="aide" href="?coulisses">Coulisses : questions, danses et répliques</a></main>`;
  $("#h").onclick=()=>{Son.init();hote()};
  $("#j").onsubmit=e=>{e.preventDefault();const c=$("#c").value.trim().toUpperCase();if(/^[A-Z]{4}$/.test(c)){location.hash=c}else $("#c").focus()};
}
