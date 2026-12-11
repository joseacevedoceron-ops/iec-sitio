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
  var tt=norm(r.t||""),dd=norm(r.d||""),ok=0;ter.forEach(function(w){ if(w.length>=5)w=w.replace(/(es|s|e)$/,""); if(tt.indexOf(w)>=0){sc+=4;ok++} else if(dd.indexOf(w)>=0){sc+=2;ok++} else if(hay.indexOf(w)>=0){sc+=1;ok++} });
  if(ok===ter.length){sc+=(r.w||0);out.push({t:r.t,u:r.u,g:r.g,sc:sc})}
 });
 out.sort(function(a,b){return b.sc-a.sc});
 return out.slice(0,8);
}
var ARR='<svg class="w-arr r6-h" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';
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
if(false){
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
  /* resultados que se pintan después */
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

/* tech.js */
/* tech.js · capa serio + tech: flujo que avanza con el scroll, barra móvil, aviso fuera del hero, menú activo, pestañas.
   Respeta prefers-reduced-motion: sin animación, todo en su estado final. */
(function(){
  var d=document,w=window;
  var reduce=w.matchMedia&&w.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. flujos: el riel avanza con el scroll y cada fase se marca al alcanzarla */
  var hosts=[].slice.call(d.querySelectorAll('.tx-draw-host'));
  function pinta(){
    var vh=w.innerHeight||800;
    hosts.forEach(function(h){
      var r=h.getBoundingClientRect(),p;
      if(reduce){p=1}else{p=(vh*0.78-r.top)/Math.max(r.height,1);p=Math.max(0,Math.min(1,p));}
      if(h._p!==undefined&&Math.abs(h._p-p)<0.004)return;h._p=p;
      if(!h._ri)h._ri=h.querySelector('.tx-flow-rail i')||h;h._ri.style.setProperty('--p',p.toFixed(3));
      var st=h._st||(h._st=h.querySelectorAll('.tx-step')),n=st.length;if(!n)return;
      if(!h._f){h._f=[];var vert=n>1&&st[1].offsetTop>st[0].offsetTop+4,hh=Math.max(h.offsetHeight,1);for(var j=0;j<n;j++)h._f.push(vert?st[j].offsetTop/hh:(n>1?j/(n-1):0))}
      for(var i=0;i<n;i++){
        st[i].classList.toggle('is-on',p>=h._f[i]-0.02||reduce);
      }
    });
  }
  if(hosts.length){var tk=false;
    w.addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(function(){tk=false;pinta()})}},{passive:true});
    w.addEventListener('resize',function(){hosts.forEach(function(h){h._p=undefined;h._f=null});pinta()});
    pinta();
  }

  /* 2. barra inferior de acción (móvil y tableta): aparece tras el hero y se oculta sobre el pie */
  var bar=d.querySelector('.tx-mbar'),foot=d.querySelector('.w-foot'),mob=d.getElementById('w-mob');
  var hero=d.querySelector('main > section, main > .nd-hero, main section');
  var sobrePie=false;
  function hb(){return hero?Math.max(240,hero.offsetTop+hero.offsetHeight*0.6):360}
  if(bar){
    d.body.classList.add('tx-has-mbar');
    var ver=function(){
      var abierto=mob&&!mob.hidden;
      var on=(w.scrollY||w.pageYOffset)>hb()&&!sobrePie&&!abierto;
      bar.classList.toggle('is-vis',on);d.body.classList.toggle('tx-mbar-on',on);
    };
    if(foot&&'IntersectionObserver' in w){new IntersectionObserver(function(e){sobrePie=e[0].isIntersecting;ver()},{threshold:0}).observe(foot)}
    if(mob&&'MutationObserver' in w){new MutationObserver(ver).observe(mob,{attributes:true,attributeFilter:['hidden']})}
    w.addEventListener('scroll',ver,{passive:true});w.addEventListener('resize',ver);ver();
  }

  /* 3. aviso de privacidad: espera a que el usuario pase el hero */
  var av=d.getElementById('aviso-priv');
  if(av&&!av.hidden){
    var corto=function(){return d.documentElement.scrollHeight<(w.innerHeight||800)*1.35};
    var libre=function(){return corto()||(w.scrollY||w.pageYOffset)>hb()*0.75};
    var escritorio=w.matchMedia&&w.matchMedia('(min-width: 1061px)').matches;
    if(escritorio&&!libre()){
      av.classList.add('tx-espera');av.inert=true;
      var suelta=function(){if(libre()){av.classList.remove('tx-espera');av.inert=false;w.removeEventListener('scroll',suelta)}};
      w.addEventListener('scroll',suelta,{passive:true});
    }
  }

  /* 4. menú: estado activo por página o por grupo de la ruta de navegación */
  var nav=d.querySelectorAll('.w-nav a');
  if(nav.length){
    var aqui=(location.pathname.split('/').pop()||'index.html');
    var bc=d.querySelector('.w-bc a:nth-of-type(2)');
    var grupo=bc?(bc.getAttribute('href')||'').split('/').pop():'';
    var exacto=[].filter.call(nav,function(a){return (a.getAttribute('href')||'').split('/').pop().split('#')[0]===aqui});
    var marca=exacto.length?exacto:[].filter.call(nav,function(a){var f=(a.getAttribute('href')||'').split('/').pop().split('#')[0];return f&&f===grupo});
    marca.forEach(function(a){a.setAttribute('aria-current','page')});
  }

  /* 5. pestañas por jurisdicción (escritorio); en móvil quedan apiladas */
  [].forEach.call(d.querySelectorAll('.tx-tabs'),function(t){
    var bs=t.querySelectorAll('[role="tab"]'),ps=t.querySelectorAll('[role="tabpanel"]');
    function sel(i,foco){[].forEach.call(bs,function(b,k){var on=k===i;b.setAttribute('aria-selected',on?'true':'false');b.tabIndex=on?0:-1;ps[k].classList.toggle('is-on',on);});if(foco)bs[i].focus();}
    [].forEach.call(bs,function(b,k){b.addEventListener('click',function(){sel(k)});
      b.addEventListener('keydown',function(e){var n=bs.length;if(e.key==='ArrowRight'){e.preventDefault();sel((k+1)%n,1)}else if(e.key==='ArrowLeft'){e.preventDefault();sel((k-1+n)%n,1)}else if(e.key==='Home'){e.preventDefault();sel(0,1)}else if(e.key==='End'){e.preventDefault();sel(n-1,1)}});});
    t.classList.add('is-js');sel(0);
  });
})();

