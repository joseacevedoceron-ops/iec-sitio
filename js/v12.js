/* v12.js, portada IEC v12 */
(function(){
"use strict";
var RM=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* menú móvil (P02) */
var burger=document.querySelector(".w-burger"),mob=document.getElementById("w-mob");
if(burger&&mob){burger.addEventListener("click",function(){
 var ab=burger.getAttribute("aria-expanded")==="true";
 burger.setAttribute("aria-expanded",String(!ab));
 mob.hidden=ab;document.body.classList.toggle("w-lock",!ab);});}

document.addEventListener("keydown",function(e){if(e.key==="Escape"&&burger&&mob&&!mob.hidden){burger.setAttribute("aria-expanded","false");mob.hidden=true;document.body.classList.remove("w-lock");burger.focus()}});
/* buscador compartido (IEC_SEARCH / IEC_START) */
function norm(s){return (s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"")}
function buscar(q){
 var idx=window.IEC_SEARCH||[],ini=window.IEC_START||[];
 q=norm(q.trim());
 if(!q){return ini.map(function(r){return{t:r.t,u:r.u,g:r.g}})}
 var ter=q.split(/\s+/).filter(Boolean),out=[];
 idx.forEach(function(r){
  var hay=norm((r.t||"")+" "+(r.d||"")+" "+(r.k||"")),sc=0;
  ter.forEach(function(w){ if(norm(r.t||"").indexOf(w)>=0)sc+=3; else if(hay.indexOf(w)>=0)sc+=1; });
  if(sc>=ter.length)out.push({t:r.t,u:r.u,g:r.g,sc:sc});
 });
 out.sort(function(a,b){return b.sc-a.sc});
 return out.slice(0,8);
}
var ARR='<svg class="w-arr" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3.5 12.5 12.5 3.5M5.5 3.5h7v7"/></svg>';
function agrupa(res){var o=[],gs=[];res.forEach(function(r){if(gs.indexOf(r.g)<0)gs.push(r.g)});gs.forEach(function(g){res.forEach(function(r){if(r.g===g)o.push(r)})});return o}
function pintar(cont,res,q,vacioTxt){res=agrupa(res);
 if(!res.length){cont.innerHTML='<div class="w-rres"><p class="w-rvacio">'+vacioTxt+' «'+q.replace(/[<>&"]/g,"")+'».</p></div>';return}
 var h='<div class="w-rres">',g="";
 res.forEach(function(r){
  if(r.g&&r.g!==g){g=r.g;h+='<p class="w-rgrupo">'+g+'</p>'}
  h+='<a href="'+r.u+'"><span>'+r.t+'</span>'+ARR+'</a>';
 });
 cont.innerHTML=h+"</div>";
}
/* P05 banda */
var sform=document.querySelector(".w-sform"),sres=document.querySelector(".w-sres");
if(sform&&sres){
 var inp=sform.querySelector("input"),vac=(document.documentElement.lang==="en")?"No results for":"Sin resultados para";
 function go(){var q=inp.value;if(!q.trim()){sres.innerHTML="";return}pintar(sres,buscar(q),q,vac)}
 sform.addEventListener("submit",function(e){e.preventDefault();go()});
 inp.addEventListener("input",function(){go()});
 document.addEventListener("click",function(e){if(!sres.contains(e.target)&&!sform.contains(e.target))sres.innerHTML=""});
}
/* overlay de la lupa */
var sb=document.querySelector(".w-sb"),ov=document.querySelector(".w-srch");
if(sb&&ov){
 var oin=ov.querySelector("input"),ores=ov.querySelector(".w-srch-res"),
     ox=ov.querySelector(".w-srch-x"),
     vac2=(document.documentElement.lang==="en")?"No results for":"Sin resultados para";
 function abrir(){ov.hidden=false;sb.setAttribute("aria-expanded","true");document.body.classList.add("w-lock");pintar(ores,buscar(""),"",vac2);oin.focus()}
 function cerrar(){ov.hidden=true;sb.setAttribute("aria-expanded","false");document.body.classList.remove("w-lock");sb.focus()}
 sb.addEventListener("click",abrir);
 ox.addEventListener("click",cerrar);
 ov.addEventListener("click",function(e){if(e.target===ov)cerrar()});
 document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!ov.hidden)cerrar()});
 oin.addEventListener("input",function(){pintar(ores,buscar(oin.value),oin.value,vac2)});
}
/* P18 adaptada: carrusel de cifras */
var figs=document.querySelector(".w-figs");
if(figs){
 var sl=[].slice.call(figs.querySelectorAll(".w-cifra")),i=0,n=sl.length,timer=null,
     cur=figs.querySelector(".w-figs-n .cur"),pp=figs.querySelector(".pp"),
     ip=pp.querySelector(".i-p"),ir=pp.querySelector(".i-r"),corriendo=false;
 function ver(k){sl[i].classList.remove("es-act");i=(k+n)%n;sl[i].classList.add("es-act");cur.textContent=("0"+(i+1)).slice(-2)}
 function para(){corriendo=false;if(timer){clearInterval(timer);timer=null}ip.hidden=true;ir.hidden=false;pp.setAttribute("aria-label",pp.dataset.repr)}
 function anda(){if(RM)return para();corriendo=true;timer=setInterval(function(){ver(i+1)},8000);ip.hidden=false;ir.hidden=true;pp.setAttribute("aria-label",pp.dataset.pausa)}
 figs.querySelector(".pv").addEventListener("click",function(){ver(i-1)});
 figs.querySelector(".nx").addEventListener("click",function(){ver(i+1)});
 pp.addEventListener("click",function(){corriendo?para():anda()});
 figs.addEventListener("mouseenter",function(){if(timer){clearInterval(timer);timer=null}});
 figs.addEventListener("mouseleave",function(){if(corriendo&&!timer)timer=setInterval(function(){ver(i+1)},8000)});
 if(!RM)anda();else para();
}
/* aparición al scroll */
if(!RM&&"IntersectionObserver" in window){
 var fx=[].slice.call(document.querySelectorAll(".fx")),
     io=new IntersectionObserver(function(es){es.forEach(function(e){
      if(!e.isIntersecting)return;
      var el=e.target,sib=el.parentNode?[].slice.call(el.parentNode.children).filter(function(x){return x.classList&&x.classList.contains("fx")}):[],
          k=Math.min(sib.indexOf(el),2);
      el.style.transitionDelay=(window.innerWidth>768&&k>0?k*80:0)+"ms";
      el.classList.add("es-vis");io.unobserve(el);
     })},{threshold:0.15});
 fx.forEach(function(el){io.observe(el)});
}else{[].slice.call(document.querySelectorAll(".fx")).forEach(function(el){el.classList.add("es-vis")})}
})();

