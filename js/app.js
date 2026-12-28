var zona="";
var $=function(i){return document.getElementById(i)};
var V={punto:["Punto de donación","¿Qué reciben?",["De todo","Alimentos y agua","Ropa y colchones","Limpieza e higiene","Alimento para mascotas"],"#b36b00"],
necesito:["Necesito ayuda","¿Qué necesitás?",["Evacuación","Alimentos","Agua potable","Colchones y abrigo","Medicamentos","Otra cosa"],"#c62828"],
puedo:["Puedo ayudar","¿Qué tenés para ofrecer?",["Vehículo","Lancha o canoa","Alimentos","Colchones y ropa","Lugar para alojar","Soy voluntario"],"#1b7f3b"],
mascota:["Mascotas","¿Qué pasa con la mascota?",["Necesito dónde dejarla","Puedo cuidar mascotas","Hay un animal para rescatar"],"#7b3fb5"]};
var vista="necesito",punto=null,datos=[],db=null,mapa,marca,capa;
try{datos=JSON.parse(localStorage.getItem("ayuda"))||[]}catch(e){}
function ubicar(a,b){punto=[a,b];$("ubi").textContent="Punto marcado: "+a.toFixed(5)+", "+b.toFixed(5);if(mapa){if(marca)marca.setLatLng(punto);else marca=L.circleMarker(punto,{radius:10,color:"#000",fillColor:"#fc3",fillOpacity:1}).addTo(mapa)}}
function texto(d){return (d.urg?"URGENTE. ":"")+d.loc+". "+V[d.v][0]+": "+d.tipo+"\n"+d.nom+" "+d.ape+" - "+d.tel+"\n"+d.det+"\n"+d.dir+(d.p?"\nhttps://maps.google.com/?q="+d.p[0]+","+d.p[1]:"")}
var ICONO={necesito:"🆘",puedo:"🤝",punto:"📦",mascota:"🐾"},cat="",grande,capaG;
function marcador(d){
 var m=L.marker(d.p,{title:d.tipo,icon:L.divIcon({className:"pin",html:'<span style="background:'+V[d.v][3]+'">'+ICONO[d.v]+'</span>',iconSize:[34,34],iconAnchor:[17,17]})});
 var c=document.createElement("div");c.style.whiteSpace="pre-line";c.textContent="Publicado "+hace(d.t)+"\n"+texto(d);return m.bindPopup(c)}
function pintarMapa(){
 if(!capaG)return;capaG.clearLayers();var n=0;
 datos.forEach(function(d){if(d.p&&(!cat||d.v==cat)&&(!zona||d.loc==zona)){marcador(d).addTo(capaG);n++}});
 $("cuenta").textContent=n+" ubicaciones en el mapa."}
function verMapa(){
 if(!window.L)return;
 if(!grande){grande=L.map("mapag").setView([-25.9,-58],8);L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,referrerPolicy:"strict-origin-when-cross-origin",attribution:"© OpenStreetMap"}).addTo(grande);capaG=L.layerGroup().addTo(grande)}
 setTimeout(function(){grande.invalidateSize();var z=C[zona];grande.setView([z[0],z[1]],z[2]);pintarMapa()},50)}
document.querySelectorAll("#cats button").forEach(function(b){b.onclick=function(){cat=b.dataset.c;document.querySelectorAll("#cats button").forEach(function(x){x.setAttribute("aria-pressed",x==b)});pintarMapa()}});
function pintar(){
 pintarMapa();
 if(capa)capa.clearLayers();var l=$("lista"),f=$("filtro").value;l.textContent="";$("puntos").textContent="";
 datos.sort(function(a,b){return b.t-a.t});
 datos.forEach(function(d){
  if(capa&&d.p&&(!zona||d.loc==zona))marcador(d).addTo(capa);
  if(zona&&d.loc!=zona)return;
  if(d.v!="punto"&&f&&d.v!=f)return;
  var c=document.createElement("div");c.className="box";c.style.whiteSpace="pre-line";c.textContent=texto(d);if(d.urg)c.style.borderLeft="6px solid var(--red)";
  var w=document.createElement("a");w.className="btn p";w.target="_blank";w.rel="noopener";w.textContent="Enviar por WhatsApp";w.href="https://wa.me/?text="+encodeURIComponent(texto(d)+"\n"+enlace(d));
  var sh=document.createElement("button");sh.textContent="Compartir en Instagram u otras redes";sh.onclick=function(){compartir(d)};
  var n=d.tel.replace(/\D/g,"").replace(/^0/,"");if(n.indexOf("54")!=0)n="549"+n;
  var k=document.createElement("a");k.className="btn p";k.target="_blank";k.rel="noopener";k.href="https://wa.me/"+n;k.textContent="Contactar por WhatsApp";
  var ll=document.createElement("a");ll.className="btn";ll.href="tel:"+d.tel.replace(/[^\d+]/g,"");ll.textContent="Llamar";
  w.textContent="Compartir por WhatsApp";c.append(k,ll,w,sh);c.id=d.id;if(d.alias&&d.ok===true)c.prepend(cajaAlias(d.alias));if(!db||(uid&&d.uid===uid)){var q=document.createElement("button");q.textContent="Ya está resuelto: quitar";q.onclick=function(){if(!q.dataset.si){q.dataset.si=1;q.textContent="Tocá otra vez para borrarlo";return}quitar(d)};c.append(q)}
  if(d.v=="punto"){var n=document.createElement("small");n.textContent="Cargado por un vecino, sin verificar";c.prepend(n,document.createElement("br"));$("puntos").append(c)}else l.append(c)});
 if(!l.firstChild)l.textContent="Todavía no hay registros."}