/* ronda2.js · pestañas como acordeón en móvil, aviso y barra inferior coordinados, pie plegable en móvil */
(function(){
  var d=document,w=window,mq=function(q){return w.matchMedia&&w.matchMedia(q).matches};
  /* 1. pestañas por jurisdicción: acordeón en pantallas angostas */
  [].forEach.call(d.querySelectorAll('.tx-tabs[data-r2]'),function(t){
    var bs=t.querySelectorAll('.tx-pan-tg');
    if(mq('(max-width: 900px)'))t.classList.add('is-acc');
    [].forEach.call(bs,function(b){b.addEventListener('click',function(){
      var p=b.closest('.tx-pan'),on=!p.classList.contains('is-open');
      p.classList.toggle('is-open',on);b.setAttribute('aria-expanded',on?'true':'false');
    });});
  });
  /* 2. aviso de privacidad visible: la barra inferior de acción espera (alto combinado mínimo) */
  var av=d.getElementById('aviso-priv');
  if(av){
    var marca=function(){d.body.classList.toggle('tx-aviso-on',!av.hidden)};
    marca();
    if('MutationObserver' in w)new MutationObserver(marca).observe(av,{attributes:true,attributeFilter:['hidden','class']});
  }
  /* 3. pie: grupos plegados en móvil, abiertos en escritorio */
  if(mq('(max-width: 860px)')){[].forEach.call(d.querySelectorAll('.tx-fd'),function(x){x.open=false})}
})();
(function(){if(window.matchMedia&&window.matchMedia('(max-width: 900px)').matches){[].forEach.call(document.querySelectorAll('.tx-md'),function(x){x.open=false})}})();
(function(){var f=document.querySelector('.tx-fil');if(!f)return;var bs=f.querySelectorAll('.tx-fil-b'),as=document.querySelectorAll('.tx-esc[data-mat]');
[].forEach.call(bs,function(b){b.addEventListener('click',function(){var v=b.getAttribute('data-f');[].forEach.call(bs,function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
[].forEach.call(as,function(a){var on=v==='*'||a.getAttribute('data-mat')===v;a.classList.toggle('tx-oculto',!on);if(on)a.classList.add('is-in')})})})})();

/* ronda3.js · rieles móviles con indicación, validación propia del formulario en el idioma de la página */
(function(){
  var d=document,en=d.documentElement.lang==='en';
  /* 1. rieles horizontales en móvil: rótulo «Deslice · n» antes de cada riel */
  if(window.matchMedia&&window.matchMedia('(max-width: 760px)').matches){
    [].forEach.call(d.querySelectorAll('.r3-rail'),function(r){
      var n=r.children.length;if(n<2)return;
      var p=d.createElement('p');p.className='r3-railhint tx-lbl tx-lbl--g';p.setAttribute('aria-hidden','true');
      p.innerHTML=(en?'Swipe':'Deslice')+' · '+('0'+n).slice(-2)+' <svg viewBox="0 0 24 24"><path d="M5 12h14"/><path d="M13 6l6 6l-6 6"/></svg>';
      r.parentNode.insertBefore(p,r);
    });
  }
  /* 2. formularios: mensajes propios bajo cada campo (no los globos del navegador) */
  var M=en?{req:'This field is required.',mail:'Enter a valid email address.'}:{req:'Este campo es obligatorio.',mail:'Escriba un correo válido.'};
  [].forEach.call(d.querySelectorAll('form'),function(f){
    if(!f.querySelector('[required]'))return;
    f.noValidate=true;
    var msg=function(el){var id=el.id?el.id+'-err':'';var m=id&&d.getElementById(id);
      if(!m){m=d.createElement('p');m.className='r3-err';if(id)m.id=id;m.setAttribute('role','alert');el.insertAdjacentElement('afterend',m);if(id)el.setAttribute('aria-describedby',id)}return m};
    var check=function(el){var v=(el.value||'').trim(),t='';
      if(el.required&&!v)t=M.req;else if(el.type==='email'&&v&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))t=M.mail;
      var m=msg(el);m.textContent=t;m.hidden=!t;el.setAttribute('aria-invalid',t?'true':'false');return !t};
    f.addEventListener('submit',function(ev){
      var ok=true,first=null;
      [].forEach.call(f.querySelectorAll('[required]'),function(el){if(!check(el)){ok=false;first=first||el}});
      if(!ok){ev.preventDefault();ev.stopImmediatePropagation();first.focus()}
    },true);
    [].forEach.call(f.querySelectorAll('[required]'),function(el){el.addEventListener('blur',function(){if(el.getAttribute('aria-invalid'))check(el)})});
  });
})();

