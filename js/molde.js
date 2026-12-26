/* IEC Advisory · molde.js · sin dependencias. Todo funciona sin este archivo salvo filtros, buscador y paneles. */
(function(){
"use strict";
var d=document,w=window,q=function(s,c){return(c||d).querySelector(s)},qa=function(s,c){return[].slice.call((c||d).querySelectorAll(s))};
var quieto=w.matchMedia("(prefers-reduced-motion: reduce)"),movil=w.matchMedia("(max-width: 899px)");
var cab=q("[data-cab]"),velo=q("[data-velo]"),ham=q("[data-ham]"),sello=q("[data-fx-sello]"),bus=q("#buscador"),mm=q("#menu-movil"),main=q("main"),pie=q("#pie");

/* ---- bloqueo de fondo ---- */
function fondo(si){[main,pie].forEach(function(e){if(e)e.inert=si})}
function rodar(no){var a=w.innerWidth-d.documentElement.clientWidth;d.documentElement.style.overflow=no?"hidden":"";d.body.style.paddingRight=no&&a?a+"px":""}

/* ---- paneles del encabezado ---- */
var abierto=null,pest=q(".cab-pest"),lupa=q(".cab-lupa"),disp=qa("a[data-panel]").map(function(a){
  /* con JS el enlace se vuelve botón; sin JS lleva a su página */
  var b=d.createElement("button");b.type="button";b.className=a.className;b.dataset.panel=a.dataset.panel;b.textContent=a.textContent;
  b.setAttribute("aria-expanded","false");b.setAttribute("aria-controls",a.dataset.panel);a.replaceWith(b);return b});
function pestana(e){if(!pest)return;if(!e){pest.style.opacity=0;return}
  var r=e.getBoundingClientRect(),c=cab.getBoundingClientRect();pest.style.left=(r.left-c.left)+"px";pest.style.width=r.width+"px";pest.style.opacity=1}
function abrir(id,boton){
  cerrar(true);var p=d.getElementById(id);p.hidden=false;abierto={p:p,b:boton};boton.setAttribute("aria-expanded","true");
  cab.setAttribute("data-abierto","");velo.hidden=false;fondo(true);if(sello)sello.inert=true;pestana(boton.offsetParent?boton:null)}
function cerrar(rapido){
  if(!abierto)return;var a=abierto;abierto=null;a.p.hidden=true;a.b.setAttribute("aria-expanded","false");
  cab.removeAttribute("data-abierto");velo.hidden=true;fondo(false);if(sello)sello.inert=false;rodar(false);pestana(null);
  if(!rapido&&a.b.offsetParent)a.b.focus({preventScroll:true})}
disp.forEach(function(b){b.addEventListener("click",function(){abierto&&abierto.b===b?cerrar():abrir(b.dataset.panel,b)})});
qa(".cab-nav > li > *, .cab-lupa").forEach(function(e){
  e.addEventListener("mouseenter",function(){pestana(e)});e.addEventListener("mouseleave",function(){pestana(abierto&&abierto.b.offsetParent?abierto.b:null)})});
if(velo)velo.addEventListener("click",function(){cerrar()});
d.addEventListener("keydown",function(e){if(e.key!=="Escape"||e.defaultPrevented)return;
  if(mm&&!mm.hidden){var s=q(".mm-s:not([hidden])",mm);s?atras(s):cerrarMovil()}else if(abierto)cerrar();else if(cab.classList.contains("vuelve")){cab.classList.remove("vuelve");estado();q("button",ham).focus()}});
cab.addEventListener("focusout",function(){setTimeout(function(){if(abierto&&d.activeElement!==d.body&&!cab.contains(d.activeElement))cerrar(true)},0)});
/* pestañas */
qa("[role=tablist]").forEach(function(tl){var t=qa("[role=tab]",tl);
  function ver(i){t.forEach(function(x,j){var s=i===j;x.setAttribute("aria-selected",s);x.tabIndex=s?0:-1;d.getElementById(x.getAttribute("aria-controls")).hidden=!s})}
  t.forEach(function(x,i){x.addEventListener("click",function(){ver(i)});
    x.addEventListener("keydown",function(e){var n=e.key==="ArrowRight"?i+1:e.key==="ArrowLeft"?i-1:e.key==="Home"?0:e.key==="End"?t.length-1:null;
      if(n===null)return;e.preventDefault();n=(n+t.length)%t.length;ver(n);t[n].focus()})})});
qa("ul.pan-izq").forEach(function(u){var b=qa("button",u);b.forEach(function(x){x.addEventListener("click",function(){
  b.forEach(function(y){var s=x===y;y.setAttribute("aria-expanded",s);d.getElementById(y.getAttribute("aria-controls")).hidden=!s})})})});

/* ---- buscador (índice bajo demanda) ---- */
if(bus){
  var inp=q("input",bus),res=q(".bus-r",bus),con=q("[data-conteo]",bus),cargado=0,espera=0,x=d.createElement("button");
  x.type="button";x.className="bus-x";x.setAttribute("aria-label",(q(".mm-x")||x).getAttribute("aria-label")||"");bus.appendChild(x);x.addEventListener("click",function(){cerrar()});
  var norm=function(s){return(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")};
  var hallar=function(v){v=norm(v.trim());if(!v)return null;var ter=v.split(/\s+/),o=[];
    (w.IEC_SEARCH||[]).forEach(function(r){var t=norm(r.t),de=norm(r.d),k=norm(r.k),s=0,n=0;
      ter.forEach(function(p){if(p.length>4)p=p.replace(/(es|s|e)$/,"");if(t.indexOf(p)>=0){s+=4;n++}else if(de.indexOf(p)>=0){s+=2;n++}else if(k.indexOf(p)>=0){s++;n++}});
      if(n===ter.length)o.push([s+(r.w||0),r])});
    return o.sort(function(a,b){return b[0]-a[0]}).slice(0,8).map(function(a){return a[1]})};
  var pintar=function(){var v=inp.value,l=hallar(v),h;res.textContent="";
    if(!l){l=(w.IEC_START||[]);h=d.createElement("p");h.className="rot";h.textContent=bus.dataset.sug;res.appendChild(h);con.textContent=""}
    else{con.textContent=l.length?l.length+" "+bus.dataset.res:bus.dataset.vacio+" "+v;if(!l.length){h=d.createElement("p");h.textContent=bus.dataset.vacio+" «"+v+"».";res.appendChild(h)}}
    l.forEach(function(r){var a=d.createElement("a"),s=d.createElement("span"),g=d.createElement("small");a.href=r.u;s.textContent=r.t;g.textContent=r.g;a.append(s,g);res.appendChild(a)})};
  inp.addEventListener("input",function(){clearTimeout(espera);espera=setTimeout(pintar,90)});
  inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();pintar();var a=inp.value.trim()&&q("a",res);if(a)a.click()}});
  qa("[data-buscar]").forEach(function(b){b.addEventListener("click",function(){
    if(abierto&&abierto.p===bus)return cerrar();
    abrir("buscador",b);if(sello&&movil.matches)sello.inert=true;if(movil.matches)rodar(true);
    if(!cargado){cargado=1;var s=d.createElement("script");s.src=bus.dataset.indice;s.onload=pintar;d.head.appendChild(s)}
    pintar();inp.focus()})});
}

/* ---- menú móvil ---- */
var bm=q("[data-menu]");
function cerrarMovil(){mm.hidden=true;qa(".mm-s",mm).forEach(function(s){s.hidden=true});raiz(false);rodar(false);fondo(false);cab.inert=false;if(sello)sello.inert=false;bm.setAttribute("aria-expanded","false");bm.focus({preventScroll:true})}
function raiz(si){q(".mm-r",mm).inert=si}
function atras(s){s.hidden=true;raiz(false);var b=q('[data-sub="'+s.id+'"]',mm);if(b)b.focus()}
if(bm&&mm){
  bm.addEventListener("click",function(){mm.hidden=false;mm.scrollTop=0;rodar(true);fondo(true);cab.inert=true;sello.inert=true;bm.setAttribute("aria-expanded","true");q(".mm-x",mm).focus()});
  q(".mm-x",mm).addEventListener("click",cerrarMovil);
  qa("[data-sub]",mm).forEach(function(b){b.addEventListener("click",function(){var s=d.getElementById(b.dataset.sub);s.hidden=false;raiz(true);mm.scrollTop=0;q(".mm-atras",s).focus()})});
  qa(".mm-atras",mm).forEach(function(b){b.addEventListener("click",function(){atras(b.parentNode)})});
  mm.addEventListener("click",function(e){var a=e.target.closest("a");if(a&&a.hash&&a.pathname===location.pathname)cerrarMovil()});
}
movil.addEventListener("change",function(){cerrar(true);if(mm&&!mm.hidden)cerrarMovil();pliegues();estado()});

/* ---- hamburguesa de escritorio: devuelve el menú horizontal ---- */
var dib=ham&&q(".ham-d",ham),claro=null,desde=0;
if(dib){claro=dib.cloneNode(true);dib.after(claro);
  q("button",ham).addEventListener("click",function(){cab.classList.add("vuelve");desde=w.scrollY;estado();var f=q(".cab-nav a,.cab-nav button");if(f)f.focus({preventScroll:true})})}

/* ---- lo que depende del scroll ---- */
var tintes=qa("[data-tinte]"),ind=q("[data-indic]"),indB=ind&&q("b",ind),indI=ind&&q("i",ind),foto=q("[data-cortina]"),osc=qa("[data-fx-oscuro]"),pedido=0,antes=0;
function lim(v){return v<0?0:v>1?1:v}
function estado(){
  pedido=0;var y=Math.max(0,w.scrollY),vh=w.innerHeight;
  var fuera=y>90;cab.classList.toggle("fuera",fuera);
  if(cab.classList.contains("vuelve")&&!abierto&&(Math.abs(y-desde)>60||!fuera))cab.classList.remove("vuelve");
  if(ham){var ver=fuera&&!cab.classList.contains("vuelve")&&!movil.matches;ham.classList.toggle("ver",ver);
    if(ver){var c="";osc.forEach(function(e){var r=e.getBoundingClientRect(),a=Math.max(0,r.top-40),b=Math.min(48,r.bottom-40);if(b>a)c="inset("+a+"px 0 "+(48-b)+"px 0)"});claro.style.clipPath=c||"inset(0 0 100% 0)"}}
  if(sello&&movil.matches){var dy=y-antes;if(y<180)sello.classList.remove("oculto");else if(dy>4)sello.classList.add("oculto");else if(dy<-4)sello.classList.remove("oculto")}
  antes=y;
  if(!quieto.matches){
    tintes.forEach(function(t){var a=t.parentNode.getBoundingClientRect().top/vh,p=lim((.8-a)/.36);t.style.setProperty("--p",(1-(1-p)*(1-p)).toFixed(4))});
    if(foto){var f=foto.getBoundingClientRect().top/vh;foto.style.setProperty("--c",lim((.7-f)/.5).toFixed(4))}
    
  }
  if(ind&&!movil.matches){var alto=60+Math.min(300,Math.max(0,y-60)*.85);indB.style.height=alto+"px";indI.style.opacity=y>430?0:1;
    var o=1-lim((y-560)/260);ind.style.opacity=o;ind.style.visibility=o?"":"hidden"}
}
function pedir(){if(!pedido)pedido=requestAnimationFrame(estado)}
addEventListener("scroll",pedir,{passive:true});addEventListener("resize",pedir);addEventListener("load",pedir);

/* ---- listas del pie en móvil ---- */
function pliegues(){qa(".pie details").forEach(function(e){e.open=!movil.matches})}
pliegues();
qa(".pie summary").forEach(function(s){s.addEventListener("click",function(e){if(!movil.matches)e.preventDefault()});if(!movil.matches)s.tabIndex=-1});

/* ---- desplegable propio sobre <select> (patrón combobox de solo selección) ---- */
qa("[data-sel]").forEach(function(s,n){
  var et=q('label[for="'+s.id+'"]'),b=d.createElement("button"),l=d.createElement("ul"),v=d.createElement("span"),tr=d.createElement("i"),act=0,id=s.id+"-l",busca="",rel=0;
  et.id=et.id||s.id+"-e";et.removeAttribute("for");b.type="button";b.className="sel-b";b.id=s.id+"-b";v.id=s.id+"-v";tr.className="tri";b.append(v,tr);
  b.setAttribute("role","combobox");b.setAttribute("aria-haspopup","listbox");b.setAttribute("aria-expanded","false");b.setAttribute("aria-controls",id);b.setAttribute("aria-labelledby",et.id+" "+v.id);
  l.id=id;l.className="sel-l";l.hidden=true;l.setAttribute("role","listbox");l.setAttribute("aria-labelledby",et.id);l.tabIndex=-1;
  var op=[].map.call(s.options,function(o,i){var li=d.createElement("li");li.id=id+i;li.setAttribute("role","option");li.textContent=o.textContent;l.appendChild(li);
    li.addEventListener("click",function(){elegir(i);cerrarL()});li.addEventListener("mousemove",function(){marcar(i,true)});return li});
  function pinta(){v.textContent=s.options[s.selectedIndex].textContent;b.classList.toggle("con",!!s.value);op.forEach(function(o,i){o.setAttribute("aria-selected",i===s.selectedIndex)})}
  function marcar(i,raton){act=Math.max(0,Math.min(op.length-1,i));op.forEach(function(o,j){o.classList.toggle("act",j===act)});b.setAttribute("aria-activedescendant",op[act].id);if(!raton)op[act].scrollIntoView({block:"nearest"})}
  function abrirL(){l.hidden=false;b.setAttribute("aria-expanded","true");marcar(s.selectedIndex)}
  function cerrarL(){l.hidden=true;b.setAttribute("aria-expanded","false");b.removeAttribute("aria-activedescendant")}
  function elegir(i){s.selectedIndex=i;pinta();s.dispatchEvent(new Event("change",{bubbles:true}))}
  b.addEventListener("click",function(){l.hidden?abrirL():cerrarL()});
  b.addEventListener("blur",function(){setTimeout(function(){if(d.activeElement!==b&&!l.contains(d.activeElement))cerrarL()},120)});
  l.addEventListener("mousedown",function(e){if(e.target!==l)e.preventDefault()});
  b.addEventListener("keydown",function(e){var a=!l.hidden,k=e.key;
    if(k==="Escape"&&a){e.preventDefault();cerrarL()}
    else if(k==="ArrowDown"||k==="ArrowUp"){e.preventDefault();a?marcar(act+(k==="ArrowDown"?1:-1)):abrirL()}
    else if((k==="Home"||k==="End")&&a){e.preventDefault();marcar(k==="Home"?0:op.length-1)}
    else if((k==="Enter"||k===" ")&&a){e.preventDefault();elegir(act);cerrarL()}
    else if(k==="Tab"&&a){elegir(act);cerrarL()}
    else if(k.length===1&&k!==" "&&!e.ctrlKey&&!e.metaKey){clearTimeout(rel);busca+=k.toLowerCase();rel=setTimeout(function(){busca=""},600);
      var i=op.findIndex(function(o){return o.textContent.toLowerCase().indexOf(busca)===0});if(i>=0){if(!a)abrirL();marcar(i)}}});
  s.hidden=true;s.tabIndex=-1;s.after(b,l);pinta();s._pinta=pinta;
});

/* ---- orientador: situación + tamaño + sector llevan a la página correcta ---- */
var fo=q("[data-orienta]");
if(fo){
  var D=JSON.parse(q("[data-orienta-datos]",fo).textContent),R=q("[data-resultado]",fo),se=qa("select",fo),bo=q("button[type=submit]",fo);
  var calcula=function(){var si=se[0].value,ta=se[1].value,sc=se[2].value,ig=D.tamano.indexOf(ta)>=0?D.servicios[ta]:null;
    var pr=si==="iguala"?(ig||D.iguala):si?D.servicios[si]:null;return{pr:pr,ig:ig&&ig!==pr?ig:null,sc:sc?D.sectores[sc]:null}};
  var bloque=function(r,o){var e=d.createElement("div"),p=d.createElement("p"),a=d.createElement("a");p.className="rot";p.textContent=r;a.href=o.u;a.textContent=o.n;e.append(p,a);
    var x=[o.precio,o.plazo].filter(Boolean).join(" · ");if(x){var s=d.createElement("span");s.className="d";s.textContent=x.charAt(0).toUpperCase()+x.slice(1);e.appendChild(s)}return e};
  var muestra=function(){var c=calcula(),e=d.createElement("div");e.className="res";R.textContent="";
    if(c.pr)e.appendChild(bloque(D.txt.rec,c.pr));if(c.ig)e.appendChild(bloque(D.txt.iguala,c.ig));if(c.sc)e.appendChild(bloque(D.txt.sector,c.sc));
    if(!e.childNodes.length){return}
    if(c.pr||c.ig){var i=d.createElement("small");i.textContent=D.txt.iva;e.appendChild(i)}R.appendChild(e)};
  fo.addEventListener("change",muestra);
  fo.addEventListener("submit",function(e){e.preventDefault();var c=calcula(),o=c.pr||c.ig||c.sc;
    if(o){location.href=o.u;return}
    R.textContent="";var p=d.createElement("p");p.textContent=D.txt.vacio;R.appendChild(p);q(".sel-b",fo).focus()});
  addEventListener("pageshow",function(){se.forEach(function(s){if(s._pinta)s._pinta()});muestra()});
}

/* ---- aviso de privacidad: se muestra hasta que se lee ---- */
(function(){var a=d.getElementById("aviso-priv");if(!a)return;try{if(localStorage.getItem("iec-aviso"))return}catch(e){}
  a.hidden=false;setTimeout(function(){a.classList.add("is-vis")},900);
  q("button",a).addEventListener("click",function(){a.classList.remove("is-vis");setTimeout(function(){a.hidden=true},350);try{localStorage.setItem("iec-aviso","1")}catch(e){}})})();
estado();
})();

