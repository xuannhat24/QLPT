import fs from 'fs';

// RoomsTab: strip the {activeTab === 'rooms' && ( ... )} wrapper
function stripActiveTabWrapper(filePath, tabName) {
  let content = fs.readFileSync(filePath, 'utf-8');
  
  const marker = `{activeTab === '${tabName}' && (`;
  const markerIdx = content.indexOf(marker);
  if (markerIdx === -1) { console.log(`No wrapper found in ${filePath}`); return; }
  
  // Find the content inside: skip marker + newline/whitespace
  const innerStart = markerIdx + marker.length;
  
  // Find matching closing )}: we need to strip last )} that closes the conditional
  // The structure is: {activeTab === 'x' && (\n  <JSX />\n)}
  // depth tracking from the { at markerIdx
  let depth = 0, i = markerIdx;
  while (i < content.length) {
    if (content[i] === '(' || content[i] === '{') depth++;
    else if (content[i] === ')' || content[i] === '}') {
      depth--;
      if (depth === 0) break;
    }
    i++;
  }
  const outerEnd = i + 1; // after the final }
  
  // What's inside: skip the `(` after `&&` to get the JSX
  // inner content is between the `(` and the matching `)`
  let parenDepth = 0, j = innerStart;
  // find opening (
  while (j < content.length && content[j] !== '(') j++;
  const parenOpen = j;
  // find matching close paren
  parenDepth = 0;
  let k = parenOpen;
  while (k < content.length) {
    if (content[k] === '(') parenDepth++;
    else if (content[k] === ')') { parenDepth--; if (parenDepth === 0) break; }
    k++;
  }
  const parenClose = k; // index of )
  
  // Extract just the inner JSX (between the ( and ))
  const innerJSX = content.slice(parenOpen + 1, parenClose).trim();
  
  // Replace the full wrapper block with just the inner JSX
  const before = content.slice(0, markerIdx);
  const after = content.slice(outerEnd);
  content = before + innerJSX + after;
  
  fs.writeFileSync(filePath, content);
  console.log(`✅ Stripped activeTab wrapper from ${filePath}`);
}

stripActiveTabWrapper('src/components/manage/RoomsTab.tsx', 'rooms');
stripActiveTabWrapper('src/components/manage/TenantsTab.tsx', 'tenants');

console.log('Done! Run npm run lint to verify.');