/* ronda4.js · validación con mensajes del sitio (también en validationMessage), índice de secciones con estado activo */
(function(){
  var d=document,w=window,en=d.documentElement.lang==='en';
  /* 1. validación: el mensaje del campo lo pone el sitio en el idioma de la página, no el navegador */
  var M=en?{req:'This field is required.',mail:'Enter a valid email address.'}:{req:'Este campo es obligatorio.',mail:'Escriba un correo válido.'};
  var msg=function(el){var v=(el.value||'').trim();
    if(el.required&&!v)return M.req;
    if(el.type==='email'&&v&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))return M.mail;
    return ''};
  [].forEach.call(d.querySelectorAll('form input, form textarea, form select'),function(el){
    if(!el.required&&el.type!=='email')return;
    var f=el.form;if(f)f.noValidate=true;
    var upd=function(){try{el.setCustomValidity(msg(el))}catch(e){}};
    upd();el.addEventListener('input',upd);el.addEventListener('change',upd);el.addEventListener('blur',upd);
  });
  /* 2. índice de secciones (nd-tabs): marca la sección visible */
  [].forEach.call(d.querySelectorAll('.nd-tabs'),function(t){
    var as=[].slice.call(t.querySelectorAll('a[href^="#"]'));
    var secs=as.map(function(a){return d.getElementById(a.getAttribute('href').slice(1))});
    if(!as.length||!('IntersectionObserver' in w))return;
    var vis={};
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){vis[e.target.id]=e.isIntersecting?e.intersectionRect.height:0});
      var mej=-1,k=-1;secs.forEach(function(s,i){if(s&&vis[s.id]>mej){mej=vis[s.id];k=i}});
      as.forEach(function(a,i){var on=i===k&&mej>0;a.classList.toggle('is-on',on);if(on){a.setAttribute('aria-current','true');var c=t.querySelector('.nd-w');if(c&&c.scrollWidth>c.clientWidth){c.scrollTo({left:a.offsetLeft-16,behavior:'smooth'})}}else a.removeAttribute('aria-current')});
    },{rootMargin:'-130px 0px -40% 0px',threshold:[0,.1,.25,.5,.75,1]});
    secs.forEach(function(s){if(s)io.observe(s)});
  });
})();

