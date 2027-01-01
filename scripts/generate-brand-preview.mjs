import {readFile,writeFile} from 'node:fs/promises';

const mark=(await readFile(new URL('../public/favicon.svg',import.meta.url),'utf8'))
  .replace(/<svg[^>]*>|<\/svg>/g,'').trim();
const identity=`<g transform="translate(64 54) scale(1.5)">${mark}</g>
  <text x="154" y="105" font-size="56" font-weight="700" letter-spacing="-2" fill="#f1f6f2">PaisaTrace</text>`;
const personal={name:'Personal Finance',left:['Income recorded','PKR 180,000'],right:['Spent this month','PKR 81,760']};
const shared={name:'Shared Expenses',left:['Others owe you','PKR 8,000'],right:['You owe','PKR 1,200']};

function workspaceCard({name,left,right},x,width) {
  const second=x+width/2;
  return `<rect x="${x}" y="300" width="${width}" height="222" rx="22" fill="#f6f8f5"/>
    <text x="${x+24}" y="354" fill="#19382b" font-size="32" font-weight="700">${name}</text>
    <path d="M${x+24} 377h${width-48}" stroke="#c5d7c6" stroke-width="2"/>
    <text x="${x+24}" y="419" fill="#526c5b" font-size="21">${left[0]}</text>
    <text x="${second+12}" y="419" fill="#526c5b" font-size="21">${right[0]}</text>
    <text x="${x+24}" y="469" fill="#19382b" font-size="29" font-weight="700">${left[1]}</text>
    <text x="${second+12}" y="469" fill="#19382b" font-size="29" font-weight="700">${right[1]}</text>`;
}
const cards=[
  ['social-card','Personal money. Shared costs.',workspaceCard(personal,64,524)+workspaceCard(shared,612,524)],
  ['social-personal-finance','Track expenses and plan your budget',workspaceCard(personal,64,1072)],
  ['social-shared-expenses','Split costs and track repayments',workspaceCard(shared,64,1072)],
];
for (const [name,title,preview] of cards) {
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="#162b24"/>
    <g font-family="Arial, sans-serif">${identity}
      <text x="64" y="237" font-size="54" font-weight="700" letter-spacing="-1" fill="#cdf576">${title}</text>
      ${preview}
      <text x="64" y="578" font-size="22" fill="#d2e0d6">Fictional preview · paisatrace.hirubix.com</text>
    </g>
  </svg>`;
  await writeFile(new URL('../public/'+name+'.svg',import.meta.url),svg+'\n');
}
