import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js";
const catalog=[
{id:"gold",name:"Japon Balığı",emoji:"🐠",rarity:"Yaygın",price:0,color:0xffa72c,bodyScale:.72,growthRate:1},{id:"clown",name:"Palyaço Balığı",emoji:"🐠",rarity:"Yaygın",price:0,color:0xff7b22,bodyScale:.62,growthRate:1.05},{id:"betta",name:"Beta Balığı",emoji:"🐟",rarity:"Nadir",price:120,color:0x176fe9,bodyScale:.58,growthRate:.8},{id:"seahorse",name:"Denizatı",emoji:"🐉",rarity:"Nadir",price:160,color:0xffc34e,bodyScale:.48,growthRate:.65},{id:"axolotl",name:"Axolotl",emoji:"🩷",rarity:"Epik",price:280,color:0xf4a6ca,bodyScale:.68,growthRate:.7},{id:"octopus",name:"Ahtapot",emoji:"🐙",rarity:"Epik",price:350,color:0xff6c7c,bodyScale:.82,growthRate:.65},{id:"ray",name:"Vatoz",emoji:"🪽",rarity:"Efsanevi",price:520,color:0x6579bd,bodyScale:1.25,growthRate:.7},{id:"shark",name:"Köpek Balığı",emoji:"🦈",rarity:"Efsanevi",price:700,color:0x7797b4,bodyScale:1.5,growthRate:.6},{id:"turtle",name:"Deniz Kaplumbağası",emoji:"🐢",rarity:"Nadir",price:190,color:0x56ad75,bodyScale:1.15,growthRate:.55},{id:"jelly",name:"Denizanası",emoji:"🪼",rarity:"Epik",price:420,color:0xd58bff,bodyScale:.85,growthRate:.5},{id:"dragon",name:"Ejderha Balığı",emoji:"🐉",rarity:"Mitik",price:950,color:0xd85b4e,bodyScale:1.1,growthRate:.55},{id:"crystal",name:"Kristal Balık",emoji:"💎",rarity:"Gizemli",price:1200,color:0x67e9f2,bodyScale:.9,growthRate:.5}];
const initial={coins:12450,gems:320,food:85,level:12,xp:820,xpMax:1500,pets:[{id:"gold",name:"Altın",level:8},{id:"clown",name:"Mercan",level:5},{id:"betta",name:"Maviş",level:4},{id:"turtle",name:"Zeytin",level:3}],fedToday:3,coinsToday:750,boughtToday:0,eventProgress:0,eventStartedAt:0,eventClaimed:false,soundEnabled:true,score:0,growth:0,cosmeticCoins:0,cosmetics:["cap_blue"],equippedCosmetics:{},taskStats:{feed:0,earn:0,buy:0,eat:0}};
let state;try{state={...initial,...JSON.parse(localStorage.getItem("octopus-game-v2")||"{}")};if(!Array.isArray(state.pets))state.pets=initial.pets}catch{state={...initial,pets:initial.pets.map(x=>({...x}))}}
const $=id=>document.getElementById(id), getPet=id=>catalog.find(x=>x.id===id);
function save(){localStorage.setItem("octopus-game-v2",JSON.stringify(state));render();window.dispatchEvent(new CustomEvent("aquaworld-state-change",{detail:state}))}
window.AquaWorldGetState=()=>state;
window.AquaWorldApplyCoinDelta=delta=>{state.coins=Math.max(0,(Number(state.coins)||0)+Number(delta||0));save()};
window.addEventListener("aquaworld-cloud-restore",e=>{if(e.detail&&typeof e.detail==="object"){state={...initial,...e.detail};if(!Array.isArray(state.pets))state.pets=initial.pets.map(x=>({...x}));save();toast("Bulut kaydın yüklendi!")}});
let toastTimer;function toast(s){const el=$("toast");el.textContent=s;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),1900)}

let audioContext=null,ambientNodes=null;
function ensureAudio(){if(!state.soundEnabled)return null;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;if(!audioContext)audioContext=new C();if(audioContext.state==="suspended")audioContext.resume();if(!ambientNodes){const master=audioContext.createGain();master.gain.value=.025;master.connect(audioContext.destination);const osc=audioContext.createOscillator(),filter=audioContext.createBiquadFilter(),gain=audioContext.createGain();osc.type="sine";osc.frequency.value=72;filter.type="lowpass";filter.frequency.value=180;gain.gain.value=.15;osc.connect(filter);filter.connect(gain);gain.connect(master);osc.start();ambientNodes={master,osc,gain}}return audioContext}catch{return null}}
function soundFx(kind){const ctx=ensureAudio();if(!ctx)return;const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();o.connect(g);g.connect(ctx.destination);o.type="sine";o.frequency.setValueAtTime(kind==="treasure"?620:480,t);o.frequency.exponentialRampToValueAtTime(kind==="treasure"?1240:920,t+.16);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(kind==="treasure"?.1:.045,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+(kind==="treasure"?.6:.2));o.start(t);o.stop(t+(kind==="treasure"?.62:.22))}