/* ronda5.js: ficha de recibido de los formularios de contacto y denuncia activa (ES/EN) */
function iecRecibido(f,d,lang,msg,urg){
 var es=lang!=='en',e=function(s){return String(s||'').replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
 var ahora=new Date(),fecha=ahora.toLocaleDateString(es?'es-MX':'en-US',{day:'numeric',month:'short',year:'numeric'})+' · '+ahora.toLocaleTimeString(es?'es-MX':'en-US',{hour:'2-digit',minute:'2-digit'});
 var L=es?{t:urg?'Denuncia activa recibida':'Solicitud recibida',st:'Recibida',env:'Enviado',res:'Lo que nos envió',n:'Nombre',c:'Empresa',m:'Correo',tel:'Teléfono',p:'Estado',s:'Tamaño',sig:'Siguiente paso',p1:urg?'Respuesta hoy, en horario hábil':'Respuesta en un día hábil',p2:'Diagnóstico de 30 minutos con la dirección de la firma',cal:'Agendar ahora en el calendario',urgT:'¿Tiene un caso con plazos corriendo?',urgA:'Denuncia activa',urgU:'/urgente'}
  :{t:urg?'Active complaint received':'Request received',st:'Received',env:'Sent',res:'What you sent',n:'Name',c:'Company',m:'Email',tel:'Phone',p:'State',s:'Size',sig:'Next step',p1:urg?'Response today, during business hours':'Response within one business day',p2:'30-minute consultation with the firm’s leadership',cal:'Book a time on the calendar now',urgT:'A case with deadlines running?',urgA:'Active complaint',urgU:'/en/urgent'};
 var filas=[[L.n,d.nombre],[L.c,d.empresa],[L.m,d.correo]];
 if(urg&&d.telefono)filas.push([L.tel,d.telefono]);
 if(d.pais)filas.push([L.p,d.pais]);
 if(d.tamano)filas.push([L.s,d.tamano]);
 var h='<div class="r5-ok" role="status" tabindex="-1"><div class="r5-ok-bar"><span class="tx-lbl tx-lbl--w">'+L.t+'</span><span class="tx-st r5-ok-st"><svg class="tx-i tx-i--s" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12l5 5l10 -10"/></svg>'+L.st+'</span></div>'
  +'<div class="r5-ok-b"><p class="r5-ok-l">'+e(msg)+'</p><dl class="r5-ok-d"><div><dt class="tx-lbl">'+L.env+'</dt><dd>'+e(fecha)+'</dd></div>'
  +filas.filter(function(x){return x[1]}).map(function(x){return '<div><dt class="tx-lbl">'+x[0]+'</dt><dd>'+e(x[1])+'</dd></div>'}).join('')+'</dl>'
  +'<span class="tx-lbl r5-ok-sl">'+L.sig+'</span><ol class="r5-ok-p"><li><span class="tx-n">01</span><span>'+L.p1+'</span></li>'
  +(urg?'':'<li><span class="tx-n">02</span><span>'+L.p2+'</span></li>')+'</ol>'
  +(urg?'':'<div class="r5-ok-a"><a class="nd-btn" href="https://calendly.com/iec-advisory/30min" target="_blank" rel="noopener">'+L.cal+'</a><a class="nd-more" href="'+L.urgU+'">'+L.urgA+'</a></div>')
  +'</div></div>';
 f.innerHTML=h;
 var k=f.querySelector('.r5-ok');try{k.focus({preventScroll:true});var y=k.getBoundingClientRect().top+window.scrollY-110;window.scrollTo({top:y,behavior:'smooth'})}catch(x){}
}
/* validación: el aviso de error se retira en cuanto el campo queda correcto (antes esperaba al blur y el botón
   se movía bajo el cursor: el primer clic de envío se perdía) */
(function(){
 function ok(el){var v=(el.value||'').trim();return !!v&&(el.type!=='email'||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))}
 function fix(e){var el=e.target;if(!el||!el.getAttribute||el.getAttribute('aria-invalid')!=='true'||!ok(el))return;
  var m=el.id&&document.getElementById(el.id+'-err');if(m){m.textContent='';m.hidden=true}el.setAttribute('aria-invalid','false')}
 document.addEventListener('input',fix,true);document.addEventListener('change',fix,true);
})();

