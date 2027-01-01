import {changeType} from './helpers';
import {go,record} from './helpers';
import {selectCategory} from './helpers';
import {logFilters,logActions} from './helpers';
import {test,expect} from '@playwright/test';
import {entryAction} from './helpers';

test('search has a single outline and room for the icon on phone and desktop', async ({page}) => {
  await page.goto('/demo/overview');
  for (const [screen, name] of [['Money Log', 'Search entries'], ['Categories', 'Search categories']]) {
    await go(page, screen);
    const input = page.getByRole('searchbox', {name, exact: true});
    for (const width of [390, 1280]) {
      await page.setViewportSize({width, height: 844});
      await input.press('Home');
      await expect(input).toBeFocused();
      await expect(input).toHaveCSS('border-left-width', '1px');
      await expect(input).toHaveCSS('outline-style', 'solid');
      const field = input.locator('..');
      await expect(field).toHaveCSS('border-left-width', '0px');
      const icon = await field.locator('svg').boundingBox();
      const box = await input.boundingBox();
      const padding = await input.evaluate(el => parseFloat(getComputedStyle(el).paddingLeft));
      expect(box!.x + padding - icon!.x - icon!.width).toBeGreaterThanOrEqual(8);
    }
  }
});

test('bulk expenses validate, remove, save once, recalculate and survive reload',async({page})=>{
 await page.goto('/demo/overview');
 await go(page,'Money Log');await logActions(page);await page.getByRole('button',{name:'Add multiple expenses',exact:true}).click();
 await page.getByRole('button',{name:'Save all expenses',exact:true}).click();await expect(page.getByRole('alert')).toContainText('Nothing has been saved');
 await selectCategory(page,'Expense 1 category','Food → Groceries');await page.getByLabel('Expense 1 amount').fill('2500');
 await page.getByRole('button',{name:'Add another expense',exact:true}).click();await expect(page.getByRole('combobox',{name:'Expense 2 category',exact:true})).toHaveValue('Food → Groceries');await page.getByLabel('Expense 2 amount').fill('1200');await selectCategory(page,'Expense 2 category','Transport → Petrol');
 await page.getByRole('button',{name:'Add another expense',exact:true}).click();await page.getByRole('button',{name:'Remove expense 3',exact:true}).click();
 await expect(page.locator('.batch-save-bar')).toContainText('PKR 3,700.00');
 await page.getByRole('button',{name:'Cancel',exact:true}).click();await page.getByRole('button',{name:'Keep editing',exact:true}).click();await expect(page.getByLabel('Expense 1 amount')).toHaveValue('2500');
 await page.getByRole('button',{name:'Save all expenses',exact:true}).dblclick();await expect(page.getByRole('dialog')).toHaveCount(0);
 await go(page,'Money Log');await expect(page.getByRole('row').filter({hasText:'PKR 2,500.00'})).toHaveCount(1);await expect(page.getByRole('row').filter({hasText:'PKR 1,200.00'})).toHaveCount(1);
 await page.reload();await go(page,'Money Log');await expect(page.getByRole('row').filter({hasText:'PKR 2,500.00'})).toHaveCount(1);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('category search and compact dialogs preserve linked history',async({page})=>{
 // The demo grocery purchase is on the 2nd and future entries are excluded.
 await page.clock.setFixedTime(new Date('2026-10-17T12:00:00Z'));
 await page.goto('/demo/overview');await go(page,'Categories');await page.getByLabel('Search categories').fill('Groceries');await expect(page.locator('.compact-category-family')).toHaveCount(1);
 await page.getByRole('button',{name:'Edit Groceries in Food',exact:true}).click();await expect(page.getByLabel('Subcategory name')).toHaveValue('Groceries');await page.getByLabel('Subcategory name').fill('Weekly groceries');await page.getByRole('button',{name:'Save subcategory',exact:true}).click();await expect(page.getByText('Weekly groceries',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Archive Weekly groceries in Food',exact:true}).click();await expect(page.getByRole('dialog')).toContainText('past entries keep their detail');await page.getByRole('button',{name:'Archive subcategory',exact:true}).click();
 await go(page,'Money Log');await page.getByLabel('Search entries').fill('Weekly groceries');await expect(page.getByRole('row').filter({hasText:'Weekly groceries'}).first()).toContainText('archived');await entryAction(page,/^Edit entry Food/);await expect(page.getByLabel('Category',{exact:true})).toHaveValue(/archived/);
});

test('phone login starts with sign-in fields and keeps its submit above the fold',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/login');
 const email=await page.getByLabel('Email address').boundingBox(),signIn=await page.getByRole('button',{name:'Sign in',exact:true}).boundingBox();expect(email?.y).toBeLessThan(400);expect(signIn!.y+signIn!.height).toBeLessThan(700);
 await expect(page.locator('.login-preview')).toBeHidden();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 const firstInput=await page.locator('main input').first().getAttribute('type');expect(firstInput).toBe('email');
});


test('fixed payment dropdown and income chart keep record scopes consistent',async({page})=>{
 await page.goto('/demo/overview');
 await record(page,'expense');await page.getByRole('dialog').getByText('More details',{exact:true}).click();await expect(page.getByLabel('Payment type (optional)').locator('option')).toHaveText(['Not specified','Cash','Credit Card','Debit Card','Bank Account','Others']);await page.getByLabel('Payment type (optional)').selectOption('Others');await expect(page.getByText('Custom payment name (optional)',{exact:true})).toHaveCount(0);
 await page.getByLabel('Amount',{exact:true}).fill('2500');await selectCategory(page,'Category','Food → Groceries');await page.getByRole('button',{name:/^Save (?:expense|income|savings|investment|withdrawal)$/,exact:true}).click();await go(page,'Money Log');await logFilters(page);await page.getByLabel('Filter payment type').selectOption('Others');await expect(page.getByRole('row').filter({hasText:'Others'})).toHaveCount(1);
 await go(page,'Overview');await page.getByRole('region',{name:'Spending by category'}).getByRole('button',{name:'Income',exact:true}).click();await page.locator('.workspace-category-bar').filter({hasText:'Salary'}).click();await expect(page.getByLabel('Filter entry type')).toHaveValue('income');await expect(page.getByLabel('Filter payment type')).toHaveValue('all');
 await record(page,'expense');await changeType(page,'Income');for(const name of ['Salary','Business','Freelance','Gifts','Rental income','Investment returns','Other income']){await page.getByRole('combobox',{name:'Income category',exact:true}).fill(name);await expect(page.getByRole('option',{name,exact:true})).toBeVisible()};
});
