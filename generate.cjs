// Run node generate.cjs after editing content.js. Commit generated pages alongside the collection.
const fs = require('node:fs');
const {editions,matters} = require('node:vm').runInNewContext(fs.readFileSync('content.js','utf8')+'; ({editions, matters})');
const sorted = [...editions].sort((a,b)=>b.date.localeCompare(a.date));
const root = 'https://www.whitecanvasconsultancy.com';
const firm = 'White Canvas Consultancy';
const subtitle = 'Indian legal updates and practical deal guidance for founders, investors and family offices.';
const logo = root+'/images/white-canvas.jpg';
const issuePath = issue => '/clean-slate/'+issue.slug;
const id = value => ({'@id':root+value});
const org = {'@type':'Organization',...id('/#firm'),name:firm,url:root+'/',logo,email:'hello@whitecanvasconsultancy.com',founder:id('/#about')};
const person = {'@type':'Person',...id('/#about'),name:'Dishi Bhomawat',jobTitle:'Founder and Senior Legal Counsel',worksFor:id('/#firm'),image:root+'/images/dishi-bhomawat.jpg',url:root+'/#about',sameAs:['https://www.linkedin.com/in/dishi-bhomawat-5b761a86/'],alumniOf:{'@type':'CollegeOrUniversity',name:'National Law University, Jodhpur'}};
const web = {'@type':'WebSite',...id('/#website'),name:firm,url:root+'/',publisher:id('/#firm'),inLanguage:'en-GB'};
const publication = {'@type':'Periodical',...id('/clean-slate#series'),url:root+'/clean-slate',name:'Clean Slate',description:subtitle,publisher:id('/#firm'),inLanguage:'en-GB'};
const esc = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const dateLabel = i => new Date(i.date).toLocaleString('en-GB',{month:'long',year:'numeric',timeZone:'UTC'});
const locationOf = i => root+issuePath(i);
function metadata(path,title,description,issue=null){
 const url=root+path, home=path==='/', archive=path==='/clean-slate';
 const image=issue?.available ? root+issue.cover : logo;
 const imageAlt=issue?.available ? 'Clean Slate, '+dateLabel(issue)+'. '+issue.headline : firm+' logo';
 const page={'@type':archive?'CollectionPage':'WebPage',...id(path+'#page'),url,name:title,description,inLanguage:'en-GB',isPartOf:id('/#website'),publisher:id('/#firm')};
 const graph=[org,person,web,page];
 if(home){
   page.mainEntity=id('/#firm');
   org.description=description;
   org.hasOfferCatalog={'@type':'OfferCatalog',name:'Core offering',itemListElement:services.map(s=>({'@type':'Offer',itemOffered:{'@type':'Service',name:s.name,description:s.description,provider:id('/#firm'),url:root+'/#services'}}))};
   page.mentions=[id('/#about'),id('/clean-slate#series')];
   graph.push(publication);
 } else {
   const crumbs=[['White Canvas','/'],['Clean Slate','/clean-slate']];
   if(issue)crumbs.push([dateLabel(issue),path]);
   page.breadcrumb=id(path+'#breadcrumbs');
   graph.push(publication,{'@type':'BreadcrumbList',...page.breadcrumb,itemListElement:crumbs.map(([name,part],index)=>({'@type':'ListItem',position:index+1,name,item:root+part}))});
   if(archive) {
     page.mainEntity={'@type':'ItemList',itemListElement:sorted.map((item,i)=>({'@type':'ListItem',position:i+1,name:item.headline,url:locationOf(item)}))};
   } else {
     page.mainEntity=id(path+'#issue');
     graph.push({'@type':'PublicationIssue',...page.mainEntity,name:issue.headline,headline:issue.headline,url,issueNumber:issue.number,description:issue.summary,inLanguage:'en-GB',keywords:issue.topics,temporalCoverage:issue.date.slice(0,7),isPartOf:id('/clean-slate#series'),publisher:id('/#firm'),...(issue.available?{image,encoding:{'@type':'MediaObject',contentUrl:root+issue.pdf,encodingFormat:'application/pdf'}}:{})});
   }
 }
 return `<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<link rel="icon" href="/images/white-canvas.jpg" type="image/jpeg">
<meta property="og:site_name" content="${firm}">
<meta property="og:locale" content="en_GB">
<meta property="og:type" content="${issue?'article':'website'}">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${image}">
<meta property="og:image:alt" content="${esc(imageAlt)}">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${image}">
<meta name="twitter:image:alt" content="${esc(imageAlt)}">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')}</script>`;
}

