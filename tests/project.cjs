const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const tasks = fs.readdirSync(root).filter(name => /^dz-0[1-7]-.*\.md$/.test(name)).sort();
assert.deepEqual(tasks.map(t => t.slice(3, 5)), ['01', '02', '03', '04', '05', '06', '07']);
for (const task of tasks) {
  assert(read('README.md').includes('(' + task + ')'), task + ' отсутствует в оглавлении');
  assert(read(task).trim().startsWith('# '), task);
}
const interviews = fs.readdirSync(path.join(root, 'interviews'));
assert.equal(interviews.filter(name => /^(live|synthetic)-.*\.md$/.test(name)).length, 6);

let links = 0;
for (const file of fs.readdirSync(root, { recursive: true })) {
  if (file.split(path.sep).some(s => s === '.git' || s === 'node_modules')) continue;
  if (!file.endsWith('.md')) continue;
  for (const match of read(file).matchAll(/\]\(([^)#\s]+)/g)) {
    const target = match[1];
    if (/^(https?:|mailto:)/.test(target)) continue;
    const dest = path.resolve(root, path.dirname(file), target);
    assert(dest.startsWith(root + path.sep) && fs.existsSync(dest), file + ' содержит битую ссылку ' + target);
    links++;
  }
}

const deck = read('defense/Show.html');
const marker = 'const data=';
const start = deck.indexOf(marker);
const end = deck.indexOf(';\nconst $=', start);
assert(start >= 0 && end > start, 'Нет данных презентации');
const data = JSON.parse(deck.slice(start + marker.length, end));
assert.equal(data.slides.length, 12);
assert(data.slides.every(s => s.title && s.image.startsWith('iVBOR')));
assert.match(data.slides[6].title, /брать в разработку/);
assert(data.app === read('index.html'), 'В слайдах устаревшая версия демо');
assert(data.calc === read('analytics/calculator.html'), 'В слайдах устаревшая версия калькулятора');
assert(fs.readFileSync(path.join(root, 'defense/Otklik.pdf')).subarray(0, 5).equals(Buffer.from('%PDF-')));

for (const name of ['index.html', 'Project.html', 'defense/Show.html', 'analytics/calculator.html']) {
  const page = read(name);
  for (const match of page.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    new vm.Script(match[1], { filename: name });
  }
}
const measured = execFileSync(process.execPath, [path.join(__dirname, 'benchmark.cjs')], {encoding:'utf8'});
assert.deepEqual(JSON.parse(measured), JSON.parse(read('tests/result.json')));
console.log('Проверены 7 заданий, 6 интервью, ' + links + ' ссылок, 12 слайдов и результат классификатора.');