/* ---- interiores: barra «en esta página», carrusel de etapas, plegables y formularios ---- */
(function(){
"use strict";
var d=document,w=window,q=function(s,c){return(c||d).querySelector(s)},qa=function(s,c){return[].slice.call((c||d).querySelectorAll(s))};
var movil=w.matchMedia("(max-width: 899px)"),en=d.documentElement.lang==="en";

/* un enlace a #id abre la fila que lo contiene */
function abreAncla(rueda){var i=decodeURIComponent(location.hash.slice(1)),e=i&&d.getElementById(i);if(!e)return;var p=e.closest("details");if(p&&!p.open){p.open=true;if(rueda)e.scrollIntoView()}}
abreAncla(true);w.addEventListener("hashchange",function(){abreAncla(true)});
d.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest('a[href*="#"]');if(a&&a.pathname===location.pathname&&a.hash===location.hash)abreAncla(true)});
w.addEventListener("beforeprint",function(){qa("main details:not([open])").forEach(function(x){x.open=true;x.dataset.imp=1})});
w.addEventListener("afterprint",function(){qa("main details[data-imp]").forEach(function(x){x.open=false;delete x.dataset.imp})});

/* barra: aparece al dejar atrás la cabecera */
var b=q("[data-enp]");
if(b){
  b.hidden=false;var bt=q("button.enp-s",b),li=q(".enp-l",b),act=q("[data-actual]",b),as=li?qa("a",li):[],se=as.map(function(a){return d.getElementById(a.hash.slice(1))}),cab=q("[data-cab]"),sel=q("[data-fx-sello]"),ped=0;
  var cierra=function(){if(li&&!li.hidden){li.hidden=true;bt.setAttribute("aria-expanded","false")}};
  var pinta=function(){ped=0;var y=w.scrollY,H=d.documentElement.scrollHeight-w.innerHeight,pie=q("#pie");
    var ver=y>Math.min(900,w.innerHeight*.95)&&!cab.classList.contains("vuelve")&&!cab.hasAttribute("data-abierto")&&(!pie||pie.getBoundingClientRect().top>200);
    b.classList.toggle("ver",ver);b.inert=!ver;if(!ver)cierra();
    b.classList.toggle("bajo",ver&&movil.matches&&sel&&!sel.classList.contains("oculto"));
    b.style.setProperty("--av",H>0?Math.min(1,y/H).toFixed(4):0);
    var k=0;se.forEach(function(s,i){if(s&&s.getBoundingClientRect().top<w.innerHeight*.45)k=i});
    if(as.length&&act.textContent!==as[k].textContent)act.textContent=as[k].textContent;
    as.forEach(function(a,i){if(i===k)a.setAttribute("aria-current","true");else a.removeAttribute("aria-current")})};
  var pide=function(){if(!ped)ped=requestAnimationFrame(pinta)};
  w.addEventListener("scroll",pide,{passive:true});w.addEventListener("resize",pide);w.addEventListener("load",pide);
  new MutationObserver(pide).observe(cab,{attributes:true});if(sel)new MutationObserver(pide).observe(sel,{attributes:true,attributeFilter:["class"]});
  if(bt){bt.addEventListener("click",function(){var a=li.hidden;li.hidden=!a;bt.setAttribute("aria-expanded",a)});
    li.addEventListener("click",function(e){if(e.target.closest("a"))cierra()});
    d.addEventListener("click",function(e){if(!b.contains(e.target))cierra()});
    b.addEventListener("focusout",function(){setTimeout(function(){if(!b.contains(d.activeElement)&&d.activeElement!==d.body)cierra()},0)});
    b.addEventListener("keydown",function(e){if(e.key==="Escape"&&!li.hidden){e.preventDefault();e.stopPropagation();cierra();bt.focus()}})}
  q("[data-imprimir]",b).addEventListener("click",function(){w.print()});
  var co=q("[data-compartir]",b),cs=q("span",co),ct=cs.textContent;co.setAttribute("aria-label",ct);cs.setAttribute("aria-live","polite");
  co.addEventListener("click",function(){var u=location.origin+location.pathname,ok=function(){cs.textContent=co.dataset.hecho;co.setAttribute("aria-label",co.dataset.hecho);setTimeout(function(){cs.textContent=ct;co.setAttribute("aria-label",ct)},2200)};
    if(movil.matches&&navigator.share)navigator.share({title:d.title,url:u}).catch(function(){});
    else if(navigator.clipboard)navigator.clipboard.writeText(u).then(ok,function(){w.prompt(ct,u)});else w.prompt(ct,u)});
  pinta();
}

