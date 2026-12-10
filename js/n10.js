/* IEC v10: cabecera, menús, buscador, apariciones y carrusel. Sin librerías. */
(function(){
  var d=document,w=window,de=d.documentElement,ES=de.lang!=='en';
  var RM=w.matchMedia('(prefers-reduced-motion:reduce)').matches;
  function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}

  /* barra de anuncio */
  var bar=d.querySelector('.nd-bar');
  if(bar){
    if(store('iec-n10-barra')==='1')bar.classList.add('is-off');
    else{var x=d.createElement('button');x.type='button';x.className='nd-x';x.setAttribute('aria-label',ES?'Cerrar aviso':'Close notice');
      x.addEventListener('click',function(){bar.classList.add('is-off');store('iec-n10-barra','1')});bar.appendChild(x)}
  }

  /* cabecera: se oculta al bajar y reaparece al subir */
  var hd=d.querySelector('.nd-hdr'),last=w.scrollY;
  function anyOpen(){return d.querySelector('.nd-ni.is-open,.nd-mob.is-open')}
  if(hd){w.addEventListener('scroll',function(){var y=w.scrollY;
    if(!anyOpen()){if(y>hd.offsetHeight+160&&y>last+4)hd.classList.add('is-hide');else if(y<last-4||y<hd.offsetHeight)hd.classList.remove('is-hide')}
    last=y},{passive:true})}

  /* sección activa en el menú */
  var pg=d.body.getAttribute('data-page');
  if(pg)d.querySelectorAll('.nd-nav [data-p="'+pg+'"]').forEach(function(e){e.classList.add('is-active')});

  /* menús desplegables: abren con clic */
  var nis=d.querySelectorAll('.nd-ni');
  function closeMenus(){nis.forEach(function(n){n.classList.remove('is-open');var b=n.querySelector('.nd-nb');if(b)b.setAttribute('aria-expanded','false')})}
  nis.forEach(function(n){var b=n.querySelector('.nd-nb');b.addEventListener('click',function(e){e.stopPropagation();var o=n.classList.contains('is-open');closeMenus();closeSearch();if(!o){n.classList.add('is-open');b.setAttribute('aria-expanded','true')}})});
  d.addEventListener('click',function(e){if(!(e.target.closest&&e.target.closest('.nd-mega')))closeMenus()});

  /* menú móvil */
  var bg=d.querySelector('.nd-burger'),mob=d.querySelector('.nd-mob');
  function mobTop(){if(!mob)return;var t=0;if(hd){var r=hd.getBoundingClientRect();t=Math.max(0,r.bottom)}mob.style.top=t+'px'}
  function setMob(o){if(!mob||!bg)return;if(o){if(hd)hd.classList.remove('is-hide');mobTop();mob.hidden=false;requestAnimationFrame(function(){mob.classList.add('is-open')})}else{mob.classList.remove('is-open');setTimeout(function(){if(!mob.classList.contains('is-open'))mob.hidden=true},RM?0:300)}
    bg.setAttribute('aria-expanded',o?'true':'false');if(hd)hd.classList.toggle('is-mob',o);d.body.style.overflow=o?'hidden':''}
  if(bg)bg.addEventListener('click',function(){setMob(!mob.classList.contains('is-open'))});
  w.addEventListener('resize',function(){if(mob&&mob.classList.contains('is-open'))mobTop()});

  /* buscador */
  var sr=d.querySelector('.nd-srch');
  function closeSearch(){if(sr&&!sr.hidden){sr.hidden=true;d.body.style.overflow=''}}
  if(sr){
    var inp=sr.querySelector('input'),res=sr.querySelector('.nd-srch-res'),sel=-1;
    d.querySelectorAll('.nd-sb').forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();closeMenus();setMob(false);sr.hidden=false;d.body.style.overflow='hidden';setTimeout(function(){inp.focus()},30)})});
    sr.querySelector('.nd-srch-x').addEventListener('click',closeSearch);
    var IDX=w.IEC_SEARCH||[],POP=w.IEC_POP||[],START=w.IEC_START||[],LAT=w.IEC_LATEST||[];
    var T=ES?{pop:'Contenido popular',start:'Empiece aquí',latest:'Lo más reciente',none:'Sin resultados para',hint:'Pruebe con otro término o escríbanos a contact@iecadvisory.com.',res:'Resultados',art:'Artículo',nuevo:'Nuevo'}:{pop:'Popular content',start:'Start here',latest:'See the latest',none:'No results for',hint:'Try another term or write to contact@iecadvisory.com.',res:'Results',art:'Article',nuevo:'New'};
    function norm(t){return (t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')}
    function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
    function hl(t,q){if(!q)return esc(t);var n=norm(t),i=n.indexOf(q);if(i<0)return esc(t);return esc(t.slice(0,i))+'<mark>'+esc(t.slice(i,i+q.length))+'</mark>'+esc(t.slice(i+q.length))}
    function item(it,q){return '<a class="nd-sit" href="'+it.u+'"><small>'+esc(it.g)+'</small><b>'+hl(it.t,q||'')+'</b></a>'}
    function empty(){var h='<div class="nd-srch-cols"><div><h4>'+T.pop+'</h4>'+POP.map(function(x){return item(x)}).join('')+'</div><div><h4>'+T.start+'</h4>'+START.map(function(x){return item(x)}).join('')+'</div></div>';
      if(LAT.length)h+='<div class="nd-slat"><h4>'+T.latest+'</h4><div class="nd-slc">'+LAT.map(function(x){return '<a href="'+x.u+'"><span class="nd-lbl">'+T.art+' · '+esc(x.k||T.nuevo)+'</span><h5>'+esc(x.t)+'</h5><p>'+esc(x.d)+'</p></a>'}).join('')+'</div></div>';
      res.innerHTML=h}
    function render(q){sel=-1;q=norm(q).trim();if(!q){empty();return}
      var words=q.split(/\s+/).filter(function(x){return x.length>1});
      var out=IDX.map(function(it){var nt=norm(it.t),nd=norm(it.d),nk=norm(it.k||''),all=nt+' '+nd+' '+nk,sc=0;if(!words.every(function(x){return all.indexOf(x)>=0}))return [0,it];
        if(nt.indexOf(q)>=0)sc+=12;if(nt.indexOf(q)===0)sc+=6;if(nd.indexOf(q)>=0)sc+=5;if(nk.indexOf(q)>=0)sc+=3;words.forEach(function(x){if(nt.indexOf(x)>=0)sc+=4;if(nd.indexOf(x)>=0)sc+=2;if(nk.indexOf(x)>=0)sc+=1});return [sc,it]})
        .filter(function(x){return x[0]>0}).sort(function(a,b){return b[0]-a[0]}).slice(0,12);
      if(!out.length){res.innerHTML='<p class="nd-snone">'+T.none+' «'+esc(inp.value)+'». '+T.hint+'</p>';return}
      var half=Math.ceil(out.length/2);
      res.innerHTML='<div class="nd-srch-cols"><div><h4>'+T.res+'</h4>'+out.slice(0,half).map(function(x){return item(x[1],q)}).join('')+'</div><div><h4 aria-hidden="true">&nbsp;</h4>'+out.slice(half).map(function(x){return item(x[1],q)}).join('')+'</div></div>'}
    inp.addEventListener('input',function(){render(inp.value)});
    inp.addEventListener('keydown',function(e){var its=res.querySelectorAll('.nd-sit');
      if(e.key==='ArrowDown'){e.preventDefault();sel=Math.min(its.length-1,sel+1)}else if(e.key==='ArrowUp'){e.preventDefault();sel=Math.max(0,sel-1)}
      else if(e.key==='Enter'){if(its[sel>=0?sel:0])location.href=its[sel>=0?sel:0].href;return}else return;
      its.forEach(function(x,i){x.classList.toggle('is-sel',i===sel)})});
    empty();
  }
  d.addEventListener('keydown',function(e){if(e.key==='Escape'){closeMenus();closeSearch();setMob(false)}});

  /* pestañas de sección: resaltar la visible */
  var tb=d.querySelector('.nd-tabs');
  if(tb){var ls=[].slice.call(tb.querySelectorAll('a')),secs=ls.map(function(l){var h=l.getAttribute('href')||'';return h.charAt(0)==='#'?d.querySelector(h):null});
    var upd=function(){var y=w.scrollY+160,cur=-1;secs.forEach(function(s,i){if(s&&s.getBoundingClientRect().top+w.scrollY<=y)cur=i});ls.forEach(function(l,i){l.classList.toggle('is-on',i===cur)})};
    w.addEventListener('scroll',upd,{passive:true});upd()}

  /* titular de portada ajustado al ancho */
  var hero=d.querySelector('.n-hero h1');
  function fit(){if(!hero)return;var f=hero.querySelector('.n-fit');if(!f)return;var avail=hero.clientWidth;if(!avail)return;
    hero.style.removeProperty('font-size');var base=parseFloat(getComputedStyle(hero).fontSize);
    if(w.innerWidth<=768){var c=d.createElement('span'),max=0;c.style.cssText='position:absolute;visibility:hidden;white-space:nowrap';hero.appendChild(c);
      f.textContent.split(/\s+/).forEach(function(t){c.textContent=t;max=Math.max(max,c.offsetWidth)});hero.removeChild(c);
      if(max>avail)hero.style.setProperty('font-size',(base*avail/max*.98)+'px')}
    else{var fw=f.offsetWidth;if(fw)hero.style.setProperty('font-size',(base*avail/fw*.995)+'px')}}
  if(hero){fit();w.addEventListener('resize',fit);if(d.fonts&&d.fonts.ready)d.fonts.ready.then(fit)}

  /* apariciones al entrar en pantalla (0.5 s, 40 px) */
  var io='IntersectionObserver' in w?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('nd-in');io.unobserve(e.target)}})},{threshold:.15}):null;
  d.querySelectorAll('.fx,.n-pil').forEach(function(el){if(io&&!RM)io.observe(el);else el.classList.add('nd-in')});

  /* carrusel de cifras: scroll horizontal con imán, arrastre y desenfoque por distancia */
  var car=d.querySelector('.n-nums');
  if(car){
    var tr=car.querySelector('.n-track'),sl=[].slice.call(car.querySelectorAll('.n-slide')),dots=[].slice.call(car.querySelectorAll('.n-pager .dt')),cur=0;
    var pv=car.querySelector('.pv'),nx=car.querySelector('.nx');
    function center(j){var s=sl[j];return s.offsetLeft+s.offsetWidth/2-tr.clientWidth/2}
    function near(){var mid=tr.scrollLeft+tr.clientWidth/2,best=0,bd=1e9;sl.forEach(function(s,j){var dd=Math.abs(s.offsetLeft+s.offsetWidth/2-mid);if(dd<bd){bd=dd;best=j}});return best}
    function upd2(){var mid=tr.scrollLeft+tr.clientWidth/2;
      sl.forEach(function(s){var dd=Math.abs(s.offsetLeft+s.offsetWidth/2-mid);if(!RM)s.style.filter='blur('+Math.min(14,dd/s.offsetWidth*12).toFixed(1)+'px)';s.setAttribute('aria-hidden',dd<s.offsetWidth/2?'false':'true')});
      cur=near();dots.forEach(function(b,j){b.classList.toggle('is-on',j===cur);b.setAttribute('aria-current',j===cur?'true':'false')});pv.disabled=cur===0;nx.disabled=cur===sl.length-1}
    function go(j){j=Math.max(0,Math.min(sl.length-1,j));tr.scrollTo({left:center(j),behavior:RM?'auto':'smooth'})}
    pv.addEventListener('click',function(){go(cur-1)});nx.addEventListener('click',function(){go(cur+1)});
    dots.forEach(function(b,j){b.addEventListener('click',function(){go(j)})});
    tr.addEventListener('scroll',function(){w.requestAnimationFrame(upd2)},{passive:true});
    var dx=null,sx=0;
    tr.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse')return;dx=e.clientX;sx=tr.scrollLeft;tr.classList.add('is-drag')});
    w.addEventListener('pointermove',function(e){if(dx!==null)tr.scrollLeft=sx-(e.clientX-dx)});
    w.addEventListener('pointerup',function(){if(dx===null)return;dx=null;tr.classList.remove('is-drag');go(near())});
    upd2();w.addEventListener('resize',upd2);
  }
})();
