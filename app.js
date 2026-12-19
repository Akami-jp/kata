'use strict';
const $ = id => document.getElementById(id);
const key = 'kata.words.v1';
let words = [
  ['Selamat pagi','おはようございます'],['Terima kasih','ありがとう'],
  ['Air','水'],['Makan','食べる'],['Rumah','家'],['Teman','友達'],
  ['Buku','本'],['Belajar','勉強する'],['Besok','明日'],['Sampai jumpa','また会いましょう']
];
try {
  const saved = localStorage.getItem(key);
  if (saved !== null) words = JSON.parse(saved);
} catch {
  $('warning').hidden = false;
}
let order = [...words], position = 0, back = false, listing = false;
function showCard(step = 0) {
  if (!order.length) return;
  position = (position + step + order.length) % order.length;
  $('count').innerHTML = '<b>' + (position + 1) + '</b> ／ ' + order.length;
  $('progress').max = order.length;
  $('progress').value = position + 1;
  $('card').classList.toggle('back', back);
  $('language').textContent = back ? '日本語' : 'インドネシア語';
  const word = $('word');
  word.lang = back ? 'ja' : 'id';
  word.textContent = order[position][back ? 1 : 0];
  word.style.fontSize = '';
  let size = parseFloat(getComputedStyle(word).fontSize);
  while (word.scrollHeight > word.clientHeight && size > 16) {
    word.style.fontSize = --size + 'px';
  }
}
function render() {
  $('study').setAttribute('aria-pressed', !listing);
  $('list').setAttribute('aria-pressed', listing);
  $('empty').hidden = words.length > 0;
  $('deck').hidden = listing || !words.length;
  $('library').hidden = !listing;
  if (!listing) return showCard();
  document.querySelector('#library h2').textContent = '単語一覧（' + words.length + '語）';
  $('rows').replaceChildren();
  words.forEach(([ind,jp], index) => {
    const row = document.createElement('div');
    row.className = 'row';
    row.innerHTML = '<div><b lang="id"></b><small></small></div><button>編集</button><button>削除</button>';
    row.querySelector('b').textContent = ind;
    row.querySelector('small').textContent = jp;
    row.querySelector('button').onclick = () => edit(index);
    row.lastChild.onclick = () => {
      if (!confirm('「' + ind + '」を削除しますか？')) return;
      words.splice(index,1);
      save();
    };
    $('rows').append(row);
  });
}
function save(index = 0) {
  try {
    localStorage.setItem(key, JSON.stringify(words));
    $('warning').hidden = true;
  } catch {
    $('warning').hidden = false;
  }
  order = [...words];
  position = index;
  back = false;
  render();
}
const dialog = document.querySelector('dialog');
function edit(index) {
  $('title').textContent = index === undefined ? '単語を追加' : '単語を編集';
  [$('ind').value, $('jp').value] = words[index] ?? ['',''];
  dialog.showModal();
  document.querySelector('form').onsubmit = event => {
    event.preventDefault();
    const pair = [$('ind').value.trim(), $('jp').value.trim()];
    if (pair.includes('')) return alert('両方の欄に文字を入力してください。');
    if (index === undefined) words.unshift(pair);
    else words[index] = pair;
    dialog.close();
    save(index);
  };
}
$('cancel').onclick = () => dialog.close();
$('add').onclick = () => edit();
$('study').onclick = () => { listing = false; render(); };
$('list').onclick = () => { listing = true; render(); };
$('card').onclick = () => { back = !back; showCard(); };
$('next').onclick = () => { back = false; showCard(1); };
$('prev').onclick = () => { back = false; showCard(-1); };
$('shuffle').onclick = () => {
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i],order[j]] = [order[j],order[i]];
  }
  position = 0;
  back = false;
  showCard();
};
window.onresize = () => { if (!listing) showCard(); };
render();

