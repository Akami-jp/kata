'use strict';
const $ = id => document.getElementById(id);
let words = [
  ['Selamat pagi','おはようございます'],['Terima kasih','ありがとう'],
  ['Air','水'],['Makan','食べる'],['Rumah','家'],['Teman','友達'],
  ['Buku','本'],['Belajar','勉強する'],['Besok','明日'],['Sampai jumpa','また会いましょう']
];
const key = 'kata.data.v2';
const labels = ['忘れた','あいまい','覚えた'];
const days = [3,7,14,30];
const freshWord = pair => ({pair,star:false,history:[]});
const validTime = n => Number.isSafeInteger(n) && n >= 0 && n < 8e15;
function validate(data) {
  if (data?.version !== 2 || typeof data.reverse !== 'boolean' ||
      !Array.isArray(data.words) || !data.words.every(w =>
        Array.isArray(w?.pair) && w.pair.length === 2 &&
        w.pair.every(s => typeof s === 'string' && s.trim() && s.length <= 80) &&
        typeof w.star === 'boolean' && Array.isArray(w.history) &&
        w.history.every(h => Array.isArray(h) && h.length === 2 && validTime(h[0]) && [0,1,2].includes(h[1]))
      )) throw new Error('形式が正しくありません');
  return data;
}
let reverse = false, blocked = false;
const payload = () => JSON.stringify({version:2,words,reverse});
function persist() {
  try {
    if (blocked) return;
    localStorage.setItem(key,payload());
    $('warning').hidden = true;
  } catch { $('warning').hidden = false; }
}
try {
  const saved = localStorage.getItem(key);
  if (saved !== null) {
    ({words,reverse} = validate(JSON.parse(saved)));
  } else {
    const legacy = localStorage.getItem('kata.words.v1');
    const pairs = legacy === null ? words : JSON.parse(legacy);
    words = validate({version:2,reverse,words:pairs.map(freshWord)}).words;
    persist();
  }
} catch {
  words = [];
  blocked = true;
  $('warning').hidden = false;
  $('warning').textContent = '保存データを読み込めません。上書きを防ぐため保存を停止しました。ストレージ設定を確認し、再読み込みしてください。';
}
const last = w => w.history[w.history.length - 1];
function gap(w) {
  let streak = 0;
  for (let i=w.history.length-1;i>=0 && streak<3 && w.history[i][1]===2;i--) streak++;
  return days[streak];
}
function dueAt(w) {
  const entry = last(w);
  if (!entry) return Infinity;
  const [time,grade] = entry;
  if (!grade) return time + 600000;
  const date = new Date(time);
  const previous = {history:w.history.slice(-4,-1)};
  return date.setDate(date.getDate() + (grade === 1 ? 1 : gap(previous)));
}
const due = w => dueAt(w) <= Date.now();
let page = 'study', order = [], position = 0, back = false;
function rebuild() {
  const mode = $('filter').value;
  order = words.filter(w => mode==='all' || (mode==='star' && w.star) ||
    (mode==='due' && due(w)) || (mode==='new' && !last(w)));
  if (mode==='due') order.sort((a,b)=>dueAt(a)-dueAt(b));
  position = 0;
  back = false;
}
function setStar(button,w) {
  button.textContent = w.star ? '★' : '☆';
  button.setAttribute('aria-label',w.star?'お気に入りから外す':'お気に入りに追加');
}
function showCard(step = 0) {
  if (!order.length) return;
  position = (position + step + order.length) % order.length;
  const current = order[position], japanese = back !== reverse;
  setStar($('star'),current);
  $('ratings').hidden = !back;
  $('interval').textContent = gap(current) + '日後';
  $('count').innerHTML = '<b>' + (position + 1) + '</b> ／ ' + order.length;
  $('progress').max = order.length;
  $('progress').value = position + 1;
  $('card').classList.toggle('back', japanese);
  $('language').textContent = japanese ? '日本語' : 'インドネシア語';
  const word = $('word');
  word.lang = japanese ? 'ja' : 'id';
  word.textContent = current.pair[Number(japanese)];
  word.style.fontSize = '';
  let size = parseFloat(getComputedStyle(word).fontSize);
  while (word.scrollHeight > word.clientHeight && size > 16) {
    word.style.fontSize = --size + 'px';
  }
}
function dashboard() {
  const dates = Array.from({length:7},(_,i)=>{
    const d = new Date();
    d.setDate(d.getDate()+i-6);
    return d;
  });
  const counts = new Map(dates.map(d=>[d.toDateString(),0]));
  for (const w of words) for (const [time] of w.history) {
    const day = new Date(time).toDateString();
    if (counts.has(day)) counts.set(day,counts.get(day)+1);
  }
  const pending = words.filter(due).length;
  const stats = {'登録単語':words.length,'要復習':pending,'今日の回答':counts.get(dates[6].toDateString()),
    '未学習':words.filter(w=>!last(w)).length,'覚えた':words.filter(w=>last(w)?.[1]===2).length,
    'お気に入り':words.filter(w=>w.star).length};
  $('stats').innerHTML = Object.entries(stats).map(([title,n])=>'<div><b>'+n+'</b>'+title+'</div>').join('');
  $('review').disabled = !pending;
  $('review').textContent = pending ? '復習を始める（'+pending+'語）' : '現在、復習が必要な単語はありません';
  const next = words.reduce((t,w)=>due(w)?t:Math.min(t,dueAt(w)),Infinity);
  $('upcoming').textContent = isFinite(next) ? '次の復習予定　'+new Date(next).toLocaleString('ja-JP') : 'カードをめくって評価すると、次の復習日が決まります。';
  const max = Math.max(1,...counts.values());
  $('week').innerHTML = dates.map(d=>{
    const n = counts.get(d.toDateString());
    return '<div><span>'+(d.getMonth()+1)+'/'+d.getDate()+'</span><progress max="'+max+'" value="'+n+'"></progress>'+n+'回</div>';
  }).join('');
}
function render() {
  for (const id of ['study','list','report']) $(id).setAttribute('aria-pressed', page===id);
  $('dashboard').hidden = page!=='report';
  $('options').hidden = page!=='study';
  $('direction').textContent = reverse ? '日本語 → インドネシア語' : 'インドネシア語 → 日本語';
  $('library').hidden = page!=='list';
  $('deck').hidden = page!=='study' || !order.length;
  $('empty').hidden = !!words.length || page==='report';
  $('message').textContent = '';
  if (page==='report') return dashboard();
  if (page==='study') {
    if (words.length && !order.length) $('message').textContent = {
      due:'現在の復習は完了です。',star:'☆をタップしてお気に入りに追加しましょう。',new:'未学習の単語はありません。'
    }[$('filter').value];
    return showCard();
  }
  const query = $('search').value.trim().normalize('NFKC').toLowerCase();
  $('rows').replaceChildren();
  words.forEach((w,index)=>{
    const [ind,jp] = w.pair;
    if (!w.pair.some(s=>s.normalize('NFKC').toLowerCase().includes(query))) return;
    const row = document.createElement('div');
    row.className = 'row';
    row.innerHTML = '<button class="favorite"></button><div><b lang="id"></b><small></small><small></small></div><button>編集</button><button>削除</button>';
    setStar(row.firstChild,w);
    row.firstChild.onclick = () => { w.star=!w.star; persist(); setStar(row.firstChild,w); };
    row.querySelector('b').textContent = ind;
    row.querySelector('small').textContent = jp;
    row.querySelector('small:last-child').textContent = last(w) ?
      labels[last(w)[1]]+' · '+(due(w)?'要復習':'次回 '+new Date(dueAt(w)).toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})) : '未学習';
    row.children[2].onclick = () => edit(index);
    row.lastChild.onclick = () => {
      if (!confirm('「'+ind+'」とその学習履歴を削除しますか？')) return;
      words.splice(index,1);
      save();
    };
    $('rows').append(row);
  });
  document.querySelector('#library h2').textContent = '単語一覧（'+$('rows').childElementCount+'語）';
}
function save(index=0) {
  persist();
  $('filter').value='all';
  $('search').value='';
  rebuild();
  position=index;
  render();
}
$('search').oninput = render;
$('filter').onchange = () => { rebuild(); render(); };
$('direction').onclick = () => { reverse=!reverse; back=false; persist(); render(); };
$('star').onclick = () => {
  const w=order[position];
  w.star=!w.star;
  persist();
  if ($('filter').value==='star') rebuild();
  render();
};
$('speak').onclick = () => {
  const unavailable = () => $('message').textContent='インドネシア語の音声を再生できません。端末の音声設定をご確認ください。';
  if (!window.speechSynthesis) return unavailable();
  speechSynthesis.cancel();
  const speech = new SpeechSynthesisUtterance(order[position].pair[0]);
  speech.lang='id-ID';
  const voice=speechSynthesis.getVoices().find(v=>/^id(-|$)/i.test(v.lang));
  if (voice) speech.voice=voice;
  speech.rate=0.88;
  speech.onerror=unavailable;
  speechSynthesis.speak(speech);
};
Array.from($('ratings').children).forEach((button,grade)=>{
  button.onclick=()=>{
    if (!back) return;
    const w=order[position];
    w.history.push([Date.now(),grade]);
    persist();
    back=false;
    if (['due','new'].includes($('filter').value)) {
      order.splice(position,1);
      position=position%Math.max(order.length,1);
    } else position=(position+1)%order.length;
    render();
    $('message').textContent += '次回の復習　'+new Date(dueAt(w)).toLocaleString('ja-JP');
  };
});
function navigate(id) {
  page=id;
  if (id==='study') rebuild();
  render();
}
for (const id of ['study','list','report']) $(id).onclick=()=>navigate(id);
$('review').onclick=()=>{ $('filter').value='due'; navigate('study'); };
function refresh() {
  if (page==='report') dashboard();
  if (page==='study' && $('filter').value==='due' && !order.length && words.some(due)) navigate('study');
}
setInterval(refresh,30000);
document.addEventListener('visibilitychange',refresh);
rebuild();
const dialog = document.querySelector('dialog');
function edit(index) {
  $('title').textContent = index === undefined ? '単語を追加' : '単語を編集';
  [$('ind').value, $('jp').value] = words[index]?.pair ?? ['',''];
  dialog.showModal();
  document.querySelector('form').onsubmit = event => {
    event.preventDefault();
    const pair = [$('ind').value.trim(), $('jp').value.trim()];
    if (pair.includes('')) return alert('両方の欄に文字を入力してください。');
    if (index === undefined) words.unshift(freshWord(pair));
    else words[index].pair = pair;
    dialog.close();
    save(index);
  };
}
$('cancel').onclick = () => dialog.close();
$('add').onclick = () => edit();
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
window.onresize = () => { if (page==="study") showCard(); };
render();

