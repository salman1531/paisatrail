import { expect, test } from '@playwright/test';
import {posts} from '../../scripts/blog.mjs';

test('homepage HTTP response contains the product and crawlable public links before JavaScript',async({request})=>{
 const response=await request.get('/');expect(response.status()).toBe(200);const html=await response.text();
 expect(html).toContain('Track your money.<br/><em>Split costs with friends.</em>');expect(html).toContain('One account with separate personal and shared workspaces.');expect(html).not.toContain('Loading PaisaTrace');
 for(const path of ['/about','/guide','/privacy','/terms','/signup','/demo/overview'])expect(html).toContain(`href="${path}"`);
 expect((html.match(/<h1\b/g)||[]).length).toBe(1);expect(html).toContain('Track expenses and budgets, or split costs with friends.');
 const about=await request.get('/about');expect(await about.text()).toContain('<title>About PaisaTrace — Personal Finance &amp; Shared Expenses</title>');
});

test('private route HTTP shells stay noindex and omit duplicate public landing content',async({request})=>{
 for(const path of ['/login','/auth/callback','/app/settings','/demo/money-log']){const response=await request.get(path);expect(response.status()).toBe(200);const html=await response.text();expect(html).toContain('noindex, follow');expect(html).not.toContain('home-hero');expect(html).toContain('Opening PaisaTrace');}
});

test('blog HTTP responses contain all supplied articles and matching visible structured metadata',async({request})=>{
 const hub=await request.get('/blog');expect(hub.status()).toBe(200);const html=await hub.text();
 for(const post of posts){const slug=post.slug;expect(html).toContain(`href="/blog/${slug}"`);const response=await request.get('/blog/'+slug);expect(response.status()).toBe(200);const article=await response.text();expect(article).not.toContain('AI-assisted');if(post.published)expect(article).toContain(`datetime="${post.published}"`);expect(article).toContain('"@type":"BlogPosting"');expect(article).toContain('rel="author" href="/about#editorial">PaisaTrace');expect(article).toContain('id="try-it"');if(post.modified)expect(article).toContain(`datetime="${post.modified}"`);expect(article).toContain('"@type":"BreadcrumbList"');expect(article).not.toContain('human editorial review required');}
 expect((await request.get('/blog/not-a-paisatrace-article')).status()).toBe(404);
 const sitemap=await (await request.get('/sitemap.xml')).text();
 for(const post of posts){const link='/blog/'+post.slug+'</loc>';if(post.published&&post.modified)expect(sitemap).toContain(link);else expect(sitemap).not.toContain(link);}
});

test('public policy drafts and discovery files work before sign-in', async ({ page, request }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('PaisaTrace — Personal Finance & Shared Expenses');
  await page.getByRole('link', { name: 'Privacy policy', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Privacy policy', exact: true })).toBeVisible();
  const draft = await page.locator('.draft').count() > 0;
  if (draft) await expect(page.locator('.draft')).toContainText('Prelaunch draft');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator('footer').getByRole('link', { name: 'Terms and conditions', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Terms and conditions', exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const llms = await request.get('/llms.txt');
  expect(llms.ok()).toBe(true); expect(await llms.text()).toContain('# PaisaTrace');
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.ok()).toBe(true); expect(await sitemap.text()).toContain('<urlset');
  if (draft) expect(await sitemap.text()).not.toContain('/privacy</loc>');
  else expect(await sitemap.text()).toContain('/privacy</loc>');
  await page.goto('/about'); await expect(page.getByRole('heading', {name: 'Personal money and shared costs, kept separate'})).toBeVisible();
  await page.locator('footer').getByRole('link', {name:'User guide',exact:true}).click();
  await expect(page).toHaveTitle(/PaisaTrace user guide/);
  await expect(page.getByRole('navigation',{name:'Guide contents'})).toBeVisible();
  await page.getByRole('navigation',{name:'Guide contents'}).getByRole('link',{name:/Save toward a named outcome$/}).click();
  await expect(page.getByRole('heading',{name:'Save toward a named outcome',exact:true})).toBeVisible();
  await expect(page.locator('#goals')).toContainText('Goal progress never resets at the month boundary');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  if (!draft) expect(await sitemap.text()).toContain('/guide</loc>');
  const robots = await request.get('/robots.txt');
  expect(await robots.text()).toContain(draft ? 'Disallow: /' : 'Allow: /');
});

test('legacy report HTTP URLs redirect to Overview within the same workspace',async({request})=>{
 for(const area of ['app','demo'])for(const suffix of ['', '/?a11y=1']){
  const response=await request.get(`/${area}/reports${suffix}`,{maxRedirects:0});expect(response.status()).toBe(308);expect(response.headers().location).toBe(`/${area}/overview${suffix.includes('?')?'?a11y=1':''}`);expect(response.headers()['x-robots-tag']).toBe('noindex, follow');
 }
 const guide=await (await request.get('/guide')).text(),llms=await (await request.get('/llms.txt')).text();for(const text of [guide,llms]){expect(text).not.toContain('href="/demo/reports"');expect(text).toContain('More insights');}
});

test('earlier financial Accounts URLs redirect to Money Log without exposing wallet setup',async({request})=>{for(const area of ['app','demo']){const response=await request.get(`/${area}/accounts?a11y=1`,{maxRedirects:0});expect(response.status()).toBe(308);expect(response.headers().location).toBe(`/${area}/money-log?a11y=1`);expect(response.headers()['x-robots-tag']).toBe('noindex, follow');}const guide=await(await request.get('/guide')).text();expect(guide).not.toContain('Set up accounts and record transfers');expect(guide).not.toContain('href="/demo/accounts"');});
