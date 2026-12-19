'use strict';
const $ = id => document.getElementById(id);
const vocabulary = [
  ["Selamat pagi","おはようございます","句・表現"],
  ["Terima kasih","ありがとう","句・表現"],
  ["Air","水","名詞"],
  ["Makan","食べる","動詞"],
  ["Rumah","家","名詞"],
  ["Teman","友達","名詞"],
  ["Buku","本","名詞"],
  ["Belajar","勉強する","動詞"],
  ["Besok","明日","名詞"],
  ["Sampai jumpa","また会いましょう","句・表現"],
  ["saya","私","代名詞"],
  ["aku","僕","代名詞"],
  ["kamu","君","代名詞"],
  ["Anda","あなた","代名詞"],
  ["dia","彼・彼女","代名詞"],
  ["kita","私たち（聞き手を含む）","代名詞"],
  ["kami","私たち（聞き手を含まない）","代名詞"],
  ["mereka","彼ら","代名詞"],
  ["kalian","あなたたち","代名詞"],
  ["ini","これ","代名詞"],
  ["itu","それ","代名詞"],
  ["apa","何","代名詞"],
  ["siapa","誰","代名詞"],
  ["mana","どれ","代名詞"],
  ["orang","人","名詞"],
  ["hari","日","名詞"],
  ["waktu","時間","名詞"],
  ["tempat","場所","名詞"],
  ["malam","夜","名詞"],
  ["tahun","年","名詞"],
  ["anak","子ども","名詞"],
  ["ayah","父","名詞"],
  ["ibu","母","名詞"],
  ["masalah","問題","名詞"],
  ["jalan","道","名詞"],
  ["dunia","世界","名詞"],
  ["uang","お金","名詞"],
  ["jam","時間（時・時間の単位）","名詞"],
  ["nama","名前","名詞"],
  ["kota","街","名詞"],
  ["mobil","車","名詞"],
  ["pagi","朝","名詞"],
  ["keluarga","家族","名詞"],
  ["tangan","手","名詞"],
  ["pekerjaan","仕事","名詞"],
  ["sekolah","学校","名詞"],
  ["bulan","月","名詞"],
  ["pintu","ドア","名詞"],
  ["ada","ある","動詞"],
  ["tahu","知っている","動詞"],
  ["pergi","行く","動詞"],
  ["punya","持っている","動詞"],
  ["kembali","戻る","動詞"],
  ["datang","来る","動詞"],
  ["keluar","出る","動詞"],
  ["membuat","作る","動詞"],
  ["masuk","入る","動詞"],
  ["suka","好む","動詞"],
  ["mengerti","理解する","動詞"],
  ["bertemu","会う","動詞"],
  ["percaya","信じる","動詞"],
  ["tinggal","住む","動詞"],
  ["bekerja","働く","動詞"],
  ["berhenti","止まる","動詞"],
  ["mencari","探す","動詞"],
  ["membawa","持っていく","動詞"],
  ["tidur","眠る","動詞"],
  ["pulang","帰宅する","動詞"],
  ["berbicara","話す","動詞"],
  ["membantu","手伝う","動詞"],
  ["menunggu","待つ","動詞"],
  ["duduk","座る","動詞"],
  ["minum","飲む","動詞"],
  ["baik","良い","形容詞"],
  ["bagus","すばらしい","形容詞"],
  ["benar","正しい","形容詞"],
  ["baru","新しい","形容詞"],
  ["salah","間違っている","形容詞"],
  ["cepat","速い","形容詞"],
  ["besar","大きい","形容詞"],
  ["kecil","小さい","形容詞"],
  ["senang","うれしい","形容詞"],
  ["buruk","悪い","形容詞"],
  ["sakit","痛い","形容詞"],
  ["jauh","遠い","形容詞"],
  ["penting","重要な","形容詞"],
  ["sulit","難しい","形容詞"],
  ["tidak","～しない","副詞"],
  ["sudah","すでに","副詞"],
  ["belum","まだ～していない","副詞"],
  ["masih","まだ","副詞"],
  ["sangat","とても","副詞"],
  ["juga","～も","副詞"],
  ["selalu","いつも","副詞"],
  ["terlalu","～すぎる","副詞"],
  ["lebih","よりいっそう","副詞"],
  ["di","～で（場所）","前置詞"],
  ["ke","～へ","前置詞"],
  ["dari","～から","前置詞"],
  ["dengan","～と一緒に","前置詞"],
  ["untuk","～のために","前置詞"],
  ["tanpa","～なしで","前置詞"],
  ["dan","～と（並列）","接続詞"],
  ["atau","または","接続詞"],
  ["karena","～なので","接続詞"],
  ["jika","もし～なら","接続詞"],
  ["tetapi","しかし","接続詞"],
  ["satu","一つ","数詞"],
  ["dua","二つ","数詞"],
  ["tiga","三つ","数詞"]
];
const starterCount = 10;
let words = vocabulary.slice(0,starterCount).map(([ind,jp])=>[ind,jp]);
const key = 'kata.data.v2';
const labels = ['忘れた','あいまい','覚えた'];
const days = [3,7,14,30];
const parts = ['未設定','名詞','動詞','形容詞','副詞','代名詞','数詞','前置詞','接続詞','間投詞','助詞','冠詞','句・表現','その他'];
for (const id of ['pos','posFilter','listPos']) {
  if (id !== 'pos') $(id).add(new Option('全品詞',''));
  for (const part of parts) $(id).add(new Option(part,part));
}
const partOf = w => w.pos ?? '未設定';
const matchesPart = w => !$('posFilter').value || partOf(w)===$('posFilter').value;
function selectPart(value) {
  $('posFilter').value = $('listPos').value = value;
}
const freshWord = pair => ({pair,star:false,history:[]});
const validTime = n => Number.isSafeInteger(n) && n >= 0 && n < 8e15;
function validate(data) {
  if (data?.version !== 2 || typeof data.reverse !== 'boolean' ||
      !Array.isArray(data.words) || !data.words.every(w =>
        Array.isArray(w?.pair) && w.pair.length === 2 &&
        parts.includes(partOf(w)) &&
        w.pair.every(s => typeof s === 'string' && s.trim() && s.length <= 80) &&
        typeof w.star === 'boolean' && Array.isArray(w.history) &&
        w.history.every(h => Array.isArray(h) && h.length === 2 && validTime(h[0]) && [0,1,2].includes(h[1]))
      )) throw new Error('形式が正しくありません');
  return data;
}
let reverse = false, blocked = false;
const payload = () => JSON.stringify({version:2,words,reverse,frequency100:true});
// 初回のみ追加する。削除済みの初期語や、後から削除した単語は再登録しない。
function addVocabulary() {
  const normalize = s => s.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
  const pairKey = pair => JSON.stringify(pair.map(normalize));
  const dictionary = new Map(vocabulary.map(([ind,jp,pos])=>[pairKey([ind,jp]),pos]));
  const registered = new Set();
  for (const w of words) {
    const id = pairKey(w.pair);
    registered.add(id);
    if (partOf(w)==='未設定' && dictionary.has(id)) w.pos=dictionary.get(id);
  }
  for (const [ind,jp,pos] of vocabulary.slice(starterCount)) {
    const pair=[ind,jp];
    if (!registered.has(pairKey(pair))) words.push({...freshWord(pair),pos});
  }
}
function persist() {
  try {
    if (blocked) return;
    localStorage.setItem(key,payload());
    $('warning').hidden = true;
  } catch { $('warning').hidden = false; }
}
try {
  const saved = localStorage.getItem(key);
  let initialized = false;
  if (saved !== null) {
    const data = validate(JSON.parse(saved));
    ({words,reverse} = data);
    initialized = data.frequency100 === true;
  } else {
    const legacy = localStorage.getItem('kata.words.v1');
    const pairs = legacy === null ? words : JSON.parse(legacy);
    words = validate({version:2,reverse,words:pairs.map(freshWord)}).words;
  }
  if (!initialized) {
    addVocabulary();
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
  order = words.filter(matchesPart).filter(w => mode==='all' || (mode==='star' && w.star) ||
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
  for (const id of ['study','test','list','report']) $(id).setAttribute('aria-pressed', page===id);
  $('dashboard').hidden = page!=='report';
  $('options').hidden = page!=='study' && page!=='test';
  $('direction').textContent = reverse ? '日本語 → インドネシア語' : 'インドネシア語 → 日本語';
  $('library').hidden = page!=='list';
  $('deck').hidden = page!=='study' || !order.length;
  $('empty').hidden = !!words.length || page==='report';
  $('message').textContent = '';
  $('quiz').hidden = page!=='test' || !order.length;
  if (page==='test' && order.length) return startQuiz();
  if (page==='report') return dashboard();
  if (page==='study' || page==='test') {
    if (words.length && !order.length) $('message').textContent = $('posFilter').value ?
      '条件に合う単語がありません。品詞や出題範囲を変更してください。' : {
      due:'現在の復習は完了です。',star:'☆をタップしてお気に入りに追加しましょう。',new:'未学習の単語はありません。'
    }[$('filter').value];
    return showCard();
  }
  const query = $('search').value.trim().normalize('NFKC').toLowerCase();
  $('rows').replaceChildren();
  words.forEach((w,index)=>{
    if (!matchesPart(w)) return;
    const [ind,jp] = w.pair;
    if (!w.pair.some(s=>s.normalize('NFKC').toLowerCase().includes(query))) return;
    const row = document.createElement('div');
    row.className = 'row';
    row.innerHTML = '<button class="favorite"></button><div><b lang="id"></b><small></small><small></small></div><button>編集</button><button>削除</button>';
    setStar(row.firstChild,w);
    row.firstChild.onclick = () => { w.star=!w.star; persist(); setStar(row.firstChild,w); };
    row.querySelector('b').textContent = ind;
    row.querySelector('small').textContent = jp;
    row.querySelector('small').textContent += '　〔'+partOf(w)+'〕';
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
  position=Math.max(0,order.indexOf(words[index]));
  render();
}
$('search').oninput = render;
for (const id of ['posFilter','listPos']) $(id).onchange = event => {
  selectPart(event.target.value);
  rebuild();
  render();
};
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
  if (id==='study' || id==='test') rebuild();
  render();
}
for (const id of ['study','test','list','report']) $(id).onclick=()=>navigate(id);
$('review').onclick=()=>{ selectPart(''); $('filter').value='due'; navigate('study'); };
function refresh() {
  if (page==='report') dashboard();
  if (page==='study' && $('filter').value==='due' && !order.length && words.some(w=>matchesPart(w)&&due(w))) navigate('study');
}
setInterval(refresh,30000);
document.addEventListener('visibilitychange',refresh);
rebuild();
const dialog = document.querySelector('dialog');
function edit(index) {
  $('pos').value = index===undefined ? $('posFilter').value || '未設定' : partOf(words[index]);
  $('title').textContent = index === undefined ? '単語を追加' : '単語を編集';
  [$('ind').value, $('jp').value] = words[index]?.pair ?? ['',''];
  dialog.showModal();
  dialog.querySelector('form').onsubmit = event => {
    event.preventDefault();
    const pair = [$('ind').value.trim(), $('jp').value.trim()];
    if (pair.includes('')) return alert('両方の欄に文字を入力してください。');
    if (index === undefined) words.unshift(freshWord(pair));
    else words[index].pair = pair;
    words[index ?? 0].pos = $('pos').value;
    if (index===undefined && !matchesPart(words[0])) selectPart('');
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

const csvHeader = ['インドネシア語', '日本語の意味','品詞'];
const csvStatus = $('csvStatus');
// 表計算ソフトが数式として扱う可能性のある先頭文字を保護する。
function makeCsv() {
  const quote = value => '"' + value.replace(/^('+|[=+@-])/, "'$1").replaceAll('"', '""') + '"';
  return '\uFEFF' + [csvHeader, ...words.map(w=>[...w.pair,partOf(w)])].map(row => row.map(quote).join(',')).join('\r\n') + '\r\n';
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
  const fail = () => { throw new Error((rows.length + 1) + '件目を確認してください。単語と訳は各1〜80文字、3列目の品詞は任意です。'); };
  text = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  for (const c of text + '\n') {
    if (quoted) {
      if (c === '"') { quoted = false; closed = true; }
      else field += c;
    } else if (c === ',' || c === '\n') {
      if (c === '\n' && !row.length && !field.trim() && !closed) { field = ''; continue; }
      if ((!field.trim() && row.length<2) || field.trim().length > 80 + Number(field.startsWith("'"))) fail();
      row.push(field.trim());
      field = '';
      closed = false;
      if (c === '\n') {
        if (row.length < 2) fail();
        rows.push(row);
        row = [];
      } else if (row.length > 2) fail();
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
  const invalid = pairs.find(row=>row[2] && !parts.includes(row[2]));
  if (invalid) throw new Error('品詞「'+invalid[2]+'」を登録画面の選択肢に合わせてください。');
  const seen = new Map(words.map(w => [JSON.stringify(w.pair),w]));
  const fresh = [];
  let updated=0;
  for (const [ind,jp,pos] of pairs) {
    const pair=[ind,jp], id=JSON.stringify(pair);
    const existing=seen.get(id);
    if (!existing) {
      const w={...freshWord(pair),pos:pos || '未設定'};
      fresh.push(w);
      seen.set(id,w);
    } else if (partOf(existing)==='未設定' && pos && pos!=='未設定') {
      existing.pos=pos;
      updated++;
    }
  }
  if (fresh.length || updated) {
    words = fresh.concat(words);
    selectPart('');
    save();
  }
  csvStatus.textContent = fresh.length + '語を追加、品詞を'+updated+'件補完しました。重複 ' + (pairs.length - fresh.length - updated) + '件をスキップしました。';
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

offline.textContent = 'Kata v2.3';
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
      status.textContent = 'Kata v2.3　✓ オフラインで利用できます';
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
    localStorage.setItem(key,JSON.stringify({...data,frequency100:true}));
  } catch {
    csvStatus.textContent='保存できないため復元を中止しました。';
    return;
  }
  blocked=false;
  $('warning').hidden=true;
  ({words,reverse}=data);
  selectPart('');
  save();
  csvStatus.textContent=words.length+'語と学習履歴を復元しました。';
};




// テストの結果はこの回だけで管理し、カード学習の履歴と区別する。
const normalizeAnswer = s => s.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
let questions, missed, cursor, graded;
function startQuiz(retryList) {
  if (retryList) {
    questions = retryList;
  } else {
    const side = Number(reverse);
    const groups = new Map();
    for (const {pair} of order) {
      const prompt = pair[side];
      groups.set(normalizeAnswer(prompt), {prompt, answers:new Set()});
    }
    // 出題対象外にも同じ見出しの訳があれば正解として扱う。
    for (const {pair} of words.filter(matchesPart)) {
      groups.get(normalizeAnswer(pair[side]))?.answers.add(pair[1-side]);
    }
    questions = Array.from(groups.values());
    for (let i=questions.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1));
      [questions[i],questions[j]]=[questions[j],questions[i]];
    }
    questions=questions.slice(0,10);
  }
  missed=[];
  cursor=0;
  $('results').hidden=true;
  $('answerForm').hidden=false;
  $('quizProgress').max=questions.length;
  showQuestion();
}
function showQuestion() {
  graded=false;
  $('questionNo').textContent='第 '+(cursor+1)+' 問 ／ '+questions.length+' 問';
  $('score').textContent='正解 '+(cursor-missed.length)+' 問';
  $('quizProgress').value=cursor;
  $('promptLang').textContent=reverse?'日本語':'インドネシア語';
  $('promptWord').lang=reverse?'ja':'id';
  $('promptWord').textContent=questions[cursor].prompt;
  $('answerLabel').textContent=reverse?'インドネシア語で答えてください':'日本語で答えてください';
  $('answer').lang=reverse?'id':'ja';
  $('answer').readOnly=false;
  $('answer').value='';
  $('feedback').textContent='';
  $('skip').hidden=false;
  $('check').textContent='答え合わせ';
}
function gradeAnswer(skip) {
  if (graded) return;
  const input=normalizeAnswer($('answer').value);
  if (!input && !skip) {
    $('feedback').classList.remove('correct');
    $('feedback').textContent='答えを入力するか、「わからない」を選んでください。';
    $('answer').focus();
    return;
  }
  const question=questions[cursor];
  const correct=!skip && [...question.answers].some(value=>normalizeAnswer(value)===input);
  if (!correct) missed.push(question);
  graded=true;
  $('answer').readOnly=true;
  $('answer').blur();
  $('feedback').classList.toggle('correct',correct);
  $('feedback').textContent=(correct?'○ 正解！':skip?'スキップ':'× 不正解')+'\n正答　'+[...question.answers].join(' ／ ');
  $('skip').hidden=true;
  $('quizProgress').value=cursor+1;
  $('score').textContent='正解 '+(cursor+1-missed.length)+' 問';
  $('check').textContent=cursor+1===questions.length?'結果を見る':'次の問題へ';
}
function showResults() {
  $('answerForm').hidden=true;
  $('results').hidden=false;
  $('questionNo').textContent='テスト結果';
  $('score').textContent='';
  $('promptLang').textContent=missed.length?'おつかれさまでした':'全問正解！';
  $('promptWord').lang='ja';
  $('promptWord').textContent=questions.length+'問中 '+(questions.length-missed.length)+'問正解';
  $('retry').hidden=!missed.length;
  $('mistakes').replaceChildren();
  for (const q of missed) {
    const row=document.createElement('div');
    row.className='row';
    row.innerHTML='<div><b></b><small></small></div>';
    row.querySelector('b').textContent=q.prompt;
    row.querySelector('small').textContent=[...q.answers].join(' ／ ');
    $('mistakes').append(row);
  }
}
$('answerForm').onsubmit=event=>{
  event.preventDefault();
  if (!graded) return gradeAnswer(false);
  if (++cursor===questions.length) return showResults();
  showQuestion();
  $('answer').focus();
};
$('skip').onclick=()=>gradeAnswer(true);
$('retry').onclick=()=>startQuiz(missed);
$('again').onclick=()=>startQuiz();