function render(){ $("coins").textContent=state.coins.toLocaleString("tr-TR");$("gems").textContent=state.gems;$("food").textContent=state.food;$("level").textContent=state.level;$("xp").textContent=state.xp;$("xp-max").textContent=state.xpMax;$("xp-fill").style.width=Math.min(100,state.xp/state.xpMax*100)+"%";renderMissionPreview()}
function gainXp(n){state.xp+=n;while(state.xp>=state.xpMax){state.xp-=state.xpMax;state.level++;state.xpMax=Math.round(state.xpMax*1.16);toast("Seviye atladın! Seviye "+state.level)}}
function feed(){if(state.food<1)return toast("Mama stoğun bitti!");state.food--;state.fedToday=Math.min(5,state.fedToday+1);state.taskStats=state.taskStats||{feed:0,earn:0,buy:0,eat:0};state.taskStats.feed++;state.pets.forEach(p=>{p.level+=(Math.random()>.55?1:0)});gainXp(100);save();fish.forEach(f=>f.userData.boost=1);soundFx("bubble");toast("Balıkların beslendi! +100 XP")}
function modal(title,html){$("modal-content").innerHTML='<h2>'+title+'</h2>'+html;$("modal").classList.remove("hidden")}
function closeModal(){$("modal").classList.add("hidden")}
function petCards(){return state.pets.map(p=>{const c=getPet(p.id);return '<div class="pet-card"><div class="pet-emoji">'+c.emoji+'</div><b>'+p.name+'</b><small>'+c.name+' · Seviye '+p.level+'</small></div>'}).join("")}
function showPets(){modal("Pet Koleksiyonum",'<p>Akvaryumundaki dostların ve gelişim seviyeleri.</p><div class="modal-grid">'+petCards()+'</div><button class="modal-main-button" data-action="shop">Yeni pet keşfet</button>')}
function showShop(){const owned=state.pets.map(p=>p.id);const items=catalog.filter(c=>!owned.includes(c.id));modal("Okyanus Mağazası",'<p>Yeni bir dost seç. Her pet akvaryumuna katılır!</p><div class="modal-grid">'+items.map(c=>'<div class="pet-card"><div class="pet-emoji">'+c.emoji+'</div><b>'+c.name+'</b><small>'+c.rarity+' · '+c.price.toLocaleString("tr-TR")+' coin</small><button data-buy="'+c.id+'">Satın al</button></div>').join("")+'</div>')}
function buy(id){const c=getPet(id);if(!c)return;if(state.coins<c.price)return toast("Yeterli paran yok!");state.coins-=c.price;state.taskStats=state.taskStats||{feed:0,earn:0,buy:0,eat:0};state.taskStats.buy++;state.coinsToday+=c.price;state.pets.push({id,name:c.name,level:1,growth:0});state.boughtToday++;addFish(id,state.pets[state.pets.length-1]);save();showShop();toast(c.name+" akvaryumuna katıldı!")}
const missionPool=[
{id:"feed",title:"Balıklarını besle",unit:"kez",target:4,reward:120,read:()=>state.taskStats?.feed||0},
{id:"buy",title:"Yeni bir canlı edin",unit:"canlı",target:1,reward:180,read:()=>state.taskStats?.buy||0},
{id:"eat",title:"Açık okyanusta küçük balık ye",unit:"balık",target:3,reward:150,read:()=>state.taskStats?.eat||0},
{id:"earn",title:"Coin kazan",unit:"coin",target:250,reward:130,read:()=>state.taskStats?.earn||0},
{id:"level",title:"Balıklarından birini geliştir",unit:"seviye",target:1,reward:160,read:()=>state.growth||0}
];
function ensureDailyMissions(){
 const day=new Date().toLocaleDateString("en-CA");
 if(state.dailyMissionDay!==day||!Array.isArray(state.dailyMissions)||state.dailyMissions.length!==3){
  if(!localStorage.getItem("aqua-task-seed"))localStorage.setItem("aqua-task-seed",Math.random().toString(36).slice(2)+Date.now().toString(36));const pool=[...missionPool],seed=(()=>{let n=0;for(const ch of localStorage.getItem("aqua-task-seed"))n=(n*31+ch.charCodeAt(0))>>>0;return n||1})();
  let n=(seed+Number(day.replaceAll("-",""))*2654435761)>>>0;
  const rand=()=>{n=(1664525*n+1013904223)>>>0;return n/4294967296};
  const chosen=[];while(chosen.length<3&&pool.length){const i=Math.floor(rand()*pool.length);chosen.push(pool.splice(i,1)[0])}
  state.dailyMissionDay=day;state.dailyMissions=chosen.map(m=>({id:m.id,target:m.target,reward:m.reward,claimed:false}));
  state.taskStats={feed:0,earn:0,buy:0,eat:0};save();
 }
}
function showMissions(){
 ensureDailyMissions();
 const rows=state.dailyMissions.map(m=>{const def=missionPool.find(x=>x.id===m.id);const value=Math.min(m.target,def.read());const done=value>=m.target;return '<div class="mission-card"><div class="mission-heading"><b>'+def.title+'</b><strong>+'+m.reward+' 🪙</strong></div><div class="mission-track"><i style="width:'+Math.round(value/m.target*100)+'%"></i></div><small>'+value.toLocaleString("tr-TR")+' / '+m.target.toLocaleString("tr-TR")+' '+def.unit+'</small><button class="mission-claim" data-mission="'+m.id+'" '+(!done||m.claimed?'disabled':'')+'>'+(m.claimed?'Alındı':done?'Ödülü al':'Devam et')+'</button></div>'}).join("");
 modal("Günlük Görevler",'<p>Her gün değişen 3 görev. Aynı gün içinde görev türleri tekrarlanmaz.</p><div class="mission-grid">'+rows+'</div>');
}
function renderMissionPreview(){const root=$("daily-mission-preview");if(!root)return;ensureDailyMissions();root.innerHTML=state.dailyMissions.map(m=>{const def=missionPool.find(x=>x.id===m.id),value=Math.min(m.target,def.read()),done=value>=m.target;return '<div class="daily-row"><i class="'+(done?"":"pending")+'">'+(done?"✓":"•")+'</i><span>'+def.title+' (<b>'+value+'/'+m.target+'</b>)</span></div>'}).join("");}
function claimMission(id){
 const m=state.dailyMissions?.find(x=>x.id===id);if(!m||m.claimed)return;
 const def=missionPool.find(x=>x.id===id);if(!def||def.read()<m.target)return toast("Görev henüz tamamlanmadı.");
 m.claimed=true;state.coins+=m.reward;state.taskStats.earn+=m.reward;gainXp(40);save();showMissions();soundFx("treasure");toast("Görev ödülü: +"+m.reward+" coin");
}

function eventRemaining(){return Math.max(0,172800000-(Date.now()-(state.eventStartedAt||0)))}
function clearEventBubbles(){eventBubbles.forEach(b=>{scene.remove(b);b.geometry.dispose();b.material.dispose()});eventBubbles.length=0}
function spawnTreasureBubbles(){clearEventBubbles();if(!state.eventStartedAt||state.eventClaimed||eventRemaining()<=0)return;for(let i=0;i<Math.max(0,10-(state.eventProgress||0));i++){const mat=new THREE.MeshPhysicalMaterial({color:0xffd65c,emissive:0x9a5c00,emissiveIntensity:1.2,metalness:.2,roughness:.12,transparent:true,opacity:.9});const b=new THREE.Mesh(new THREE.SphereGeometry(.23,18,14),mat);b.position.set((Math.random()-.5)*17,-1+Math.random()*6,-.5+Math.random()*2);b.userData={eventBubble:true,phase:Math.random()*6,baseY:b.position.y};b.add(new THREE.Mesh(new THREE.TorusGeometry(.3,.025,8,28),new THREE.MeshBasicMaterial({color:0xffef9a})));scene.add(b);eventBubbles.push(b)}}
function collectTreasureBubble(b){const i=eventBubbles.indexOf(b);if(i<0)return;scene.remove(b);eventBubbles.splice(i,1);soundFx("bubble");state.eventProgress=Math.min(10,(state.eventProgress||0)+1);if(state.eventProgress>=10){state.coins+=500;state.gems+=50;state.eventClaimed=true;clearEventBubbles();soundFx("treasure");toast("Hazine bulundu! +500 coin · +50 elmas")}else{toast("Altın baloncuk! "+state.eventProgress+"/10");spawnTreasureBubbles()}save()}
function showTreasureEvent(){const active=!!state.eventStartedAt&&!state.eventClaimed&&eventRemaining()>0;modal("Kayıp Okyanus Hazinesi",'<p>10 altın baloncuğu bul ve hazineyi aç!</p><div class="modal-list"><div>Toplanan baloncuk <b>'+Math.min(10,state.eventProgress||0)+'/10</b></div><div>Ödül <b>500 coin + 50 elmas</b></div></div><button class="modal-main-button" id="event-start">Hazine avını başlat / devam et</button>');$("event-start").onclick=()=>{if(state.eventClaimed)return toast("Bu etkinliği zaten tamamladın! Yeni hazine yakında.");if(!active){state.eventProgress=0;state.eventStartedAt=Date.now();state.eventClaimed=false;spawnTreasureBubbles();save()}closeModal();ensureAudio();soundFx("treasure");toast("Hazine avı başladı! Altın baloncuklara tıkla.")}}