/* sello monumental: las dos mitades casan al bajar */
var casa=q("[data-casa]");if(casa&&!w.matchMedia("(prefers-reduced-motion: reduce)").matches){var pc=0,cas=function(){pc=0;var r=casa.getBoundingClientRect(),v=w.innerHeight,a=movil.matches?.85*v:Math.min(.45*v,263);casa.style.setProperty("--s",Math.max(0,Math.min(1,(a-r.top)/(.42*v))).toFixed(3))};
  w.addEventListener("scroll",function(){if(!pc)pc=requestAnimationFrame(cas)},{passive:true});cas()}

/* carrusel */
qa("[data-carril]").forEach(function(s){
  var l=q(".et-l",s),c=q(".et-b",s),bs=qa("button",c),i=q("i",c);
  function mide(){var m=l.scrollWidth-l.clientWidth,f=l.clientWidth/l.scrollWidth;c.hidden=m<8;i.style.width=f*100+"%";i.style.left=(m>0?l.scrollLeft/m*(1-f)*100:0)+"%";
    bs[0].setAttribute("aria-disabled",l.scrollLeft<4);bs[1].setAttribute("aria-disabled",l.scrollLeft>m-4)}
  function va(n){var e=l.children,p=e[1]?e[1].offsetLeft-e[0].offsetLeft:l.clientWidth;l.scrollBy({left:n*p,behavior:w.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})}
  bs[0].addEventListener("click",function(){va(-1)});bs[1].addEventListener("click",function(){va(1)});
  l.addEventListener("scroll",mide,{passive:true});w.addEventListener("resize",mide);w.addEventListener("load",mide);mide()});

