// Génère les 16 scènes séparées (1920×1080 JPG) à partir de photos libres + textes vérifiés.
// Usage : node render.js   (Playwright requis)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const DIR = __dirname;

const N = t => `<b class="nom">${t}</b>`, V = t => `<b class="verbe">${t}</b>`, A = t => `<b class="adj">${t}</b>`,
  EP = t => `<b class="adj epi">${t}</b>`, AT = t => `<b class="adj att">${t}</b>`, E = t => `<b class="etre">${t}</b>`,
  P = t => `<b class="pro">${t}</b>`, U = t => `<b class="adj und">${t}</b>`;
const ex = (label = 'Exemples :') => `<span class="exl">${label}</span>`;

const scenes = [
  { f: 'scene01-titre', photo: 'lion-majestueux', pos: '50% 35%', layout: 'title',
    body: `<div class="bigsign"><div class="t1">L'adjectif épithète<br>et l'adjectif attribut</div></div><div class="subsign">Les animaux sauvages · 5AP</div>` },
  { f: 'scene02-objectifs', photo: 'singe', pos: '70% 50%', title: 'Aujourd\'hui, nous allons apprendre\u00a0:', long: true,
    body: `<ul class="checks"><li>À reconnaître la nature des mots</li><li>À trouver l'adjectif</li><li>À distinguer l'adjectif <span class="hlepi">épithète</span> et l'adjectif <span class="hlatt">attribut</span></li></ul>` },
  { f: 'scene03-nature-des-mots', photo: 'elephant-petit', pos: '60% 50%', title: 'La nature des mots', layout: 'wide',
    body: `<div class="tags"><div class="tag t-nom">Nom<span class="ar">الاسم</span></div><div class="tag t-verbe">Verbe<span class="ar">الفعل</span></div><div class="tag t-adj">Adjectif<span class="ar">الصفة</span></div><div class="tag t-pro">Pronom personnel<span class="ar">الضمير</span></div></div>` },
  { f: 'scene04-le-nom', photo: 'savane-acacia', pos: '60% 50%', title: 'Le nom', ar: 'الاسم',
    body: `<p>C'est un mot qui désigne une personne, un animal, une chose ou un lieu.</p>${ex()}<p class="ex">le ${N('lion')}, la ${N('forêt')}, la ${N('savane')}</p>` },
  { f: 'scene05-le-verbe', photo: 'lion-herbe', pos: '70% 50%', title: 'Le verbe', ar: 'الفعل',
    body: `<p>C'est un mot qui exprime une action ou un état.</p>${ex()}<p class="ex">Le lion ${V('dort')}.<br>Le guépard ${V('court')}.</p>` },
  { f: 'scene06-l-adjectif', photo: 'lion-portrait', pos: '20% 35%', title: 'L\'adjectif', ar: 'الصفة',
    body: `<p>C'est un mot qui donne des informations sur le nom.</p>${ex()}<p class="ex">un ${A('petit')} lion<br>un lion ${A('féroce')}</p>` },
  { f: 'scene07-le-pronom', photo: 'lionnes-lionceaux', pos: '60% 50%', title: 'Le pronom personnel', ar: 'الضمير',
    body: `<p>C'est un mot qui remplace un nom.</p>${ex()}<p class="ex sm">Le lion → ${P('il')}<br>La lionne → ${P('elle')}<br>Les lions → ${P('ils')}<br>Les lionnes → ${P('elles')}</p>` },
  { f: 'scene08-identifier', photo: 'lion-majestueux', pos: '50% 35%', title: 'Identifier l\'adjectif dans une phrase', long: true,
    body: `<p class="q">Comment est le lion ?</p>${ex('Exemple :')}<p class="ex">Le lion est ${A('fort')}.</p><div class="answer">L'adjectif : <span class="chip adjchip">fort</span></div>` },
  { f: 'scene09-epithete', photo: 'girafes', pos: '65% 50%', title: 'L\'adjectif épithète',
    body: `<p>Il est placé <b>directement à côté du nom</b>, sans verbe entre les deux.</p>${ex('Exemple :')}<p class="ex">La ${N('girafe')} ${EP('élégante')}.</p><div class="answer"><span class="chip epichip">ÉPITHÈTE</span></div>` },
  { f: 'scene10-attribut', photo: 'lion-rocher', pos: '35% 40%', flip: true, title: 'L\'adjectif attribut',
    body: `<p>Il est relié au nom par le <b class="etre-t">verbe être</b>.</p>${ex('Exemple :')}<p class="ex">Le ${N('lion')} ${E('est')} ${AT('fort')}.</p><div class="answer"><span class="chip attchip">ATTRIBUT</span></div>` },
  { f: 'scene11-a-retenir', photo: 'lionnes-lionceaux', pos: '40% 50%', flip: true, title: 'À retenir !',
    body: `<ul class="checks"><li><span class="hlepi">Épithète</span> : juste à côté du nom.<div class="ex sm">Le ${EP('petit')} lion.</div></li><li><span class="hlatt">Attribut</span> : après le verbe être.<div class="ex sm">Le lion ${E('est')} ${AT('courageux')}.</div></li></ul>` },
  { f: 'scene12-exercice-1', photo: 'zebre', pos: '70% 50%', title: 'Exercice 1 : Soulignez l\'adjectif.', layout: 'ex',
    body: `<ol class="exo"><li>Le zèbre rapide court.</li><li>Le grand éléphant marche lentement.</li><li>La girafe tachetée mange des feuilles.</li></ol>` },
  { f: 'scene13-exercice-2', photo: 'crocodile', pos: '60% 50%', title: 'Exercice 2 : Entourez le verbe être.', layout: 'ex',
    body: `<ol class="exo"><li>Le crocodile est dangereux.</li><li>Les singes sont joyeux.</li><li>La girafe est grande.</li></ol>` },
  { f: 'scene14-exercice-3', photo: 'lion-herbe', pos: '70% 50%', title: 'Exercice 3 : Trouvez les adjectifs.', layout: 'ex',
    body: `<p class="texte">Le lion vit dans la grande savane.<br>Il est courageux et puissant.</p><p class="hint">Épithète ou attribut ?</p>` },
  { f: 'scene15-recapitulons', photo: 'elephants-famille', pos: '60% 50%', title: 'Récapitulons !',
    body: `<ul class="checks sm"><li>L'adjectif donne des informations sur le nom.</li><li>L'adjectif <span class="hlepi">épithète</span> est collé au nom.</li><li>L'adjectif <span class="hlatt">attribut</span> est relié au nom par le verbe être.</li></ul><div class="bravo">Bravo !</div>` },
  { f: 'scene16-fin', photo: 'savane-acacia', pos: '50% 50%', layout: 'end',
    body: `<div class="bigsign"><div class="t1">À bientôt mes amis !</div></div><div class="endcard"><div class="name">Monsieur Halim</div><div class="role">Enseignant de français</div><div class="slogan">« Apprendre le français, pas à pas, avec plaisir. »</div></div>` },
];