/* ronda 6 · 1: panel de resultados del buscador de la portada siempre visible completo: su alto se ajusta a la
   pantalla libre (sobre la barra móvil y el aviso) y en móvil la banda sube al escribir para dejar sitio. */
(function(){
 var f=document.querySelector(".w-busq .w-sform"),r=document.querySelector(".w-busq .w-sres");
 if(!f||!r)return;
 var inp=f.querySelector("input");
 function piso(){var y=innerHeight;[".tx-mbar","#aviso-priv"].forEach(function(s){var e=document.querySelector(s);
  if(!e)return;var b=e.getBoundingClientRect();if(b.height>0&&getComputedStyle(e).display!=="none"&&b.top<y&&b.top>innerHeight*0.4)y=b.top});return y}
 function ajusta(){var p=r.querySelector(".w-rres");if(!p)return;var t=r.getBoundingClientRect().top+8;
  p.style.maxHeight=Math.max(180,Math.min(420,piso()-t-12))+"px"}
 function sube(){if(innerWidth>700)return;var y=f.getBoundingClientRect().top+(scrollY||pageYOffset)-84;
  if(Math.abs((scrollY||pageYOffset)-y)>8)window.scrollTo({top:y,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})}
 inp.addEventListener("focus",sube);
 inp.addEventListener("input",function(){sube();setTimeout(ajusta,0)});
 if("MutationObserver" in window)new MutationObserver(ajusta).observe(r,{childList:true});
 var av=document.getElementById("aviso-priv");
 if(av&&"MutationObserver" in window)new MutationObserver(function(){ajusta();setTimeout(ajusta,450)}).observe(av,{attributes:true});
 addEventListener("scroll",ajusta,{passive:true});addEventListener("resize",ajusta);
})();
/* ronda 6 · 7: si el envío falla (red o respuesta no 2xx), el formulario muestra un aviso de error sobrio con el correo
   publicado y un enlace al correo ya redactado; el botón queda listo para reintentar. Sin redirección silenciosa a mailto. */
