// Layout and component styles shared by every portfolio theme.
// Themes customise this through CSS variables and their own override CSS.

export const BASE_CSS = /* css */ `
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{background:var(--bg);color:var(--text);font-family:var(--font-body);font-size:16px;line-height:1.65;-webkit-font-smoothing:antialiased;overflow-x:hidden}
a{color:inherit;text-decoration:none}
img{max-width:100%;display:block}
svg{flex-shrink:0}
::selection{background:var(--accent);color:var(--on-accent)}
.wrap{width:100%;max-width:var(--maxw);margin:0 auto;padding:0 24px}
.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}

/* Nav */
.nav{position:sticky;top:0;z-index:50;background:var(--nav-bg);backdrop-filter:saturate(1.4) blur(14px);-webkit-backdrop-filter:saturate(1.4) blur(14px);border-bottom:1px solid var(--border)}
.nav .wrap{display:flex;align-items:center;justify-content:space-between;height:68px;gap:16px}
.brand{display:flex;align-items:center;gap:10px;font-family:var(--font-head);font-weight:700;font-size:17px;letter-spacing:-.01em;min-width:0}
.brand span:last-child{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mark{width:36px;height:36px;border-radius:var(--radius-sm);display:grid;place-items:center;background:var(--accent);color:var(--on-accent);font-size:13px;font-weight:800;letter-spacing:.02em}
.nav-links{display:flex;gap:2px;list-style:none}
.nav-links a{display:block;padding:8px 14px;border-radius:999px;font-size:14px;font-weight:500;color:var(--muted);transition:color .2s,background .2s}
.nav-links a:hover,.nav-links a.active{color:var(--text);background:var(--surface-2)}
.nav-toggle{display:none;width:40px;height:40px;border-radius:10px;border:1px solid var(--border);background:transparent;color:var(--text);place-items:center;cursor:pointer}

/* Hero */
.hero{position:relative;padding:104px 0 88px;overflow:hidden}
.hero .wrap{position:relative;display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:56px;align-items:center}
.eyebrow{display:inline-flex;align-items:center;gap:8px;color:var(--accent);font-weight:600;font-size:13px;letter-spacing:.12em;text-transform:uppercase}
.eyebrow::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 4px color-mix(in srgb,var(--accent) 20%,transparent)}
.name{font-family:var(--font-head);font-weight:800;font-size:clamp(42px,7.2vw,84px);line-height:1;letter-spacing:-.035em;margin:18px 0 14px}
.role{font-size:clamp(18px,2.4vw,24px);color:var(--muted);font-weight:500}
.tagline{margin-top:22px;font-size:18px;max-width:600px;color:var(--text-2)}
.cta{display:flex;gap:12px;margin-top:34px;flex-wrap:wrap}
.btn{display:inline-flex;align-items:center;gap:8px;padding:13px 24px;border-radius:var(--radius-btn);font-weight:600;font-size:15px;transition:transform .2s,box-shadow .2s,background .2s,border-color .2s;cursor:pointer;border:0}
.btn-primary{background:var(--accent);color:var(--on-accent);box-shadow:0 10px 30px -10px color-mix(in srgb,var(--accent) 60%,transparent)}
.btn-primary:hover{transform:translateY(-2px)}
.btn-ghost{border:1px solid var(--border-strong);color:var(--text);background:transparent}
.btn-ghost:hover{border-color:var(--accent);color:var(--accent)}
.socials{display:flex;gap:10px;margin-top:30px;flex-wrap:wrap}
.socials a{width:42px;height:42px;border-radius:999px;border:1px solid var(--border);display:grid;place-items:center;color:var(--muted);transition:all .2s}
.socials a:hover{color:var(--accent);border-color:var(--accent);transform:translateY(-2px)}
.portrait{justify-self:center;position:relative;width:min(340px,100%);aspect-ratio:1}
.portrait-inner{position:absolute;inset:0;border-radius:var(--portrait-radius);overflow:hidden;background:linear-gradient(135deg,var(--accent),var(--accent-2));display:grid;place-items:center;color:var(--on-accent);font-family:var(--font-head);font-weight:800;font-size:clamp(56px,9vw,104px);letter-spacing:-.03em;box-shadow:var(--shadow-lg)}
.portrait-inner img{width:100%;height:100%;object-fit:cover}
.portrait::after{content:"";position:absolute;inset:-14px;border-radius:calc(var(--portrait-radius) + 14px);border:1px dashed color-mix(in srgb,var(--accent) 45%,transparent);z-index:-1}

/* Sections */
.section{padding:96px 0;border-top:1px solid var(--border)}
.section-head{display:flex;align-items:baseline;gap:16px;margin-bottom:44px}
.section-num{font-family:var(--font-mono);color:var(--accent);font-size:14px;font-weight:600}
.section-title{font-family:var(--font-head);font-weight:700;font-size:clamp(30px,4.4vw,44px);letter-spacing:-.025em;line-height:1.1}
.section-sub{color:var(--muted);margin-top:-28px;margin-bottom:40px;max-width:620px}

/* About */
.about-grid{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:56px;align-items:start}
.about-text{font-size:19px;line-height:1.75;color:var(--text-2);white-space:pre-line}
.stats{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}
.stat{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);padding:22px}
.stat b{display:block;font-family:var(--font-head);font-size:36px;line-height:1.1;color:var(--accent);letter-spacing:-.02em}
.stat span{font-size:13px;color:var(--muted)}

/* Skills */
.chips{display:flex;flex-wrap:wrap;gap:10px}
.chip{padding:9px 18px;border-radius:999px;background:var(--surface);border:1px solid var(--border);font-size:15px;font-weight:500;transition:all .2s}
.chip:hover{border-color:var(--accent);color:var(--accent);transform:translateY(-2px)}

/* Timeline items (experience, education, leadership) */
.list{display:grid;gap:16px}
.item{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);padding:30px;display:grid;grid-template-columns:190px minmax(0,1fr);gap:28px;transition:border-color .2s,box-shadow .2s}
.item:hover{border-color:color-mix(in srgb,var(--accent) 50%,var(--border));box-shadow:var(--shadow)}
.item-meta{color:var(--muted);font-size:14px;font-family:var(--font-mono);padding-top:3px}
.item-title{font-family:var(--font-head);font-size:21px;font-weight:700;letter-spacing:-.01em;line-height:1.3}
.item-sub{color:var(--accent);font-weight:600;font-size:15px;margin-top:2px}
.item-desc{margin-top:12px;color:var(--text-2);white-space:pre-line}
.tags{display:flex;flex-wrap:wrap;gap:6px;margin-top:16px}
.tag{font-size:12.5px;font-weight:500;padding:4px 11px;border-radius:999px;background:var(--surface-2);color:var(--muted)}

/* Cards (projects, achievements) */
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:20px}
.card{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);padding:30px;display:flex;flex-direction:column;transition:transform .25s,box-shadow .25s,border-color .25s}
.card:hover{transform:translateY(-5px);box-shadow:var(--shadow-lg);border-color:color-mix(in srgb,var(--accent) 55%,var(--border))}
.card-icon{width:46px;height:46px;border-radius:var(--radius-sm);display:grid;place-items:center;background:color-mix(in srgb,var(--accent) 14%,transparent);color:var(--accent)}
.card h3{font-family:var(--font-head);font-size:21px;font-weight:700;letter-spacing:-.01em;margin:18px 0 4px;line-height:1.3}
.card .card-sub{color:var(--accent);font-size:14px;font-weight:600}
.card p{color:var(--text-2);font-size:15px;margin-top:8px;flex:1;white-space:pre-line}
.card-link{display:inline-flex;align-items:center;gap:6px;margin-top:18px;color:var(--accent);font-weight:600;font-size:14px}
.card-link:hover{gap:10px}

/* Contact */
.contact-box{position:relative;overflow:hidden;background:var(--surface);border:1px solid var(--border);border-radius:var(--radius-lg);padding:64px 48px;text-align:center}
.contact-box .section-title{font-size:clamp(34px,5.4vw,58px)}
.contact-box > p{color:var(--muted);max-width:520px;margin:16px auto 0;font-size:17px}
.contact-box .cta{justify-content:center}
.contact-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px;margin-top:40px;text-align:left}
.contact-item{display:flex;gap:14px;align-items:center;padding:16px 18px;border-radius:var(--radius);background:var(--bg);border:1px solid var(--border);transition:border-color .2s,transform .2s;min-width:0}
a.contact-item:hover{border-color:var(--accent);transform:translateY(-2px)}
.contact-item .ci-icon{width:40px;height:40px;border-radius:var(--radius-sm);display:grid;place-items:center;background:color-mix(in srgb,var(--accent) 14%,transparent);color:var(--accent)}
.contact-item small{display:block;font-size:12px;color:var(--muted);text-transform:uppercase;letter-spacing:.08em;font-weight:600}
.contact-item span{display:block;font-weight:600;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

/* Footer */
.footer{padding:36px 0;color:var(--muted);font-size:14px;border-top:1px solid var(--border)}
.footer .wrap{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
.footer a{color:var(--text);font-weight:600}
.footer a:hover{color:var(--accent)}

/* Case-study cards on the home page */
.cs-card{color:inherit}
.cs-kicker{font-family:var(--font-mono);font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--accent);font-weight:600}
.cs-card h3{margin-top:12px}
.cs-card .card-link{margin-top:20px}

/* Case-study pages */
body.page-post main{display:block}
.post-wrap{max-width:780px}
.post-head{padding:72px 0 40px}
.post-back{display:inline-flex;align-items:center;gap:8px;font-size:14px;font-weight:600;color:var(--muted);transition:color .2s,gap .2s}
.post-back:hover{color:var(--accent);gap:12px}
.post-kicker{margin-top:36px;font-family:var(--font-mono);font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:var(--accent);font-weight:600}
.post-title{font-family:var(--font-head);font-weight:800;font-size:clamp(36px,6vw,60px);line-height:1.05;letter-spacing:-.03em;margin-top:14px;color:var(--text)}
.post-summary{margin-top:20px;font-size:20px;line-height:1.6;color:var(--text-2)}
.post-meta{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:16px 24px;margin-top:36px;padding-top:24px;border-top:1px solid var(--border)}
.post-meta dt{font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);font-weight:600}
.post-meta dd{margin-top:4px;font-weight:600;font-size:15px;overflow-wrap:anywhere}
.post-meta a{display:inline-flex;align-items:center;gap:4px;color:var(--accent)}
.post-content{padding:8px 0 56px}
.prose{font-size:18px;line-height:1.8;color:var(--text-2)}
.prose > * + *{margin-top:1.1em}
.prose h2{font-family:var(--font-head);font-size:clamp(24px,3vw,30px);line-height:1.25;letter-spacing:-.02em;color:var(--text);margin-top:2em}
.prose h3{font-family:var(--font-head);font-size:21px;line-height:1.3;color:var(--text);margin-top:1.6em}
.prose h2 + *,.prose h3 + *{margin-top:.6em}
.prose > :first-child{margin-top:0}
.prose ul,.prose ol{padding-left:1.4em}
.prose li + li{margin-top:.4em}
.prose li::marker{color:var(--accent)}
.prose strong{color:var(--text);font-weight:700}
.prose a{color:var(--accent);text-decoration:underline;text-underline-offset:3px}
.prose code{font-family:var(--font-mono);font-size:.88em;background:var(--surface-2);padding:2px 6px;border-radius:6px}
.prose blockquote{border-left:3px solid var(--accent);padding:4px 0 4px 20px;font-size:1.08em;color:var(--text);font-style:italic}
.post-foot{padding:0 0 88px}
.post-next{display:block;padding:26px 28px;border-radius:var(--radius);background:var(--surface);border:1px solid var(--border);transition:border-color .2s,transform .2s}
.post-next:hover{border-color:var(--accent);transform:translateY(-3px)}
.post-next small{display:block;font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);font-weight:600}
.post-next span{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:6px;font-family:var(--font-head);font-size:22px;font-weight:700;color:var(--text)}
.post-cta{margin-top:48px;padding-top:40px;border-top:1px solid var(--border)}
.post-cta p{font-family:var(--font-head);font-size:24px;font-weight:700;color:var(--text)}
.post-cta .cta{margin-top:18px}

/* Scroll reveal (only when JS is running) */
.js .reveal{opacity:0;transform:translateY(26px);transition:opacity .8s cubic-bezier(.2,.7,.2,1),transform .8s cubic-bezier(.2,.7,.2,1)}
.js .reveal.in{opacity:1;transform:none}

@media (max-width:900px){
  .hero .wrap,.about-grid{grid-template-columns:1fr}
  .portrait{width:min(150px,45%);justify-self:start;order:-1}
  .portrait-inner{font-size:44px}
  .portrait::after{inset:-8px}
  .item{grid-template-columns:1fr;gap:6px}
}
@media (max-width:760px){
  .nav-toggle{display:grid}
  .nav-links{display:none;position:absolute;top:68px;left:0;right:0;flex-direction:column;padding:12px 16px 16px;background:var(--bg);border-bottom:1px solid var(--border)}
  .nav-links.open{display:flex}
  .hero{padding:64px 0 56px}
  .section{padding:72px 0}
  .contact-box{padding:44px 22px}
  .item,.card{padding:22px}
  .post-head{padding:44px 0 28px}
  .post-kicker{margin-top:28px}
  .prose{font-size:17px}
  .post-summary{font-size:18px}
}
@media (prefers-reduced-motion:reduce){
  *,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}
  .js .reveal{opacity:1;transform:none}
}
`

export const SITE_JS = /* js */ `
(function(){
  var toggle=document.querySelector('.nav-toggle'),links=document.querySelector('.nav-links');
  if(toggle&&links){
    toggle.addEventListener('click',function(){var o=links.classList.toggle('open');toggle.setAttribute('aria-expanded',String(o))});
    links.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){links.classList.remove('open')})});
  }
  var els=document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(entries){entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.08,rootMargin:'0px 0px -40px 0px'});
    els.forEach(function(el){io.observe(el)});
  } else { els.forEach(function(el){el.classList.add('in')}) }
  var navLinks=[].slice.call(document.querySelectorAll('.nav-links a'));
  var targets=navLinks.map(function(a){return document.getElementById(a.getAttribute('href').slice(1))}).filter(Boolean);
  function spy(){var cur=null;targets.forEach(function(t){if(t.getBoundingClientRect().top<140)cur=t});navLinks.forEach(function(a){a.classList.toggle('active',!!cur&&a.getAttribute('href')==='#'+cur.id)})}
  window.addEventListener('scroll',spy,{passive:true});spy();
  var y=document.getElementById('year');if(y)y.textContent=String(new Date().getFullYear());
})();
`