function action(name){switch(name){case"online":window.OctopusOnline?.open();break;case"pets":showPets();break;case"shop":showShop();break;case"catch":showShop();break;case"cosmetics":cosmeticShop();break;case"feed":feed();break;case"missions":showMissions();break;case"rewards":modal("Günlük Ödüller",'<p>Her gün akvaryumuna uğra, ödüllerini topla.</p><div class="modal-list"><div>Günlük giriş ödülü <b>+250 coin</b></div><div>5 besleme tamamla <b>+100 gem</b></div></div><button class="modal-main-button" id="claim">Giriş ödülünü al</button>');$("claim").onclick=()=>{if(localStorage.getItem("octopus-reward-date")===new Date().toDateString())return toast("Bugünkü ödülünü zaten aldın.");localStorage.setItem("octopus-reward-date",new Date().toDateString());state.coins+=250;save();closeModal();toast("+250 coin kazandın!")};break;case"settings":modal("Ayarlar",'<div class="modal-list"><div>Ses efektleri <b>Açık</b></div><div>Grafik kalitesi <b>Yüksek</b></div><div>Kayıt <b>Bu cihazda</b></div></div><p>Oyun ilerlemen bu tarayıcıda saklanır.</p>');break;case"admin":modal("Yönetim Paneli",'<p>Yönetici araçları yalnızca güvenli sunucu doğrulaması ve yetkili yönetici hesabı bağlandığında açılacaktır.</p><div class="modal-list"><div>Oyun durumu <b>Aktif</b></div><div>Pet türü <b>12</b></div><div>Güvenli yönetici erişimi <b>Kurulmadı</b></div></div>');break;case"aquarium":modal("Akvaryum",'<p>Canlı akvaryumun şu anda ekranda. Balıkların kendi rotalarında yüzüyor.</p><div class="modal-list"><div>Su sıcaklığı <b>24°C</b></div><div>Su kalitesi <b>Mükemmel</b></div><div>Canlı sayısı <b>'+state.pets.length+'</b></div></div>');break;case"inventory":showInventory();break;case"events":showTreasureEvent();break;case"leaderboard":modal("Dünya Sıralaması",'<p>En yüksek skor yapan okyanus kaşifleri.</p><div id="leaderboard-list" class="modal-list">Sıralama yükleniyor...</div>');window.OctopusOnline?.loadLeaderboard?.();break;case"events-old":modal("Okyanus Etkinliği",'<p>Etkinlik başladı! Nadir balık yakalama şansı iki katına çıktı.</p><div class="modal-list"><div>Etkinlik süresi <b>2g 14s</b></div><div>Özel ödül <b>Gizemli yumurta</b></div></div>');break}}
document.addEventListener("click",e=>{const b=e.target.closest("[data-action]");if(b){document.querySelectorAll(".side-btn").forEach(x=>x.classList.toggle("active",x===b));action(b.dataset.action);return}const buyBtn=e.target.closest("[data-buy]");if(buyBtn)buy(buyBtn.dataset.buy);const missionBtn=e.target.closest("[data-mission]");if(missionBtn)claimMission(missionBtn.dataset.mission);const cosmeticBtn=e.target.closest("[data-cosmetic-buy]");if(cosmeticBtn)buyCosmetic(cosmeticBtn.dataset.cosmetic);const equipBtn=e.target.closest("[data-cosmetic-equip]");if(equipBtn)equipCosmetic(equipBtn.dataset.cosmetic);const inventorySelect=e.target.closest("[data-inventory-select]");if(inventorySelect){const p=state.pets.find(x=>x.id===inventorySelect.dataset.inventorySelect);if(p){selectedFish=fish.find(f=>f.userData.petData?.id===p.id)||selectedFish;showInventory();toast(p.name+" seçildi.")}}const inventoryEquip=e.target.closest("[data-inventory-equip]");if(inventoryEquip){equipCosmetic(inventoryEquip.dataset.inventoryEquip);showInventory()}});
$("modal-close").onclick=closeModal;$("modal").addEventListener("click",e=>{if(e.target===$("modal"))closeModal()});
render();