const csvHeader = ['インドネシア語', '日本語の意味'];
const csvStatus = $('csvStatus');
// 表計算ソフトが数式として扱う可能性のある先頭文字を保護する。
function makeCsv() {
  const quote = value => '"' + value.replace(/^('+|[=+@-])/, "'$1").replaceAll('"', '""') + '"';
  return '\uFEFF' + [csvHeader, ...words].map(row => row.map(quote).join(',')).join('\r\n') + '\r\n';
}
$('exportCsv').onclick = async () => {
  const file = new File([makeCsv()], 'kata-words.csv', {type:'text/csv'});
  if (navigator.maxTouchPoints && navigator.canShare?.({files:[file]})) {
    try {
      await navigator.share({files:[file]});
      csvStatus.textContent = 'CSVの共有操作が完了しました。';
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
      // ファイル共有が制限されている場合は通常のダウンロードを使う。
    }
  }
  const link = document.createElement('a');
  const url = URL.createObjectURL(file);
  link.href = url;
  link.download = 'kata-words.csv';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  csvStatus.textContent = 'kata-words.csv の保存先をブラウザでご確認ください。';
};

function parseCsv(text) {
  const rows = [];
  let row = [], field = '', quoted = false, closed = false;
  const fail = () => { throw new Error((rows.length + 1) + '件目の形式を確認してください。各項目は1〜80文字で、2列必要です。'); };
  text = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  for (const c of text + '\n') {
    if (quoted) {
      if (c === '"') { quoted = false; closed = true; }
      else field += c;
    } else if (c === ',' || c === '\n') {
      if (c === '\n' && !row.length && !field.trim() && !closed) { field = ''; continue; }
      if (!field.trim() || field.trim().length > 80 + Number(field.startsWith("'"))) fail();
      row.push(field.trim());
      field = '';
      closed = false;
      if (c === '\n') {
        if (row.length !== 2) fail();
        rows.push(row);
        row = [];
      } else if (row.length > 1) fail();
    } else if (c === '"') {
      if (closed) field += '"';
      else if (field) fail();
      quoted = true;
      closed = false;
    } else {
      if (closed) fail();
      field += c;
    }
  }
  if (quoted) fail();
  if (rows[0]?.[0] === csvHeader[0] && ['日本語',csvHeader[1]].includes(rows[0][1])) {
    rows.shift();
    for (const pair of rows) {
      for (let i = 0; i < 2; i++) pair[i] = pair[i].replace(/^'(?=['=+@-])/, '');
    }
  }
  if (rows.some(pair => pair.some(value => value.length > 80))) fail();
  if (!rows.length) throw new Error('読み込める単語がありません。');
  return rows;
}

function mergeCsv(text) {
  const pairs = parseCsv(text);
  const seen = new Set(words.map(pair => JSON.stringify(pair)));
  const fresh = pairs.filter(pair => {
    const id = JSON.stringify(pair);
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
  if (fresh.length) {
    words = fresh.concat(words);
    save();
  }
  csvStatus.textContent = fresh.length + '語を追加しました。重複 ' + (pairs.length - fresh.length) + '件をスキップしました。';
}
$('importCsv').onclick = () => $('csvFile').click();
$('csvFile').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  try {
    const bytes = await file.arrayBuffer();
    mergeCsv(new TextDecoder('utf-8', {fatal:true}).decode(bytes));
  } catch (error) {
    csvStatus.textContent = error instanceof TypeError ? 'UTF-8のCSVファイルを選択してください。' : '読み込みエラー　' + error.message;
  }
};

if (location.protocol !== 'file:') {
  const status = $('offline');
  status.textContent = 'オフライン利用の準備中…';
  async function prepareOffline() {
    try {
      const registration = await navigator.serviceWorker.register('./sw.js');
      const worker = registration.installing;
      if (worker) worker.addEventListener('statechange', () => {
        if (worker.state === 'redundant' && !registration.active)
          status.textContent = '準備に失敗しました。オンラインで再読み込みしてください。';
      });
      await navigator.serviceWorker.ready;
      status.textContent = '✓ オフラインで利用できます';
    } catch {
      status.textContent = 'オフライン利用の準備ができませんでした。';
    }
  }
  prepareOffline();
}