window.iecFallo=function(f,lang,href){
 var en=lang==="en",box=f._r6box;
 if(!box){box=document.createElement("div");box.className="r6-fallo";box.setAttribute("role","alert");f._r6box=box;
  var cs=getComputedStyle(f),fila=cs.display.indexOf("flex")>=0&&cs.flexDirection.indexOf("row")===0;
  var btn=f.querySelector("button[type=submit],button:not([type])");
  if(fila){box.classList.add("r6-fallo--fuera");f.parentNode.insertBefore(box,f.nextSibling)}   /* formularios en una fila (Radar): el aviso va debajo */
  else if(btn&&btn.parentNode)btn.parentNode.insertBefore(box,btn);else f.appendChild(box)}
 box.innerHTML='<span class="r6-fallo-k">'+(en?"Not sent":"No enviado")+'</span><p><b>'+(en?"We could not send your request.":"No pudimos enviar su solicitud.")+'</b> '+
  (en?"Please try again in a moment, or write to us at ":"Inténtelo de nuevo en un momento o escríbanos a ")+
  '<a href="mailto:contact@iecadvisory.com">contact@iecadvisory.com</a>.</p>'+
  (href?'<a class="r6-fallo-m" href="'+String(href).replace(/"/g,"&quot;")+'">'+(en?"Open the email with your details":"Abrir el correo con sus datos")+'</a>':"");
 box.hidden=false;
 if(!f.dataset.r6f){f.dataset.r6f="1";f.addEventListener("submit",function(){if(f._r6box)f._r6box.hidden=true},true)}
};
/* ronda 6 · 12: chips de Denuncia activa como grupo de radio (aria-checked y flechas, foco itinerante) */
(function(){
 [].forEach.call(document.querySelectorAll('.nd-chips[role=radiogroup]'),function(g){
  var bs=[].slice.call(g.querySelectorAll('[role=radio]'));
  function marca(b){bs.forEach(function(x){var s=x===b;x.setAttribute('aria-checked',s?'true':'false');x.tabIndex=s?0:-1})}
  g.addEventListener('click',function(e){var b=e.target.closest('[role=radio]');if(b)marca(b)});
  g.addEventListener('keydown',function(e){var i=bs.indexOf(document.activeElement);if(i<0)return;var k=e.key,j=-1;
   if(k==='ArrowRight'||k==='ArrowDown')j=(i+1)%bs.length;else if(k==='ArrowLeft'||k==='ArrowUp')j=(i-1+bs.length)%bs.length;
   else if(k==='Home')j=0;else if(k==='End')j=bs.length-1;
   if(j>=0){e.preventDefault();bs[j].focus();bs[j].click()}});
 });
})();
/* ronda 6 · 9: índice de secciones: ninguna pestaña activa cuando la sección ya quedó atrás (las secciones finales no
   tienen pestaña). Corre después de los otros dos marcadores en cada desplazamiento. */
(function(){
 var t=document.querySelector('.nd-tabs');if(!t)return;
 function limpia(){[].forEach.call(t.querySelectorAll('a.is-on'),function(a){var s=document.querySelector(a.getAttribute('href'));
  if(s&&s.getBoundingClientRect().bottom<140){a.classList.remove('is-on');a.removeAttribute('aria-current')}})}
 var tkl=false;addEventListener('scroll',function(){if(!tkl){tkl=true;requestAnimationFrame(function(){tkl=false;limpia()})}},{passive:true});
 if('MutationObserver' in window)new MutationObserver(function(){limpia()}).observe(t,{subtree:true,attributes:true,attributeFilter:['class']});
})();
/* ronda 6 · 2: rieles móviles con alto adaptable: el riel mide lo que la tarjeta visible (la más alta de las que se ven),
   y se ajusta al deslizar. Así no queda franja vacía bajo una tarjeta corta porque otra, fuera de vista, es más alta. */
(function(){
 var mq=window.matchMedia&&matchMedia('(max-width:760px)');if(!mq)return;
 var red=matchMedia('(prefers-reduced-motion: reduce)').matches;
 var rieles=[].slice.call(document.querySelectorAll('.r3-rail,.tx-cards:not(.tx-cards--2):not(.tx-cards--3):not(.r6-rows)'));
 function mide(r){
  if(!mq.matches){r.style.height='';r.classList.remove('r6-adapt');return}
  var cs=getComputedStyle(r);if(cs.display!=='flex'||r.scrollWidth<=r.clientWidth+4){r.style.height='';r.classList.remove('r6-adapt');return}
  var rr=r.getBoundingClientRect(),max=0;
  [].forEach.call(r.children,function(c){var b=c.getBoundingClientRect();var vis=Math.min(b.right,rr.right)-Math.max(b.left,rr.left);
   if(vis>8&&b.height>max)max=b.height});
  if(!max)return;
  r.classList.add('r6-adapt');
  var h=max+parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom);
  r.style.height=Math.ceil(h)+'px';
 }
 rieles.forEach(function(r){
  var t=null;mide(r);
  var fin=function(){clearTimeout(t);t=setTimeout(function(){mide(r)},90)};r.addEventListener('scroll',fin,{passive:true});
  if('ResizeObserver' in window){var ro=new ResizeObserver(function(){mide(r)});[].forEach.call(r.children,function(c){ro.observe(c)})}
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){mide(r)});
 });
 addEventListener('resize',function(){rieles.forEach(mide)});
 if(!red)document.documentElement.classList.add('r6-anim');
})();