const css = `
*{box-sizing:border-box;margin:0;padding:0}
:root{--ivory:#FAF6EC;--navy:#1B2A4A;--forest:#2F5D3A;--gold:#C9A961;--nom:#1B2A4A;--verbe:#159A9C;--adj:#E08A1E;--etre:#1E88E5;--epi:#FFE27A;--att:#B5E3A1;--pro:#7B5EA7}
body{width:1920px;height:1080px;overflow:hidden;font-family:"Nunito",sans-serif;color:var(--navy)}
.photo{position:absolute;inset:0;background-size:cover}
.blur{filter:blur(26px) brightness(.85) saturate(1.1);transform:scale(1.12)}
.main.flip{-webkit-mask-image:linear-gradient(270deg,transparent 0,#000 260px);mask-image:linear-gradient(270deg,transparent 0,#000 260px)}
.main{left:620px;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 260px);mask-image:linear-gradient(90deg,transparent 0,#000 260px)}
.flip{transform:scaleX(-1)}
.veil{position:absolute;inset:0;background:linear-gradient(90deg,rgba(27,42,74,.38) 0%,rgba(27,42,74,.15) 45%,rgba(0,0,0,0) 65%)}
.sign{position:absolute;left:80px;top:60px;max-width:1180px;padding:26px 54px 30px;border-radius:26px;
  background:repeating-linear-gradient(178deg,rgba(120,72,30,.10) 0 6px,rgba(255,255,255,0) 6px 15px),linear-gradient(180deg,#F2D39C,#E3B873 60%,#D6A55E);
  border:6px solid #A9713A;box-shadow:0 14px 34px rgba(0,0,0,.35),inset 0 2px 0 rgba(255,255,255,.5);
  font:800 66px/1.1 "Baloo 2","Nunito",sans-serif;color:#3B2410;display:flex;align-items:center;gap:26px}
.sign::before,.sign::after{content:"";position:absolute;top:18px;width:14px;height:14px;border-radius:50%;background:#7A4B22;box-shadow:inset 0 2px 2px rgba(0,0,0,.4)}
.sign::before{left:18px}.sign::after{right:18px}
.sign.long{font-size:54px;white-space:nowrap}
.sign .ar{font:700 56px "Cairo",sans-serif;direction:rtl;color:#5A3517}
.panel{position:absolute;left:80px;top:250px;width:960px;max-height:780px;background:rgba(250,246,236,.95);border-radius:34px;padding:56px 64px;
  box-shadow:0 18px 50px rgba(0,0,0,.30);display:flex;flex-direction:column;gap:30px;justify-content:center}
.panel p{font:700 50px/1.35 "Nunito",sans-serif}
.panel .ex{font:900 64px/1.35 "Nunito",sans-serif}
.panel .ex.sm{font-size:50px}
.exl{align-self:flex-start;background:#FFE27A;border-radius:14px;padding:4px 22px;font:900 44px "Nunito",sans-serif;color:#5b4300}
.q{color:var(--forest);font-weight:900!important}
b{font-weight:900}
.nom{color:var(--nom)}.verbe{color:var(--verbe)}.adj{color:var(--adj)}.pro{color:var(--pro)}
.etre{color:var(--etre);border:6px solid var(--etre);border-radius:60px;padding:0 14px;box-shadow:0 0 18px rgba(30,136,229,.45)}
.epi{background:var(--epi);border-radius:10px;padding:0 10px}.att{background:var(--att);border-radius:10px;padding:0 10px}
.etre-t{color:var(--etre)}
.answer{font:800 44px "Nunito";display:flex;align-items:center;gap:20px}
.chip{display:inline-block;border-radius:18px;padding:6px 30px;font:900 52px "Nunito";border:5px solid}
.adjchip{color:var(--adj);border-color:var(--adj);background:#fff}
.epichip{background:var(--epi);border-color:#E3BE3A;color:#6a4c00;letter-spacing:.06em}
.attchip{background:var(--att);border-color:#7DBE68;color:#21511a;letter-spacing:.06em}
.hlepi{background:var(--epi);border-radius:10px;padding:0 10px;font-weight:900}.hlatt{background:var(--att);border-radius:10px;padding:0 10px;font-weight:900}
.checks{list-style:none;display:flex;flex-direction:column;gap:34px}
.checks li{font:800 50px/1.3 "Nunito";padding-left:78px;position:relative}
.checks.sm li{font-size:46px}
.checks li::before{content:"✓";position:absolute;left:0;top:-2px;width:58px;height:58px;border-radius:14px;background:#3E9B4F;color:#fff;font:900 44px/58px "Nunito";text-align:center}
.checks .ex{margin-top:10px}
.tags{position:absolute;left:80px;right:80px;bottom:110px;display:grid;grid-template-columns:repeat(4,1fr);gap:34px}
.tag{border-radius:34px;padding:46px 20px 40px;text-align:center;font:900 66px/1.1 "Baloo 2","Nunito";color:#fff;box-shadow:0 16px 40px rgba(0,0,0,.35);border:6px solid rgba(255,255,255,.75);display:flex;flex-direction:column;gap:16px;justify-content:center}
.tag .ar{font:700 58px "Cairo";direction:rtl}
.t-nom{background:#2C4C8C}.t-verbe{background:#159A9C}.t-adj{background:#E08A1E}.t-pro{background:#7B5EA7;font-size:58px}
.exo{list-style:none;counter-reset:n;display:flex;flex-direction:column;gap:46px}
.exo li{counter-increment:n;font:800 58px/1.25 "Nunito";padding-left:86px;position:relative}
.exo li::before{content:counter(n);position:absolute;left:0;top:2px;width:62px;height:62px;border-radius:50%;background:var(--gold);color:#fff;font:900 40px/62px "Nunito";text-align:center}
.texte{font:800 60px/1.6 "Nunito"!important}
.hint{color:var(--forest);font:900 48px "Nunito"!important}
.bravo{align-self:center;margin-top:6px;font:800 84px "Baloo 2";color:#3B2410;background:linear-gradient(180deg,#F2D39C,#D6A55E);border:6px solid #A9713A;border-radius:24px;padding:6px 60px;box-shadow:0 10px 24px rgba(0,0,0,.25)}
/* layouts */
.title .bigsign,.end .bigsign{position:absolute;left:90px;top:250px;padding:44px 70px;border-radius:34px;
  background:repeating-linear-gradient(178deg,rgba(120,72,30,.10) 0 7px,rgba(255,255,255,0) 7px 18px),linear-gradient(180deg,#F2D39C,#E3B873 60%,#D6A55E);
  border:8px solid #A9713A;box-shadow:0 20px 50px rgba(0,0,0,.4)}
.bigsign .t1{font:800 96px/1.08 "Baloo 2","Nunito";color:#3B2410}
.subsign{position:absolute;left:160px;top:600px;padding:18px 46px;border-radius:24px;background:linear-gradient(180deg,#E9C384,#CF9B52);border:6px solid #A9713A;font:800 56px "Baloo 2";color:#3B2410;box-shadow:0 12px 30px rgba(0,0,0,.35)}
.wide .veil{background:linear-gradient(180deg,rgba(27,42,74,.25),rgba(27,42,74,0) 40%,rgba(27,42,74,.35))}
.ex-layout .panel{width:1180px}
.end .veil{background:radial-gradient(ellipse at 50% 60%,rgba(250,246,236,.0),rgba(27,42,74,.35))}
.end .bigsign{left:50%;transform:translateX(-50%);top:90px;white-space:nowrap}
.endcard{position:absolute;left:50%;transform:translateX(-50%);top:420px;width:1240px;background:rgba(250,246,236,.95);border-radius:36px;padding:56px;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.35)}
.endcard .name{font:800 120px "Fraunces",serif;color:var(--navy);letter-spacing:.02em}
.endcard .role{font:800 52px "Nunito";color:var(--forest);margin-top:6px}
.endcard .slogan{font:italic 600 52px "Fraunces",serif;color:#9C7A2E;margin-top:28px}
.logo-zone{position:absolute;top:40px;right:48px;width:300px;height:140px}
`;