/* validación: mensajes del sitio, en el idioma de la página */
var V=en?{r:"This field is required.",c:"Enter a valid email address."}:{r:"Este campo es obligatorio.",c:"Escriba un correo válido."};
function falla(x){var v=(x.value||"").trim();return x.required&&!v?V.r:x.type==="email"&&v&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)?V.c:""}
function vista(x){return x.hidden&&d.getElementById(x.id+"-b")||x}
function marca(x){var m=falla(x),e=d.getElementById(x.id+"-err"),o=vista(x);
  if(m&&!e){e=d.createElement("p");e.className="err";e.id=x.id+"-err";(x.closest(".cam")||x.parentNode).appendChild(e)}
  if(e){e.textContent=m;e.hidden=!m}
  if(m){o.setAttribute("aria-invalid","true");o.setAttribute("aria-describedby",x.id+"-err")}else{o.removeAttribute("aria-invalid");o.removeAttribute("aria-describedby")}return m}
qa("form[data-valida]").forEach(function(f){f.noValidate=true;
  f.addEventListener("focusout",function(e){var x=e.target;if(x.matches&&x.matches("input,textarea")&&(x.value||"").trim())marca(x)});
  ["input","change"].forEach(function(t){f.addEventListener(t,function(e){var x=e.target;if(vista(x).getAttribute("aria-invalid")==="true"&&!falla(x))marca(x)})})});
