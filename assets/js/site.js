// Elite Locksmith Services: small, dependency-free behaviors.
// Everything works without this file; it only adds polish.
(function(){
  var root=document.documentElement;
  root.classList.add('js');
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO='IntersectionObserver' in window;

  // 1. Phones: hide the sticky call bar while the hero's call buttons are on screen.
  var heroBtns=document.querySelector('.hero-btns');
  if(heroBtns&&hasIO){
    new IntersectionObserver(function(e){document.body.classList.toggle('callbar-hidden',e[0].isIntersecting);}).observe(heroBtns);
  }

  // 2. Entrances: slide / rise / zoom as sections arrive. The hero is never hidden.
  //    JS hides an element only when it can also reveal it.
  var reveals=[].slice.call(document.querySelectorAll('[data-reveal]'));
  if(hasIO&&!reduce&&reveals.length){
    var vh=window.innerHeight;
    reveals.forEach(function(el){if(el.getBoundingClientRect().top>vh*0.92)el.classList.add('pre');});
    var rio=new IntersectionObserver(function(es){
      es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');rio.unobserve(e.target);}});
    },{rootMargin:'0px 0px -8% 0px',threshold:.1});
    reveals.forEach(function(el){if(el.classList.contains('pre'))rio.observe(el);});
  }

  // 2b. Hero photos: a slow crossfade between real job photos. Off for reduced motion
  //     and while the tab is hidden; the later photos load once the page has loaded.
  var slides=document.querySelectorAll('.hero-slide');
  if(slides.length>1&&!reduce){
    var si=0;
    window.addEventListener('load',function(){
      [].forEach.call(slides,function(im){im.loading='eager';});
      setInterval(function(){
        if(document.hidden)return;
        slides[si].classList.remove('on'); si=(si+1)%slides.length; slides[si].classList.add('on');
      },6000);
    });
  }

  // 2c. Live clock: the visitor's own time, so "we're open" is about right now.
  var clockEl=document.querySelector('.clock-time');
  if(clockEl){
    var fmt=function(){
      var d=new Date(), h=d.getHours(), m=d.getMinutes(), ap=h<12?'a.m.':'p.m.';
      h=h%12||12; clockEl.textContent='It\u2019s '+h+':'+(m<10?'0':'')+m+'\u00a0'+ap;
    };
    fmt(); setInterval(fmt,30000);
  }

  // 2d. How it works: on wide screens the photo beside the steps follows the step you're reading.
  var story=document.querySelector('.story'), stage=story&&story.querySelector('.story-stage');
  if(story&&hasIO){
    story.classList.add('story-on');
    var sSteps=[].slice.call(story.querySelectorAll('.story-step')), sImgs=stage.querySelectorAll('img'), sN=stage.querySelector('.story-n');
    var sio=new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(!e.isIntersecting)return;
        var k=+e.target.dataset.step;
        sSteps.forEach(function(s,j){s.classList.toggle('active',j===k);});
        [].forEach.call(sImgs,function(im,j){im.classList.toggle('on',j===k);});
        sN.textContent=k+1;
        story.querySelector('.story-steps').style.setProperty('--fill',k/(sSteps.length-1));
      });
    },{rootMargin:'-45% 0px -45% 0px'});
    sSteps.forEach(function(s){sio.observe(s);});
  }

  // 3. Numbers count up when they arrive (tabular digits, so nothing jumps).
  var nums=document.querySelectorAll('[data-count]');
  function countUp(el){
    var to=+el.dataset.count, t0=null, dur=1400;
    function step(ts){if(!t0)t0=ts;var p=Math.min((ts-t0)/dur,1);el.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(step);}
    el.textContent='0';requestAnimationFrame(step);
  }
  if(hasIO&&!reduce){
    var cio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){countUp(e.target);cio.unobserve(e.target);}});},{threshold:.6});
    nums.forEach(function(n){cio.observe(n);});
  }

  // 3b. Moving town strip: a real pause button (hover also pauses).
  var strip=document.querySelector('.towns-strip'), sp=strip&&strip.querySelector('.strip-pause');
  if(sp){sp.addEventListener('click',function(){var on=strip.classList.toggle('paused');sp.setAttribute('aria-label',on?'Play moving town list':'Pause moving town list');sp.querySelector('use').setAttribute('href',on?'#i-play':'#i-pause');});}

  // 4. Reviews carousel: arrows, dots, swipe, pause button.
  //    Autoplay stops on hover, focus, touch, when off screen, when the tab is hidden, and for reduced motion.
  var car=document.querySelector('.carousel');
  if(car&&!car.closest('[hidden]')){
    var track=car.querySelector('.track'), slides=track.children, n=slides.length, i=0;
    var dots=document.querySelector('.dots'), pauseBtn=document.querySelector('.car-pause');
    var timer=null, hold=false, userPaused=reduce, visible=false;
    for(var k=0;k<n;k++){var d=document.createElement('button');d.className='dot';d.type='button';d.setAttribute('aria-label','Review '+(k+1));d.dataset.i=k;dots.appendChild(d);}
    function go(to){i=(to+n)%n;track.style.transform='translateX('+(-100*i)+'%)';
      [].forEach.call(slides,function(s,j){if(j===i)s.removeAttribute('inert');else s.setAttribute('inert','');});
      [].forEach.call(dots.children,function(d,j){d.setAttribute('aria-current',j===i?'true':'false');});}
    function play(){stop();if(!userPaused&&!hold&&visible&&!document.hidden)timer=setInterval(function(){go(i+1);},6000);}
    function stop(){clearInterval(timer);timer=null;}
    function setPaused(p){userPaused=p;pauseBtn.setAttribute('aria-label',p?'Play reviews':'Pause reviews');pauseBtn.querySelector('use').setAttribute('href',p?'#i-play':'#i-pause');p?stop():play();}
    if(!reduce){pauseBtn.hidden=false;}
    pauseBtn.addEventListener('click',function(){setPaused(!userPaused);});
    document.querySelectorAll('.car-btn[data-dir]').forEach(function(b){b.addEventListener('click',function(){go(i+ +b.dataset.dir);play();});});
    dots.addEventListener('click',function(e){var b=e.target.closest('.dot');if(b){go(+b.dataset.i);play();}});
    var box=car.parentNode;
    box.addEventListener('mouseenter',function(){hold=true;stop();});
    box.addEventListener('mouseleave',function(){hold=false;play();});
    box.addEventListener('focusin',function(){hold=true;stop();});
    box.addEventListener('focusout',function(){hold=false;play();});
    var x0=null;
    car.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;hold=true;stop();},{passive:true});
    car.addEventListener('touchend',function(e){if(x0!==null){var dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>40)go(i+(dx<0?1:-1));}x0=null;},{passive:true});
    if(hasIO){new IntersectionObserver(function(es){visible=es[0].isIntersecting;visible?play():stop();}).observe(car);}
    document.addEventListener('visibilitychange',function(){document.hidden?stop():play();});
    go(0);
  }

  // 5. Form: say what's wrong in words, next to the field; show a sending state.
  var form=document.querySelector('form[name="contact"]');
  if(form){
    form.setAttribute('novalidate','');
    var msgs={
      'f-name':'Please enter your name.',
      'f-phone':'Please enter a phone number so we can call you back.',
      'f-email':'That email doesn\'t look right. Check it, or leave it empty.',
      'f-service':'Please choose what you need help with.'
    };
    function check(el){
      var err=document.getElementById(el.id+'-err'); if(!err) return true;
      var ok=el.checkValidity();
      err.textContent=ok?'':msgs[el.id];
      if(ok)el.removeAttribute('aria-invalid');else el.setAttribute('aria-invalid','true');
      return ok;
    }
    form.addEventListener('submit',function(e){
      var first=null;
      Object.keys(msgs).forEach(function(id){var el=document.getElementById(id);if(!check(el)&&!first)first=el;});
      if(first){e.preventDefault();first.focus();return;}
      var b=form.querySelector('button[type="submit"]');b.disabled=true;b.textContent='Sending…';
      // The invisible bot check (Turnstile) may still be working: wait for its token (max 8s), then send.
      var tok=form.querySelector('[name="cf-turnstile-response"]');
      if(form.querySelector('.cf-turnstile')&&!(tok&&tok.value)){
        e.preventDefault();
        var t0=Date.now();
        (function wait(){var t=form.querySelector('[name="cf-turnstile-response"]');
          if((t&&t.value)||Date.now()-t0>8000)form.submit();else setTimeout(wait,250);})();
      }
    });
    window.addEventListener('pageshow',function(){var b=form.querySelector('button[type="submit"]');b.disabled=false;b.textContent='Send request';});
    Object.keys(msgs).forEach(function(id){
      var el=document.getElementById(id);
      el.addEventListener('blur',function(){if(el.value||el.hasAttribute('aria-invalid'))check(el);});
      el.addEventListener('input',function(){if(el.hasAttribute('aria-invalid'))check(el);});
    });
  }

  // 6. Header picks up a soft shadow once you scroll (with hysteresis).
  var ticking=false;
  function onScroll(){var y=window.scrollY;if(y>40)root.classList.add('scrolled');else if(y<20)root.classList.remove('scrolled');ticking=false;}
  window.addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(onScroll);}},{passive:true});
  onScroll();

  var y=document.getElementById('year'); if(y) y.textContent=new Date().getFullYear();
})();
