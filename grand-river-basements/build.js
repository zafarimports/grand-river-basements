#!/usr/bin/env node
/* Build the static site from site.config.json + src/
   Usage: node build.js   ->   outputs everything into /dist
   - src/template.html   homepage
   - src/pages.js        words for the city, service and guide pages + all FAQs
   - src/partials/       shared top, estimate form and footer */
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');
const read = f => fs.readFileSync(path.join(SRC, f), 'utf8');
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.config.json'), 'utf8'));
const content = require('./src/pages.js');
const appJs = read('app.js');
const BUILD_ID = Date.now().toString(36); // cache-busts /styles.css and /app.js per build

const esc = s => s.replace(/&(?!\w+;|#)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const strip = s => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');

/* ---------- prices: read from app.js so pages always match the calculator ---------- */
function constant(name) {
  const m = appJs.match(new RegExp('const ' + name + ' = (\\{[^}]*\\})'));
  if (!m) throw new Error('Could not find ' + name + ' in src/app.js');
  return new Function('return ' + m[1])();
}
const PSF = constant('COST_PSF'), MULT = constant('TYPE_MULT');
const money = n => '$' + (Math.round(n / 1000) * 1000).toLocaleString('en-CA');
function range(type, size, finish) {
  const base = size * PSF[finish] * (1 + MULT[type]);
  return money(base * 0.9) + '–' + money(base * 1.2);
}
const priceTable = type => `<div class="tbl"><table><thead><tr><th>Size</th><th>Basic</th><th>Standard</th><th>Premium</th></tr></thead><tbody>
${[500, 750, 1000].map(s => `<tr><td>${s.toLocaleString('en-CA')} sq ft</td><td>${range(type, s, 'basic')}</td><td>${range(type, s, 'standard')}</td><td>${range(type, s, 'premium')}</td></tr>`).join('\n')}
</tbody></table></div>`;
const fillPrices = s => s
  .replace(/\{\{TABLE:(\w+)\}\}/g, (_, t) => priceTable(t))
  .replace(/\{\{RANGE:(\w+):(\d+):(\w+)\}\}/g, (_, t, s, f) => range(t, +s, f));

/* ---------- structured data ---------- */
const BIZ = cfg.domain + '/#business';
const SITE = cfg.domain + '/#website';
const business = {
  "@type": "GeneralContractor", "@id": BIZ,
  "name": cfg.brand, "url": cfg.domain + "/",
  "description": `${cfg.brand} is a family-run basement contractor in ${cfg.baseCity}, Ontario. It builds legal basement apartments and does basement renovations, bathrooms and waterproofing in ${cfg.cities.map(c => c.name).join(', ')}.`,
  "telephone": "+1-" + cfg.phoneTel.replace(/^1/, '').replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3'),
  "email": cfg.email, "priceRange": "$$",
  "logo": cfg.domain + "/logo.png", "image": cfg.domain + "/p1-white-kitchen.webp",
  // No street address, map pin or hours: add them only when they match the Google Business Profile exactly.
  "address": { "@type": "PostalAddress", "addressLocality": cfg.baseCity, "addressRegion": "ON", "addressCountry": "CA" },
  "areaServed": cfg.cities.map(c => ({ "@type": "City", "name": c.name + ", Ontario" })),
  "hasOfferCatalog": { "@type": "OfferCatalog", "name": "Basement services", "itemListElement": content.services.map(s => ({ "@type": "Offer", "itemOffered": { "@type": "Service", "name": s.name, "url": cfg.domain + '/' + s.slug } })) }
};
const website = { "@type": "WebSite", "@id": SITE, "url": cfg.domain + "/", "name": cfg.brand, "inLanguage": "en-CA", "publisher": { "@id": BIZ } };
const faqLd = (faq, url) => ({ "@type": "FAQPage", "@id": url + '#faq', "mainEntity": faq.map(f => ({ "@type": "Question", "name": f.q, "acceptedAnswer": { "@type": "Answer", "text": f.a } })) });
const crumbLd = p => ({ "@type": "BreadcrumbList", "itemListElement": [{ "@type": "ListItem", "position": 1, "name": "Home", "item": cfg.domain + "/" }, { "@type": "ListItem", "position": 2, "name": p.name, "item": cfg.domain + '/' + p.slug }] });
function mainLd(p, url) {
  const image = cfg.domain + '/' + p.photo.file;
  if (p.kind === 'guide') return { "@type": "Article", "headline": strip(p.h1), "description": p.desc, "image": image, "datePublished": content.UPDATED, "dateModified": content.UPDATED, "inLanguage": "en-CA", "author": { "@id": BIZ }, "publisher": { "@id": BIZ }, "mainEntityOfPage": url };
  return { "@type": "Service", "name": strip(p.h1), "serviceType": p.kind === 'city' ? 'Basement renovation' : p.name, "description": p.desc, "url": url, "image": image, "provider": { "@id": BIZ }, "areaServed": (p.kind === 'city' ? [p] : cfg.cities).map(c => ({ "@type": "City", "name": c.name + ", Ontario" })) };
}
const ld = graph => `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, '\\u003c')}</script>`;

/* ---------- shared blocks ---------- */
const faqHtml = faq => `<div class="faq reveal">
${faq.map(f => `    <div class="qa"><button type="button" aria-expanded="false">${esc(f.q)} <span class="pm" aria-hidden="true">+</span></button><div class="ans"><p>${esc(f.a)}</p></div></div>`).join('\n')}
  </div>`;
const BLURB = { 'basement-renovation-cost': 'Prices by size, finish and project', 'legal-basement-requirements-ontario': 'Ceilings, fire separation, exits, permits', 'egress-window-size-ontario': 'Sizes for bedrooms and rental units' };
const guideLinks = skip => `<nav class="links" aria-label="Guides">
${content.guides.filter(g => g.slug !== skip).map(g => `    <a href="/${g.slug}">${g.name}<small>${BLURB[g.slug]}</small></a>`).join('\n')}
  </nav>`;

function inner(p) {
  const cityName = p.kind === 'city' ? p.name : cfg.region;
  return `{{>head}}
<main>
<div class="wrap crumbs"><a href="/">Home</a><span aria-hidden="true">/</span>${p.name}</div>
<section class="phero"><div class="wrap">
  <div>
    <span class="eyebrow"><span class="rule"></span>${{ city: 'Service area', service: 'Service', guide: 'Guide · Updated ' + new Date(content.UPDATED + 'T12:00:00Z').toLocaleDateString('en-CA', { month: 'long', year: 'numeric', timeZone: 'UTC' }) }[p.kind]}</span>
    <h1>${p.h1}</h1>
    <p class="answer">${p.answer}</p>
    <div class="hero-cta">
      <a class="btn btn-primary" href="#estimate">Get my free ${p.kind === 'city' ? p.name + ' ' : ''}estimate</a>
      <span class="alt">or call <a href="tel:{{PHONE_TEL}}">{{PHONE}}</a></span>
    </div>
  </div>
  <figure><img src="/${p.photo.file}" alt="${p.photo.alt}" width="1100" height="720" fetchpriority="high"><figcaption>${p.photo.cap}</figcaption></figure>
</div></section>
<div class="prose">
${p.sections.map(([h, body]) => `<section>\n<h2>${h}</h2>\n${body}\n</section>`).join('\n')}
${p.after ? `<section>${p.after}</section>` : ''}
</div>
<section class="block" id="faq" style="padding-top:20px"><div class="wrap">
  <div class="chapter"><div class="meta"><span class="eyebrow"><span class="rule"></span>Questions</span></div><h2>${p.kind === 'city' ? p.name + ' basement questions' : 'Common questions'}</h2></div>
  ${faqHtml(p.faq)}
  ${guideLinks(p.slug)}
</div></section>
{{>estimate}}
</main>
{{>footer}}`.replace(/\{\{REGION\}\}/g, cityName);
}

/* ---------- chat assistant ---------- */
const chat = JSON.parse(JSON.stringify(require('./src/assistant/business.js')).replace(/\{\{PHONE\}\}/g, cfg.phone));
const chatWidget = {
  api: '/assistant/api.php?do=', name: chat.assistant_name, business: chat.business, greeting: chat.greeting,
  chips: [...chat.start_chips, chat.person_chip], labelPhrases: chat.label_phrases, colors: chat.colors, font: chat.font, privacy: chat.privacy_note, phone: cfg.phone
};
{ // stop the build if an answer links to a missing page or offers a missing topic
  const labels = Object.values(chat.topics).map(t => t.label);
  for (const t of Object.values(chat.topics)) {
    for (const [, url] of t.links) if (!url.startsWith('/#') && !content.pages.some(p => '/' + p.slug === url)) throw new Error('Chat answer links to a missing page: ' + url);
    for (const n of t.next) if (!labels.includes(n)) throw new Error('Chat topic not found: ' + n);
  }
  for (const n of chat.start_chips) if (!labels.includes(n)) throw new Error('Chat topic not found: ' + n);
}

/* ---------- render ---------- */
const base = {
  LEAD_ENDPOINT: cfg.integrations.leadEndpoint, CALCOM_URL: cfg.integrations.calcomUrl, GA_ID: cfg.integrations.gaId,
  BRAND: cfg.brand, DOMAIN: cfg.domain, PHONE: cfg.phone, PHONE_TEL: cfg.phoneTel, EMAIL: cfg.email,
  REGION: cfg.region, LOC_ADJ: cfg.regionLocAdj, AREA_NAME: cfg.regionAreaName, BUILD_ID,
  ASSISTANT: JSON.stringify(chatWidget).replace(/</g, '\\u003c')
};
function render(source, tokens) {
  let html = source.replace(/\{\{>(\w+)\}\}/g, (_, n) => read(`partials/${n}.html`));
  html = html.replace(/\{\{([A-Z_]+)\}\}/g, (m, k) => (k in tokens ? tokens[k] : k in base ? base[k] : m));
  html = fillPrices(html);
  const left = html.match(/\{\{[^}]*\}\}/);
  if (left) throw new Error('Unfilled placeholder: ' + left[0]);
  return html;
}

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
const urls = [];
function write(file, url, html) { fs.writeFileSync(path.join(DIST, file), html); if (url) urls.push(url); }

const homeUrl = cfg.domain + '/';
write('index.html', homeUrl, render(read('template.html'), {
  TITLE: 'Basement Renovations Cambridge &amp; KW | Grand River Basements',
  DESC: 'Legal basement apartments, renovations, bathrooms &amp; waterproofing in Cambridge, Kitchener, Waterloo, Guelph &amp; Paris. Free 60-second estimate.',
  CANONICAL: homeUrl, OG_TYPE: 'website', OG_IMAGE: 'p1-white-kitchen.webp', OG_ALT: 'Finished basement apartment with white kitchen and dining area', PLACE: cfg.baseCity, EST_CH: 'Ch. 07',
  JSONLD: ld([business, website, faqLd(content.HOME_FAQ, homeUrl)]),
  FAQ: faqHtml(content.HOME_FAQ), GUIDES: guideLinks()
}));

for (const p of content.pages) {
  const url = homeUrl + p.slug;
  p.faq = p.faq.map(f => ({ q: f.q, a: fillPrices(f.a) }));
  write(p.slug + '.html', url, render(inner(p), {
    TITLE: esc(p.title), DESC: esc(p.desc), CANONICAL: url, OG_TYPE: p.kind === 'guide' ? 'article' : 'website',
    OG_IMAGE: p.photo.file, OG_ALT: p.photo.alt, PLACE: p.kind === 'city' ? p.name : cfg.baseCity, EST_CH: 'Next step',
    JSONLD: ld([business, website, mainLd(p, url), crumbLd(p), faqLd(p.faq, url)])
  }));
}

write('404.html', null, render(`{{>head}}
<main><section class="phero"><div class="wrap"><div><h1>That page isn't here.</h1><p class="answer">The link may be old. Go to the <a href="/">homepage</a>, or call <a href="tel:{{PHONE_TEL}}">{{PHONE}}</a>.</p></div></div></section></main>
{{>footer}}`, { TITLE: 'Page not found | Grand River Basements', DESC: 'This page could not be found.', CANONICAL: homeUrl, OG_TYPE: 'website', OG_IMAGE: 'p1-white-kitchen.webp', OG_ALT: '', PLACE: cfg.baseCity, JSONLD: '' })
  .replace('content="index, follow"', 'content="noindex"').replace(/<link rel="canonical".*\n/, '').replaceAll('href="#estimate"', 'href="/#estimate"'));

/* ---------- static files ---------- */
for (const f of ['styles.css', 'app.js', 'ba-before.webp', 'ba-after.webp', 'p1-white-kitchen.webp', 'p2-walnut-kitchen.webp', 'p3-bathroom.webp', 'p4-exterior.webp', 'areas-feature.webp', 'logo.png'])
  fs.copyFileSync(path.join(SRC, f), path.join(DIST, f));
fs.copyFileSync(path.join(SRC, 'htaccess'), path.join(DIST, '.htaccess'));

const CHAT = path.join(DIST, 'assistant');
fs.mkdirSync(CHAT);
for (const f of ['api.php', 'brain.php', 'jev.php', 'assistant.js', 'assistant.css']) fs.copyFileSync(path.join(SRC, 'assistant', f), path.join(CHAT, f));
fs.writeFileSync(path.join(CHAT, 'business.json'), JSON.stringify({ ...chat, phone: cfg.phone, lead_endpoint: cfg.integrations.leadEndpoint }));
// The TypeSafe key comes from the TYPESAFE_KEY secret at deploy time and is never stored in the repository.
const key = (process.env.TYPESAFE_KEY || '').trim();
if (key) {
  if (!/^[\w.\-]+$/.test(key)) throw new Error('TYPESAFE_KEY contains unexpected characters');
  fs.writeFileSync(path.join(CHAT, 'key.php'), `<?php return '${key}';\n`);
}

fs.writeFileSync(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${u}</loc><lastmod>${content.UPDATED}</lastmod></url>`).join('\n')}
</urlset>
`);
// "*" already covers search and AI crawlers (Googlebot, GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot...)
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${cfg.domain}/sitemap.xml\n`);

const list = ps => ps.map(p => `- [${p.name}](${homeUrl}${p.slug}): ${p.desc}`).join('\n');
fs.writeFileSync(path.join(DIST, 'llms.txt'), `# ${cfg.brand}

> ${business.description}

- Phone: ${cfg.phone}
- Email: ${cfg.email}
- Typical prices (CAD): legal basement apartment $55,000–$110,000; full basement renovation $30,000–$75,000; basement bathroom $15,000–$28,000; waterproofing $7,000–$22,000

## Services
${list(content.services)}

## Service areas
${list(content.cities)}

## Guides
${list(content.guides)}
`);

console.log(`Built ${urls.length} pages into /dist (+ 404, sitemap, robots, llms.txt, .htaccess)`);
urls.forEach(u => console.log('  - ' + u));