(function(){var f=document.querySelector(".w-video");if(!f)return;var v=f.querySelector("video");if(!v)return;
var en=document.documentElement.lang==="en",b=document.createElement("button");b.type="button";b.className="w-play";
b.setAttribute("aria-label",en?"Play the video":"Reproducir el video");
b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>';
var box=document.createElement("div");box.className="w-vbox";v.parentNode.insertBefore(box,v);box.appendChild(v);box.appendChild(b);
v.controls=false;v.addEventListener("play",function(){v.controls=true});
b.addEventListener("click",function(){var r=v.play();if(r&&r.catch)r.catch(function(){});v.focus()});
v.addEventListener("play",function(){b.hidden=true});v.addEventListener("pause",function(){if(v.currentTime===0||v.ended)b.hidden=false});
v.addEventListener("ended",function(){b.hidden=false});})();

/* pulido web.js */
/* v12-pulido / web.js : solo escritorio (>= 1024 px). */
(function(){
  if(!window.matchMedia||!matchMedia('(min-width:1024px)').matches) return;
  /* Oferta y precios: el sufijo de la cifra («al mes», «por proveedor») baja a su propio renglón */
  var re=/^(.*\d[\d,.]*)\s+(al mes|por proveedor|a month|per month|per supplier)$/;
  document.querySelectorAll('.nd-cap-pr b .w-nw').forEach(function(s){
    var t=s.textContent.trim(), m=t.match(re);
    if(!m) return;
    s.textContent=m[1];
    var suf=document.createElement('span');
    suf.className='w-pr-suf'; suf.textContent=' '+m[2];
    s.parentNode.insertBefore(suf,s.nextSibling);
  });
})();

