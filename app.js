import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
const catalog=[
{id:"gold",name:"Japon Balığı",emoji:"🐠",rarity:"Yaygın",price:0,desc:"Sakin bir başlangıç dostu."},
{id:"clown",name:"Palyaço Balığı",emoji:"🐟",rarity:"Yaygın",price:0,desc:"Renkli ve meraklı."},
{id:"betta",name:"Beta Balığı",emoji:"🐡",rarity:"Nadir",price:120,desc:"Gösterişli yüzgeçleriyle dikkat çeker."},
{id:"seahorse",name:"Denizatı",emoji:"🪸",rarity:"Nadir",price:160,desc:"Zarif bir akvaryum sakini."},
{id:"axolotl",name:"Axolotl",emoji:"🦎",rarity:"Epik",price:280,desc:"Gülümseyen yüzüyle çok sevilir."},
{id:"octopus",name:"Ahtapot",emoji:"🐙",rarity:"Epik",price:350,desc:"Zeki, oyuncu ve gizemli."},
{id:"ray",name:"Vatoz",emoji:"🪽",rarity:"Efsanevi",price:520,desc:"Suyun içinde süzülür."},
{id:"shark",name:"Köpek Balığı",emoji:"🦈",rarity:"Efsanevi",price:700,desc:"Güçlü ve etkileyici."},
{id:"turtle",name:"Deniz Kaplumbağası",emoji:"🐢",rarity:"Nadir",price:190,desc:"Ağırbaşlı ve sevecen."},
{id:"jelly",name:"Denizanası",emoji:"🎐",rarity:"Epik",price:420,desc:"Işıkların arasında dans eder."},
{id:"dragon",name:"Ejderha Balığı",emoji:"🐉",rarity:"Mitik",price:950,desc:"Efsanelerden gelen tür."},
{id:"crystal",name:"Kristal Balık",emoji:"💎",rarity:"Gizemli",price:1200,desc:"Parıltısıyla akvaryumu aydınlatır."}];
const base={coins:250,gems:12,pets:[{id:"gold",name:"Limon",level:1,age:1,progress:12},{id:"clown",name:"Mercan",level:1,age:1,progress:4}],fed:false,bought:false};
let state;try{state={...base,...JSON.parse(localStorage.getItem("octopus-save")||"{}")}}catch{state=structuredClone(base)}
const $=id=>document.getElementById(id), info=id=>catalog.find(p=>p.id===id);
function save(){localStorage.setItem("octopus-save",JSON.stringify(state));render()}
function toast(s){const el=$("toast");el.textContent=s;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2100)}
function cards(pets){return pets.map(p=>{const c=info(p.id);return '<article class="pet"><div class="art">'+c.emoji+'</div><h3>'+p.name+'</h3><p>'+c.name+' · Seviye '+p.level+'</p><div class="meta"><span class="rare">'+c.rarity+'</span><span>Yaş '+p.age+'</span></div></article>'}).join("")}
function render(){
 $("coins").textContent=state.coins.toLocaleString("tr-TR");$("gems").textContent=state.gems;$("fishCount").textContent="🐟 "+state.pets.length+" canlı";
 $("homePets").innerHTML=cards(state.pets);$("allPets").innerHTML=cards(state.pets);$("collectionCount").textContent=state.pets.length+" / "+catalog.length;
 $("feedTask").textContent=state.fed?"✓ Tamamlandı":"0/1";$("buyTask").textContent=state.bought?"✓ Tamamlandı":"0/1";
 $("shopGrid").innerHTML=catalog.filter(c=>!state.pets.some(p=>p.id===c.id)).map(c=>'<article class="pet"><div class="art">'+c.emoji+'</div><h3>'+c.name+'</h3><p>'+c.desc+'</p><div class="meta"><span class="rare">'+c.rarity+'</span><b>'+c.price+' ✦</b></div><button class="primary" data-buy="'+c.id+'">Satın al</button></article>').join("");
}
function addPet(id){const c=info(id);if(!c||state.pets.some(p=>p.id===id))return;if(state.coins<c.price){toast("Yeterli coin bulunmuyor.");return}state.coins-=c.price;state.pets.push({id,name:c.name,level:1,age:1,progress:0});state.bought=true;addFish(id);save();toast(c.name+" akvaryumuna katıldı!")}
$("shopGrid").addEventListener("click",e=>{const b=e.target.closest("[data-buy]");if(b)addPet(b.dataset.buy)});
$("feed").addEventListener("click",()=>{if(!state.pets.length)return toast("Önce bir pet edin.");if(state.coins<5)return toast("Yem için 5 coin gerekli.");state.coins-=5;state.fed=true;state.pets.forEach(p=>{p.progress+=28;if(p.progress>=100){p.progress-=100;p.level++;p.age++}});save();fish.forEach(f=>f.userData.boost=1);toast("Balıkların beslendi ve gelişti!")});
function tab(k){document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===k));["home","pets","shop","missions"].forEach(x=>$(x).classList.toggle("hidden",x!==k))}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>tab(b.dataset.tab)));document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>tab(b.dataset.go)));
const modal=(html)=>{$("modalBody").innerHTML=html;$("modal").classList.remove("hidden");$("modalBody").querySelector("#okay")?.addEventListener("click",()=>$("modal").classList.add("hidden"))};
$("close").onclick=()=>$("modal").classList.add("hidden");$("modal").addEventListener("click",e=>{if(e.target===$("modal"))$("modal").classList.add("hidden")});
$("decorate").onclick=()=>modal('<small class="eyebrow">AQUARIUM STUDIO</small><h2>Akvaryum düzenleme</h2><p>Dekorasyon koleksiyonu, farklı biyomlar ve kişiselleştirilebilir akvaryum parçaları sonraki içerik güncellemesinde açılacak.</p><button class="primary" id="okay">Tamam</button>');
$("admin").onclick=()=>modal('<small class="eyebrow">CONTROL ROOM</small><h2>Yönetim merkezi</h2><p>Bu herkese açık prototipte yönetici işlemleri etkin değildir. Gerçek admin paneli; Firebase Authentication özel yetkileri, Cloud Functions ve Firestore Security Rules ile sunucu tarafında doğrulanmalıdır. Tarayıcıdan rol veya şifre taklidi yapılmaz.</p><div class="stats"><div><small>Pet türü</small><b>12</b></div><div><small>Oyun durumu</small><b>Aktif</b></div><div><small>Kayıt</small><b>Bu cihaz</b></div><div><small>Çevrimiçi hesap</small><b>Henüz yok</b></div></div><button class="primary" id="okay">Kapat</button>');
render();