function local(){try{localStorage.setItem("ayuda",JSON.stringify(datos))}catch(e){}}
function enlace(d){return location.href.split("#")[0]+"#"+d.id}
function cajaAlias(a,quien){var b=document.createElement("button");b.textContent="Copiar alias: "+a+(quien?" ("+quien+")":"");b.onclick=function(){navigator.clipboard.writeText(a).then(function(){b.textContent="Alias copiado: "+a})};return b}
function imagen(d){
 var c=document.createElement("canvas");c.width=c.height=1080;var g=c.getContext("2d");
 g.fillStyle=d.urg?"#8c1d18":"#0b5c6b";g.fillRect(0,0,1080,1080);g.fillStyle="#fff";var y=150;
 function linea(t,tam){g.font="bold "+tam+"px sans-serif";var l="";String(t).split(" ").forEach(function(p){if(g.measureText(l+p).width>920&&l){g.fillText(l,80,y);y+=tam*1.25;l=""}l+=p+" "});g.fillText(l,80,y,920);y+=tam*1.7}
 linea((d.urg?"URGENTE: ":"")+V[d.v][0],72);linea(d.tipo,58);linea(d.loc+". "+(d.dir||""),44);if(0)linea("Ubicación en el enlace",44);linea("Inundación en Formosa, Clorinda y Herradura",38);linea("Entrá al enlace para ayudar",38);
 var bin=atob(c.toDataURL("image/png").split(",")[1]),n=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)n[i]=bin.charCodeAt(i);
 return new File([n],"ayuda.png",{type:"image/png"})}
function compartir(d){
 var t=V[d.v][0]+": "+d.tipo+" "+enlace(d),f=imagen(d);
 if(navigator.clipboard)navigator.clipboard.writeText(t).catch(function(){});
 if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f],text:t}).catch(function(){});
 else{var a=document.createElement("a");a.href=URL.createObjectURL(f);a.download="ayuda.png";a.click();alerta("Imagen descargada y texto copiado. Subila a tu red.")}}
var visto=false;
function irAlEnlace(){var e=location.hash&&document.getElementById(location.hash.slice(1));if(visto||!e)return;visto=true;if($("alerta").open)$("alerta").close();if($("urg").open)$("urg").close();ir($("puntos").contains(e)?"donar":"ver");e.scrollIntoView()}
var uid=null;
function hace(t){var m=Math.max(0,Math.floor((Date.now()-t)/60000)),f=new Date(t).toLocaleDateString("es-AR",{day:"2-digit",month:"2-digit"});
 var h=m<1?"recién":m<60?"hace "+m+" min":m<1440?"hace "+Math.floor(m/60)+" h":"hace "+Math.floor(m/1440)+" días";return h+" ("+f+")"}
function quitar(d){
 if(db)db.doc("reportes/"+d.id).delete().catch(function(){alerta("No se pudo quitar.")});
 else{datos=datos.filter(function(x){return x!==d});local();pintar()}}
function limpiar(){
 ["loc","nom","ape","tel","det","dir","alias"].forEach(function(k){$(k).value=""});$("tipo").selectedIndex=0;$("urgente").checked=false;$("ok").checked=false;
 if(marca){mapa.removeLayer(marca);marca=null}punto=null;$("ubi").textContent="Todavía no marcaste un punto."}
var avisado=false;
function urgentes(){
 var u=datos.filter(function(d){return d.urg&&d.v=="necesito"&&(!zona||d.loc==zona)}).slice(0,3);
 if(avisado||!u.length||$("alerta").open)return;avisado=true;$("urgl").textContent="";
 u.forEach(function(d){var c=document.createElement("div");c.className="box";c.textContent=d.loc+" · "+d.nom+": "+d.tipo+". "+(d.dir||"Ver punto en el mapa");$("urgl").append(c)});
 $("urg").showModal()}
function ir(v){
 $("donar").hidden=v!="donar";$("ver").hidden=v!="ver";$("vmapa").hidden=v!="vmapa";if(v=="vmapa")verMapa();$("form").hidden=!V[v];$("urgente").parentNode.hidden=v=="punto";$("calias").hidden=v!="punto";
 document.querySelectorAll("nav button").forEach(function(b){b.setAttribute("aria-current",b.dataset.ir==v)});
 if(V[v]){vista=v;$("titulo").textContent=V[v][0];$("ltipo").textContent=V[v][1];$("tipo").textContent="";V[v][2].forEach(function(o){$("tipo").add(new Option(o))});$("msg").textContent="";if(mapa)setTimeout(function(){mapa.invalidateSize()},50)}
 scrollTo(0,0)}