const csvHeader = ['インドネシア語', '日本語の意味'];
const csvStatus = $('csvStatus');
// 表計算ソフトが数式として扱う可能性のある先頭文字を保護する。
function makeCsv() {
  const quote = value => '"' + value.replace(/^('+|[=+@-])/, "'$1").replaceAll('"', '""') + '"';
  return '\uFEFF' + [csvHeader, ...words.map(w=>w.pair)].map(row => row.map(quote).join(',')).join('\r\n') + '\r\n';
}
$('exportCsv').onclick = async () => {
  const file = new File([makeCsv()], 'kata-words.csv', {type:'text/csv'});
  return download(file);
};
async function download(file) {
  if (navigator.maxTouchPoints && navigator.canShare?.({files:[file]})) {
    try {
      await navigator.share({files:[file]});
      csvStatus.textContent = 'ファイルの共有操作が完了しました。';
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
      // ファイル共有が制限されている場合は通常のダウンロードを使う。
    }
  }
  const link = document.createElement('a');
  const url = URL.createObjectURL(file);
  link.href = url;
  link.download = file.name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  csvStatus.textContent = file.name + ' の保存先をブラウザでご確認ください。';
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
  const seen = new Set(words.map(w => JSON.stringify(w.pair)));
  const fresh = pairs.filter(pair => {
    const id = JSON.stringify(pair);
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
  if (fresh.length) {
    words = fresh.map(freshWord).concat(words);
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

offline.textContent = 'Kata v2.0';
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
      status.textContent = 'Kata v2.0　✓ オフラインで利用できます';
    } catch {
      status.textContent = 'オフライン利用の準備ができませんでした。';
    }
  }
  prepareOffline();
}


$('backup').onclick = () => download(new File([payload()], 'kata-backup-'+Date.now()+'.json',{type:'application/json'}));
$('restore').onclick = () => $('jsonFile').click();
$('jsonFile').onchange = async event => {
  const file=event.target.files[0];
  if (!file) return;
  event.target.value='';
  let data;
  try {
    data=validate(JSON.parse(await file.text()));
  } catch {
    csvStatus.textContent='復元できません。Kata v2のJSONバックアップを選択してください。';
    return;
  }
  if (!confirm(data.words.length+'語を復元します。現在の単語・履歴・設定をすべて置き換えますか？')) return;
  try {
    localStorage.setItem(key,JSON.stringify(data));
  } catch {
    csvStatus.textContent='保存できないため復元を中止しました。';
    return;
  }
  blocked=false;
  $('warning').hidden=true;
  ({words,reverse}=data);
  save();
  csvStatus.textContent=words.length+'語と学習履歴を復元しました。';
};


