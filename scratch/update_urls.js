const fs = require('fs');
const path = require('path');

const srcDirs = [
  path.join(__dirname, '../client/src/pages'),
  path.join(__dirname, '../client/src/components')
];

const walk = (dir, callback) => {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walk(dirPath, callback) : callback(dirPath);
  });
};

const importStatement = `import { getMediaUrl } from '../utils/media.js';\n`;
const importStatementDeep = `import { getMediaUrl } from '../../utils/media.js';\n`;

const processFile = (filePath) => {
  if (!filePath.endsWith('.jsx')) return;
  
  let content = fs.readFileSync(filePath, 'utf-8');
  let originalContent = content;

  // Replace src={user?.avatar ? `/uploads/${user.avatar}` : undefined}
  // We can just replace `/uploads/${...}` with getMediaUrl(...)
  
  // Pattern 1: `/uploads/${obj.field}` -> getMediaUrl(obj.field)
  // Pattern 2: `/uploads/${obj}` -> getMediaUrl(obj)
  content = content.replace(/`\/uploads\/\$\{([^}]+)\}`/g, 'getMediaUrl($1)');
  
  if (content !== originalContent) {
    // Determine relative path depth
    const depth = filePath.split(path.sep).length - path.join(__dirname, '../client/src').split(path.sep).length;
    let imp = '';
    if (depth === 2) imp = importStatement; // e.g. pages/ScrollPage.jsx
    else if (depth === 3) imp = importStatementDeep; // e.g. pages/tabs/HomeTab.jsx
    
    // Add import after the last import
    if (!content.includes('getMediaUrl')) {
      const importMatches = [...content.matchAll(/^import.*from.*;$/gm)];
      if (importMatches.length > 0) {
        const lastImportIndex = importMatches[importMatches.length - 1].index + importMatches[importMatches.length - 1][0].length;
        content = content.slice(0, lastImportIndex) + '\n' + imp + content.slice(lastImportIndex);
      } else {
        content = imp + '\n' + content;
      }
    }
    
    fs.writeFileSync(filePath, content, 'utf-8');
    console.log('Updated', filePath);
  }
};

srcDirs.forEach(dir => {
  if (fs.existsSync(dir)) walk(dir, processFile);
});