function html(s) {
  const img = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(DIR, 'photos', s.photo + '.jpg')).toString('base64');
  const layout = s.layout || 'std';
  const titleSign = s.title ? `<div class="sign${s.long ? ' long' : ''}">${s.title}${s.ar ? `<span class="ar">(${s.ar})</span>` : ''}</div>` : '';
  let inner;
  if (layout === 'title' || layout === 'end') inner = s.body;
  else if (layout === 'wide') inner = titleSign + s.body;
  else inner = titleSign + `<div class="panel">${s.body}</div>`;
  return `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800&family=Nunito:wght@700;800;900&family=Cairo:wght@700&family=Fraunces:ital,opsz,wght@0,9..144,800;1,9..144,600&display=swap" rel="stylesheet">
<style>${css}</style></head><body class="${layout}${layout === 'ex' ? ' ex-layout' : ''}">
${(layout==='wide'||layout==='end')?`<div class="photo${s.flip?' flip':''}" style="background-image:url(${img});background-position:${s.pos}"></div>`:`<div class="photo blur" style="background-image:url(${img})"></div><div class="photo main${s.flip?' flip':''}" style="background-image:url(${img});background-position:${s.pos}"></div>`}<div class="veil"></div>${inner}</body></html>`;
}

(async () => {
  const only = process.argv[2];
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  fs.mkdirSync(path.join(DIR, 'out'), { recursive: true });
  for (const s of scenes) {
    if (only && !s.f.startsWith(only)) continue;
    await p.setContent(html(s), { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(DIR, 'out', s.f + '.jpg'), type: 'jpeg', quality: 92 });
    console.log('ok', s.f);
  }
  await b.close();
})();