function renderIssues(latest,slug){
  const shown = latest ? sorted.slice(0,1) : slug ? sorted.filter(i => i.slug === slug) : sorted;
  return shown.map((issue,index) => {
    const link = '/clean-slate/' + issue.slug;
    const month = new Date(issue.date).toLocaleString('en-GB',{month:'long',year:'numeric',timeZone:'UTC'});
    const title = esc(issue.headline);
    const cover = issue.available ? `<img src="${issue.cover}" alt="Clean Slate, issue ${issue.number}, ${month}. ${title}">` : '';
    if (latest) {
      const paper = issue.available ? `<a class="print" href="${link}">
        <svg aria-hidden="true" viewBox="0 0 300 300" fill="none" stroke="currentColor" stroke-width=".65">
          ${Array.from({length:36}, (_,n)=>`<ellipse cx="150" cy="150" rx="146" ry="97" transform="rotate(${5*n} 150 150)"/>`).join('')}
        </svg>
        ${cover}
      </a>` : '';
      return `<article class="lead-issue ${paper ? '' : 'text-only'}">
        ${paper}
        <div class="edition-title">
          <small>Issue ${issue.number} <span aria-hidden="true">/</span> ${month}</small>
          <h3><a href="${link}">${title}</a></h3>
        </div>
        <div class="edition-copy">
          <p>${esc(issue.summary)}</p>
          <div class="edition-actions">
            ${issue.available ? `<a class="read-now" href="${issue.pdf}" target="_blank" rel="noopener">Read edition <span aria-hidden="true">↗</span></a>
              <a class="save-copy" href="${issue.pdf}" download>Download PDF <span aria-hidden="true">↓</span></a>` : '<span class="pending">PDF pending</span>'}
          </div>
        </div>
      </article>`;
    }
    const h = slug ? 'h1' : 'h2';
    return `<article class="issue ${index ? 'earlier' : ''}">${cover}<div>
      <small>Issue ${issue.number} · ${month}</small>
      <${h}>${slug ? title : '<a href="'+link+'">'+title+'</a>'}</${h}>
      <p>${esc(issue.summary)}</p><p class="topics">${issue.topics.map(esc).join(' · ')}</p>
      ${issue.available ? `<a class="under" href="${issue.pdf}" target="_blank" rel="noopener">Read edition</a> <a class="under" href="${issue.pdf}" download>Download PDF</a>` : `<span class="pending">PDF pending</span>`}
      ${slug ? '' : '<a class="under" href="'+link+'">Issue details</a>'}
      </div></article>`;
  }).join('');
}
  // Small engravings sit outside the accessible transaction text.
  const plates = {
    'pre-series-a': `
      <path d="M5 38 36 21 67 38 36 55Z M5 45 36 62 67 45 M5 52 36 69 67 52"/>
      <path d="M19 24 36 15 53 24 36 33Z M19 24V12L36 3 53 12V24 M19 12 36 21 53 12 M36 21V33 M36 38V48 M26 33 17 38 32 46 M46 33 55 38 40 46"/>
      <path d="M24 15V21 M28 17V23 M32 19V25 M40 19V25 M44 17V23 M48 15V21" stroke-width="1"/>`,
    mining: `
      <circle cx="48" cy="20" r="11"/><path d="M3 51 27 15 42 36 51 25 69 51 M10 40 24 31 27 15 32 32 37 29 M27 15 18 39 3 51 M42 36 34 45 M51 25 55 42 62 45 M12 51 27 35 36 43 M21 51 30 40 M43 51 52 36 M3 52H69 M9 57H63 M17 62H55"/>
      <path d="M22 25 13 38 M24 40 15 48 M25 46 23 49 M55 34 60 41 M47 43 41 49 M48 46 46 49 M4 22H16 M8 17H18 M57 16H66" stroke-width="1"/>`,
    'phantom-equity': `
      <path d="M7 9H54V54H7Z M13 15H48V48H13Z M14 55V61H61V16H55 M21 62V68H68V23H62"/>
      <circle cx="30.5" cy="31.5" r="12"/><path d="M30.5 19.5V31.5H42.5 M30.5 31.5 22 40"/>
      <path d="M34 21V28 M37 22V28 M40 25V28 M9 13 11 11 M49 52 52 49 M9 48 13 52 M48 11 52 15" stroke-width="1"/>`,
    restructuring: `
      <circle cx="36" cy="36" r="28"/><ellipse cx="36" cy="36" rx="14" ry="28"/>
      <path d="M36 8V64 M8 36H64 M13 20Q36 30 59 20 M13 52Q36 42 59 52" stroke-width="1"/>
      <path d="M10 43C-14 73 78 29 68 17Q67 14 56 17 M59 12 55 17 61 20"/>
      <circle cx="22" cy="23" r="2.6" fill="currentColor"/><circle cx="50" cy="36" r="2.6" fill="currentColor"/>`,
    safe: `
      <path d="M10 62H62 M15 56H57 M19 50H53 M36 50V26 M36 38C34 24 22 22 10 22Q15 42 36 38Z M36 30C34 13 48 8 62 7Q59 30 36 30Z"/>
      <path d="M36 30 56 12 M36 38 16 26 M43 24 44 16 M48 19 55 18 M24 32 23 28 M29 34 22 35 M27 50Q28 43 36 43T45 50" stroke-width="1"/>`,
    solar: `
      <path d="M5 36H53L67 61H19Z M12 48H60 M17 36 31 61 M29 36 43 61 M41 36 55 61 M8 66H63 M9 44 4 61H14"/>
      <path d="M23 30A13 13 0 0 1 49 30 M17 30H56 M36 4V12 M23 8 27 15 M13 17 20 21 M49 8 45 15 M59 17 52 21 M9 25 16 26 M63 25 56 26"/>
      <path d="M11 40H55 M15 44H57 M17 52H61 M20 56H64" stroke-width=".8"/>`,
    'us-fundraise': `
      <path d="M5 62H67 M9 58V36H25V58 M15 36V30H24 M25 58V22H30V14H34V9H38V14H42V22H47V58 M36 9V3 M47 58V33L62 25V58 M5 67H67"/>
      <path d="M14 41V54 M19 41V54 M30 27V54 M36 20V54 M42 27V54 M52 36V54 M57 33V54 M6 20H19 M11 15H22 M49 13H61 M54 18H66" stroke-width="1.1"/>`,
    seed: `
      <rect x="17" y="17" width="38" height="38" rx="4"/>
      <path d="M22 9V17 M29 5V17 M36 9V17 M43 5V17 M50 9V17 M22 55V63 M29 55V67 M36 55V63 M43 55V67 M50 55V63 M9 22H17 M5 29H17 M9 36H17 M5 43H17 M9 50H17 M55 22H63 M55 29H67 M55 36H63 M55 43H67 M55 50H63"/>
      <path d="M36 49V34Q36 23 49 23Q49 36 36 36 M36 43Q23 43 23 31Q36 31 36 43 M36 36 44 28 M36 43 28 36"/>
      <path d="M20 20H28 M20 20V28 M52 52H44 M52 52V44" stroke-width="1"/>`,
    'fund-exit': `
      <path d="M7 62H65 M12 57H60 M17 52V25A19 19 0 0 1 55 25V29 M55 45V52 M24 52V25A12 12 0 0 1 48 25V29 M48 45V52"/>
      <path d="M5 37H66 M57 28 66 37 57 46"/>
      <path d="M17 25H24 M19 16 25 19 M26 9 30 15 M36 6V13 M46 9 42 15 M53 16 47 19 M48 25H55 M14 52H27 M45 52H58 M20.5 29V34 M20.5 41V49 M51.5 46V49" stroke-width="1.1"/>`,
    offshore: `
      <path d="M7 49 36 6 65 49Z M36 6 25 49 45 40Z M36 6 45 40 65 49 M7 49 28 36 M25 49 45 40 M13 54H59L53 61H20Z"/>
      <path d="M4 65Q10 61 16 65T28 65T40 65T52 65T64 65H68 M41 19 48 37 58 43 M32 18 24 36 15 43 M36 19 31 42 M37 25 35 40" stroke-width="1.15"/>`,
    minerals: `
      <path d="M36 66 14 58 4 33 8 19 21 26 28 42 M24 31 24 15 37 3 49 17 46 40 M44 46 55 27 68 23 68 38 54 58 36 66Z"/>
      <path d="M24 15 36 23 49 17 M36 23 36 66 M37 3 36 23 M8 19 15 35 4 33 M15 35 21 26 M15 35 26 62 M68 23 58 39 55 27 M58 39 68 38 M58 39 46 61 M28 42 36 66 44 46"/>
      <path d="M29 23 30 39 M32 26 33 47 M11 38 17 54 M62 42 54 53 M42 26 39 48" stroke-width="1"/>`
  };
  function illustration(id) {
    return `<svg aria-hidden="true" focusable="false" viewBox="0 0 72 72" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">${plates[id] || plates.restructuring}</svg>`;
  }
  const records = matters.filter(m => m.visible);
  const ticker = records.filter(m => m.tickerPosition).sort((a,b)=>a.tickerPosition-b.tickerPosition).map(m =>
    `<div class="matter">${illustration(m.id)}<div><strong>${esc(m.headline)}</strong><span>${esc(m.description)}</span><small>${m.attribution.startsWith('Prior')?'Prior firm':'White Canvas'}</small></div></div>`
  ).join('');
