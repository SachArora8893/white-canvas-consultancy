// Run node generate.cjs after updating content.js. No build dependency on Vercel.
const fs = require('node:fs');
const issues = require('node:vm').runInNewContext(fs.readFileSync('content.js','utf8')+'; editions');
const home = fs.readFileSync('index.html','utf8');
const brand = home.match(/<a class="brand".*?<\/a>/)[0].replace('#home','/');
const subtitle = 'Indian legal updates and practical deal guidance for founders, investors and family offices.';
fs.mkdirSync('clean-slate',{recursive:true});
for(const issue of [null,...issues]){
  if(issue?.available) for(const path of [issue.pdf,issue.cover]) fs.accessSync('.'+path);
  const title = issue ? issue.headline+' | Clean Slate' : 'Clean Slate';
  const name = 'clean-slate'+(issue?'/'+issue.slug:'')+'.html';
  fs.writeFileSync(name,`<!doctype html><html lang="en-GB"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} | White Canvas Consultancy</title>
<meta name="description" content="${(issue?.summary||subtitle).replaceAll('"','&quot;')}">
<link rel="stylesheet" href="/common.css">
${home.includes('editorial.css')?'<link rel="stylesheet" href="/editorial.css">':''}
<script defer src="/content.js"></script><script defer src="/site.js"></script></head>
<body class="archive"><header><div class="container nav">${brand}
<nav class="navlinks" id="navigation" aria-label="Primary navigation"><a href="/#services">Services</a><a href="/#about">About Us</a><a href="/#process">How we work</a><a href="/clean-slate">Clean Slate</a><a href="/#contact">Discuss a mandate</a></nav>
<button id="menu" class="menu" aria-controls="navigation" aria-expanded="false" aria-label="Open menu">☰</button></div></header>
<main class="container">${issue?'<a class="under" href="/clean-slate">← View all editions</a>':'<h1>Clean Slate</h1><p>'+subtitle+'</p>'}
<div id="issues" data-slug="${issue?.slug||''}"></div><a class="under" href="/">White Canvas Consultancy</a></main></body></html>`);
}