// Three-dimensional underwater world
const host=$("ocean-scene"),scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x087db1,.0024);
const camera=new THREE.PerspectiveCamera(48,innerWidth/innerHeight,.1,900);camera.position.set(0,3.4,15);camera.lookAt(0,1.2,0);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;host.prepend(renderer.domElement);renderer.domElement.setAttribute("aria-label","Hareketli 3D akvaryum ve yüzen balıklar");
scene.add(new THREE.HemisphereLight(0xb8f5ff,0x183b52,2.0));
const key=new THREE.DirectionalLight(0xe7fbff,3.1);key.position.set(-5,12,8);scene.add(key);
const aquaFill=new THREE.PointLight(0x20c9ef,32,28,2);aquaFill.position.set(4,3,4);scene.add(aquaFill);
const reefFill=new THREE.PointLight(0x19a8a0,18,22,2);reefFill.position.set(-8,-.5,-3);scene.add(reefFill);
// Sun shafts: soft translucent columns fading into the blue water
for(let i=0;i<7;i++){const beam=new THREE.Mesh(new THREE.ConeGeometry(.55+i*.11,11,24,1,true),new THREE.MeshBasicMaterial({color:0xb7f7ff,transparent:true,opacity:.035,depthWrite:false,side:THREE.DoubleSide}));beam.position.set(-7+i*2.2,3.4,-6);beam.rotation.z=Math.PI;scene.add(beam)}
// Fine suspended plankton catches the light
const planktonGeo=new THREE.BufferGeometry(),planktonPos=[];for(let i=0;i<950;i++)planktonPos.push((Math.random()-.5)*27,(Math.random()-.5)*12,(Math.random()-.5)*11-2);
planktonGeo.setAttribute("position",new THREE.Float32BufferAttribute(planktonPos,3));
scene.add(new THREE.Points(planktonGeo,new THREE.PointsMaterial({color:0xc8f8ff,size:.025,transparent:true,opacity:.42,sizeAttenuation:true})));
const floor=new THREE.Mesh(new THREE.PlaneGeometry(360,360,1,1),new THREE.MeshStandardMaterial({color:0xb9a77b,roughness:1,metalness:0}));floor.rotation.x=-Math.PI/2;floor.position.set(0,-2.3,-2);scene.add(floor);
// Natural seabed: scattered stones, shells and subtle sand ripples
const stoneMat=new THREE.MeshStandardMaterial({color:0x647f78,roughness:.94});
const shellMat=new THREE.MeshStandardMaterial({color:0xd8c69b,roughness:.7});
for(let i=0;i<115;i++){const stone=new THREE.Mesh(new THREE.DodecahedronGeometry(.08+Math.random()*.22,0),i%5===0?shellMat:stoneMat);stone.position.set((Math.random()-.5)*24,-2.2+Math.random()*.06,-5+Math.random()*7);stone.scale.set(1+Math.random(),.35+Math.random()*.5,.7+Math.random());stone.rotation.y=Math.random()*Math.PI;scene.add(stone)}
for(let i=0;i<18;i++){const shell=new THREE.Mesh(new THREE.SphereGeometry(.12,12,8,0,Math.PI*2,0,Math.PI*.55),shellMat);shell.position.set((Math.random()-.5)*22,-2.19,-4+Math.random()*5);shell.scale.set(1.35,.45,.8);scene.add(shell)}
const ruinsMat=new THREE.MeshStandardMaterial({color:0x236b86,roughness:.9});for(let side of [-1,1]){for(let i=0;i<5;i++){const x=side*(5.5+i*.45),h=3.4+(i%3)*.55;const col=new THREE.Mesh(new THREE.CylinderGeometry(.28,.38,h,8),ruinsMat);col.position.set(x,h/2-1.8,-4.8);scene.add(col);const cap=new THREE.Mesh(new THREE.BoxGeometry(.9,.25,.9),ruinsMat);cap.position.set(x,h-1.65,-4.8);scene.add(cap)}const arch=new THREE.Mesh(new THREE.TorusGeometry(2.4,.28,8,24,Math.PI),ruinsMat);arch.position.set(side*7,1,-5);arch.rotation.z=Math.PI;scene.add(arch)}
const coralColors=[0xff7bb4,0xf3a5e8,0x76e4b9,0xffb65e,0x9b8bff];for(let i=0;i<60;i++){const x=(Math.random()-.5)*23,z=-3.4+Math.random()*1.7,h=.3+Math.random()*1.3;const mat=new THREE.MeshStandardMaterial({color:coralColors[i%coralColors.length],roughness:.6});const stem=new THREE.Mesh(new THREE.CylinderGeometry(.035,.12,h,7),mat);stem.position.set(x,-2.15+h/2,z);stem.rotation.z=(Math.random()-.5)*.45;scene.add(stem);for(let j=0;j<3;j++){const branch=new THREE.Mesh(new THREE.SphereGeometry(.12+Math.random()*.08,8,7),mat);branch.position.set(x+(Math.random()-.5)*.35,-2.15+h*.75+Math.random()*.3,z);scene.add(branch)}}
const plants=[];for(let i=0;i<26;i++){const g=new THREE.Group(),x=(Math.random()-.5)*22,z=-1.5+Math.random()*2;for(let j=0;j<3;j++){const leaf=new THREE.Mesh(new THREE.ConeGeometry(.17,.95,7),new THREE.MeshStandardMaterial({color:j%2?0x31c78c:0x77ce65}));leaf.position.set((j-1)*.17,.35,0);leaf.rotation.z=(j-1)*-.3;g.add(leaf)}g.position.set(x,-2.15,z);scene.add(g);plants.push(g)}
const fish=[],bubbleList=[],eventBubbles=[];for(let i=0;i<100;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.025+Math.random()*.055,8,8),new THREE.MeshPhongMaterial({color:0xc5faff,transparent:true,opacity:.28,shininess:100,specular:0xffffff}));b.position.set((Math.random()-.5)*24,-2+Math.random()*11,-3+Math.random()*5);scene.add(b);bubbleList.push(b)}
const gltfLoader=new GLTFLoader();
const externalModels={}; // Unverified GLB endpoints disabled to stop AQUA-0501; procedural fish remain active.
const modelMixers=[];
function makeFishTexture(color,id){
  const canvas=document.createElement("canvas");canvas.width=1024;canvas.height=512;
  const ctx=canvas.getContext("2d");
  const base=ctx.createLinearGradient(0,0,0,512);base.addColorStop(0,"#ffffff");base.addColorStop(.48,"#dcecf0");base.addColorStop(1,"#829da8");ctx.fillStyle=base;ctx.fillRect(0,0,1024,512);
  // Fine overlapping scale pattern, individually shaded for a pearlescent skin.
  for(let row=-1;row<25;row++)for(let col=-1;col<49;col++){
    const x=col*23+(row%2)*11.5,y=row*22;
    const shade=(Math.sin(col*2.17+row*.71)+1)*.5;
    ctx.beginPath();ctx.ellipse(x,y,13.5,10.5,.08,0,Math.PI);
    ctx.strokeStyle="rgba(18,55,72,"+(.07+shade*.09)+")";ctx.lineWidth=1.4;ctx.stroke();
    ctx.beginPath();ctx.ellipse(x-2,y-2,8,4,-.2,Math.PI,Math.PI*2);
    ctx.strokeStyle="rgba(255,255,255,.20)";ctx.lineWidth=1.5;ctx.stroke();
  }
  // Subtle mottling and species-specific markings.
  for(let i=0;i<180;i++){const x=(i*193)%1024,y=(i*317)%512,r=2+(i%7)*1.4;ctx.fillStyle="rgba(20,45,60,"+(0.018+(i%4)*.009)+")";ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
  if(id==="gold"||id==="dragon"){
    for(let i=0;i<95;i++){const x=(i*137)%1024,y=(i*83)%512;ctx.fillStyle="rgba(255,255,255,.12)";ctx.beginPath();ctx.ellipse(x,y,4+i%5,2+i%3,.4,0,Math.PI*2);ctx.fill()}
  }
  if(id==="shark"){const g=ctx.createLinearGradient(0,0,0,512);g.addColorStop(0,"rgba(20,42,60,.34)");g.addColorStop(.48,"rgba(20,42,60,.05)");g.addColorStop(.52,"rgba(255,255,255,.30)");g.addColorStop(1,"rgba(255,255,255,.18)");ctx.fillStyle=g;ctx.fillRect(0,0,1024,512)}
  if(id==="betta"||id==="crystal"){
    for(let i=0;i<150;i++){const x=(i*71)%1024,y=(i*149)%512;ctx.fillStyle=id==="betta"?"rgba(125,220,255,.32)":"rgba(255,255,255,.48)";ctx.beginPath();ctx.arc(x,y,1.2+i%3,0,Math.PI*2);ctx.fill()}
  }
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=THREE.RepeatWrapping;tex.wrapT=THREE.ClampToEdgeWrapping;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return tex;
}
function fishBodyGeometry(){
  const rings=38,segments=32,positions=[],indices=[],uvs=[];
  for(let i=0;i<=rings;i++){
    const u=i/rings,x=-1.05+u*2.05;
    const profile=Math.pow(Math.max(0,Math.sin(Math.PI*u)),.72);
    const taper=.78+.35*u;
    for(let j=0;j<=segments;j++){
      const a=j/segments*Math.PI*2;
      positions.push(x,Math.cos(a)*.47*profile*taper,Math.sin(a)*.34*profile*taper);
      uvs.push(u,j/segments);
    }
  }
  for(let i=0;i<rings;i++)for(let j=0;j<segments;j++){
    const a=i*(segments+1)+j,b=a+segments+1;
    indices.push(a,a+1,b,b,a+1,b+1);
  }
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeVertexNormals();return g;
}
function finMesh(points,material,z=0){
  const shape=new THREE.Shape();shape.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)shape.lineTo(points[i][0],points[i][1]);shape.closePath();
  const mesh=new THREE.Mesh(new THREE.ShapeGeometry(shape,16),material);mesh.position.z=z;mesh.material.side=THREE.DoubleSide;return mesh;
}
function makeFish(id,petData=null){
  const c=getPet(id)||catalog[0],root=new THREE.Group(),procedural=new THREE.Group();
  const skinTexture=makeFishTexture(c.color,id);
  const bodyMat=new THREE.MeshPhysicalMaterial({color:c.color,map:skinTexture,bumpMap:skinTexture,bumpScale:.025,roughness:.25,metalness:.035,clearcoat:1,clearcoatRoughness:.16});
  const finMat=new THREE.MeshPhysicalMaterial({color:c.color,roughness:.32,transparent:true,opacity:.94,side:THREE.DoubleSide,clearcoat:.55});
  const body=new THREE.Mesh(fishBodyGeometry(),bodyMat);procedural.add(body);
  // Gözlük, şapka ve ağız aksesuarları balığın kendi 3D grubuna bağlanır.
  const worn=state.equippedCosmetics?.[petData?.id]||[];
  worn.forEach(item=>{
    if(item==="cap_blue"||item==="crown"){
      const hat=new THREE.Group(),metal=item==="crown";
      const mat=new THREE.MeshStandardMaterial({color:metal?0xffd447:0x1679d2,metalness:metal?.72:.12,roughness:metal?.24:.48});
      const brim=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.07,24),mat);brim.position.y=.48;hat.add(brim);
      if(metal){for(let k=0;k<5;k++){const spike=new THREE.Mesh(new THREE.ConeGeometry(.09,.25,6),mat);spike.position.set((k-2)*.17,.64,0);hat.add(spike)}}
      else{const dome=new THREE.Mesh(new THREE.SphereGeometry(.34,18,12,0,Math.PI*2,0,Math.PI/2),mat);dome.position.y=.5;hat.add(dome)}
      hat.position.set(.38,.34,0);procedural.add(hat);
    }else if(item==="glasses"){
      const frameMat=new THREE.MeshStandardMaterial({color:0x172c43,metalness:.45,roughness:.25});
      for(const side of [-1,1]){const lens=new THREE.Mesh(new THREE.TorusGeometry(.115,.025,8,20),frameMat);lens.position.set(.7,.14,side*.31);procedural.add(lens)}
      const bridge=new THREE.Mesh(new THREE.BoxGeometry(.2,.035,.05),frameMat);bridge.position.set(.7,.14,0);procedural.add(bridge);
    }else if(item==="bubble"){
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.1,.035,8,18),new THREE.MeshPhysicalMaterial({color:0x9ff5ff,transparent:true,opacity:.8,roughness:.1,metalness:.2}));ring.position.set(1.03,-.05,0);procedural.add(ring);
    }
  });
  // Kuyruk, sırt ve alt yüzgeçler
  const tailPivot=new THREE.Group();tailPivot.position.x=-.98;procedural.add(tailPivot);
  const tail=finMesh([[0,0],[-.78,.72],[-.62,.12],[-.78,-.66]],finMat);tailPivot.add(tail);
  const dorsal=finMesh([[-.58,.31],[-.32,.68],[-.05,.92],[.22,.47],[.42,.34]],finMat);procedural.add(dorsal);
  const anal=finMesh([[-.48,-.3],[-.12,-.62],[.18,-.68],[.42,-.34]],finMat);procedural.add(anal);
  // Yüzgeç ışınları: ince, yarı saydam çizgiler
  const rayMat=new THREE.LineBasicMaterial({color:0xffe7c4,transparent:true,opacity:.48});
  const addRays=(a,b,count,z=0)=>{for(let i=0;i<count;i++){const t=i/(count-1),g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(a[0],a[1],z),new THREE.Vector3(a[0]+(b[0]-a[0])*t,b[1]+(a[1]-b[1])*t,z)]);procedural.add(new THREE.Line(g,rayMat))}};
  addRays([-1.05,0],[-1.7,.62],9);addRays([-1.05,0],[-1.7,-.56],9);
  addRays([-.5,.34],[-.08,.88],7);
  // Gövde boyunca hafif parlak yan çizgi
  const lateral=new THREE.Mesh(new THREE.TorusGeometry(.22,.012,5,32,Math.PI*.9),new THREE.MeshBasicMaterial({color:0xffe7b5,transparent:true,opacity:.55}));
  lateral.scale.set(2.6,.55,.45);lateral.rotation.z=Math.PI/2;lateral.position.set(-.03,-.02,.27);procedural.add(lateral);
  // Small overlapping pearlescent scales on both flanks
  const scaleGeo=new THREE.SphereGeometry(.052,9,7);
  const scaleMat=new THREE.MeshPhysicalMaterial({color:new THREE.Color(c.color).lerp(new THREE.Color(0xffefc5),.34),roughness:.3,metalness:.12,clearcoat:.9,clearcoatRoughness:.18});
  for(const side of [-1,1])for(let row=0;row<4;row++)for(let col=0;col<11;col++){
    const x=-.68+col*.13+(row%2)*.055,y=(row-1.5)*.135;
    const profile=Math.sqrt(Math.max(.08,1-(x/1.08)**2-(y/.49)**2));
    const scale=new THREE.Mesh(scaleGeo,scaleMat);scale.position.set(x,y,side*(.34*profile+.006));scale.scale.set(1,.82,.24);scale.rotation.y=side*.16;procedural.add(scale);
  }
  // Fine reflective highlights along the gill plate and cheek
  const cheekMat=new THREE.MeshBasicMaterial({color:0xffefc9,transparent:true,opacity:.38});
  const cheek=new THREE.Mesh(new THREE.SphereGeometry(.12,12,9),cheekMat);cheek.position.set(.43,.19,.285);cheek.scale.set(1.25,.45,.18);procedural.add(cheek);
  // Palyaço balığına özgü üç açık renkli dikey bant
  if(id==="clown"){
    const stripeMat=new THREE.MeshPhysicalMaterial({color:0xfff5df,roughness:.22,clearcoat:1,side:THREE.DoubleSide});
    for(const u of [.24,.53,.79]){
      const x=-1.05+u*2.05,profile=Math.pow(Math.max(0,Math.sin(Math.PI*u)),.72),taper=.78+.35*u;
      const pts=[];for(let k=0;k<48;k++){const a=k/48*Math.PI*2;pts.push(new THREE.Vector3(x,Math.cos(a)*(.478*profile*taper),Math.sin(a)*(.348*profile*taper)))}
      const curve=new THREE.CatmullRomCurve3(pts,true,"centripetal");
      procedural.add(new THREE.Mesh(new THREE.TubeGeometry(curve,48,.047,8,true),stripeMat));
    }
  }
  // Türlere göre özel yüzgeç uzantıları ve desenler
  if(id==="betta"){
    const flowing=new THREE.MeshPhysicalMaterial({color:0x69baff,roughness:.2,transparent:true,opacity:.78,side:THREE.DoubleSide,clearcoat:1});
    procedural.add(finMesh([[-.92,.08],[-2.05,.88],[-1.92,.12],[-2.12,-.88],[-.92,-.08]],flowing,-.015));
    procedural.add(finMesh([[-.42,.36],[-.18,1.22],[.18,.48]],flowing,-.02));
  }else if(id==="gold"){
    const goldHi=new THREE.MeshStandardMaterial({color:0xffdf83,metalness:.28,roughness:.3,transparent:true,opacity:.68});
    for(let row=0;row<3;row++)for(let col=0;col<7;col++){
      const x=-.58+col*.17,y=(row-1)*.17;
      const scale=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),goldHi);
      scale.position.set(x,y,.31*Math.sqrt(Math.max(.12,1-(x/.99)**2)));procedural.add(scale);
    }
  }else if(id==="shark"){
    const dorsalFin=finMesh([[-.35,.34],[-.02,1.08],[.2,.35]],finMat,-.01);procedural.add(dorsalFin);
    const lowerFin=finMesh([[.28,-.28],[.72,-.78],[.58,-.22]],finMat,-.01);procedural.add(lowerFin);
  }else if(id==="jelly"){
    const glow=new THREE.MeshBasicMaterial({color:0xf4c5ff,transparent:true,opacity:.65});
    for(let i=0;i<6;i++){const tentacle=new THREE.Mesh(new THREE.CylinderGeometry(.018,.035,.9+(i%3)*.25,7),glow);tentacle.position.set(-.55+i*.22,-.72,0);procedural.add(tentacle)}
  }
  for(const side of [-1,1]){
    const pectoral=finMesh([[.12,-.03],[.48,-.35],[.04,-.4]],finMat,side*.3);pectoral.rotation.y=side*.18;procedural.add(pectoral);
    const eyeWhite=new THREE.Mesh(new THREE.SphereGeometry(.085,16,12),new THREE.MeshPhysicalMaterial({color:0xf7f5e9,roughness:.2}));
    eyeWhite.position.set(.69,.12,side*.245);procedural.add(eyeWhite);
    const pupil=new THREE.Mesh(new THREE.SphereGeometry(.045,14,10),new THREE.MeshStandardMaterial({color:0x07111b,roughness:.12}));
    pupil.position.set(.72,.12,side*.29);procedural.add(pupil);
    const gill=new THREE.Mesh(new THREE.TorusGeometry(.19,.012,6,28,Math.PI*.78),new THREE.MeshStandardMaterial({color:0x5a3b32,roughness:.65}));
    gill.position.set(.35,0,side*.28);gill.rotation.y=side*Math.PI/2;gill.rotation.z=-.45;procedural.add(gill);
    const mouth=new THREE.Mesh(new THREE.SphereGeometry(.055,10,8),new THREE.MeshStandardMaterial({color:0x6d4036,roughness:.5}));
    mouth.position.set(1.005,-.055,side*.035);mouth.scale.set(1,.62,.72);procedural.add(mouth);
  }
  root.add(procedural);
  const speciesScale=c.bodyScale||.7,level=Math.max(1,petData?.level||1),growth= Math.min(1,(.62+Math.min(level,20)/20*.38));
  root.scale.setScalar(speciesScale*growth);
  root.position.set((Math.random()-.5)*10,Math.random()*2.6-.3,(Math.random()-.5)*2.4);
  root.userData={origin:root.position.clone(),phase:Math.random()*6,boost:0,speed:.35+Math.random()*.3,petData,speciesScale,procedural,tailPivot,modelRoot:null,mixer:null,followTarget:null};
  scene.add(root);fish.push(root);
  // Blender'dan dışa aktarılan tür modeli varsa otomatik yüklenir; yoksa ayrıntılı prosedürel model kullanılır.
  const modelUrl=externalModels[id];
  if(!modelUrl)return;
  gltfLoader.load(modelUrl,gltf=>{
    const model=gltf.scene;model.updateMatrixWorld(true);
    const box=new THREE.Box3().setFromObject(model),size=box.getSize(new THREE.Vector3()),maxDim=Math.max(size.x,size.y,size.z)||1;
    const modelScale=2.25/maxDim,center=box.getCenter(new THREE.Vector3());
    // Keep centering in a neutral wrapper; rotate only after the model origin is corrected.
    const modelWrapper=new THREE.Group();
    model.scale.setScalar(modelScale);
    model.position.copy(center).multiplyScalar(-modelScale);
    model.traverse(obj=>{if(obj.isMesh){obj.castShadow=false;obj.receiveShadow=false;obj.frustumCulled=true;if(obj.material)obj.material.needsUpdate=true}});
    modelWrapper.add(model);
    modelWrapper.rotation.y=Math.PI/2;
    root.remove(procedural);root.add(modelWrapper);root.userData.modelRoot=modelWrapper;
    if(gltf.animations?.length){const mixer=new THREE.AnimationMixer(modelWrapper);gltf.animations.forEach(clip=>mixer.clipAction(clip).play());root.userData.mixer=mixer;modelMixers.push(mixer)}
    console.info("[AquaWorld] 3D model loaded:",id,modelUrl);
    if(id==="gold")toast("Gerçek 3D balık modeli yüklendi!");
  },undefined,error=>{
    console.error("[AquaWorld] 3D model could not load:",id,modelUrl,error);
    toast(c.name+" 3D modeli yüklenemedi; ayrıntı hata raporunda.");
    window.OctopusOnline?.showError(error,"model");
  });
}
const cosmeticCatalog=[
{id:"cap_blue",name:"Mavi kaptan şapkası",emoji:"🧢",price:180,type:"hat"},
{id:"crown",name:"Deniz tacı",emoji:"👑",price:420,type:"crown"},
{id:"glasses",name:"Mercan gözlüğü",emoji:"🕶️",price:260,type:"glasses"},
{id:"bubble",name:"Baloncuk ağızlığı",emoji:"🫧",price:220,type:"mouth"}
];
function showInventory(){
 const pets=(state.pets||[]).map(p=>{const c=getPet(p.id);return '<div class="inventory-item"><span class="inventory-icon">'+(c?.emoji||"🐟")+'</span><div class="inventory-details"><b>'+p.name+'</b><small>'+(c?.name||"Deniz canlısı")+' · Seviye '+p.level+'</small></div><button data-inventory-select="'+p.id+'">'+(selectedFish?.userData?.petData?.id===p.id?"Seçili":"Balığı seç")+'</button></div>'}).join("");
 const cosmetics=(state.cosmetics||[]).map(id=>{const c=cosmeticCatalog.find(x=>x.id===id);if(!c)return "";const worn=(state.equippedCosmetics||{});const active=Object.entries(worn).filter(([,items])=>items.includes(id)).map(([petId])=>state.pets.find(p=>p.id===petId)?.name||"Bir balık");return '<div class="inventory-item"><span class="inventory-icon">'+c.emoji+'</span><div class="inventory-details"><b>'+c.name+'</b><small>'+(active.length?"Takılı: "+active.join(", "):"Kullanılmaya hazır")+'</small></div><button data-inventory-equip="'+id+'">Seçili balığa tak</button></div>'}).join("");
 modal("Envanter",'<div class="inventory-summary"><div><span>🪙</span><b>'+state.coins.toLocaleString("tr-TR")+'</b><small>Coin</small></div><div><span>💎</span><b>'+state.gems.toLocaleString("tr-TR")+'</b><small>Elmas</small></div><div><span>🥫</span><b>'+state.food.toLocaleString("tr-TR")+'</b><small>Balık yemi</small></div></div><h3>Canlıların · '+state.pets.length+'</h3><div class="inventory-list">'+pets+'</div><h3>Aksesuarların · '+(state.cosmetics||[]).length+'</h3><p class="inventory-help">Bir balığı seç, sonra aksesuarı o balığa tak. Balığı akvaryumda seçerek de değiştirebilirsin.</p><div class="inventory-list">'+(cosmetics||'<p>Henüz aksesuarın yok. Aksesuar mağazasını ziyaret et!</p>')+'</div>');
}
function cosmeticShop(){
 const owned=new Set(state.cosmetics||[]),equipped=selectedFish?.userData?.petData?state.equippedCosmetics?.[selectedFish.userData.petData.id]||[]:[];
 const cards=cosmeticCatalog.map(c=>'<div class="pet-card cosmetic-card"><div class="pet-emoji">'+c.emoji+'</div><b>'+c.name+'</b><small>'+c.price+' coin</small>'+(owned.has(c.id)?'<button data-cosmetic-equip="'+c.id+'">'+(equipped.includes(c.id)?"Takılı":"Seçili balığa tak")+'</button>':'<button data-cosmetic-buy="'+c.id+'">Satın al</button>')+'</div>').join("");
 modal("Balık aksesuarları",'<p>Önce akvaryumda bir balığa tıkla, sonra aksesuarını seç. Aksesuarlar hesabında saklanır.</p><div class="modal-grid">'+cards+'</div>');
}
function buyCosmetic(id){const c=cosmeticCatalog.find(x=>x.id===id);if(!c)return;if(state.cosmetics?.includes(id))return equipCosmetic(id);if(state.coins<c.price)return toast("Yeterli coin yok.");state.coins-=c.price;state.cosmetics=[...(state.cosmetics||[]),id];save();equipCosmetic(id);cosmeticShop();toast(c.name+" satın alındı!")}
function equipCosmetic(id){
 const fishPet=selectedFish?.userData?.petData;if(!fishPet)return toast("Önce akvaryumda bir balık seç.");
 const current=state.equippedCosmetics?.[fishPet.id]||[];state.equippedCosmetics={...(state.equippedCosmetics||{}),[fishPet.id]:current.includes(id)?current.filter(x=>x!==id):[...current,id]};
 save();fish.forEach(f=>{if(f.userData.petData?.id===fishPet.id){const p=f.userData.petData;scene.remove(f);const index=fish.indexOf(f);if(index>=0)fish.splice(index,1);makeFish(p.id,p)}});selectedFish=fish.find(f=>f.userData.petData?.id===fishPet.id)||selectedFish;cosmeticShop();toast("Aksesuar görünümü güncellendi.");
}

