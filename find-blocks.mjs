import fs from 'fs';

const file = 'src/pages/ManagePage.tsx';
let content = fs.readFileSync(file, 'utf-8');

// ── Helper: find the JSX block starting at `openIdx`
// It counts { ... } and ( ... ) pairs in JSX context, returning end index after block closes.
function findBlockEnd(src, openIdx) {
  // We'll scan from the '{' or '(' that opens the conditional
  // The pattern is: {activeTab === 'xx' && (<jsx />)}
  // We need index of the LAST closing ')}'
  let depth = 0;
  let i = openIdx;
  while (i < src.length) {
    if (src[i] === '(' || src[i] === '{') depth++;
    else if (src[i] === ')' || src[i] === '}') {
      depth--;
      if (depth === 0) return i + 1;
    }
    i++;
  }
  return -1;
}

// Tabs to extract with their markers
const tabs = [
  { id: 'rooms',     start: `{activeTab === 'rooms' && (` },
  { id: 'tenants',   start: `{activeTab === 'tenants' && (` },
  { id: 'invoices',  start: `{activeTab === 'invoices' && (` },
  { id: 'listings',  start: `{activeTab === 'listings' && (` },
  { id: 'contracts', start: `{activeTab === 'contracts' && (` },
  { id: 'support',   start: `{activeTab === 'support' && (` },
  { id: 'messages',  start: `{activeTab === 'messages' && (` },
];

for (const tab of tabs) {
  const idx = content.indexOf(tab.start);
  if (idx === -1) { console.log(`❌ Not found: ${tab.id}`); continue; }
  const end = findBlockEnd(content, idx);
  if (end === -1) { console.log(`❌ Could not find end: ${tab.id}`); continue; }
  const block = content.slice(idx, end);
  console.log(`✅ ${tab.id}: chars ${idx}–${end} (${block.length} chars)`);
}

// Account tab uses (() => {...})() so different pattern
const accountIdx = content.indexOf(`{activeTab === 'account' && (() => {`);
const nonMatchIdx = content.indexOf(`{activeTab !== 'overview'`);
console.log(`account: ${accountIdx}–${nonMatchIdx}`);
