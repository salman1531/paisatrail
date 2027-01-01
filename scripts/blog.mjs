import {brandIdentityHtml} from './brand.mjs';
import {readFile} from 'node:fs/promises';
import {resources,worksheets,resourceHtml} from './blog-resources.mjs';
import {socialCards} from './seo-html.mjs';
export const posts=JSON.parse(await readFile(new URL('../content/blog/posts.json',import.meta.url),'utf8'));
export const blogPaths=['/blog',...posts.map(post=>'/blog/'+post.slug)];
export const publishedBlogPaths=['/blog',...posts.filter(post=>post.published&&post.modified).map(post=>'/blog/'+post.slug)];
const editorialSources = new Set([
 'https://files.consumerfinance.gov/f/documents/cfpb_your-money-your-goals_savings_plan_tool_2018-11_ADA.pdf',
 'https://www.consumerfinance.gov/consumer-tools/educator-tools/your-money-your-goals/toolkit/',
]);
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const headingId=text=>text.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function inline(text) {
 const token=/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*/g;
 let html='',end=0;
 for(const match of text.matchAll(token)) {
  html+=escape(text.slice(end,match.index));
  if(match[3])html+=`<strong>${escape(match[3])}</strong>`;
  else if(match[4])html+=`<em>${escape(match[4])}</em>`;
  else {const url=new URL(match[2]);const internal=url.origin==='https://paisatrace.hirubix.com'&&!url.username&&!url.password;html+=internal||editorialSources.has(match[2])?`<a href="${escape(internal?url.pathname+url.search+url.hash:match[2])}">${escape(match[1])}</a>`:escape(match[0]);}
  end=match.index+match[0].length;
 }
 return html+escape(text.slice(end));
}
// The supplied articles use headings, paragraphs, emphasis, links and simple tables.
// Raw HTML is escaped; editorial metadata is kept outside the article bodies.
export function articleBody(markdown) {
 return markdown.trim().split(/\n\s*\n/).map(block=>{
  if(block.startsWith('# '))return '';
  if(block.startsWith('## '))return `<h2 id="${headingId(block.slice(3))}">${inline(block.slice(3))}</h2>`;
  if(block.split('\n').every(line=>line.startsWith('- ')))return `<ul>${block.split('\n').map(line=>`<li>${inline(line.slice(2))}</li>`).join('')}</ul>`;
  if(block.startsWith('|')) {
   const rows=block.split('\n').map(row=>row.trim().slice(1,-1).split('|').map(cell=>cell.trim()));
   if(rows.length<3||!rows[1].every(cell=>/^:?-+:?$/.test(cell)))throw new Error('Unsupported article table');
   return `<div class="article-table"><table><caption>Fictional example: all amounts in one currency</caption><thead><tr>${rows[0].map(cell=>`<th scope="col">${inline(cell)}</th>`).join('')}</tr></thead><tbody>${rows.slice(2).map(row=>`<tr>${row.map(cell=>`<td>${inline(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  return `<p>${inline(block.replace(/\n/g,' '))}</p>`;
 }).join('');
}
const json=value=>JSON.stringify(value).replace(/</g,'\\u003c');
export async function blogDocuments({origin,draft,stylesheet,nav,footer}) {
 const files=Object.fromEntries(Object.entries(worksheets).map(([name,csv])=>['blog-worksheets/'+name,csv]));
 function document(path,title,description,body,schema,visual,preview=false) {
  const image=visual?'/blog-images/'+visual.image:socialCards.home.path;
  const imageAlt=visual?.alt||socialCards.home.alt;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)}</title><meta name="description" content="${escape(description)}"><meta name="robots" content="${draft||preview?'noindex, nofollow':'index, follow'}"><link rel="canonical" href="${origin+path}"><link rel="stylesheet" href="${stylesheet}"><link rel="icon" href="/favicon.svg"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${origin+path}"><meta property="og:type" content="${path==='/blog'?'website':'article'}"><meta property="og:site_name" content="PaisaTrace"><meta property="og:image" content="${origin+image}"><meta property="og:image:alt" content="${escape(imageAlt)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="${visual?675:630}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escape(title)}"><meta name="twitter:description" content="${escape(description)}"><meta name="twitter:image" content="${origin+image}"><meta name="twitter:image:alt" content="${escape(imageAlt)}"><script type="application/ld+json">${json(schema)}</script></head><body class="blog-page"><main><nav class="blog-nav" aria-label="Public pages"><a class="blog-brand" href="/">${brandIdentityHtml()}</a><div><a href="/blog">Blog</a><a href="/guide">User guide</a><a href="/login">Sign in</a></div></nav>${body}${footer}</main></body></html>`;
 }
 const breadcrumbs=items=>({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:items.map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:origin+path}))});
 const dateLabel=date=>new Date(date).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Karachi'});
 const cards=posts.map(post=>`<article class="blog-card"><p class="blog-date">${post.published?`<time datetime="${post.published}">${dateLabel(post.published)}</time>`: 'Publication pending'}</p><img class="blog-card-image" src="/blog-images/${resources[post.slug].image}" alt="${escape(resources[post.slug].alt)}" width="1200" height="675" loading="lazy" decoding="async"><h2><a href="/blog/${post.slug}">${escape(post.title)}</a></h2><p>${escape(post.excerpt||post.description)}</p><a class="blog-read" href="/blog/${post.slug}">Read the guide <span aria-hidden="true">↗</span></a></article>`).join('');
 files['blog/index.html']=document('/blog','Budgeting & Shared Expense Guides | PaisaTrace','Practical guides to tracking expenses, planning a budget, splitting household bills and keeping track of repayments.',`<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-current="page">Blog</span></nav><header class="blog-hero"><p class="blog-eyebrow">PAISATRACE BLOG</p><h1>Guides for your money and shared costs</h1><p>Track what you spend, plan around payday, and keep household bills and repayments clear.</p></header><section class="blog-grid" aria-label="Money guides">${cards}</section>`,breadcrumbs([['Home','/'],['Blog','/blog']]));
 for(const post of posts) {
  const path='/blog/'+post.slug;const visual=resources[post.slug];
  const preview=!post.published||!post.modified;
  const demoPath=post.workspace==='shared'?'/shared-demo/dashboard':'/demo/overview';
  const markdown=await readFile(new URL('../content/blog/'+post.slug+'.md',import.meta.url),'utf8');
  const schema={'@context':'https://schema.org','@graph':[{'@type':'BlogPosting',headline:post.title,description:post.description,url:origin+path,mainEntityOfPage:origin+path,datePublished:post.published??undefined,dateModified:post.modified??undefined,author:{'@type':'Organization',name:'PaisaTrace',url:origin+'/about#editorial'},inLanguage:'en',image:origin+'/blog-images/'+visual.image,publisher:{'@type':'Organization',name:'PaisaTrace',url:origin+'/'}} ,breadcrumbs([['Home','/'],['Blog','/blog'],[post.title,path]])]};
  const contents=[...markdown.matchAll(/^## (.+)$/gm)].map(match=>`<a href="#${headingId(match[1])}">${escape(match[1])}</a>`).join('')+`<a href="#try-it">${escape(visual.heading)}</a>`;
  const related=posts.filter(other=>other.slug!==post.slug).map(other=>`<li><a href="/blog/${other.slug}">${escape(other.title)}</a></li>`).join('');
  files['blog/'+post.slug+'/index.html']=document(path,post.seoTitle,post.description,`<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a><a href="/blog">Blog</a><span aria-current="page">${escape(post.title)}</span></nav><article class="blog-article"><header><p class="blog-eyebrow">PAISATRACE GUIDE</p><h1>${escape(post.title)}</h1><p class="article-byline">By <a rel="author" href="/about#editorial">PaisaTrace</a></p><p class="blog-date">${post.published?`Published <time datetime="${post.published}">${dateLabel(post.published)}</time>`:'Publication pending'}${post.modified&&post.modified!==post.published?` · Updated <time datetime="${post.modified}">${dateLabel(post.modified)}</time>`:''}</p></header><details class="article-contents"><summary>In this guide</summary><nav aria-label="Article contents">${contents}</nav></details>${articleBody(markdown)}${resourceHtml(post.slug)}</article><aside class="blog-related" aria-labelledby="related-heading"><h2 id="related-heading">Keep exploring</h2><ul>${related}<li><a href="/guide">PaisaTrace user guide</a></li></ul><a class="start" href="${demoPath}">Explore the demo</a><a class="article-signup" href="/signup">Create free account</a></aside>`,schema,visual,preview);
 }
 return files;
}
