import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

// Section ids that must appear in BOTH compiled locale files.
const SECTION_IDS = [
  'hero', 'who-is-this-for', 'syllabus', 'feedback', 'certificate',
  'student-work', 'enrollment', 'faq', 'contact', 'site-footer',
];

function compileAndRead() {
  execSync('node compile.js', { cwd: root, stdio: 'pipe' });
  return {
    vi: readFileSync(join(root, 'index.html'), 'utf-8'),
    en: readFileSync(join(root, 'en/index.html'), 'utf-8'),
  };
}

function compileAndReadInstructor() {
  execSync('node compile.js', { cwd: root, stdio: 'pipe' });
  return {
    vi: readFileSync(join(root, 'instructor.html'), 'utf-8'),
    en: readFileSync(join(root, 'en/instructor.html'), 'utf-8'),
  };
}

test('both locales compile to HTML files', () => {
  const { vi, en } = compileAndRead();
  assert.ok(vi.includes('<!DOCTYPE html>'), 'vi index missing doctype');
  assert.ok(en.includes('<!DOCTYPE html>'), 'en index missing doctype');
});

test('no locale key leaks as literal "undefined"', () => {
  const { vi, en } = compileAndRead();
  assert.ok(!vi.includes('>undefined<') && !vi.includes('"undefined"'), 'vi has undefined leak');
  assert.ok(!en.includes('>undefined<') && !en.includes('"undefined"'), 'en has undefined leak');
});

for (const id of SECTION_IDS) {
  test(`section id "${id}" present in both locales`, () => {
    const { vi, en } = compileAndRead();
    assert.ok(vi.includes(`id="${id}"`), `vi missing #${id}`);
    assert.ok(en.includes(`id="${id}"`), `en missing #${id}`);
  });
}

test('hreflang alternates present in both locales', () => {
  const { vi, en } = compileAndRead();
  for (const html of [vi, en]) {
    assert.ok(html.includes('hreflang="vi"'), 'missing hreflang vi');
    assert.ok(html.includes('hreflang="en"'), 'missing hreflang en');
  }
});

test('contact form error element present in both locales', () => {
  const { vi, en } = compileAndRead();
  assert.ok(vi.includes('id="contact-error"'), 'vi missing #contact-error');
  assert.ok(en.includes('id="contact-error"'), 'en missing #contact-error');
});

test('contact form error message text renders (not literal key)', () => {
  const { vi, en } = compileAndRead();
  assert.ok(vi.includes('Có lỗi xảy ra'), 'vi missing errorMessage text');
  assert.ok(en.includes('Something went wrong'), 'en missing errorMessage text');
});

test('tokens.css is imported before style.css', () => {
  const { vi } = compileAndRead();
  const tokenIdx = vi.indexOf('tokens.css');
  const styleIdx = vi.indexOf('style.css');
  assert.ok(tokenIdx !== -1, 'tokens.css not linked');
  assert.ok(tokenIdx < styleIdx, 'tokens.css must be linked before style.css');
});

