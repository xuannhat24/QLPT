import fs from 'fs';
import path from 'path';

const pagesDir = path.join(process.cwd(), 'src/pages');

const files = fs.readdirSync(pagesDir).filter(f => f.endsWith('.tsx'));

for (const file of files) {
  const filePath = path.join(pagesDir, file);
  let content = fs.readFileSync(filePath, 'utf8');

  // Remove imports
  content = content.replace(/import\s+{\s*Header\s*}\s+from\s+['"]\.\.\/components\/Header['"];?\n?/g, '');
  content = content.replace(/import\s+{\s*Footer\s*}\s+from\s+['"]\.\.\/components\/Footer['"];?\n?/g, '');

  // Remove <Header ... /> tag (including multiline props up to />)
  content = content.replace(/<Header[\s\S]*?\/>\n?/g, '');

  // Remove <Footer />
  content = content.replace(/<Footer\s*\/>\n?/g, '');

  fs.writeFileSync(filePath, content);
}

console.log('Removed Header and Footer from all page components.');
