/* Auto H21 · proposition de design Maison Apex */
(function(){
  var $ = function(s, r){ return (r || document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = !!(window.gsap && window.ScrollTrigger) && !reduce;

  /* ---------- Utilitaires sans animation ---------- */
  var nav = $('.nav');
  function onScrollNav(){ if(nav) nav.classList.toggle('scrolled', window.scrollY > 30); }
  window.addEventListener('scroll', onScrollNav, { passive: true }); onScrollNav();

  var toastEl = $('.toast'), toastT;
  function toast(msg){ if(!toastEl) return; toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function(){ toastEl.classList.remove('on'); }, 2600); }

  $$('[data-copy]').forEach(function(b){
    b.addEventListener('click', function(){
      var v = b.getAttribute('data-copy');
      var done = function(){ toast('Numéro copié : ' + v); };
      if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(v).then(done, function(){ toast(v); }); }
      else { toast(v); }
    });
  });
  $$('form.form').forEach(function(f){ f.addEventListener('submit', function(e){ e.preventDefault(); f.classList.add('sent'); }); });
  $$('[data-soon]').forEach(function(a){ a.addEventListener('click', function(e){ e.preventDefault(); toast('Dans le site final, chaque véhicule a sa propre fiche, comme l’Audi Q5.'); }); });
  $$('.fav').forEach(function(b){ b.addEventListener('click', function(){ var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); toast(on ? 'Ajouté à vos favoris' : 'Retiré de vos favoris'); }); });

  /* ---------- Carrousels de véhicules : flèches + glisser ---------- */
  $$('.rail').forEach(function(rail){
    var sec = rail.closest('section'), prev = $('[data-rail="prev"]', sec), next = $('[data-rail="next"]', sec), prog = $('.rail-prog i', sec);
    function step(){ var c = rail.children[0]; return c ? c.getBoundingClientRect().width + 16 : 300; }
    function upd(){
      var max = rail.scrollWidth - rail.clientWidth;
      if(prev) prev.disabled = rail.scrollLeft < 4;
      if(next) next.disabled = rail.scrollLeft > max - 4;
      if(prog){ var w = rail.clientWidth / rail.scrollWidth; prog.style.width = (w * 100) + '%'; prog.style.transform = 'translateX(' + (max > 0 ? (rail.scrollLeft / max) * ((1 - w) / w) * 100 : 0) + '%)'; }
    }
    if(prev) prev.addEventListener('click', function(){ rail.scrollBy({ left: -step(), behavior: 'smooth' }); });
    if(next) next.addEventListener('click', function(){ rail.scrollBy({ left: step(), behavior: 'smooth' }); });
    rail.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd();
    rail.addEventListener('keydown', function(e){ if(e.key === 'ArrowRight'){ e.preventDefault(); rail.scrollBy({ left: step(), behavior: 'smooth' }); } if(e.key === 'ArrowLeft'){ e.preventDefault(); rail.scrollBy({ left: -step(), behavior: 'smooth' }); } });
    // glisser à la souris
    var down = false, sx = 0, sl = 0, moved = false;
    rail.addEventListener('pointerdown', function(e){ if(e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft; rail.style.scrollSnapType = 'none'; });
    window.addEventListener('pointermove', function(e){ if(!down) return; var d = e.clientX - sx; if(Math.abs(d) > 4) moved = true; rail.scrollLeft = sl - d; });
    window.addEventListener('pointerup', function(){ if(!down) return; down = false; rail.style.scrollSnapType = ''; });
    rail.addEventListener('click', function(e){ if(moved){ e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    $$('img', rail).forEach(function(i){ i.draggable = false; });
  });

  /* ---------- Galerie fiche ---------- */
  (function(){
    var root = $('[data-gallery]'); if(!root) return;
    var data = JSON.parse(root.getAttribute('data-gallery'));
    var slides = $('.slides', root), thumbs = $('.thumbs', root), counter = $('.counter', root);
    var lb = $('.lightbox'), lbImg = lb && $('img', lb), set = 'ext', idx = 0;
    function render(){
      slides.innerHTML = ''; thumbs.innerHTML = '';
      data[set].forEach(function(p, i){
        var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Agrandir : ' + p.alt);
        var im = document.createElement('img'); im.src = p.src; im.alt = p.alt; if(i > 0) im.loading = 'lazy'; b.appendChild(im);
        b.addEventListener('click', function(){ if(!lb) return; lbImg.src = p.src; lbImg.alt = p.alt; lb.hidden = false; });
        slides.appendChild(b);
        var t = document.createElement('button'); t.type = 'button'; t.setAttribute('aria-label', 'Photo ' + (i + 1));
        var ti = document.createElement('img'); ti.src = p.src; ti.alt = ''; ti.loading = 'lazy'; t.appendChild(ti);
        t.addEventListener('click', function(){ go(i); }); thumbs.appendChild(t);
      });
      slides.scrollLeft = 0; idx = 0; mark();
    }
    function mark(){
      var n = data[set].length; counter.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(n).padStart(2, '0');
      $$('button', thumbs).forEach(function(t, i){ t.setAttribute('aria-current', i === idx ? 'true' : 'false'); });
    }
    function go(i){ var n = data[set].length; idx = (i + n) % n; slides.scrollTo({ left: idx * slides.clientWidth, behavior: 'smooth' }); mark(); }
    slides.addEventListener('scroll', function(){ var i = Math.round(slides.scrollLeft / slides.clientWidth); if(i !== idx){ idx = i; mark(); } }, { passive: true });
    $('.prev', root).addEventListener('click', function(){ go(idx - 1); });
    $('.next', root).addEventListener('click', function(){ go(idx + 1); });
    root.addEventListener('keydown', function(e){ if(e.key === 'ArrowRight'){ e.preventDefault(); go(idx + 1); } if(e.key === 'ArrowLeft'){ e.preventDefault(); go(idx - 1); } });
    $$('.gal-tabs .chip', root).forEach(function(c){ c.addEventListener('click', function(){
      set = c.getAttribute('data-set'); $$('.gal-tabs .chip', root).forEach(function(x){ x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); }); render();
    }); });
    if(lb){
      var close = function(){ lb.hidden = true; };
      $('.round', lb).addEventListener('click', close);
      lb.addEventListener('click', function(e){ if(e.target === lb) close(); });
      document.addEventListener('keydown', function(e){ if(e.key === 'Escape') close(); });
    }
    render();
  })();

  /* ---------- Équipements : filtre par catégorie + voir plus ---------- */
  (function(){
    var root = $('[data-equip]'); if(!root) return;
    var tabs = $$('.equip-tabs .chip', root), list = $('.equip', root), items = $$('li', list), more = $('.more', root), LIMIT = 12, g = 'all', open = false;
    function apply(){
      var shown = items.filter(function(li){ return g === 'all' || li.getAttribute('data-g') === g; });
      items.forEach(function(li){ li.hidden = shown.indexOf(li) < 0; li.classList.remove('extra'); });
      var clip = shown.length > LIMIT && !open;
      shown.forEach(function(li, i){ if(i >= LIMIT) li.classList.add('extra'); });
      list.classList.toggle('clipped', clip);
      more.hidden = shown.length <= LIMIT;
      more.setAttribute('aria-expanded', open ? 'true' : 'false');
      $('span', more).textContent = open ? 'Voir moins' : 'Voir plus (' + (shown.length - LIMIT) + ')';
      if(hasGsap) gsap.fromTo(shown.filter(function(li){ return getComputedStyle(li).display !== 'none'; }), { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: .4, stagger: .015, ease: 'power3.out' });
      if(window.ScrollTrigger) ScrollTrigger.refresh();
    }
    tabs.forEach(function(t){ t.addEventListener('click', function(){ g = t.getAttribute('data-g'); open = false; tabs.forEach(function(x){ x.setAttribute('aria-pressed', x === t ? 'true' : 'false'); }); apply(); }); });
    more.addEventListener('click', function(){ open = !open; apply(); });
    apply();
  })();

  /* ---------- Tour du véhicule : glisser, angles, et défilement libre ---------- */
  var tourApi = null;
  (function(){
    var root = $('[data-tour]'); if(!root) return;
    var frames = $$('.frames img', root), box = $('.frames', root), deg = $('.deg', root), arc = $('.arc', root), chips = $$('[data-angle]', root);
    var n = frames.length, cur = 0, C = 326.7;
    function show(i){
      i = ((i % n) + n) % n; if(i === cur && frames[i].classList.contains('on')) return;
      cur = i; frames.forEach(function(f, k){ f.classList.toggle('on', k === i); });
      var d = Math.round(i * 360 / n); deg.textContent = d + '°';
      arc.style.strokeDashoffset = C - C * ((i + 1) / n);
      chips.forEach(function(c, k){ c.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
    }
    chips.forEach(function(c, k){ c.addEventListener('click', function(){ show(k); }); });
    var down = false, sx = 0, start = 0;
    box.addEventListener('pointerdown', function(e){ down = true; sx = e.clientX; start = cur; box.setPointerCapture(e.pointerId); });
    box.addEventListener('pointermove', function(e){ if(!down) return; var step = Math.max(40, box.clientWidth / (n * 1.2)); show(start - Math.round((e.clientX - sx) / step)); });
    box.addEventListener('pointerup', function(){ down = false; });
    box.addEventListener('pointercancel', function(){ down = false; });
    box.addEventListener('dragstart', function(e){ e.preventDefault(); });
    tourApi = { show: show, n: n, root: root, isDown: function(){ return down; } };
    show(0);
  })();

  /* ---------- Sans GSAP ou mouvement réduit : on s'arrête là ---------- */
  var loader = $('.loader');
  if(!hasGsap){
    if(loader) loader.remove();
    $$('.reveal').forEach(function(el){ el.style.opacity = 1; el.style.transform = 'none'; });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  var lenis = null;
  if(window.Lenis){
    lenis = new Lenis({ lerp: 0.11, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function(t){ lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(function(a){ a.addEventListener('click', function(e){
      var id = a.getAttribute('href'); if(id.length < 2) return; var t = $(id); if(!t) return;
      e.preventDefault(); lenis.scrollTo(t, { offset: -70, duration: 1.2 });
    }); });
  }

  /* Préchargement court puis entrée du hero */
  var heroIn = function(){
    gsap.from('.hero .line > span', { yPercent: 110, duration: 1.1, stagger: .08, ease: 'expo.out' });
    gsap.from(['.hero .eyebrow', '.hero-copy p:not(.eyebrow)', '.hero .ctas', '.hero .facts'], { y: 18, opacity: 0, duration: .9, stagger: .08, delay: .25, ease: 'power3.out' });
    gsap.from('.nav .wrap > *', { y: -16, opacity: 0, duration: .8, stagger: .06, ease: 'power3.out' });
  };
  if(loader){
    var tl = gsap.timeline({ onComplete: function(){ loader.remove(); } });
    tl.from('.loader img', { opacity: 0, y: 10, duration: .5, ease: 'power2.out' })
      .to('.loader .bar i', { scaleX: 1, duration: .7, ease: 'power2.inOut' }, '<.1')
      .to('.loader', { yPercent: -100, duration: .8, ease: 'expo.inOut' }, '+=.1')
      .add(heroIn, '-=.45');
  } else if($('.hero')) heroIn();

  /* Hero : la vidéo se resserre en cadre arrondi */
  if($('.hero')){
    gsap.to('.hero-media', { clipPath: 'inset(6% 4% 10% 4% round 24px)', ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-media video', { scale: 1.12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-copy', { y: -60, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '60% top', scrub: true } });
  }

  /* Bandeau défilant qui accélère avec la vitesse de défilement */
  var mq = $('.marquee .track');
  if(mq){
    var loop = gsap.to(mq, { xPercent: -50, repeat: -1, duration: 28, ease: 'none' });
    ScrollTrigger.create({ onUpdate: function(s){ var v = Math.min(Math.abs(s.getVelocity()) / 300, 6); gsap.to(loop, { timeScale: (s.direction < 0 ? -1 : 1) * (1 + v), duration: .3, overwrite: true }); gsap.to(loop, { timeScale: s.direction < 0 ? -1 : 1, duration: 1.2, delay: .3 }); } });
  }

  /* Apparitions */
  ScrollTrigger.batch('.reveal', { start: 'top 88%', once: true, onEnter: function(b){ gsap.to(b, { opacity: 1, y: 0, duration: .9, stagger: .07, ease: 'power3.out' }); } });
  $$('.sec-head .h2, .sec-head .h1').forEach(function(h){ gsap.from(h, { y: 30, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 88%', once: true } }); });
  $$('.rail').forEach(function(r){ gsap.from(r.children, { x: 60, opacity: 0, duration: .9, stagger: .07, ease: 'power3.out', scrollTrigger: { trigger: r, start: 'top 85%', once: true } }); });

  /* Showroom : la caméra glisse doucement dans la salle */
  var cam = $('.room-cam');
  if(cam){
    gsap.fromTo(cam, { rotateY: 7, x: '-3%', z: -60, rotateX: 3 }, { rotateY: -7, x: '3%', z: 40, rotateX: -1, ease: 'none', scrollTrigger: { trigger: '.room', start: 'top bottom', end: 'bottom top', scrub: 1.2 } });
    gsap.to('.room', { y: 6, duration: 3.2, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    gsap.from('.screen', { opacity: 0, y: 40, duration: 1.1, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: '.room', start: 'top 80%', once: true } });
  }

  /* Avis : deux rangées qui défilent en sens opposé */
  $$('.rev-row').forEach(function(row){
    row.innerHTML += row.innerHTML;
    var dir = +row.getAttribute('data-dir') || -1;
    var tw = gsap.fromTo(row, { xPercent: dir < 0 ? 0 : -50 }, { xPercent: dir < 0 ? -50 : 0, duration: 60, ease: 'none', repeat: -1 });
    row.addEventListener('mouseenter', function(){ gsap.to(tw, { timeScale: 0.15, duration: .4 }); });
    row.addEventListener('mouseleave', function(){ gsap.to(tw, { timeScale: 1, duration: .4 }); });
  });

  /* Famille : léger zoom de l'image, toujours visible en entier dans son cadre */
  $$('.family img').forEach(function(img){ gsap.fromTo(img, { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom 30%', scrub: true } }); });

  /* Pied de page : AUTO H21 se dévoile */
  if($('.foot .giant')) gsap.from('.foot .giant', { yPercent: 30, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.foot', start: 'top 90%', once: true } });

  /* Fiche : apparition du bloc d'achat, tour lié au défilement (sans blocage) */
  if($('.p-top')){
    gsap.from('.stage, .gal-tabs, .thumbs', { y: 24, opacity: 0, duration: .9, stagger: .08, ease: 'power3.out', delay: .1 });
    gsap.from('.buy > *', { x: 30, opacity: 0, duration: .9, stagger: .1, ease: 'power3.out', delay: .2 });
  }
  if(tourApi){
    ScrollTrigger.create({ trigger: tourApi.root, start: 'top 75%', end: 'bottom 25%', onUpdate: function(s){ if(!tourApi.isDown()) tourApi.show(Math.min(tourApi.n - 1, Math.floor(s.progress * tourApi.n))); } });
  }

  window.addEventListener('load', function(){ ScrollTrigger.refresh(); });
})();