/* ===================================================================== ronda 7 (dictamen tech-r6) */
/* 4 · Metalíneas (tarjetas de servicio de la portada): si el segundo dato pasa a otro renglón, la metalínea se apila sin el
   punto separador (antes el renglón nuevo abría con «·»). Se vuelve a medir al cambiar el ancho. */
(function(){
 var ms=[].slice.call(document.querySelectorAll('.w-t8 .tx-meta'));if(!ms.length)return;
 function mide(){ms.forEach(function(m){m.classList.remove('r7-wrap');var k=m.children;if(k.length<2)return;
  var t0=k[0].getBoundingClientRect().top;for(var i=1;i<k.length;i++){if(k[i].getBoundingClientRect().top>t0+2){m.classList.add('r7-wrap');break}}})}
 mide();addEventListener('resize',mide);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(mide);
})();
/* 5 · Chip de control del ciclo: si su texto no cabe en la píldora, pasa a dos renglones dentro de ella (nunca se sale) */
(function(){
 var cs=[].slice.call(document.querySelectorAll('.tx-step .tx-ctl'));if(!cs.length)return;
 function mide(){cs.forEach(function(c){c.classList.remove('r7-2l');if(c.scrollWidth>c.clientWidth+1)c.classList.add('r7-2l')})}
 mide();addEventListener('resize',mide);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(mide);
})();
/* 7 · Barra de pestañas del héroe (móvil): arranca en el inicio y, al marcar la sección visible, solo se desplaza si la
   pestaña no está completa a la vista, dejándola alineada con el relleno del riel. Antes el cálculo usaba offsetLeft
   (que ya incluye el relleno) y la barra arrancaba desplazada, con la primera pestaña cortada. */
(function(){
 [].forEach.call(document.querySelectorAll('.nd-tabs .nd-w'),function(c){
  var pl=function(){return parseFloat(getComputedStyle(c).paddingLeft)||0};
  c.scrollTo=function(o){
   var a=c.querySelector('a.is-on');if(!a||window.scrollY<40){Element.prototype.scrollTo.call(c,{left:0});return}
   var cr=c.getBoundingClientRect(),ar=a.getBoundingClientRect(),p=pl();
   if(ar.left>=cr.left+p-1&&ar.right<=cr.right-p+1)return;
   var x=c.scrollLeft+(ar.left-cr.left)-p;
   Element.prototype.scrollTo.call(c,{left:Math.max(0,x),behavior:(o&&o.behavior)||'auto'});
  };
  c.scrollLeft=0;
  addEventListener('load',function(){if(window.scrollY<40)c.scrollLeft=0});
 });
})();
