// The files to download come from the newest releases on GitHub. Without them a button says "Скоро".
const API = 'https://api.github.com/repos/', HOME = 'qusderlol-glitch/asuf';
const ask = {}; const release = r => ask[r] ??= fetch(API + r + '/releases/latest').then(x => x.ok ? x.json() : Promise.reject(x.status));
const size = b => b >= 2 ** 30 ? (b / 2 ** 30).toFixed(1).replace('.', ',') + ' ГБ' : b >= 2 ** 20 ? Math.round(b / 2 ** 20) + ' МБ' : Math.round(b / 1024) + ' КБ';
const GAMES = fetch('games.json').then(r => r.json()).then(j => j.games);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

// "Тебе есть 18?" before a game for adults; the answer is kept until the tab is closed
function adult(name) {
  if (sessionStorage.getItem('adult')) return Promise.resolve(true);
  const d = el('dialog'); d.innerHTML = '<h2>Тебе есть 18?</h2><p></p><form method="dialog" class="btns"><button class="btn" value="yes">Да, есть</button><button class="btn quiet" value="no">Нет</button></form>';
  d.querySelector('p').textContent = name + ': в игре много крови и насилия. Она только для взрослых.'; document.body.append(d); d.showModal();
  return new Promise(ok => d.addEventListener('close', () => { const y = d.returnValue === 'yes'; if (y) sessionStorage.setItem('adult', 1); d.remove(); ok(y); }));
}

// a link to a file of the newest release: words, then the size; "Скоро" while there is no release
function load(repo, pick, words, cls, g) {
  const a = el('a', cls, words); a.href = `https://github.com/${repo}/releases/latest`;
  release(repo).then(r => { const f = (r.assets || []).find(pick); if (!f) throw 404; a.href = f.browser_download_url; a.append(el('small', '', size(f.size))); }).catch(st => { if (st === 404) { a.removeAttribute('href'); a.classList.add('off'); a.append(el('small', '', 'скоро')); } });
  if (g && g.age >= 18) a.addEventListener('click', async e => { if (!a.href || sessionStorage.getItem('adult')) return; e.preventDefault(); if (await adult(g.name)) location.href = a.href; });
  return a;
}
// the two ways to get a game: the game itself at once, or its launcher
function ways(g) {
  let play; if (g.kind === 'web') { play = el('a', 'btn', 'Играть'); play.href = g.url; } else play = load(g.repo, g.kind === 'setup' ? f => f.name === g.setup : f => f.name.endsWith('.zip'), 'Скачать игру', 'btn', g);
  return [play, load(HOME, f => f.name === g.launcher, 'Скачать лаунчер', 'btn quiet', g)];
}
function tips(g, box) { const l = el('ul', 'tips'); g.tips.forEach(t => l.append(el('li', '', t))); box.append(l); }

GAMES.then(games => {
  document.querySelectorAll('[data-get]').forEach(b => { const g = games.find(x => x.id === b.dataset.get); if (g) b.replaceChildren(...ways(g)); });
  document.querySelectorAll('[data-tips]').forEach(b => { const g = games.find(x => x.id === b.dataset.tips); if (g) tips(g, b); });
});
document.querySelectorAll('[data-hub]').forEach(b => b.replaceChildren(load(HOME, f => f.name === 'AsufLauncher.exe', 'Скачать Asuf Launcher', 'btn')));

function zoom() {
  const shots = document.querySelectorAll('.shots button'); if (!shots.length) return;
  const z = el('dialog'); z.id = 'zoom'; z.innerHTML = '<img alt="">'; document.body.append(z); z.onclick = () => z.close(); shots.forEach(b => b.onclick = () => { const i = b.querySelector('img'), o = z.querySelector('img'); o.src = i.src; o.alt = i.alt; z.showModal(); });
}
zoom();