function addFish(id,petData){makeFish(id,petData)}
state.pets.forEach(p=>makeFish(p.id,p));
const homeFish=fish.slice();let remoteFish=[],selectedFish=fish[0]||null;
if(selectedFish)selectedFish.userData.followTarget=selectedFish.position.clone();
const WORLD_LIMIT=145,wildFish=[];
const wildPalette=[0x66d9ff,0xffb45e,0x9de36b,0xff7f9d,0xb89cff,0xe7e9f2];
function spawnWildFish(count=48){
  for(let i=0;i<count;i++){
    const group=new THREE.Group(),power=.35+Math.random()*1.45;
    const material=new THREE.MeshStandardMaterial({color:wildPalette[i%wildPalette.length],roughness:.42,metalness:.08});
    const body=new THREE.Mesh(new THREE.SphereGeometry(.48,14,10),material);body.scale.set(1.35,.72,.62);group.add(body);
    const tail=new THREE.Mesh(new THREE.ConeGeometry(.34,.62,3),material);tail.rotation.z=-Math.PI/2;tail.position.x=-.78;group.add(tail);
    const eyeMat=new THREE.MeshBasicMaterial({color:0x061a2b});
    for(const side of [-1,1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.055,8,8),eyeMat);eye.position.set(.42,.13,side*.22);group.add(eye)}
    const near=(count===48&&i<14)||count===1,anchor=selectedFish?.position||new THREE.Vector3(0,0,0);group.position.set(anchor.x+(Math.random()-.5)*(near?28:WORLD_LIMIT*1.7),-.5+Math.random()*3,anchor.z+(Math.random()-.5)*(near?28:WORLD_LIMIT*1.7));
    group.scale.setScalar(power);group.userData={power,phase:Math.random()*6,speed:.12+Math.random()*.25,direction:Math.random()<.5?-1:1};
    scene.add(group);wildFish.push(group);
  }
}
spawnWildFish();
// Distant reef regions make the seabed feel like an explorable ocean rather than a single tank.
const regionCenters=[[-92,-82],[-55,76],[82,-68],[104,74],[0,112],[-118,28],[52,18],[0,-105]];
const reefRockMat=new THREE.MeshStandardMaterial({color:0x426f78,roughness:.95});
const reefCoralMats=[0xff7eae,0x7be2c5,0xffc16c,0xa99bff].map(color=>new THREE.MeshStandardMaterial({color,roughness:.62}));
regionCenters.forEach(([cx,cz],ri)=>{
  for(let n=0;n<24;n++){
    const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.45+Math.random()*1.5,0),reefRockMat);
    rock.position.set(cx+(Math.random()-.5)*25,-2.2+Math.random()*.12,cz+(Math.random()-.5)*25);
    rock.scale.set(1.2,.45+Math.random()*.6,1);scene.add(rock);
  }
  for(let n=0;n<15;n++){
    const height=1+Math.random()*3,mat=reefCoralMats[(n+ri)%reefCoralMats.length];
    const coral=new THREE.Mesh(new THREE.CylinderGeometry(.08,.28,height,7),mat);
    coral.position.set(cx+(Math.random()-.5)*22,-2.2+height/2,cz+(Math.random()-.5)*22);
    coral.rotation.z=(Math.random()-.5)*.35;scene.add(coral);
  }
});
const deepRuin=new THREE.Group();
const ruinStone=new THREE.MeshStandardMaterial({color:0x285c70,roughness:.92});
for(let i=0;i<6;i++){const pillar=new THREE.Mesh(new THREE.CylinderGeometry(.65,.9,5+(i%3),9),ruinStone);pillar.position.set((i-2.5)*3,-.1,-95);deepRuin.add(pillar)}
const ruinArch=new THREE.Mesh(new THREE.TorusGeometry(9,.65,10,32,Math.PI),ruinStone);ruinArch.position.set(0,3,-95);ruinArch.rotation.z=Math.PI;deepRuin.add(ruinArch);scene.add(deepRuin);
const oceanHud=document.createElement("div");oceanHud.id="ocean-explorer-hud";
oceanHud.innerHTML='<b>🌊 AÇIK OKYANUS</b><span id="ocean-score">Skor: '+(state.score||0)+'</span><small>WASD / ok tuşları · Fareyle yönlendir · Küçük balıkları ye</small>';
document.body.appendChild(oceanHud);
function eatWildFish(prey){
  const i=wildFish.indexOf(prey);if(i<0)return;
  scene.remove(prey);wildFish.splice(i,1);prey.traverse(o=>{if(o.geometry)o.geometry.dispose()});
  state.score=(state.score||0)+10;state.coins+=5;state.coinsToday+=5;state.growth=(state.growth||0)+1;state.taskStats=state.taskStats||{feed:0,earn:0,buy:0,eat:0};state.taskStats.eat++;state.taskStats.earn+=5;
  if(selectedFish?.userData?.petData&&state.growth%4===0){selectedFish.userData.petData.level=(selectedFish.userData.petData.level||1)+1;toast("Balığın büyüdü! +1 seviye")}
  gainXp(15);$("ocean-score").textContent="Skor: "+state.score;save();soundFx("bubble");
  setTimeout(()=>{if(wildFish.length<48)spawnWildFish(1)},1200);
}
function movePlayer(dx,dz){
  if(!selectedFish)return;
  const target=selectedFish.userData.followTarget||selectedFish.position.clone();
  target.x=THREE.MathUtils.clamp(target.x+dx,-WORLD_LIMIT,WORLD_LIMIT);
  target.z=THREE.MathUtils.clamp(target.z+dz,-WORLD_LIMIT,WORLD_LIMIT);
  selectedFish.userData.followTarget=target;
}
document.addEventListener("keydown",e=>{
  const active=document.activeElement;
  const typing=(active instanceof HTMLElement && (active.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName))) || (e.target instanceof HTMLElement && e.target.closest("#online-form"));
  if(typing){e.stopImmediatePropagation();return;}
},true);
addEventListener("keydown",e=>{
  const active=document.activeElement;
  const typing=active instanceof HTMLElement && (active.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName));
  if(typing)return;
  const k=e.key.toLowerCase(),step=e.shiftKey?4:1.8;
  if(["arrowup","w"].includes(k)){e.preventDefault();movePlayer(0,-step)}
  else if(["arrowdown","s"].includes(k)){e.preventDefault();movePlayer(0,step)}
  else if(["arrowleft","a"].includes(k)){e.preventDefault();movePlayer(-step,0)}
  else if(["arrowright","d"].includes(k)){e.preventDefault();movePlayer(step,0)}
});
const returnHomeButton=document.createElement("button");
returnHomeButton.type="button";returnHomeButton.textContent="← Kendi akvaryumuma dön";
Object.assign(returnHomeButton.style,{position:"fixed",zIndex:"30",top:"112px",right:"22px",display:"none",padding:"12px 18px",border:"1px solid rgba(255,255,255,.4)",borderRadius:"14px",background:"rgba(3,49,78,.88)",color:"#fff",fontWeight:"800",cursor:"pointer",backdropFilter:"blur(12px)"});
document.body.appendChild(returnHomeButton);
const soundButton=document.createElement("button");
soundButton.type="button";soundButton.textContent=state.soundEnabled?"🔊 Ses açık":"🔇 Ses kapalı";
Object.assign(soundButton.style,{position:"fixed",zIndex:"30",right:"22px",bottom:"22px",padding:"11px 15px",border:"1px solid rgba(255,255,255,.35)",borderRadius:"14px",background:"rgba(3,49,78,.88)",color:"#fff",fontWeight:"800",cursor:"pointer",backdropFilter:"blur(12px)"});
soundButton.setAttribute("aria-label","Su altı seslerini aç veya kapat");
soundButton.addEventListener("click",()=>{state.soundEnabled=!state.soundEnabled;soundButton.textContent=state.soundEnabled?"🔊 Ses açık":"🔇 Ses kapalı";if(state.soundEnabled){ensureAudio();if(ambientNodes)ambientNodes.master.gain.setTargetAtTime(.025,audioContext.currentTime,.08);soundFx("treasure")}else if(ambientNodes){ambientNodes.master.gain.setTargetAtTime(0,audioContext.currentTime,.08)}save();toast(state.soundEnabled?"Su altı sesleri açıldı":"Sesler kapatıldı")});
document.body.appendChild(soundButton);
function clearRemoteFish(){remoteFish.forEach(f=>{scene.remove(f);const i=fish.indexOf(f);if(i>=0)fish.splice(i,1)});remoteFish=[]}
function returnHome(){clearRemoteFish();homeFish.forEach(f=>f.visible=true);selectedFish=null;returnHomeButton.style.display="none";toast("Kendi akvaryumuna döndün!")}
returnHomeButton.addEventListener("click",returnHome);
window.AquaWorldVisitPlayer=player=>{
  if(!player||!Array.isArray(player.petPreview))return toast("Oyuncunun akvaryum bilgisi bulunamadı.");
  clearRemoteFish();homeFish.forEach(f=>f.visible=false);selectedFish=null;
  player.petPreview.slice(0,8).forEach((p,i)=>{const id=catalog.some(c=>c.id===p.id)?p.id:"gold";const before=fish.length;makeFish(id,{id,name:String(p.name||getPet(id).name),level:Number(p.level)||1});const f=fish[before];if(f){f.userData.origin.set((i%4-1.5)*3.2,Math.floor(i/4)*1.15-.1,(Math.floor(i/4)-.5)*-.4);f.position.copy(f.userData.origin);remoteFish.push(f)}});
  returnHomeButton.style.display="block";toast("Şimdi "+String(player.username||"oyuncu")+" adlı oyuncunun akvaryumundasın.");
};
const treasure=new THREE.Group(),chest=new THREE.Mesh(new THREE.BoxGeometry(1.5,.8,.8),new THREE.MeshStandardMaterial({color:0x9b4c16,metalness:.3,roughness:.5}));chest.position.y=-1.6;treasure.add(chest);const lid=new THREE.Mesh(new THREE.BoxGeometry(1.55,.25,.86),new THREE.MeshStandardMaterial({color:0xd28a2d,metalness:.5}));lid.position.set(0,-1.15,0);treasure.add(lid);treasure.position.set(-7,-.15,1);scene.add(treasure);
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2(),followPlane=new THREE.Plane(),followPoint=new THREE.Vector3();
function fishAtPointer(event){const r=renderer.domElement.getBoundingClientRect();pointer.x=((event.clientX-r.left)/r.width)*2-1;pointer.y=-((event.clientY-r.top)/r.height)*2+1;raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(fish.filter(f=>f.visible).flatMap(f=>f.children),true);if(!hits.length)return null;let node=hits[0].object;while(node&&!fish.includes(node))node=node.parent;return node||null}
renderer.domElement.style.cursor="default";
renderer.domElement.addEventListener("pointermove",event=>{const hit=fishAtPointer(event);renderer.domElement.style.cursor=selectedFish?"grabbing":(hit?"grab":"default");if(!selectedFish)return;const r=renderer.domElement.getBoundingClientRect();pointer.x=((event.clientX-r.left)/r.width)*2-1;pointer.y=-((event.clientY-r.top)/r.height)*2+1;raycaster.setFromCamera(pointer,camera);followPlane.set(new THREE.Vector3(0,1,0),-selectedFish.position.y);if(raycaster.ray.intersectPlane(followPlane,followPoint)){followPoint.x=THREE.MathUtils.clamp(followPoint.x,-WORLD_LIMIT,WORLD_LIMIT);followPoint.z=THREE.MathUtils.clamp(followPoint.z,-WORLD_LIMIT,WORLD_LIMIT);selectedFish.userData.followTarget=followPoint.clone()}});
renderer.domElement.addEventListener("pointerdown",event=>{const rect=renderer.domElement.getBoundingClientRect();pointer.x=((event.clientX-rect.left)/rect.width)*2-1;pointer.y=-((event.clientY-rect.top)/rect.height)*2+1;raycaster.setFromCamera(pointer,camera);const eventHit=raycaster.intersectObjects(eventBubbles,true)[0];if(eventHit){let b=eventHit.object;while(b&&!b.userData.eventBubble)b=b.parent;if(b){collectTreasureBubble(b);return}}const hit=fishAtPointer(event);if(hit){selectedFish=hit;selectedFish.userData.followTarget=selectedFish.position.clone();renderer.domElement.style.cursor="grabbing";soundFx("bubble");toast((selectedFish.userData.petData?.name||"Balık")+" seçildi · Fareyle yönlendir")}else{renderer.domElement.style.cursor="default"}});
let firstFrame=false;
function animate(t){requestAnimationFrame(animate);const time=t*.001;fish.forEach(f=>{if(f.userData.mixer)f.userData.mixer.update(.016);const p=f.userData.petData;const lv=Math.max(1,p?.level||1);const target=f.userData.speciesScale*(.62+Math.min(lv,20)/20*.38);const targetScale=target*(1+(f.userData.boost||0)*.08);f.scale.lerp(new THREE.Vector3(targetScale,targetScale,targetScale),.025);if(f===selectedFish&&f.userData.followTarget){const previous=f.position.clone();f.position.lerp(f.userData.followTarget,.075);const dx=f.position.x-previous.x,dz=f.position.z-previous.z;if(Math.abs(dx)+Math.abs(dz)>.002)f.rotation.y=Math.atan2(dx,dz);f.rotation.z=THREE.MathUtils.clamp(-dx*.12,-.18,.18)}else{f.position.x=f.userData.origin.x+Math.sin(time*f.userData.speed+f.userData.phase)*1.05;f.position.y=f.userData.origin.y+Math.sin(time*.9+f.userData.phase)*.25+(f.userData.boost?.25:0);f.position.z=f.userData.origin.z+Math.cos(time*.5+f.userData.phase)*.4;f.rotation.y=Math.sin(time*.5+f.userData.phase)*.2;f.rotation.z=Math.sin(time*1.3+f.userData.phase)*.05}if(f.userData.tailPivot)f.userData.tailPivot.rotation.y=Math.sin(time*5.5+f.userData.phase)*.48;if(f.userData.boost)f.userData.boost=Math.max(0,f.userData.boost-.012)});
if(selectedFish&&selectedFish.userData.followTarget){
  const desired=new THREE.Vector3(selectedFish.position.x,selectedFish.position.y+4.8,selectedFish.position.z+14);
  camera.position.lerp(desired,.045);camera.lookAt(selectedFish.position.x,selectedFish.position.y,selectedFish.position.z-3);
  const power=(selectedFish.userData.speciesScale||.7)*(selectedFish.scale.x||1);
  for(const prey of [...wildFish]){
    prey.position.x+=Math.sin(time*prey.userData.speed+prey.userData.phase)*.012*prey.userData.direction;
    prey.position.z+=Math.cos(time*.7+prey.userData.phase)*.012;
    prey.rotation.y=Math.sin(time*.6+prey.userData.phase)*.16;
    if(prey.position.distanceTo(selectedFish.position)<1.25+(prey.userData.power||1)*.35){
      if(power>=(prey.userData.power||1)*.82)eatWildFish(prey);
    }
  }
}
bubbleList.forEach(b=>{b.position.y+=.012;if(b.position.y>7)b.position.y=-2});eventBubbles.forEach(b=>{b.position.y=b.userData.baseY+Math.sin(time*1.5+b.userData.phase)*.13;b.rotation.y+=.012});plants.forEach((p,i)=>p.rotation.z=Math.sin(time*.8+i)*.07);renderer.render(scene,camera);if(!firstFrame){firstFrame=true;const loading=$("loading");if(loading)loading.remove()}}
if(state.eventStartedAt&&!state.eventClaimed&&eventRemaining()>0)spawnTreasureBubbles();
requestAnimationFrame(animate);
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
