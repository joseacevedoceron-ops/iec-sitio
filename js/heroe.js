(function(){
var hx=document.querySelector('.hx');if(!hx)return;
var S=[].slice.call(hx.querySelectorAll('.hx-s')),B=[].slice.call(hx.querySelectorAll('.hx-bar')),pp=hx.querySelector('.hx-pp');
var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var cx=navigator.connection||{},ahorro=!!cx.saveData||/(^|-)(2g|3g)$/.test(cx.effectiveType||'')||innerWidth<=760;
var i=0,usuario=false,foco=false,cargado=false;
function vid(s){return s.querySelector('.hx-vid')}
function carga(s){var im=s.querySelector('img[data-srcset]');if(im){im.srcset=im.getAttribute('data-srcset');im.removeAttribute('data-srcset')}
 var v=vid(s);if(v&&!rm&&!ahorro&&cargado&&!v.src){v.src=v.getAttribute(innerWidth<900?'data-m':'data-d');v.addEventListener('playing',function(){v.classList.add('is-ok')},{once:true})}}
function juega(){S.forEach(function(s,k){var v=vid(s);if(!v||!v.src)return;if(k===i&&!hx.classList.contains('is-paused')){var p=v.play();p&&p.catch(function(){})}else v.pause()})}
function ir(n,enfoca){
 B[i].classList.remove('is-on');B[i].removeAttribute('aria-current');
 S[i].classList.remove('is-on');S[i].setAttribute('inert','');S[i].setAttribute('aria-hidden','true');
 B.forEach(function(b,k){b.classList.toggle('is-done',k<n)});
 i=(n+S.length)%S.length;
 carga(S[i]);carga(S[(i+1)%S.length]);
 S[i].classList.add('is-on');S[i].removeAttribute('inert');S[i].removeAttribute('aria-hidden');
 var b=B[i];b.classList.remove('is-on');void b.offsetWidth;b.classList.add('is-on');b.setAttribute('aria-current','true');
 juega();
}
function pausa(p){hx.classList.toggle('is-paused',p);pp.setAttribute('aria-pressed',p?'true':'false');pp.setAttribute('aria-label',p?hx.dataset.play:hx.dataset.pausa);juega()}
if(rm){hx.classList.add('is-static','is-paused');pp.setAttribute('aria-pressed','true');pp.setAttribute('aria-label',hx.dataset.play)}
B.forEach(function(b,k){
 b.addEventListener('click',function(){ir(k)});
 b.querySelector('.hx-fill').addEventListener('animationend',function(){if(k===i&&!hx.classList.contains('is-paused'))ir(i+1)});
 b.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();var n=(k+d+B.length)%B.length;B[n].focus();ir(n)}});
});
pp.addEventListener('click',function(){usuario=!hx.classList.contains('is-paused');if(rm&&!usuario){hx.classList.remove('is-static')}pausa(usuario)});
// pausa mientras el foco del teclado está dentro de una diapositiva (WCAG 2.2.2); el puntero no la detiene
hx.addEventListener('focusin',function(e){if(e.target.closest('.hx-s')){foco=true;pausa(true)}});
hx.addEventListener('focusout',function(e){if(foco&&!hx.contains(e.relatedTarget)){foco=false;if(!usuario&&!rm)pausa(false)}});
document.addEventListener('visibilitychange',function(){if(document.hidden)S.forEach(function(s){var v=vid(s);v&&v.pause()});else juega()});
function luego(){cargado=true;carga(S[0]);carga(S[1]);juega()}
if('IntersectionObserver' in window)new IntersectionObserver(function(e){var f=!e[0].isIntersecting;hx.classList.toggle('hx-fuera',f);if(f)S.forEach(function(s){var v=vid(s);v&&v.src&&v.pause()});else juega()}).observe(hx);
function inactivo(){if(window.requestIdleCallback)requestIdleCallback(luego,{timeout:3000});else setTimeout(luego,1500)}
if(document.readyState==='complete')inactivo();else addEventListener('load',inactivo);
})();