function contents(issue) {
 if (!issue?.available || !issue.contents?.length) return '';
 return `<section class="inside"><h2>Inside this edition</h2>
 <ol>${issue.contents.map((topic,i)=>`<li><a href="${issue.pdf}#page=${i+1}" target="_blank" rel="noopener"><span>Page ${i+1}</span>${esc(topic)}</a></li>`).join('')}</ol></section>`;
}
const home=fs.readFileSync('index.html','utf8');
const services=Array.from(home.matchAll(/data-service="[^"]+">.*?<h3>(.*?)<\/h3><p>(.*?)<\/p>/g), m=>({name:m[1].replaceAll('&amp;','&'),description:m[2].replaceAll('&amp;','&')}));
if(services.length!==4)throw Error('Check service markup');
const brand=home.match(/<a class="brand".*?<\/a>/)[0].replace('#home','/');
const homepageTitle='White Canvas Consultancy | Corporate & M&A Counsel in India';
const homepageDescription='Dishi Bhomawat advises founders, companies, investors and family offices on India entry, cross-border M&A, private equity, fundraising and corporate governance.';
function insert(source,key,value){
 const pattern=new RegExp('<!-- '+key+' -->[\\s\\S]*?<!-- end '+key+' -->');
 if(!pattern.test(source)) throw Error('Missing '+key+' markers');
 return source.replace(pattern,()=>'<!-- '+key+' -->'+value+'<!-- end '+key+' -->');
}
let output=insert(home,'seo',metadata('/',homepageTitle,homepageDescription));
output=insert(output,'ticker','<div>'+ticker+'</div>');
output=insert(output,'spotlight',renderIssues(true,''));
fs.writeFileSync('index.html',output);
fs.mkdirSync('clean-slate',{recursive:true});
for(const issue of [null,...sorted]){
 if(issue?.available) for(const path of [issue.pdf,issue.cover]) fs.accessSync('.'+path);
 const route=issue?issuePath(issue):'/clean-slate';
 const title=issue ? issue.headline+' | Clean Slate, '+dateLabel(issue) : 'Clean Slate | Indian legal updates from White Canvas Consultancy';
 const label=issue?'Clean Slate · '+dateLabel(issue):'Clean Slate';
 const description=issue?.summary||subtitle;
 fs.writeFileSync(route.slice(1)+'.html',`<!doctype html><html lang="en-GB"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${metadata(route,title,description,issue)}
<link rel="stylesheet" href="/common.css">
${home.includes('editorial.css')?'<link rel="stylesheet" href="/editorial.css">':''}
<script defer src="/site.js"></script></head>
<body class="archive"><header><div class="container nav">${brand}
<nav class="navlinks" id="navigation" aria-label="Primary navigation"><a href="/#about">About Us</a><a href="/#services">Services</a><a href="/#process">How we work</a><a href="/clean-slate">Clean Slate</a><a href="/#contact">Discuss a mandate</a></nav>
<button id="menu" class="menu" aria-controls="navigation" aria-expanded="false" aria-label="Open menu">☰</button></div></header>
<main class="container">${issue?'<a class="under" href="/clean-slate">← View all editions</a>':'<h1>Clean Slate</h1><p>'+subtitle+'</p>'}
<div id="issues" aria-label="${esc(label)}">${renderIssues(false,issue?.slug)}</div>${contents(issue)}
<a class="under" href="/">White Canvas Consultancy</a></main></body></html>\n`);
}
const pages=['/','/clean-slate',...sorted.map(issuePath)];
fs.writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+pages.map(path=>'  <url><loc>'+root+path+'</loc></url>').join('\n')+'\n</urlset>\n');
fs.writeFileSync('robots.txt','User-agent: *\nAllow: /\n\nSitemap: '+root+'/sitemap.xml\n');
fs.writeFileSync('llms.txt',`# White Canvas Consultancy

> ${homepageDescription}

## Firm
- [White Canvas Consultancy](${root}/): Business, legal and transaction advisory.
- [Dishi Bhomawat](${root}/#about): Founder and Senior Legal Counsel.
- [Services](${root}/#services): ${services.map(s=>s.name).join(', ')}.
- [Selected experience](${root}/#experience): Entries labelled Prior firm refer to Dishi Bhomawat’s prior experience. Only entries labelled White Canvas are White Canvas mandates.
- [Contact](${root}/#contact): hello@whitecanvasconsultancy.com

## Clean Slate
- [Archive](${root}/clean-slate): ${subtitle}
${sorted.map(i=>'- ['+dateLabel(i)+' · '+i.headline+']('+locationOf(i)+'): '+i.topics.join(', ')+'.').join('\n')}
`);