/* en captura: si falta algo, el envío no llega a la función de la página */
d.addEventListener("submit",function(e){var f=e.target;if(!f.matches("form[data-valida]"))return;if(f._caja)f._caja.hidden=true;
  var m=qa("[required],[type=email]",f).filter(marca);if(m.length){e.preventDefault();e.stopImmediatePropagation();vista(m[0]).focus()}},true);
/* opciones de una sola elección */
qa(".chi[role=radiogroup]").forEach(function(g){var bs=qa("[role=radio]",g);
  g.addEventListener("click",function(e){var b=e.target.closest("[role=radio]");if(b)bs.forEach(function(x){var s=x===b;x.setAttribute("aria-checked",s);x.tabIndex=s?0:-1})});
  g.addEventListener("keydown",function(e){var i=bs.indexOf(d.activeElement),n={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(i<0||!n)return;e.preventDefault();var j=(i+n+bs.length)%bs.length;bs[j].focus();bs[j].click()})});

/* acuse de recibo y aviso de fallo: las llama la función de envío de cada página */
function el(t,c,x){var e=d.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
w.iecRecibido=function(f,v,lang,msg,urg){
  var es=lang!=="en",n=new Date(),r=el("div","reci"),dl=el("dl"),ol=el("ol","rom");r.tabIndex=-1;r.setAttribute("role","status");
  var fecha=n.toLocaleDateString(es?"es-MX":"en-US",{day:"numeric",month:"short",year:"numeric"})+" · "+n.toLocaleTimeString(es?"es-MX":"en-US",{hour:"2-digit",minute:"2-digit"});
  r.append(el("h2","",es?(urg?"Denuncia activa recibida":"Solicitud recibida"):(urg?"Active complaint received":"Request received")),el("p","",msg));
  [[es?"Enviado":"Sent",fecha],[es?"Nombre":"Name",v.nombre],[es?"Empresa":"Company",v.empresa],[es?"Correo":"Email",v.correo],[es?"Teléfono":"Phone",urg&&v.telefono],[es?"Estado":"State",v.pais],[es?"Tamaño":"Size",v.tamano]].forEach(function(x){if(!x[1])return;var i=el("div");i.append(el("dt","",x[0]),el("dd","",x[1]));dl.appendChild(i)});
  ol.append(el("li","",es?(urg?"Respuesta hoy, en horario hábil":"Respuesta en un día hábil"):(urg?"Response today, during business hours":"Response within one business day")));
  if(!urg)ol.append(el("li","",es?"Diagnóstico de 30 minutos con la dirección de la firma":"30-minute consultation with the firm’s leadership"));
  r.append(dl,el("p","rot",es?"Siguiente paso":"Next step"),ol);
  if(!urg){var p=el("p","accs"),a=el("a","acc"),s=el("span","",es?"Agendar ahora en el calendario":"Book a time on the calendar now"),u=el("a","acb");a.href="https://calendly.com/iec-advisory/30min";a.target="_blank";a.rel="noopener";a.append(s);u.href=es?"/urgente":"/en/urgent";u.append(el("span","",es?"Denuncia activa":"Active complaint"));p.append(a,u);r.append(p)}
  f.textContent="";f.append(r);r.focus({preventScroll:true});r.scrollIntoView({block:"start"})};
w.iecFallo=function(f,lang,href){
  var es=lang!=="en",c=f._caja;if(!c){c=f._caja=el("div","fallo");c.setAttribute("role","alert");var b=q("button[type=submit],button:not([type])",f);b&&b.parentNode===f?f.insertBefore(c,b):f.appendChild(c)}
  c.textContent="";var p=el("p"),m=el("a","","contact@iecadvisory.com");m.href="mailto:contact@iecadvisory.com";
  p.append(el("b","",es?"No pudimos enviar su solicitud.":"We could not send your request."),es?" Inténtelo de nuevo en un momento o escríbanos a ":" Please try again in a moment, or write to us at ",m,".");c.append(p);
  if(href){var o=el("p"),a=el("a","",es?"Abrir el correo con sus datos":"Open the email with your details");a.href=href;o.append(a);c.append(o)}
  c.hidden=false};
})();

