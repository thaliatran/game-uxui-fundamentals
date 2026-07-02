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

const PAGES = [
  { template: 'index.html', output: 'index.html', seoKey: 'seo' },
  { template: 'instructor.html', output: 'instructor.html', seoKey: 'seoInstructor' },
];

function compilePage(locale, page) {
  const localePath = path.join(localesDir, `${locale}.json`);
  if (!fs.existsSync(localePath)) {
    console.error(`Locale file not found: ${localePath}`);
    return;
  }

  const localeData = JSON.parse(fs.readFileSync(localePath, 'utf-8'));
  const templatePath = path.join(templatesDir, page.template);

  if (!fs.existsSync(templatePath)) {
    console.error(`Template not found: ${templatePath}`);
    return;
  }

  ejs.renderFile(templatePath, {
    t: localeData.t,
    seo: localeData[page.seoKey],
    currentLocale: locale,
  }, {}, (err, str) => {
    if (err) {
      console.error(`Error rendering ${locale}/${page.output}:`, err);
      process.exit(1);
    }

    const outputPath = locale === 'vi'
      ? path.join(outputDirVi, page.output)
      : path.join(outputDirEn, page.output);

    fs.writeFileSync(outputPath, str, 'utf-8');
    console.log(`Successfully compiled: ${outputPath}`);
  });
}

console.log('Compiling templates...');
for (const locale of ['vi', 'en']) {
  for (const page of PAGES) {
    compilePage(locale, page);
  }
}
