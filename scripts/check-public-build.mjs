import {readFile,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {homeDescription,landingMetadata,socialCards} from './seo-html.mjs';
import {posts,blogPaths,publishedBlogPaths} from './blog.mjs';
import {resources} from './blog-resources.mjs';
const dir=resolve(process.argv[2]||'dist');
const read=path=>readFile(resolve(dir,path),'utf8');
const home=await read('index.html');
const canonical=home.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
assert(canonical?.startsWith('https://'),'A configured public origin is required for release checks');
const origin=new URL(canonical).origin;
assert.equal((home.match(/<h1\b/g)||[]).length,1);
assert(home.includes('Track your money.<br/><em>Split costs with friends.</em>'));
assert(home.includes(homeDescription));
assert(!home.includes('Loading PaisaTrace'));
assert(home.includes('8SimNb7oI6D1mlfI4svzAxFIQzMrrgFuaPt_sHxb4gU'),'Approved Search Console verification remains in initial HTML');
for(const path of ['/signup','/login','/demo/overview','/about','/guide','/privacy','/terms','/blog'])assert(home.includes(`href="${path}"`),`Initial HTML must link ${path}`);
for(const text of ['id="products"','Personal Finance','Shared Expenses','href="/shared/dashboard"','href="/shared-demo/dashboard"','href="/products"'])assert(home.includes(text),'Common homepage introduces both modules: '+text);
const schemas=[...home.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
assert(schemas.some(s=>s['@type']==='WebSite'&&s.url===canonical));
const entryAsset=home.match(/<script[^>]*src="([^"]+)"/)?.[1];
assert(entryAsset,'Homepage entry asset is present');
const entry=await read(entryAsset.slice(1));
assert(!entry.includes('supabase.co'),'Homepage does not eagerly include the account backend');
assert(entry.includes('ProductRoot-')||entry.includes('App-'),'Workspace is a separate dynamic entry');
const privatePaths=['login','signup','forgot-password','auth/callback','products','shared/join',...['shared','shared-demo'].flatMap(area=>['dashboard','groups','friends','activity','settlements','reports','settings'].map(page=>area+'/'+page)),...['app','demo'].flatMap(area=>['overview','money-log','income','money-plan','categories','settings'].map(page=>area+'/'+page)),'app/admin'];
for(const path of privatePaths){
 const page=await read(path+'/index.html');
 assert(page.includes('noindex, follow'),path+' stays out of indexing');
 assert(!page.includes('home-hero'),path+' has no public homepage duplication');
 assert(page.includes(`href="${origin}/${path}"`),path+' canonical stays route-specific');
}
// Every public header and full footer must carry the same monogram + wordmark.
const brand='<span class="brand-wordmark">PaisaTrace</span>';
for(const path of ['index.html','personal-finance/index.html','shared-expenses/index.html','about/index.html','guide/index.html','privacy/index.html','terms/index.html','blog/index.html',...posts.map(post=>'blog/'+post.slug+'/index.html')]){
 const page=await read(path);assert(page.includes('class="brand-lockup"'),path+' includes the shared identity');assert(page.includes(brand),path+' uses the PaisaTrace wordmark');assert(page.includes('class="brand-icon" src="/favicon.svg"'),path+' uses the canonical monogram');
}
for(const [path,workspace] of [['personal-finance','personal'],['shared-expenses','shared']]){const page=await read(path+'/index.html');assert.equal((page.match(/<h1\b/g)||[]).length,1);assert(page.includes('index, follow'));assert(page.includes(`href="${origin}/${path}"`));assert(page.includes('next=%2F'+(workspace==='personal'?'app%2Foverview':'shared%2Fdashboard')));}
const favicon=await read('favicon.svg');
const sitemap=await read('sitemap.xml');
const urls=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
assert.deepEqual(urls,['/','/personal-finance','/shared-expenses','/about','/guide','/privacy','/terms',...publishedBlogPaths].map(p=>origin+p));
assert((await read('robots.txt')).includes(`Sitemap: ${origin}/sitemap.xml`));
for(const path of ['about','guide','privacy','terms']){
 const page=await read(path+'/index.html');assert(page.includes(`href="${origin}/${path}"`));assert.equal((page.match(/<h1\b/g)||[]).length,1);
}
assert((await read('about/index.html')).includes('<title>About PaisaTrace — Personal Finance &amp; Shared Expenses</title>'));
assert((await read('blog/index.html')).includes('<h1>Guides for your money and shared costs</h1>'));
assert(!(await read('guide/index.html')).includes('status,.'));
const readMeta=(html,key)=>html.match(new RegExp('<meta (?:name|property)="'+key+'" content="([^"]+)"'))?.[1];
const assertSharing=(html,image,width,height,alt)=>{
 assert.equal(readMeta(html,'og:image'),origin+image);
 assert.equal(readMeta(html,'twitter:image'),origin+image);
 assert.equal(readMeta(html,'og:image:width'),String(width));
 assert.equal(readMeta(html,'og:image:height'),String(height));
 assert.equal(readMeta(html,'og:image:alt'),alt);
 const title=html.match(/<title>([^<]+)<\/title>/)?.[1];
 const normalize=value=>value?.replace(/&amp;/g,'&');
 assert.equal(normalize(readMeta(html,'og:title')),normalize(title));
 assert.equal(normalize(readMeta(html,'twitter:title')),normalize(title));
 assert.equal(readMeta(html,'og:description'),readMeta(html,'description'));
 assert.equal(readMeta(html,'twitter:description'),readMeta(html,'description'));
};
for(const [workspace,card] of Object.entries(socialCards)){
 const path=workspace==='home'?'index.html':landingMetadata[workspace].path.slice(1)+'/index.html';
 assertSharing(await read(path),card.path,card.width,card.height,card.alt);
 const png=await readFile(resolve(dir,card.path.slice(1)));
 assert.equal(png.readUInt32BE(16),card.width);
 assert.equal(png.readUInt32BE(20),card.height);
 const svg=await read(card.path.slice(1).replace(/\.png$/,'.svg'));
 assert(svg.includes(favicon.replace(/<svg[^>]*>|<\/svg>/g,'').trim()));
}
for(const path of ['about','blog'])assertSharing(await read(path+'/index.html'),socialCards.home.path,1200,630,socialCards.home.alt);
const personalPage=await read('personal-finance/index.html');
const sharedPage=await read('shared-expenses/index.html');
assert(personalPage.includes('<h1>Track expenses and plan your budget</h1>'));
assert(sharedPage.includes('<h1>Split shared expenses and track repayments</h1>'));
assert(sharedPage.includes('Shared Expenses currently supports PKR.'));
assert(sharedPage.includes('href="/blog/how-to-split-bills-with-housemates"'));
for(const slug of ['how-to-track-recurring-bills','monthly-budget-review'])assert(personalPage.includes('href="/blog/'+slug+'"'));

const guide=await read('guide/index.html');
const llms=await read('llms.txt');
assert.equal(await read('llm.txt'),llms,'Both LLM filenames serve the same reference');
for(const url of urls)assert(llms.includes(']('+url+')'),'LLM reference lists canonical sitemap URL '+url);
for(const path of privatePaths.filter(path=>path.startsWith('demo/')||path.startsWith('shared-demo/'))){
 assert(guide.includes(`href="/${path}"`),'Guide links to demo page '+path);
 assert(llms.includes(`](${origin}/${path})`),'LLM reference links to demo page '+path);
}
const guideImages=[...guide.matchAll(/(?:src|srcset)="(\/guide-images\/[^"?]+)\?v=([a-f0-9]+)"/g)];
assert(guideImages.length>0,'Guide contains example images');
for(const match of guideImages){
 const bytes=await readFile(resolve(dir,match[1].slice(1)));
 assert.equal(createHash('sha256').update(bytes).digest('hex').slice(0,match[2].length),match[2],'Guide links to current image bytes: '+match[1]);
}

for(const file of ['guide/index.html','guide.md','llms.txt','llm.txt']){const text=await read(file);for(const route of ['/products','/shared/dashboard','/shared-demo/dashboard'])assert(text.includes(route),file+' documents '+route);assert(text.includes('workspace')&&text.includes('dropdown'),file+' explains the workspace dropdown');}
for(const path of ['about/index.html','privacy/index.html','terms/index.html'])assert((await read(path)).includes('Shared Expenses')||path==='terms/index.html'&&(await read(path)).includes('shared-expense'),'Common public pages describe both modules');
const hosting=JSON.parse(await readFile(new URL('../vercel.json',import.meta.url),'utf8'));
for(const path of ['/personal-finance','/shared-expenses'])assert(hosting.rewrites.some(route=>route.source===path&&route.destination===path+'/index.html'));
for(const area of ['app','demo'])assert(hosting.redirects.some(route=>route.source===`/${area}/reports`&&route.destination===`/${area}/overview`&&route.permanent),'Legacy Reports URL redirects within its workspace');
for(const path of ['index.html','guide/index.html','llms.txt','llm.txt'])assert(!(await read(path)).includes('href="/demo/reports"'),'Public links use Overview');
assert(guide.includes('More insights'),'Guide describes consolidated insights');
for(const area of ['app','demo'])assert(hosting.redirects.some(route=>route.source===`/${area}/accounts`&&route.destination===`/${area}/money-log`&&route.permanent),'Earlier Accounts links lead to Money Log');
assert(!guide.includes('Set up accounts and record transfers'));
for(const path of blogPaths)assert(hosting.rewrites.some(route=>route.source===path&&route.destination===path+'/index.html'),'Public blog route has an explicit hosting rewrite: '+path);
for(const post of posts){
 const html=await read('blog/'+post.slug+'/index.html');
 assert.equal((html.match(/<h1\b/g)||[]).length,1);
 const preview=!post.published||!post.modified;
 assert(html.includes(preview?'noindex, nofollow':'index, follow'));
 assert(!html.includes('AI-assisted'));
 assert(html.includes('href="'+origin+'/blog/'+post.slug+'"'));
 assert.equal(urls.includes(origin+'/blog/'+post.slug),!preview);
 const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
 assert.equal(schema['@graph'][0].author.name,'PaisaTrace');
 assert.equal(schema['@graph'][0].author.url,origin+'/about#editorial');
 assert((await read('about/index.html')).includes('id="editorial"'));
 assert.equal(schema['@graph'][0].dateModified,post.modified??undefined);
 if(post.modified)assert(html.includes(`datetime="${post.modified}"`));
 const visual=resources[post.slug];assert.equal(schema['@graph'][0].image,origin+'/blog-images/'+visual.image);assert(html.includes(`src="/blog-images/${visual.image}"`));const image=await readFile(resolve(dir,'blog-images/'+visual.image));assert.equal(image.readUInt32BE(16),1200);assert.equal(image.readUInt32BE(20),675);
 for(const link of html.matchAll(/href="#([^"]+)"/g))assert(html.includes(`id="${link[1]}"`));
 assert.equal(schema['@graph'][0].datePublished,post.published??undefined);assert.equal(schema['@graph'][0].headline,post.title);
 assert.equal(schema['@graph'][1].itemListElement.at(-1).item,origin+'/blog/'+post.slug);
 assertSharing(html,'/blog-images/'+visual.image,1200,675,visual.alt.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])));
 for(const match of html.matchAll(/href="(\/[^"?#]*)(#[^"]+)?"/g)){
  await stat(resolve(dir,match[1]==='/'?'index.html':match[1].slice(1)+(/\.[a-z]+$/.test(match[1])?'':'/index.html')));
  if(match[1]==='/guide'&&match[2])assert(guide.includes(`id="${match[2].slice(1)}"`),'Article guide anchor exists');
 }
 for(const file of ['llms.txt','llm.txt'])assert((await read(file)).includes(origin+'/blog/'+post.slug));
 assert((await read('blog/index.html')).includes('href="/blog/'+post.slug+'"'));
 if(visual.download)assert((await stat(resolve(dir,'blog-worksheets/'+visual.download))).size>0);
}
// Crawl common public navigation and validate local destinations and section links.
let internalLinksChecked=0;
for(const path of ['index.html','personal-finance/index.html','shared-expenses/index.html','about/index.html','guide/index.html','privacy/index.html','terms/index.html','blog/index.html',...posts.map(post=>'blog/'+post.slug+'/index.html')]){
 const page=await read(path);
 for(const match of page.matchAll(/href="(\/[^"#?]*)(?:\?[^"#]*)?(#[^"]+)?"/g)){
  const destination=match[1]==='/'?'index.html':match[1].slice(1)+(/\.[a-z]+$/.test(match[1])?'':'/index.html');
  await stat(resolve(dir,destination));
  if(match[2]&&destination.endsWith('.html')){
   const target=await read(destination);assert(target.includes('id="'+match[2].slice(1)+'"'),path+' section link resolves: '+match[0]);
  }
  internalLinksChecked++;
 }
}
console.log(JSON.stringify({publicOrigin:origin,publicPages:urls.length,privateShells:privatePaths.length,guideImageSources:guideImages.length,initialHomeBytes:Buffer.byteLength(home),homepageJsBytes:Buffer.byteLength(entry),internalLinksChecked,checks:'passed'}));