/* ---- lectura: índice del artículo, filtros, buscador de preguntas, radar y 404 ---- */
(function(){
"use strict";
var d=document,w=window,q=function(s,c){return(c||d).querySelector(s)},qa=function(s,c){return[].slice.call((c||d).querySelectorAll(s))};
var movil=w.matchMedia("(max-width: 899px)"),norm=function(s){return(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")};

/* índice: plegado en teléfono, con la sección actual marcada en computadora */
var toc=q("[data-toc]");
if(toc){
  var ab=function(){toc.open=!movil.matches;q("summary",toc).tabIndex=movil.matches?0:-1};ab();movil.addEventListener("change",ab);
  q("summary",toc).addEventListener("click",function(e){if(!movil.matches)e.preventDefault()});
  var as=qa("a",toc),hs=as.map(function(a){return d.getElementById(a.hash.slice(1))}),ped=0;
  var marca=function(){ped=0;var k=-1;hs.forEach(function(x,i){if(x&&x.getBoundingClientRect().top<w.innerHeight*.4)k=i});as.forEach(function(a,i){if(i===k)a.setAttribute("aria-current","true");else a.removeAttribute("aria-current")})};
  w.addEventListener("scroll",function(){if(!ped)ped=requestAnimationFrame(marca)},{passive:true});marca();
}

/* un ancla a una sección plegada entera (bitácora, comparativo) la abre */
var abreSec=function(){var e=location.hash&&d.getElementById(decodeURIComponent(location.hash.slice(1))),t=e&&q("details.pl--t",e);if(t)t.open=true};
abreSec();w.addEventListener("hashchange",abreSec);

/* filtros */
var fl=q("[data-filtros]");
if(fl){
  var F=q("form",fl),lista=q("[data-lista]"),on=q(".flt-on",fl),cu=q("[data-cuenta]",fl),cu2=q("[data-cuenta-2]",fl),nada=q("[data-nada]",lista),bs=qa(".flt-b",fl),cj=qa("input",fl);
  var claves=bs.map(function(b){return b.getAttribute("aria-controls").slice(4)}),items=qa(claves.map(function(k){return"[data-"+k+"]"}).join(","),lista),gr=qa("[data-grupo]",lista),idx=q(".esc-n");
  var cierra=function(){bs.forEach(function(b){b.setAttribute("aria-expanded","false");d.getElementById(b.getAttribute("aria-controls")).hidden=true})};
  bs.forEach(function(b){b.addEventListener("click",function(){var a=b.getAttribute("aria-expanded")==="true";cierra();if(!a){b.setAttribute("aria-expanded","true");d.getElementById(b.getAttribute("aria-controls")).hidden=false}})});
  d.addEventListener("click",function(e){if(!fl.contains(e.target))cierra()});
  fl.addEventListener("focusout",function(){setTimeout(function(){if(d.activeElement!==d.body&&!fl.contains(d.activeElement))cierra()},0)});
  fl.addEventListener("keydown",function(e){if(e.key==="Escape"){var b=q('.flt-b[aria-expanded=true]',fl);if(b){e.preventDefault();cierra();b.focus()}}});
  F.addEventListener("submit",function(e){e.preventDefault()});
  var aplica=function(subir){
    var sel={},n=0,total=0;claves.forEach(function(k){sel[k]=cj.filter(function(c){return c.name===k&&c.checked}).map(function(c){return c.value});total+=sel[k].length});
    items.forEach(function(x){var v=claves.every(function(k){return!sel[k].length||sel[k].indexOf(x.dataset[k])>=0});x.hidden=!v||(!total&&"destacado" in x.dataset);if(v)n++});
    gr.forEach(function(g){g.hidden=!items.some(function(x){return!x.hidden&&g.contains(x)})});
    if(idx)qa("a",idx).forEach(function(a){a.parentNode.hidden=d.getElementById(a.hash.slice(1)).hidden});
    var t=n+" "+(n===1?fl.dataset.uno:fl.dataset.varios);cu.textContent=t;cu2.textContent=t;nada.hidden=n>0;on.hidden=!total;
    bs.forEach(function(b,i){var c=q("b",b),k=sel[claves[i]].length;c.hidden=!k;c.textContent=k});
    var ul=q("ul",on);ul.textContent="";cj.forEach(function(c){if(!c.checked)return;var li=d.createElement("li"),b=d.createElement("button");b.type="button";b.textContent=q("span",c.parentNode).textContent;b.setAttribute("aria-label",fl.dataset.quitar+": "+b.textContent);
      b.addEventListener("click",function(){c.checked=false;aplica(true);(q("button",ul)||bs[0]).focus({preventScroll:true})});li.appendChild(b);ul.appendChild(li)});
    /* si la barra ya está pegada arriba, la lista vuelve a su inicio */
    if(subir){var y=lista.getBoundingClientRect().top;if(y<0)w.scrollBy(0,y-fl.offsetHeight)}};
  cj.forEach(function(c){c.addEventListener("change",function(){aplica(true)})});
  q("[data-limpiar]",fl).addEventListener("click",function(){cj.forEach(function(c){c.checked=false});aplica(true);bs[0].focus({preventScroll:true})});
  w.addEventListener("pageshow",function(){aplica(false)});
  /* en teléfono la barra baja cuando reaparece el encabezado */
  var baja=function(){fl.style.setProperty("--baja",movil.matches&&fl.getBoundingClientRect().top<=70&&w.scrollY>180&&q("main").getBoundingClientRect().bottom>200?"64px":"0px")};
  w.addEventListener("scroll",baja,{passive:true});baja();
}

/* buscador de preguntas */
var fq=q("[data-faq]");
if(fq){
  fq.hidden=false;var en=q("input",fq),nn=q("[data-faq-n]"),de=nn.textContent,L=q("[data-faq-l]"),ps=qa("details.pl",L),pr=ps.map(function(p){return{e:p,s:q("h3",p),t:norm(q("h3",p).textContent),c:norm(q(".pl-c",p).textContent)}}),rel=0;
  var desmarca=function(e){qa("mark",e).forEach(function(m){m.replaceWith(m.textContent)});e.normalize()};
  var marcaT=function(e,ts){desmarca(e);var x=d.createTreeWalker(e,NodeFilter.SHOW_TEXT),ns=[],n;while(n=x.nextNode())ns.push(n);
    ns.forEach(function(o){var s=o.nodeValue,p=norm(s);if(p.length!==s.length)return;var c=[];ts.forEach(function(t){var i=-1;while((i=p.indexOf(t,i+1))>=0)c.push([i,i+t.length])});if(!c.length)return;
      c.sort(function(a,b){return a[0]-b[0]});var f=d.createDocumentFragment(),z=0;c.forEach(function(r){if(r[0]<z)return;f.append(s.slice(z,r[0]));var m=d.createElement("mark");m.textContent=s.slice(r[0],r[1]);f.append(m);z=r[1]});f.append(s.slice(z));o.replaceWith(f)})};
  var busca=function(){
    var v=en.value.trim(),ts=norm(v).split(/\s+/).filter(function(t){return t.length>1}).map(function(t){return t.length>5?t.replace(/(es|s)$/,""):t}),n=0;
    pr.forEach(function(p){var s=!ts.length||ts.every(function(t){return p.t.indexOf(t)>=0||p.c.indexOf(t)>=0});p.e.hidden=!s;if(s)n++;if(ts.length&&s){marcaT(p.e,ts)}else desmarca(p.e)});
    qa(".ple",L).forEach(function(s){s.hidden=!q("details.pl:not([hidden])",s)});
    if(ts.length){pr.forEach(function(p){p.e.open=!p.e.hidden&&n<4});nn.textContent=n?n+" "+(n===1?fq.dataset.uno:fq.dataset.varios):fq.dataset.nada+(d.documentElement.lang==="en"?" \u201c"+v+"\u201d.":" «"+v+"».")}
    else{pr.forEach(function(p){p.e.open=false});nn.textContent=de}};
  en.addEventListener("input",function(){clearTimeout(rel);rel=setTimeout(busca,120)});
  fq.addEventListener("submit",function(e){e.preventDefault();clearTimeout(rel);busca();var a=q("details.pl:not([hidden]) summary",L);if(a&&en.value.trim())a.focus()});
  /* un ancla dentro de lo filtrado devuelve la lista completa */
  w.addEventListener("hashchange",function(){if(en.value){en.value="";busca();var e=d.getElementById(location.hash.slice(1));if(e){if(e.tagName==="DETAILS")e.open=true;e.scrollIntoView()}}});
}

/* suscripción al radar: mismo destino y mismos datos que antes */
qa("[data-radar]").forEach(function(f){
  f.addEventListener("submit",function(e){e.preventDefault();var b=q("button",f),i=q("input[type=email]",f),D=f.dataset,v=q(".sus-no",f);if(v)v.remove();b.disabled=true;
    fetch("/api/contacto",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({tipo:"radar",correo:i.value,idioma:D.idioma})}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){if(!j.ok)throw 0;
      var p=d.createElement("p");p.className="sus-ok";p.setAttribute("role","status");p.tabIndex=-1;p.textContent=D.ok;f.replaceWith(p);p.focus({preventScroll:true})}).catch(function(){
      b.disabled=false;var c=d.createElement("div"),p=d.createElement("p"),a=d.createElement("a"),p2=d.createElement("p"),m=d.createElement("a");c.className="sus-no";c.setAttribute("role","alert");
      a.href="mailto:contact@iecadvisory.com";a.textContent="contact@iecadvisory.com";p.append(D.no+" ",a,".");m.href="mailto:contact@iecadvisory.com?subject="+encodeURIComponent(D.asunto)+"&body="+encodeURIComponent(i.value);m.textContent=D.abrir;p2.append(m);c.append(p,p2);f.append(c)})})});

/* 404: su campo abre el buscador del sitio con lo escrito */
var nf=q("[data-busca-aqui]");
if(nf)nf.addEventListener("submit",function(e){e.preventDefault();var v=q("input",nf).value,b=qa("[data-buscar]").filter(function(x){return x.offsetParent||x.getClientRects().length})[0]||q("[data-buscar]"),i=q("#bus-q");b.click();i.value=v;i.dispatchEvent(new Event("input"));
  /* el índice se carga al abrir: se repite la búsqueda cuando llega */
  var n=0,t=setInterval(function(){if(w.IEC_SEARCH||++n>40){clearInterval(t);i.dispatchEvent(new Event("input"))}},100)});
})();

