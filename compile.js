import fs from 'fs';
import path from 'path';
import ejs from 'ejs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const localesDir = path.join(__dirname, 'locales');
const templatesDir = path.join(__dirname, 'templates');
const outputDirVi = __dirname;
const outputDirEn = path.join(__dirname, 'en');

// Ensure output directories exist
if (!fs.existsSync(outputDirEn)) {
  fs.mkdirSync(outputDirEn, { recursive: true });
}

function compileTemplate(locale) {
  const localePath = path.join(localesDir, `${locale}.json`);
  if (!fs.existsSync(localePath)) {
    console.error(`Locale file not found: ${localePath}`);
    return;
  }

  const localeData = JSON.parse(fs.readFileSync(localePath, 'utf-8'));
  const templatePath = path.join(templatesDir, 'index.html');

  if (!fs.existsSync(templatePath)) {
    console.error(`Template not found: ${templatePath}`);
    return;
  }

  // Render the template passing translations (t), SEO variables, and current locale
  ejs.renderFile(templatePath, {
    t: localeData.t,
    seo: localeData.seo,
    currentLocale: locale
  }, {}, (err, str) => {
    if (err) {
      console.error(`Error rendering ${locale}:`, err);
      process.exit(1);
    }

    const outputPath = locale === 'vi' 
      ? path.join(outputDirVi, 'index.html') 
      : path.join(outputDirEn, 'index.html');

    fs.writeFileSync(outputPath, str, 'utf-8');
    console.log(`Successfully compiled: ${outputPath}`);
  });
}

console.log('Compiling templates...');
compileTemplate('vi');
compileTemplate('en');