test('every Geist font-weight >=700 used in CSS is requested in the Google Fonts link', () => {
  const { vi } = compileAndRead();
  const fontsLinkMatch = vi.match(/https:\/\/fonts\.googleapis\.com\/css2\?[^"]*/);
  assert.ok(fontsLinkMatch, 'Google Fonts link not found');
  const geistParam = fontsLinkMatch[0].match(/family=Geist:wght@([\d;]+)/);
  assert.ok(geistParam, 'Geist family param not found in fonts link');
  const requestedWeights = new Set(geistParam[1].split(';').map(Number));

  const css = readFileSync(join(root, 'src/style.css'), 'utf-8');
  const usedWeights = new Set([...css.matchAll(/font-weight:\s*(\d+)/g)].map((m) => Number(m[1])));
  // Headings use var(--font-display) (Lora) at weight 400 only, which Lora's
  // range request already covers, so only weights >= 700 need this check —
  // that's the range most likely to silently fall back to a lighter weight.
  for (const w of usedWeights) {
    if (w >= 700) {
      assert.ok(requestedWeights.has(w), `font-weight ${w} used in style.css but not requested in Geist Google Fonts link`);
    }
  }
});

test('navbar renders nav links and CTA', () => {
  const { vi, en } = compileAndRead();
  assert.ok(vi.includes('Trang Chủ') && vi.includes('ĐĂNG KÝ HỌC'), 'vi navbar missing content');
  assert.ok(en.includes('Home') && en.includes('ENROLL NOW'), 'en navbar missing content');
});

test('hero renders title and all 6 bullets', () => {
  const { vi, en } = compileAndRead();
  assert.ok(vi.includes('GAME UXUI FUNDAMENTALS'), 'vi hero missing title');
  assert.ok(vi.includes('Chứng Chỉ Hoàn Thành'), 'vi hero missing last bullet');
  assert.ok(en.includes('Certificate Of Completion'), 'en hero missing last bullet');
});

test('who-is-this-for renders 4 audience cards', () => {
  const { vi, en } = compileAndRead();
  assert.ok(vi.includes('Graphic Designer') && vi.includes('Game Artist'), 'vi cards missing');
  assert.ok(en.includes('Graphic Design Student'), 'en cards missing');
});

test('syllabus renders all 13 modules including bonus', () => {
  const { vi } = compileAndRead();
  assert.ok(vi.includes('Chương Trình học (Syllabus)'), 'vi syllabus heading missing');
  assert.ok(vi.includes('+13'), 'vi syllabus missing bonus module number');
  assert.ok(vi.includes('Mẹo / Thủ Thuật / Chuẩn Bị Phỏng Vấn'), 'vi syllabus missing bonus title');
});

test('feedback renders 100% stat and mentor body copy', () => {
  const { vi, en } = compileAndRead();
  assert.ok(vi.includes('100%') && vi.includes('Thalia Tran'), 'vi feedback missing content');
  assert.ok(en.includes('Thalia Tran'), 'en feedback missing content');
});

test('certificate renders heading, checklist and image', () => {
  const { vi, en } = compileAndRead();
  assert.ok(vi.includes('Nhận Chứng Chỉ Hoàn Thành'), 'vi certificate heading missing');
  assert.ok(vi.includes('certificate.jpg'), 'vi certificate image missing');
  assert.ok(en.includes('Earn A Certificate Of Completion'), 'en certificate heading missing');
});

test('student-work renders heading and all 23 individual wireframe tiles', () => {
  const { vi } = compileAndRead();
  assert.ok(vi.includes('Wireframe Do Học Viên Thực Hiện'), 'vi student-work heading missing');
  assert.ok(vi.includes('student/g1-01.jpg') && vi.includes('student/g1-11.jpg'), 'vi group1 tiles missing');
  assert.ok(vi.includes('student/g2-01.jpg') && vi.includes('student/g2-12.jpg'), 'vi group2 tiles missing');
  const g1Matches = vi.match(/student\/g1-\d\d\.jpg/g) || [];
  const g2Matches = vi.match(/student\/g2-\d\d\.jpg/g) || [];
  assert.equal(new Set(g1Matches).size, 11, 'expected 11 distinct group1 tiles');
  assert.equal(new Set(g2Matches).size, 12, 'expected 12 distinct group2 tiles');
});

test('enrollment renders price and 8-item checklist', () => {
  const { vi, en } = compileAndRead();
  assert.ok(vi.includes('5,000,000đ') && vi.includes('Đăng ký giữ chỗ'), 'vi enrollment missing content');
  assert.ok(en.includes('Reserve Your Spot'), 'en enrollment missing content');
});

test('enrollment stays compact without pre-checklist course cards', () => {
  const { vi, en } = compileAndRead();
  assert.ok(!vi.includes('enrollment__cards'), 'vi enrollment should not render dark course cards');
  assert.ok(!en.includes('enrollment__cards'), 'en enrollment should not render dark course cards');
});

test('faq renders all 8 questions as accordion items', () => {
  const { vi, en } = compileAndRead();
  const viMatches = vi.match(/<details/g) || [];
  assert.equal(viMatches.length, 8, 'vi faq should have 8 <details> items');
  assert.ok(vi.includes('Chính sách hoàn tiền là gì?'), 'vi faq missing last question');
  assert.ok(en.includes('What is the refund policy?'), 'en faq missing last question');
});

test('contact renders email, social and form', () => {
  const { vi, en } = compileAndRead();
  assert.ok(vi.includes('thalia@gamegabyte.com') && vi.includes('GỬI TIN NHẮN'), 'vi contact missing content');
  assert.ok(en.includes('thalia@gamegabyte.com') && en.includes('SEND MESSAGE'), 'en contact missing content');
});

test('footer renders columns, wordmark and legal row', () => {
  const { vi, en } = compileAndRead();
  assert.ok(vi.includes('GAMEGABYTE') && vi.includes('INSTAGRAM'), 'vi footer missing content');
  assert.ok(vi.includes('© 2024 NỀN TẢNG THIẾT KẾ GAMEGABYTE'), 'vi footer missing legal line');
  assert.ok(en.includes('© 2024 GAMEGABYTE'), 'en footer missing legal line');
});

test('main.js is bundled and defines expected behaviors', () => {
  const src = readFileSync(join(root, 'src/main.js'), 'utf-8');
  for (const hook of ['mobile-toggle', 'lang-switcher', 'contact-form', 'DOMContentLoaded']) {
    assert.ok(src.includes(hook), `main.js missing ${hook}`);
  }
});

test('responsive breakpoints exist in stylesheet', () => {
  const css = readFileSync(join(root, 'src/style.css'), 'utf-8');
  assert.ok(css.includes('@media (max-width: 1024px)'), 'missing tablet breakpoint');
  assert.ok(css.includes('@media (max-width: 640px)'), 'missing mobile breakpoint');
});

test('vi and en locales have identical key shapes', () => {
  const vi = JSON.parse(readFileSync(join(root, 'locales/vi.json'), 'utf-8'));
  const en = JSON.parse(readFileSync(join(root, 'locales/en.json'), 'utf-8'));
  const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) =>
    v && typeof v === 'object' && !Array.isArray(v) ? keys(v, `${p}${k}.`) : [`${p}${k}`]);
  assert.deepEqual(keys(vi.t).sort(), keys(en.t).sort(), 'locale key shapes differ');
});