document.querySelectorAll("[data-ir]").forEach(function(b){b.onclick=function(){if($("alerta").open)$("alerta").close();ir(b.dataset.ir);urgentes()}});
$("filtro").onchange=pintar;$("urgx").onclick=function(){$("urg").close()};$("urgver").onclick=function(){$("urg").close();ir("ver")};
$("gps").onclick=function(){var f=function(){$("ubi").textContent="No se pudo usar el GPS acá. Tocá el mapa o escribí la referencia."};if(!navigator.geolocation)return f();navigator.geolocation.getCurrentPosition(function(p){ubicar(p.coords.latitude,p.coords.longitude);if(mapa)mapa.setView(punto,15)},f,{timeout:10000})};
function v_urg(){return vista!="punto"&&$("urgente").checked}
$("guardar").onclick=function(){
 if(vista!="punto")$("alias").value="";
 var d={v:vista,p:punto,t:Date.now(),urg:v_urg(),id:"r"+Date.now()+Math.random().toString(36).slice(2,7)};["loc","nom","ape","tel","tipo","det","dir","alias"].forEach(function(k){d[k]=$(k).value.trim()});
 if(d.p)d.p=d.p.map(function(n){return +n.toFixed(3)});
 if(!$("ok").checked){$("msg").textContent="Marcá la casilla para aceptar que se publique.";return}
 if(!d.loc){$("msg").textContent="Elegí la localidad.";return}
 if(!d.nom||!d.tel||(!d.p&&!d.dir)){$("msg").textContent="Completá nombre, teléfono y ubicación (punto o referencia).";return}
 var ok=function(){limpiar();$("msg").textContent="Publicado."};
 if(db&&!uid){$("msg").textContent="Todavía conectando. Probá de nuevo en unos segundos.";return}
 if(db)d.uid=uid;
 if(db)db.doc("reportes/"+d.id).set(d).then(ok).catch(function(){$("msg").textContent="No se pudo publicar. Puede que no tengas permiso para cargar."});
 else{datos.unshift(d);local();pintar();ok();$("msg").textContent="Guardado solo en este teléfono."}};
if(window.L){
 mapa=L.map("mapa",{attributionControl:false}).setView([-25.9,-58],8);
 L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,referrerPolicy:"strict-origin-when-cross-origin"}).addTo(mapa);
 [["Clorinda",-25.285,-57.719],["Formosa capital",-26.185,-58.173],["Herradura",-26.49,-58.31]].forEach(function(c){L.circleMarker([c[1],c[2]],{radius:5}).bindTooltip(c[0],{permanent:true}).addTo(mapa)});
 capa=L.layerGroup().addTo(mapa);mapa.on("click",function(e){ubicar(e.latlng.lat,e.latlng.lng)})
}else $("mapa").textContent="No cargó el mapa. Usá la referencia escrita.";
var C={"":[-25.9,-58,8],Formosa:[-26.185,-58.173,12],Clorinda:[-25.285,-57.719,13],Herradura:[-26.49,-58.31,13]};
function elegir(z){zona=z;document.querySelectorAll("#zonas button").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.z==z)});document.querySelectorAll("[data-loc]").forEach(function(e){e.hidden=!!z&&e.dataset.loc!=z});$("loc").value=z;if(mapa)mapa.setView([C[z][0],C[z][1]],C[z][2]);if(grande)grande.setView([C[z][0],C[z][1]],C[z][2]);pintar()}
document.querySelectorAll("#zonas button").forEach(function(b){b.onclick=function(){elegir(b.dataset.z)}});
ir("necesito");elegir("");if(ALIAS){$("oficial").hidden=false;$("oficial").append(cajaAlias(ALIAS,TITULAR))}$("alerta").showModal();$("alerta").onclose=urgentes;
function sinDb(){$("estado").textContent="Sin conexión a la lista compartida: se guarda solo en este teléfono.";pintar()}
if(CONFIG.projectId&&window.firebase){
 firebase.initializeApp(CONFIG);db=firebase.firestore();
 firebase.auth().onAuthStateChanged(function(u){if(u){uid=u.uid;pintar()}});
 firebase.auth().signInAnonymously().catch(function(){alerta("No se pudo conectar para publicar.")});
 db.collection("reportes").orderBy("t","desc").limit(300).onSnapshot(function(s){
  datos=s.docs.map(function(n){return n.data()}).filter(function(d){return V[d.v]&&(!d.p||(isFinite(d.p[0])&&isFinite(d.p[1])))});
  $("estado").textContent="Lista compartida activa.";pintar();irAlEnlace();urgentes()},function(){$("estado").textContent="No se pudo leer la lista compartida."})
}else sinDb();