/* pulido movil.js */
/* Pulido MÓVIL v12: solo actúa por debajo de 768 px. */
(function () {
  var mq = window.matchMedia('(max-width: 767px)');
  if (!mq.matches) return;

  /* 1. Siglas normativas sin partir en el guion o el espacio (NOM-035-STPS-2018, ISO 37002, art. 517) */
  var RX = /(NOM-\d{3}(?:-STPS-\d{4})?|ISO\/TS \d{5}(?::\d{4})?|ISO \d{5}(?::\d{4})?|[Aa]rts?\. \d+(?: y \d+)?|fr\. [IVXLC]+)/g;
  function envolver(raiz) {
    if (!raiz) return;
    var tw = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        if (!p || /^(SCRIPT|STYLE|TEXTAREA|OPTION|TITLE)$/.test(p.nodeName)) return NodeFilter.FILTER_REJECT;
        if (p.classList && p.classList.contains('m-nw')) return NodeFilter.FILTER_REJECT;
        RX.lastIndex = 0;
        return RX.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });
    var nodos = [], n;
    while ((n = tw.nextNode())) nodos.push(n);
    nodos.forEach(function (t) {
      var s = t.nodeValue, frag = document.createDocumentFragment(), i = 0, m;
      RX.lastIndex = 0;
      while ((m = RX.exec(s))) {
        if (m.index > i) frag.appendChild(document.createTextNode(s.slice(i, m.index)));
        var sp = document.createElement('span');
        sp.className = 'm-nw';
        sp.textContent = m[0];
        frag.appendChild(sp);
        i = m.index + m[0].length;
      }
      if (i < s.length) frag.appendChild(document.createTextNode(s.slice(i)));
      t.parentNode.replaceChild(frag, t);
    });
  }
  envolver(document.querySelector('main'));
  /* resultados que se pintan después (calculadora de plazos, assessment) */
  if ('MutationObserver' in window) {
    var pend = false;
    var mo = new MutationObserver(function () {
      if (pend) return; pend = true;
      requestAnimationFrame(function () { pend = false; mo.disconnect(); envolver(document.querySelector('main')); obs(); });
    });
    var obs = function () { var m = document.querySelector('main'); if (m) mo.observe(m, { childList: true, subtree: true }); };
    obs();
  }

  /* 3. Tablas anchas: cada fila se vuelve ficha; el encabezado de columna pasa a rótulo */
  [].forEach.call(document.querySelectorAll('main table.nd-table, main table.nd-cmp, main .nd-doc table'), function (t) {
    var cab = t.querySelector('thead tr') || [].filter.call(t.querySelectorAll('tr'), function (tr) { return tr.querySelector('th') && !tr.querySelector('td'); })[0];
    if (!cab) return;
    var ths = [].map.call(cab.querySelectorAll('th'), function (th) { return th.textContent.trim(); });
    if (ths.length < 2) return;
    cab.classList.add('m-cab');
    [].forEach.call(t.querySelectorAll('tr'), function (tr) {
      if (tr === cab) return;
      [].forEach.call(tr.children, function (td, i) { if (i > 0 && ths[i]) td.setAttribute('data-m-l', ths[i]); });
    });
    t.classList.add('m-pila');
  });

  /* 2. Filas desplazables: degradado a la derecha mientras haya más contenido */
  function fila(el) {
    function upd() { el.classList.toggle('m-fin', el.scrollLeft + el.clientWidth >= el.scrollWidth - 4); }
    el.classList.add('m-fila');
    el.addEventListener('scroll', upd, { passive: true });
    window.addEventListener('resize', upd);
    upd();
  }
  [].forEach.call(document.querySelectorAll('.nd-tabs .nd-w, .nd-filt, .nd-filt .nd-w'), function (el) {
    var s = getComputedStyle(el);
    if (/(auto|scroll)/.test(s.overflowX)) fila(el);
  });

  /* 4. Cabecera: sombra fina al desplazar */
  var hdr = document.querySelector('.w-hdr');
  if (hdr) {
    var t = false;
    var upd = function () { t = false; hdr.classList.toggle('m-baja', window.scrollY > 8); };
    window.addEventListener('scroll', function () { if (!t) { t = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }
})();
