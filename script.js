document.addEventListener('DOMContentLoaded', () => {

    /* 1. PRELOADER: набор до 100% -> вспышка камеры -> занавес раскрывается */
    const preloader = document.getElementById('preloader');
    const progressBar = document.getElementById('progress');
    const countEl = document.getElementById('count');
    let progress = 0;

    if (preloader) {
        document.body.style.overflow = 'hidden';

        const fakeLoading = setInterval(() => {
            progress += Math.random() * 12 + 7;
            if (progress >= 100) {
                progress = 100;
                clearInterval(fakeLoading);
                setTimeout(() => {
                    preloader.classList.add('is-flash');
                    setTimeout(() => {
                        preloader.classList.add('is-done');
                        document.body.style.overflow = '';
                    }, 280);
                }, 250);
            }
            progressBar.style.width = progress + '%';
            if (countEl) countEl.textContent = Math.floor(progress);
        }, 100);
    }

    /* 2. ПРОГРЕСС СКРОЛЛА */
    const scrollProgress = document.getElementById('scrollProgress');
    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const percent = (scrollTop / docHeight) * 100;
        if (scrollProgress) scrollProgress.style.width = percent + '%';
    }, { passive: true });

    /* 3. ФОРМА (имитация отправки) */
    const form = document.getElementById('contactForm');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = form.querySelector('.submit-btn');
            const original = btn.innerHTML;
            btn.innerHTML = '<span>Отправлено ✓</span>';
            btn.style.background = '#27ae60';
            btn.style.color = '#fff';
            setTimeout(() => {
                btn.innerHTML = original;
                btn.style.background = '';
                btn.style.color = '';
                form.reset();
                window.location.hash = '';
            }, 2000);
        });
    }

    initFX();

});
/* ================= PRO-ЭФФЕКТЫ ================= */
function initFX(){
  const root=document.documentElement, $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  const ease='cubic-bezier(.16,1,.3,1)';

  /* --- Плавный скролл по якорям --- */
  const go=y=>scrollTo({top:Math.max(0,y),behavior:reduce?'auto':'smooth'});
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');if(!a)return;
    const id=a.getAttribute('href');if(id==='#'||id==='#contact-modal')return;
    const t=id==='#top'?null:$(id);if(id!=='#top'&&!t)return;
    e.preventDefault();go(t?t.getBoundingClientRect().top+scrollY:0);
  });

  const io=(sel,cb,th=.25)=>{const o=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){cb(en.target);o.unobserve(en.target)}}),{threshold:th});$$(sel).forEach(n=>o.observe(n))};
  /* --- Секция 3: карточки (клик — раскрыть, наклон + подсветка за курсором) --- */
  io('.tgrid',g=>[...g.children].forEach((c,i)=>c.animate([{opacity:0,translate:'0 50px'},{opacity:1,translate:'0 0'}],{duration:900,delay:i*130,easing:ease,fill:'backwards'})),.2);
  const tcards=$$('.tcard');
  const tOpen=(c,o)=>{c.classList.toggle('is-open',o);c.setAttribute('aria-expanded',String(o));if(o)c.style.transform=''};
  const tCloseAll=()=>tcards.forEach(x=>tOpen(x,false));
  tcards.forEach(c=>{
    const toggle=()=>{const o=!c.classList.contains('is-open');tCloseAll();tOpen(c,o)};
    c.addEventListener('click',e=>{if(e.target.closest('.demo'))return;toggle()});
    c.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}});
    let r;
    c.addEventListener('pointerenter',()=>{r=c.getBoundingClientRect();if(fine&&!reduce)c.classList.add('is-tilting')});
    c.addEventListener('pointermove',e=>{
      if(!r)return;const x=e.clientX-r.left,y=e.clientY-r.top;
      if(fine&&!reduce&&!c.classList.contains('is-open'))c.style.transform=`perspective(1000px) rotateX(${(y/r.height-.5)*-6}deg) rotateY(${(x/r.width-.5)*6}deg) scale(1.015)`;
    });
    c.addEventListener('pointerleave',()=>{c.classList.remove('is-tilting');c.style.transform=''});
  });

  /* --- Кнопки главного экрана: золотая заливка перетекает между ними --- */
  const ag=$('.action-group');
  if(ag){
    const pill=document.createElement('span');pill.className='ag-pill';ag.prepend(pill);
    const place=b=>{const g=ag.getBoundingClientRect(),r=b.getBoundingClientRect();
      pill.style.width=r.width+'px';pill.style.height=r.height+'px';pill.style.transform=`translate(${r.left-g.left-1}px,${r.top-g.top-1}px)`};
    const hot=b=>{
      if(!ag.classList.contains('is-hot')){pill.style.transition='none';place(b);pill.offsetWidth;pill.style.transition=''}
      else place(b);
      ag.classList.add('is-hot');
    };
    $$('.action-group .btn').forEach(b=>{b.addEventListener('mouseenter',()=>hot(b));b.addEventListener('focus',()=>hot(b))});
    ag.addEventListener('mouseleave',()=>ag.classList.remove('is-hot'));
    ag.addEventListener('focusout',()=>ag.classList.remove('is-hot'));
  }

  /* --- Секция 2: три блока сразу на месте, раскрываются по клику --- */
  const slides=$$('.slide'), narrow=matchMedia('(max-width:1024px)');
  const counters=new Map();
  slides.forEach(sl=>{
    const el=sl.querySelector('.s-num');if(!el)return;
    const m=el.textContent.trim().match(/^([\d.]+)(.*)$/);if(!m)return;
    counters.set(sl,{el,end:parseFloat(m[1]),dec:(m[1].split('.')[1]||'').length,suf:m[2],raf:0});
  });
  const countUp=sl=>{
    const c=counters.get(sl);if(!c||reduce)return;
    cancelAnimationFrame(c.raf);const t0=performance.now();
    const tick=t=>{const p=Math.min((t-t0)/1300,1);c.el.textContent=(c.end*(1-Math.pow(1-p,3))).toFixed(c.dec)+c.suf;if(p<1)c.raf=requestAnimationFrame(tick)};
    c.raf=requestAnimationFrame(tick);
  };
  const setOpen=(sl,o)=>{
    if(sl.classList.contains('is-open')===o)return;
    sl.classList.toggle('is-open',o);sl.setAttribute('aria-expanded',String(o));
    if(o)countUp(sl);
  };
  const closeAll=()=>slides.forEach(s=>setOpen(s,false));
  slides.forEach(sl=>{
    sl.tabIndex=0;sl.setAttribute('role','button');sl.setAttribute('aria-expanded','false');
    const toggle=()=>{if(narrow.matches)return;const willOpen=!sl.classList.contains('is-open');closeAll();setOpen(sl,willOpen)};
    sl.addEventListener('click',toggle);
    sl.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}});
  });
  const syncSlides=()=>slides.forEach(sl=>setOpen(sl,narrow.matches));
  syncSlides();narrow.addEventListener('change',syncSlides);

  /* --- Подсветка текущего пункта верхнего меню --- */
  const navLinks=$$('.nav-link[data-sec]');
  const secIO=new IntersectionObserver(es=>es.forEach(en=>{
    if(en.isIntersecting)navLinks.forEach(a=>a.classList.toggle('is-current',a.dataset.sec===en.target.id));
  }),{threshold:.45});
  ['top','cases','technologies'].forEach(id=>{const s=document.getElementById(id);if(s)secIO.observe(s)});

  addEventListener('keydown',e=>{if(e.key==='Escape'){if(!narrow.matches)closeAll();tCloseAll();if(location.hash==='#contact-modal')location.hash=''}});

  /* --- Аврора на фоне 3-й секции: только gold / navy / cream --- */
  const cv=$('#aurora'),sec=$('#technologies');
  if(cv){
    const ctx=cv.getContext('2d'),dpr=.4;let w,h,mx=.5,my=.5,vis=true;
    const B=[
      {x:.18,y:.3, r:.5, s:1.0,p:0,m:1,  c:'198,168,124'},  /* gold  */
      {x:.78,y:.22,r:.46,s:1.25,p:2,m:1.1,c:'44,66,140'},    /* navy, светлее фона */
      {x:.5, y:.82,r:.58,s:.8, p:4,m:.2, c:'244,241,234'},  /* cream */
      {x:.92,y:.8, r:.4, s:1.4, p:1,m:.8, c:'198,168,124'}   /* gold  */
    ];
    const fit=()=>{w=cv.width=sec.clientWidth*dpr;h=cv.height=sec.clientHeight*dpr};fit();addEventListener('resize',fit);
    sec.addEventListener('pointermove',e=>{const r=sec.getBoundingClientRect();mx=(e.clientX-r.left)/r.width;my=(e.clientY-r.top)/r.height},{passive:true});
    new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(sec);
    const draw=t=>{
      if(vis||reduce){
        const k=.62;
        ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,w,h);
        ctx.globalCompositeOperation='lighter';
        B.forEach(b=>{
          const a=t*.00018*b.s,x=(b.x+.2*Math.sin(a*3+b.p)+.07*(mx-.5))*w,y=(b.y+.17*Math.cos(a*2.4+b.p*1.3)+.07*(my-.5))*h,
                r=b.r*Math.max(w,h)*(.9+.12*Math.sin(a*4+b.p)),g=ctx.createRadialGradient(x,y,0,x,y,r),q=k*b.m;
          g.addColorStop(0,`rgba(${b.c},${q})`);g.addColorStop(.55,`rgba(${b.c},${q*.35})`);g.addColorStop(1,`rgba(${b.c},0)`);
          ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
        });
      }
      if(!reduce)requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }
}
