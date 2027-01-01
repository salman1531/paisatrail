const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const resources={
 'how-to-split-bills-with-housemates':{
  image:'housemate-bill-split.png',
  alt:'Illustrative shared bill: Maya paid 180, Leo 90 and Noor 30. Each person’s share is 100, leaving Maya owed 80.',
  heading:'Worked example: settle a household split',
  intro:'The three fictional housemates divide 300 equally. Each person’s share is 100.',
  headers:['Housemate','Paid','Share','Balance'],
  rows:[['Maya','180','100','Owed 80'],['Leo','90','100','Owes 10'],['Noor','30','100','Owes 70']],
  takeaway:'If Noor repays 40, Noor still owes Maya 30. The household’s spending stays at 300.',
 },
 'how-to-track-recurring-bills':{
  image:'recurring-bill-check.png',
  alt:'Illustrative bill list: internet paid 52, gym paid 30, and a subscription of 10 still unpaid.',
  heading:'Worked example: check bills against payments',
  intro:'Jamie expected 85 to go out. So far, two payments total 82.',
  headers:['Bill','Expected','Recorded payment'],
  rows:[['Internet','45','52 on the 8th'],['Gym','30','30 on the 7th'],['Music','10','Unpaid']],
  takeaway:'The subscription still has an expected payment of 10. The internet bill cost 7 more than expected.',
 },
 'monthly-budget-review':{
  image:'monthly-budget-review.png',
  alt:'Illustrative review: a spending limit of 1,800 less expenses of 1,650 leaves 150 of allowance. Recorded income left after savings is 550.',
  heading:'Worked example: read two different totals',
  intro:'Both totals use Alex’s fictional records and plan for the same period and currency.',
  headers:['Figure','Calculation','Amount'],
  rows:[['Budget remaining','1,800 − 1,650','150'],['Income left (recorded)','2,400 − 1,650 − 200','550']],
  takeaway:'The first figure measures unused spending allowance. The second measures recorded income after outflows. Neither is a bank balance.',
 },
 'how-to-save-for-a-big-purchase':{
  image:'big-purchase-savings-plan.png',
  alt:'Illustrative laptop savings goal: 530 saved toward a target of 1,200, with 670 still needed.',
  heading:'Try it: update your savings plan',
  intro:'Sam has 530 reserved for a fictional laptop purchase after two monthly contributions. All figures use one currency.',
  headers:['Part of Sam’s plan','Amount'],
  rows:[['Laptop target','1,200'],['Starting savings','300'],['First contribution','150'],['Second contribution','80'],['Saved so far','530'],['Still to save','670']],
  takeaway:'Four contributions of 167.50 would reach the original date. At 150 per payday, Sam needs four contributions of 150 and a final one of 70.',
  task:'Add your target and the amounts you’ve actually set aside. Work out what remains and how many paydays it will take.',
  download:'big-purchase-savings-worksheet.csv',
 },
 'how-to-track-daily-expenses':{image:'daily-expense-categories.png',alt:'Three fictional food purchases grouped into groceries of 80 and dining of 60, for a food total of 140.',heading:'Try it: make categories answer a question',intro:'Here is one way to group the fictional week from this guide. All amounts use the same currency.',headers:['Purchase','Category','Amount'],rows:[['Grocery shop','Food → Groceries','80'],['Takeaway','Food → Dining','35'],['Work lunches','Food → Dining','25']],takeaway:'Food totals 140: groceries account for 80 and dining for 60. Review the group that answers your question before adding more categories.',task:'List your next three purchases. Give similar purchases the same category, then total each category.',download:'expense-category-worksheet.csv'},
 'budget-around-payday':{image:'payday-budget-timeline.png',alt:'A fictional monthly cycle runs from payday on the 25th through the 24th, with rent on the 28th and a bill on the 10th.',heading:'Try it: map one pay cycle',intro:'Use a day-25 cycle to put the next payday, bills and everyday purchases in the same view. Dates and payments below are fictional.',headers:['When','What to map','What to check'],rows:[['25th','Income received','Record the amount that arrived'],['28th','Rent due','Include it in the period spending limit'],['10th of next month','A bill due','Keep its due date beside the amount'],['24th','Review the period','Check what is still due before payday']],takeaway:'The next cycle starts on the 25th. A planned payment and its recorded expense are two views of the same commitment, not two separate deductions.',task:'Write down your next pay date and the following one. Place each bill between those boundaries before choosing a spending limit.',download:'payday-planning-worksheet.csv'},
 'budget-with-irregular-income':{image:'expected-versus-received.png',alt:'Fictional expected payments total 2,000, of which 1,200 has been received and 800 is still expected.',heading:'Try it: separate promises from receipts',intro:'Use one row per expected payment. This fictional worksheet uses one currency throughout.',headers:['Payer','Expected','Received','Still expected'],rows:[['Client A','900','600','300'],['Client B','1,100','600','500'],['Total','2,000','1,200','800']],takeaway:'Only the received 1,200 belongs in recorded income. The remaining 800 stays expected. These figures do not establish an account balance.',task:'Add your expected payments and receipts to separate columns. Check the next bill date against money received and your actual account information.',download:'irregular-income-worksheet.csv'}
};
export const worksheets={
 'big-purchase-savings-worksheet.csv':'Purchase,Full cost,Starting savings,Actual contribution date,Actual contribution,Total saved,Still to save,Remaining paydays,Planned amount per payday,Currency\r\n,,,,,,,,,\r\n',
 'expense-category-worksheet.csv':'Date,Purchase,Category,Amount,Currency\r\n,,,,\r\n,,,,\r\n,,,,\r\n',
 'payday-planning-worksheet.csv':'Period start,Period end,Payment,Due date,Planned amount,Recorded amount,Currency\r\n,,,,,,\r\n,,,,,,\r\n,,,,,,\r\n',
 'irregular-income-worksheet.csv':'Payer,Payment due,Expected,Received,Still expected,Currency\r\n,,,,,\r\n,,,,,\r\n,,,,,\r\n'
};
export function resourceHtml(slug){const r=resources[slug];if(!r)throw new Error('Missing article resource');return `<section class="article-resource" aria-labelledby="try-it"><h2 id="try-it">${escape(r.heading)}</h2><p>${escape(r.intro)}</p><figure class="article-visual"><a href="/blog-images/${r.image}"><img src="/blog-images/${r.image}" alt="${escape(r.alt)}" width="1200" height="675" loading="lazy" decoding="async"></a><figcaption>Fictional worked example. Open the image for a larger view; the same details are in the table below.</figcaption></figure><div class="article-table"><table><caption>Worked example</caption><thead><tr>${r.headers.map(h=>`<th scope="col">${escape(h)}</th>`).join('')}</tr></thead><tbody>${r.rows.map(row=>`<tr>${row.map(value=>`<td>${escape(value)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p>${escape(r.takeaway)}</p>${r.task?`<p><strong>Your next step:</strong> ${escape(r.task)}</p>`:''}${r.download?`<a class="worksheet-download" href="/blog-worksheets/${r.download}" download>Download the blank worksheet (CSV)</a><p class="worksheet-help">Fill it in using your own spreadsheet, then record the relevant amounts in Money Log.</p>`:''}</section>`;}