/* IEC Advisory · Sello «El cotejo». Sin dependencias.
   El estado abierto lo define firma.css. Aquí se interpola hacia la placa con
   transform y se recortan dos cosas: la capa clara sobre [data-fx-oscuro] y el
   logo en negativo sobre las piezas. */
(function () {
  'use strict';
  var sello = document.querySelector('[data-fx-sello]');
  var reducido = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  fotos();
  if (!sello) return;
  var tinta = sello.querySelector('.fx-capa');
  if (!tinta) return;

  var ventana = tinta.querySelector('.fx-ventana');
  if (ventana) {
    var inversa = ventana.cloneNode(true);
    inversa.classList.add('fx-ventana--inversa');
    tinta.appendChild(inversa);
  }
  var papel = tinta.cloneNode(true);
  papel.classList.add('fx-capa--papel');
  tinta.after(papel);

  var capas = [tinta, papel].map(function (c) {
    return {
      fondo: c.querySelector('.fx-fondo'),
      a: c.querySelector('.fx-pieza--a'),
      b: c.querySelector('.fx-pieza--b'),
      hueco: c.querySelector('.fx-hueco'),
      tono: c.querySelector('.fx-pieza--b i + i'),
      logos: c.querySelectorAll('.fx-logo'),
      inversa: c.querySelector('.fx-ventana--inversa')
    };
  });
  var m = null, pedido = 0, ultimo = -1, clipPrevio = '', reloj = 0;

  function caja(e) {
    var s = getComputedStyle(e);
    return { x: parseFloat(s.left) || 0, y: parseFloat(s.top) || 0, w: parseFloat(s.width) || 1, h: parseFloat(s.height) || 1 };
  }
  // Fija cada pieza en pixeles enteros: así las dos mitades casan sin escalón.
  function fijar(clave) {
    var e = capas[0][clave], o;
    if (!e) return null;
    capas.forEach(function (c) { ['left', 'top', 'width', 'height'].forEach(function (p) { c[clave].style[p] = ''; }); });
    if (getComputedStyle(e).display === 'none') return null;
    o = caja(e);
    o.x = Math.round(o.x); o.y = Math.round(o.y); o.w = Math.round(o.w); o.h = Math.round(o.h);
    capas.forEach(function (c) {
      c[clave].style.left = o.x + 'px'; c[clave].style.top = o.y + 'px';
      c[clave].style.width = o.w + 'px'; c[clave].style.height = o.h + 'px';
    });
    return o;
  }
  function medir() {
    var s = getComputedStyle(sello), c = capas[0];
    function n(v) { return parseFloat(s.getPropertyValue(v)) || 0; }
    if (!c.a || !c.b || !sello.offsetWidth) { m = null; return; }
    function lista(v) { var l = s.getPropertyValue(v).trim().split(/\s+/).map(Number); return { x: l[0] || 0, y: l[1] || 0, w: l[2] || 0, h: l[3] || 0 }; }
    var cl = lista('--fx-c-logo'), centrado = n('--fx-c-centrado') === 1;
    var lx = n('--fx-logo-x'), ly = n('--fx-logo-y'), lw = n('--fx-logo-w'), lh = n('--fx-logo-h');
    // Medida real del dibujo, sea cual sea el logo: así se centra y ajusta solo en la placa.
    var simbolo = document.getElementById('iec-logo');
    var vb = simbolo && simbolo.viewBox && simbolo.viewBox.baseVal;
    var rw = lw, rh = lh;
    if (vb && vb.width && vb.height) {
      var e = Math.min(lw / vb.width, lh / vb.height);
      rw = vb.width * e; rh = vb.height * e;
    }
    var k = Math.min(cl.w / rw, cl.h / rh, 1);
    m = {
      a: fijar('a'), b: fijar('b'),
      hueco: fijar('hueco'),
      ca: lista('--fx-c-a'), cb: lista('--fx-c-b'), ch: lista('--fx-c-hueco'),
      k: k,
      dx: cl.x - lx + (centrado ? (cl.w - rw * k) / 2 : 0),
      dy: cl.y - ly + (cl.h - lh * k) / 2,
      barra: n('--fx-c-barra') ? n('--fx-c-barra') - n('--fx-barra') : 0,
      ancho: sello.offsetWidth, alto: sello.offsetHeight
    };
    var tope = document.documentElement.scrollHeight - innerHeight;
    m.recorrido = n('--fx-recorrido') || innerHeight * .6;
    if (tope > 80) m.recorrido = Math.min(m.recorrido, tope);
    ultimo = -1; clipPrevio = '';
  }

  function mezcla(a, b, t) { return a + (b - a) * t; }
  function entre(o, c, t) { return { x: mezcla(o.x, c.x, t), y: mezcla(o.y, c.y, t), w: mezcla(o.w, c.w, t), h: mezcla(o.h, c.h, t) }; }
  function mover(e, o, r) {
    e.style.transform = 'translate(' + (r.x - o.x).toFixed(2) + 'px,' + (r.y - o.y).toFixed(2) + 'px) scale(' + (r.w / o.w).toFixed(5) + ',' + (r.h / o.h).toFixed(5) + ')';
  }
  function trazo(x, y, w, h) { return 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'h' + w.toFixed(1) + 'v' + h.toFixed(1) + 'h' + (-w).toFixed(1) + 'z'; }

  function dibujar(t) {
    var a = entre(m.a, m.ca, t), b = entre(m.b, m.cb, t);
    var tono = Math.max(0, Math.min(1, (t - .6) / .4));
    var clip = 'path("' + trazo(a.x, a.y, a.w, a.h) + trazo(b.x, b.y, b.w, b.h) + '")';
    var logo = 'translate(' + (m.dx * t).toFixed(2) + 'px,' + (m.dy * t).toFixed(2) + 'px) scale(' + mezcla(1, m.k, t).toFixed(5) + ')';
    sello.classList.toggle('fx-cerrado', t === 1);
    capas.forEach(function (c) {
      mover(c.a, m.a, a);
      mover(c.b, m.b, b);
      if (m.hueco) mover(c.hueco, m.hueco, entre(m.hueco, m.ch, t));
      if (c.tono) c.tono.style.opacity = tono.toFixed(3);
      if (c.inversa) c.inversa.style.clipPath = clip;
      c.logos.forEach(function (l) { l.style.transformOrigin = '0 0'; l.style.transform = logo; });
      if (c.fondo) c.fondo.style.transform = 'translateY(' + (m.barra * t).toFixed(2) + 'px)';
    });
  }

  function recortar(bandas) {
    var d = '';
    bandas.forEach(function (r) {
      var y0 = Math.max(0, r.top), y1 = Math.min(m.alto, r.bottom);
      if (r.width && y1 > y0 && r.left < 40) d += trazo(0, y0, m.ancho, y1 - y0);
    });
    var clip = d ? 'path("' + d + '")' : 'inset(0 0 100% 0)';
    if (clip !== clipPrevio) { papel.style.clipPath = clip; clipPrevio = clip; }
  }

  function cuadro() {
    pedido = 0;
    if (!m) return;
    var y = Math.max(0, window.scrollY || 0);
    var bandas = [].map.call(document.querySelectorAll('[data-fx-oscuro]'), function (e) { return e.getBoundingClientRect(); });
    var p = Math.min(1, y / m.recorrido);
    var t = p * p * (3 - 2 * p);
    if (reducido.matches) t = p > .5 ? 1 : 0;
    recortar(bandas);
    if (t === ultimo) return;
    if (reducido.matches && ultimo >= 0) {
      sello.classList.add('fx-cambia');
      clearTimeout(reloj);
      reloj = setTimeout(function () { dibujar(ultimo); sello.classList.remove('fx-cambia'); }, 130);
    } else dibujar(t);
    ultimo = t;
  }
  function pedir() { if (!pedido) pedido = requestAnimationFrame(cuadro); }
  function rehacer() {
    clearTimeout(reloj);
    sello.classList.remove('fx-cambia');
    sello.classList.toggle('fx-quieto', !!reducido.matches);
    medir(); pedir();
  }

  sello.classList.add('fx-activo');
  medir(); cuadro(); rehacer();
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', rehacer);
  addEventListener('load', rehacer);
  if (reducido.addEventListener) reducido.addEventListener('change', rehacer);
  // Llamar tras abrir o cerrar un menú a pantalla completa marcado con data-fx-oscuro.
  window.iecFirma = { actualizar: rehacer };

  function fotos() {
    if (!('IntersectionObserver' in window) || reducido.matches) return;
    var ojo = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        ojo.unobserve(e.target);
        requestAnimationFrame(function () { e.target.classList.add('fx-cuadra'); });
        setTimeout(function () {
          var c = e.target.querySelector('.fx-copia');
          if (c) c.remove();
          e.target.classList.remove('fx-partida', 'fx-cuadra');
        }, 1250);
      });
    }, { threshold: .2 });
    document.querySelectorAll('.fx-foto').forEach(function (f) {
      var img = f.querySelector('img');
      if (!img) return;
      var c = img.cloneNode(false);
      c.classList.add('fx-copia');
      c.removeAttribute('id');
      c.alt = '';
      c.setAttribute('aria-hidden', 'true');
      f.appendChild(c);
      f.classList.add('fx-partida');
      ojo.observe(f);
    });
  }
})();