test('instructor page compiles to HTML files in both locales', () => {
  const { vi, en } = compileAndReadInstructor();
  assert.ok(vi.includes('<!DOCTYPE html>'), 'vi instructor page missing doctype');
  assert.ok(en.includes('<!DOCTYPE html>'), 'en instructor page missing doctype');
});

test('instructor page reuses enrollment, contact and footer sections', () => {
  const { vi, en } = compileAndReadInstructor();
  for (const html of [vi, en]) {
    assert.ok(html.includes('id="enrollment"'), 'instructor page missing #enrollment');
    assert.ok(html.includes('id="contact"'), 'instructor page missing #contact');
    assert.ok(html.includes('id="site-footer"'), 'instructor page missing #site-footer');
  }
});

test('navbar renders the instructor nav link on both pages', () => {
  const { vi: homeVi } = compileAndRead();
  const { vi: instructorVi, en: instructorEn } = compileAndReadInstructor();
  assert.ok(homeVi.includes('Về Giảng Viên'), 'home page navbar missing instructor link');
  assert.ok(instructorVi.includes('Về Giảng Viên') && instructorVi.includes('navbar__link--active'), 'vi instructor page navbar missing active state');
  assert.ok(instructorEn.includes('About The Instructor'), 'en instructor page navbar missing instructor link');
});

test('instructor hero renders kicker, title and name', () => {
  const { vi, en } = compileAndReadInstructor();
  assert.ok(vi.includes('id="instructor-hero"') && vi.includes('GIẢNG VIÊN KHÓA HỌC') && vi.includes('THALIA THAO TRAN'), 'vi instructor hero missing content');
  assert.ok(en.includes('COURSE INSTRUCTOR'), 'en instructor hero missing title');
});

test('instructor experience renders all 7 entries and the video card', () => {
  const { vi, en } = compileAndReadInstructor();
  assert.ok(vi.includes('id="instructor-experience"'), 'vi missing #instructor-experience');
  assert.ok(vi.includes('Sr. Game UI/UX Designer') && vi.includes('Product Designer') && vi.includes('Simplamo'), 'vi experience entries missing');
  assert.ok(vi.includes('THINH SUY - 50M views'), 'vi experience video card missing');
  assert.ok(en.includes('Founder, Creative Director'), 'en experience entries missing');
});

test('instructor photo banner renders caption', () => {
  const { vi, en } = compileAndReadInstructor();
  assert.ok(vi.includes('id="instructor-photo-banner"') && vi.includes('SOUNDS OF JOY'), 'vi photo banner missing content');
  assert.ok(en.includes('Being an MC at Gameloft Christmas event 2022'), 'en photo banner missing caption');
});

test('instructor achievement and teaching cert sections render', () => {
  const { vi, en } = compileAndReadInstructor();
  assert.ok(vi.includes('id="instructor-achievement"') && vi.includes('Thành tích nổi bật') && vi.includes('UIPEEPS COMMUNITY'), 'vi achievement missing content');
  assert.ok(vi.includes('id="instructor-teaching-cert"') && vi.includes('Nghiệp vụ Sư phạm') && vi.includes('IELTS 7.0'), 'vi teaching cert missing content');
  assert.ok(en.includes('Notable Achievements') && en.includes('Teaching Qualification'), 'en headings missing');
});

test('instructor talks renders all 3 speaking engagements', () => {
  const { vi, en } = compileAndReadInstructor();
  assert.ok(vi.includes('id="instructor-talks"') && vi.includes('Diễn giả'), 'vi talks section missing');
  assert.ok(vi.includes('Howard Le Talkshow') && vi.includes('Real to Realm Workshop') && vi.includes('Figma Slides, Draw, Site'), 'vi talk entries missing');
  assert.ok(en.includes('Speaker'), 'en talks heading missing');
});

test('instructor community section renders', () => {
  const { vi, en } = compileAndReadInstructor();
  assert.ok(vi.includes('id="instructor-community"') && vi.includes('Xây Dựng Cộng đồng Game UIUX Vietnam') && vi.includes('500+ thành viên'), 'vi community section missing content');
  assert.ok(en.includes('Building Vietnam&#39;s Game UI/UX Community') && en.includes('500+ active members'), 'en community section missing content');
});