// Three.js scene: aquarium, corals, bubbles and animated fish.
const wrap=$("scene"),scene=new THREE.Scene();scene.fog=new THREE.Fog(0x07506a,10,26);
const camera=new THREE.PerspectiveCamera(42,wrap.clientWidth/wrap.clientHeight,.1,100);camera.position.set(0,3.1,10.5);camera.lookAt(0,1.1,0);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(wrap.clientWidth,wrap.clientHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;wrap.prepend(renderer.domElement);$("loading")?.remove();
scene.add(new THREE.HemisphereLight(0x9ceeff,0x123b55,2));const sun=new THREE.DirectionalLight(0xd5fbff,2.4);sun.position.set(-4,8,5);scene.add(sun);
const sand=new THREE.Mesh(new THREE.BoxGeometry(18,.22,7),new THREE.MeshStandardMaterial({color:0xc4a979,roughness:1}));sand.position.set(0,-1.35,0);scene.add(sand);
const back=new THREE.Mesh(new THREE.PlaneGeometry(18,8),new THREE.MeshStandardMaterial({color:0x08718a,roughness:1}));back.position.set(0,2,-3.4);scene.add(back);
const glass=new THREE.Mesh(new THREE.BoxGeometry(17.5,5.5,6.8),new THREE.MeshPhysicalMaterial({color:0x8deeff,transparent:true,opacity:.045,roughness:.05,side:THREE.DoubleSide}));glass.position.set(0,1.2,0);scene.add(glass);
const coralMats=[0xf07c83,0xf4b66e,0x9c8ce8,0x56d2bd].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.6}));
for(let i=0;i<14;i++){const h=.5+Math.random()*1.1,x=-7.6+i*1.15;const stem=new THREE.Mesh(new THREE.CylinderGeometry(.04,.11,h,7),coralMats[i%4]);stem.position.set(x,-1.15+h/2,-2.4+Math.random());stem.rotation.z=(Math.random()-.5)*.3;scene.add(stem);for(let j=0;j<3;j++){const tip=new THREE.Mesh(new THREE.SphereGeometry(.13,8,7),coralMats[i%4]);tip.position.set(x+(Math.random()-.5)*.28,-1.15+h*.65+Math.random()*.25,-2.4);scene.add(tip)}}
const bubbles=[];for(let i=0;i<32;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.025+Math.random()*.035,8,8),new THREE.MeshBasicMaterial({color:0xb9f7ff,transparent:true,opacity:.42}));b.position.set((Math.random()-.5)*15,-1+Math.random()*4,-1.8+Math.random()*3);scene.add(b);bubbles.push(b)}
const fish=[],colors={gold:0xffa94d,clown:0xf28d48,betta:0x8b83ff,seahorse:0xf4c66b,axolotl:0xf4a6c7,octopus:0xb38ae8,ray:0x7aa9bf,shark:0x8aa8ba,turtle:0x5cba8d,jelly:0x83d9ed,dragon:0xe66f5d,crystal:0x70e5ed};
function makeFish(id){const g=new THREE.Group(),mat=new THREE.MeshStandardMaterial({color:colors[id]||0xffaa66,roughness:.35,metalness:.06});const body=new THREE.Mesh(new THREE.SphereGeometry(.46,24,16),mat);body.scale.set(1.35,.72,.65);g.add(body);const tail=new THREE.Mesh(new THREE.ConeGeometry(.3,.55,3),mat);tail.rotation.z=-Math.PI/2;tail.position.x=-.7;g.add(tail);const fin=new THREE.Mesh(new THREE.ConeGeometry(.18,.32,3),mat);fin.position.set(-.05,.4,0);fin.rotation.z=Math.PI;g.add(fin);const eyeMat=new THREE.MeshBasicMaterial({color:0x071827});for(const z of [-.29,.29]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.05,10,8),eyeMat);eye.position.set(.4,.12,z);g.add(eye)}g.scale.setScalar(.72+Math.random()*.25);g.position.set((Math.random()-.5)*7,Math.random()*1.8-.3,(Math.random()-.5)*1.5);g.userData={origin:g.position.clone(),phase:Math.random()*6,boost:0};scene.add(g);fish.push(g)}
function addFish(id){makeFish(id)}state.pets.forEach(p=>makeFish(p.id));
function animate(t){requestAnimationFrame(animate);const time=t*.001;fish.forEach(f=>{f.position.x=f.userData.origin.x+Math.sin(time*.65+f.userData.phase)*1.1;f.position.y=f.userData.origin.y+Math.sin(time*1.1+f.userData.phase)*.23+(f.userData.boost ? .12 : 0);f.rotation.y=Math.sin(time*.6+f.userData.phase)*.2;f.rotation.z=Math.sin(time*1.3+f.userData.phase)*.04;f.position.z=f.userData.origin.z+Math.cos(time*.5+f.userData.phase)*.3;if(f.userData.boost)f.userData.boost=Math.max(0,f.userData.boost-.02)});bubbles.forEach(b=>{b.position.y+=.008;if(b.position.y>3.5)b.position.y=-1.2});renderer.render(scene,camera)}
requestAnimationFrame(animate);new ResizeObserver(()=>{const w=wrap.clientWidth,h=wrap.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)}).observe(wrap);
