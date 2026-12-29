// Quiz logic. questions.json holds {id, q, o[4], a (0-3), p (handout pages), t (topic), e (explanation), s? (worked sum)}.
{
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const CH = { 4: '利率', 5: '銀行的管理', 6: '中央銀行與貨幣供給', 7: '貨幣政策工具與操作' };
  const LIM = { 4: [31, 85], 5: [1, 77], 6: [1, 65], 7: [1, 73] }; // first and last question number of each chapter
  // topic: [name, handout pages to reread, key point from the handout's sticky notes]
  const TOPIC = {
    '4a': ['可貸資金說與債券供需', [50, 51, 52], '先判斷動的是「供給線」還是「需求線」。儲蓄率↑、財富↑、債券流動性↑ → 利率↓；違約風險↑、財政赤字↑、投資意願↑、預期通膨↑ → 利率↑。'],
    '4b': ['名目利率與實質利率', [48], '實質利率＝名目利率－預期通膨率。通膨高於名目利率時，實質利率小於 0。'],
    '4c': ['流動性偏好理論', [53, 54], '凱因斯三動機：交易、預防（看所得）、投機（看利率，反向）。貨幣供給↑ → 利率↓。'],
    '4d': ['流動性陷阱', [55], '利率低到極限，貨幣再多利率也不降，貨幣政策無效。'],
    '4e': ['風險溢酬與利率風險結構', [56], '風險溢酬＝要求報酬率－無風險利率。違約風險↑ 利率↑；流動性↑ 利率↓。'],
    '4f': ['殖利率曲線', [57, 58], '上升型＝景氣樂觀；水平或下降型＝看壞。負斜率代表短期利率高於長期利率。'],
    '4g': ['利率期限結構理論', [58, 59], '預期理論＝完全替代；期限偏好（流動性貼水）＝部分替代、要加貼水；市場區隔＝不能替代。'],
    '4h': ['期限結構計算題', [58, 59], '長期利率＝各年短期利率的平均；流動性貼水理論再加上貼水。反推某年＝n 年總和－前面各年。'],
    '5a': ['銀行資產負債與存放款', [60, 62, 63], '放款是最大資產，存款是最大負債。短期≤1 年、中期 1–7 年、長期 7 年以上。實際利率＝名目利率÷(1－補償性存款比率)。'],
    '5b': ['銀行經營理論', [64], '自償性＝只做短期放款；移轉性＝資產可出售；預期收入＝看未來收入；負債管理＝主動借錢。'],
    '5c': ['CAMELS 評等', [64, 65], 'C 資本、A 資產品質、M 經營、E 獲利、L 流動性、S 市場風險敏感性。'],
    '5d': ['逆選擇與道德風險', [65], '逆選擇＝交易「前」，用信用評估、擔保品降低；道德風險＝交易「後」，用限制條款、監督降低。'],
    '5e': ['信用評估 3C 與 5C', [65, 66], '3C＝品格、能力、資本；5C 再加擔保品、事業狀況。資金用途屬於 5P。'],
    '5f': ['利率敏感缺口', [66, 67], '缺口＝利率敏感資產－利率敏感負債；利潤變動＝缺口×利率變動。正缺口升息賺，負缺口升息虧。'],
    '5g': ['資本適足率與巴塞爾協定', [67, 68], '資本適足率 10.5%、第一類資本 8.5%、普通股權益 7%。巴塞爾協定出自國際清算銀行（BIS）。'],
    '5h': ['準備金制度', [68, 69, 70, 71], '準備金按「負債」提存。超額＝實際－法定；自由＝超額－借入。流動性愈高，準備率愈高。提存期落後 3 天。'],
    '5i': ['準備金計算題', [70, 75], '實際準備＝庫存現金＋在央行存款。先算法定，再求超額，最後扣借入得自由準備。'],
    '5j': ['流動性比率規範', [71, 72, 74, 75], '流動準備比率 10%；農漁會存放比率上限 80%；LCR 與 NSFR 都要 100% 以上。'],
    '6a': ['央行目標與組織', [76, 77, 78], '目標：金融穩定、健全銀行業務、幣值穩定、協助經濟發展。理事會是貨幣政策最高決策機關；主計長是當然監事。'],
    '6b': ['央行的角色與獨立性', [80, 81, 82], '銀行的銀行＝最後貸款者、重貼現；政府的銀行＝經理國庫。不直接放款給企業。央行愈獨立，通膨率愈低。'],
    '6c': ['原始存款與引申存款', [83], '原始存款＝客戶存入現金或他行支票，貨幣供給不變；引申存款＝銀行放款創造，貨幣供給增加。'],
    '6d': ['存款創造計算題', [84, 85, 88], '簡單模型 ΔD＝ΔR÷r；有現金外流 ΔD＝(1－f)÷[1－(1－f)(1－r)]×ΔR。'],
    '6e': ['準備貨幣與央行資產負債表', [85, 86], '央行資產↑ → 準備貨幣↑；其他負債↑（政府存款、轉存款、定存單）→ 準備貨幣↓。準備貨幣＝通貨淨額＋實際準備。'],
    '6f': ['影響貨幣乘數的因素', [87, 88], '通貨比率 c、超額準備率 e、法定準備率上升 → 乘數下降。重貼現率不直接影響乘數。'],
    '6g': ['貨幣乘數計算題', [85, 87, 88], 'm＝(1＋c)÷(c＋r＋e)；M＝H×m。先把金額換成占活期存款的比率。'],
    '7a': ['公開市場操作', [92, 93, 94], '買券 → 貨幣↑ 利率↓。動態性＝主動改變；防衛性＝抵銷干擾（沖銷、附條件）；扭轉＝買長賣短、準備貨幣不變。'],
    '7b': ['貼現窗口與融通期限', [94, 95], '短期融通 10 天、工商票據 90 天、農業票據 180 天、擔保放款再融通 360 天。重貼現率最低。'],
    '7c': ['存款準備率政策', [95, 97], '準備率影響「貨幣乘數」，不影響貨幣基數；對所有銀行一致，具中立性。'],
    '7d': ['寬鬆與緊縮政策判斷', [92, 95, 97], '寬鬆：買券、降重貼現率、降準備率、買外匯。緊縮全部相反。'],
    '7e': ['操作、中間與最終目標', [98, 99, 100, 101], '我國：操作＝準備貨幣、中間＝M2、最終＝穩定物價。金融面干擾釘利率，實質面干擾釘數量。條件：可測、可控、相關。'],
    '7f': ['貨幣政策傳遞機制', [101, 102], '利率、信用分配、財富、資產選擇效果影響投資與消費；匯率效果影響進出口。'],
    '7g': ['貨幣政策時間落後', [102, 103], '內部落後＝認知＋行政；外部落後＝影響落後，通常最長。落後期間難以預測。'],
    '7h': ['權衡、法則與泰勒法則', [104, 105], '權衡＝看情勢調整（凱因斯）；法則＝照事先規則（傅利德曼）；泰勒法則看通膨與產出缺口。'],
  };
  // printed page -> page number in the PDF file
  const pdf = p => p <= 88 ? p - 45 : p <= 106 ? p - 44 : p - 60;
  const pages = a => `講義第 ${a.join('、')} 頁（PDF 第 ${a.map(pdf).join('、')} 頁）`;
  const NOW = () => Date.now();
  const quick = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- saved progress ---------- */
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const keep = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { } };
  const cfg = Object.assign({ ch: [4], pool: 'all', count: 20, time: 60, order: 'rand', part: {}, sfx: true, music: true }, load('mb.cfg', {}));
  let stat = load('mb.stat', {}); // id -> [answered, wrong, lastWasRight, timestamp, option order shown last]
  let log = load('mb.log', []); // newest first: {k, at, all, n, ok, sec, late, tag, ch, miss: [[id, pick, order]]}
  let wiped = load('mb.wiped', 0); // when progress was last cleared; older answers from other devices stay gone
  let doc = null, saving = false, dirty = false;
  async function push() {
    if (!doc || saving) { dirty = true; return; }
    saving = true; dirty = false;
    try { await doc.set({ stat, wiped }); } catch { }
    saving = false; if (dirty) push();
  }
  let pushT; const save = () => { keep('mb.stat', stat); clearTimeout(pushT); pushT = setTimeout(push, 2500); };
  async function cloud() {
    try {
      const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return;
      const id = await user.id(); if (!id) return;
      const d = db.doc(`data/users/${id}/progress`), snap = await d.get();
      if (!snap.exists && snap.metadata?.fromCache) return;
      const kept = snap.exists ? snap.data() : {}, far = kept.stat || {}; let mine = wiped > (kept.wiped || 0);
      wiped = Math.max(wiped, kept.wiped || 0); keep('mb.wiped', wiped);
      const all = { ...far }; for (const k in stat) if (!all[k] || stat[k][3] > all[k][3]) { all[k] = stat[k]; mine = true; }
      for (const k in all) if (all[k][3] <= wiped) delete all[k];
      stat = all; keep('mb.stat', stat); doc = d; if (mine || dirty) push(); if (!$('home').hidden) home();
    } catch { }
  }

  /* ---------- sound ---------- */
  function audioUI() {
    Sound.set({ sfx: cfg.sfx, music: cfg.music });
    document.querySelectorAll('[data-au]').forEach(b => { const k = b.dataset.au; b.textContent = `${k === 'sfx' ? '音效' : '配樂'}：${cfg[k] ? '開' : '關'}`; b.setAttribute('aria-pressed', cfg[k]); });
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-au]'); if (!b) return; const k = b.dataset.au; cfg[k] = !cfg[k]; keep('mb.cfg', cfg); Sound.unlock(); audioUI(); Sound.fx('tap'); });

  /* ---------- screens ---------- */
  const scene = { home: Scene.make($('hero'), 'home'), quiz: Scene.make($('stage'), 'quiz'), result: Scene.make($('end'), 'end') };
  let view = 'home';
  function show(v) {
    view = v; Gloria.ready();
    for (const k of ['home', 'quiz', 'result', 'log']) { $(k).hidden = k !== v; if (k !== v) scene[k]?.stop(); }
    scrollTo(0, 0); scene[v]?.start(); Sound.hold(false); Sound.music(v === 'quiz' ? 'quiz' : 'home', v === 'result' ? 1.6 : 0);
  }

  /* ---------- home ---------- */
  let Q = [], byId = {};
  const rng = c => cfg.part[c] || LIM[c], cut = c => rng(c)[0] !== LIM[c][0] || rng(c)[1] !== LIM[c][1]; // chosen question numbers; is it less than the whole chapter?
  const within = (q, c = +q.id[0]) => +q.id.slice(2) >= rng(c)[0] && +q.id.slice(2) <= rng(c)[1];
  const span = ([a, b]) => a === b ? `第 ${a} 題` : `第 ${a}–${b} 題`;
  const inCh = () => Q.filter(q => cfg.ch.includes(+q.id[0]) && within(q));
  const pool = kind => inCh().filter(q => kind === 'all' || (kind === 'new' ? !stat[q.id] : stat[q.id] && !stat[q.id][2]));
  const SEG = {
    segPool: ['pool', [['all', '全部題目'], ['new', '沒做過的'], ['miss', '錯題本']]],
    segCount: ['count', [[10, '10 題'], [20, '20 題'], [30, '30 題'], [0, '全部']]],
    segTime: ['time', [[30, '30 秒'], [60, '60 秒'], [90, '90 秒'], [0, '不計時']]],
    segOrder: ['order', [['rand', '隨機'], ['seq', '照講義順序']]],
  };
  const tally = ids => { let n = 0, seen = 0, ok = 0; for (const q of ids) { n++; const s = stat[q.id]; if (s) { seen++; ok += s[2] ? 1 : 0; } } return { n, seen, ok }; };
  function home() {
    const all4 = cfg.ch.length === 4;
    $('worlds').innerHTML = [4, 5, 6, 7].map(c => {
      const t = tally(Q.filter(q => +q.id[0] === c));
      return `<button class="world" data-c="${c}" aria-pressed="${!all4 && cfg.ch.includes(c)}"><i aria-hidden="true">${!all4 && cfg.ch.includes(c) ? '✓' : ''}</i><span class="num">CH ${c}</span><b>${CH[c]}</b><small>${span(LIM[c])}</small><small>${t.seen ? `答對 ${t.ok}／${t.n}` : '還沒開始'}</small><span class="bar" aria-hidden="true"><span style="width:${t.n ? t.ok / t.n * 100 : 0}%"></span></span></button>`;
    }).join('') + `<button class="world mix" data-c="mix" aria-pressed="${all4}"><i aria-hidden="true">${all4 ? '✓' : ''}</i><b>全部混合</b><small>四章共 ${[4, 5, 6, 7].reduce((n, c) => n + rng(c)[1] - rng(c)[0] + 1, 0)} 題混著出。也可以只點選其中幾章來混合。</small></button>`;
    ranges();
    for (const id in SEG) {
      const [k, opts] = SEG[id];
      $(id).innerHTML = opts.map(([v, l]) => { const n = k === 'pool' && v !== 'all' ? pool(v).length : 1; return `<button data-v="${v}" aria-pressed="${cfg[k] === v}" ${Q.length && !n && cfg[k] !== v ? 'disabled' : ''}>${l}${k === 'pool' && Q.length && v !== 'all' ? ` ${n}` : ''}</button>`; }).join('');
    }
    if (Q.length) {
      const n = pool(cfg.pool).length, m = cfg.count ? Math.min(cfg.count, n) : n;
      $('start').disabled = !m;
      $('start').textContent = m ? `出發！${m} 題${m < n && cfg.ch.some(cut) ? `（範圍內有 ${n} 題）` : ''}` : !cfg.ch.length ? '先選一個章節' : cfg.pool === 'miss' ? '這個範圍沒有錯題' : '這個範圍都做過了';
    }
    const s = load('mb.run', null); $('resume').hidden = !(s && Q.length);
    if (s) $('resumeText').innerHTML = `<b>上次還沒闖完</b><br>已做 ${s.ans.length}／${s.ids.length} 題`;
    $('logText').innerHTML = log.length ? `<b>測驗紀錄</b><br>已保存 ${log.length} 輪，最近一輪答對 ${log[0].ok}／${log[0].n} 題` : '<b>測驗紀錄</b><br>開始作答後，每一輪都會保存在這裡';
    $('logGo').disabled = !log.length && !Object.keys(stat).length;
    // weakest topics so far
    const g = group(Object.keys(stat).filter(id => byId[id]).map(id => ({ id, ok: !!stat[id][2] }))).filter(x => x.bad).slice(0, 3);
    $('lifeBox').hidden = !g.length; $('life').innerHTML = g.map(weakHTML).join('');
    keep('mb.cfg', cfg);
  }
  // One row per chosen chapter: from question _ to question _. The rows are only rebuilt when the
  // chapters change, so typing keeps its cursor and a tap on another button is never swallowed.
  let rowsFor = null;
  function ranges() {
    const key = cfg.ch.join(''), box = $('ranges'); $('rangeSet').hidden = !key;
    if (key !== rowsFor) {
      rowsFor = key;
      box.innerHTML = cfg.ch.map(c => { const f = (k, l) => `<input data-k="${k}" type="text" inputmode="numeric" maxlength="3" autocomplete="off" enterkeyhint="done" value="${rng(c)[k]}" aria-label="第${'四五六七'[c - 4]}章${l}">`; return `<div class="range" data-c="${c}"><p><b>CH ${c}　${CH[c]}</b><small></small></p><div><span>第</span>${f(0, '從第幾題開始')}<span>到</span>${f(1, '到第幾題結束')}<span>題</span><button class="mini" data-whole>整章</button></div></div>`; }).join('');
    }
    for (const r of box.children) { const c = +r.dataset.c, [a, b] = rng(c); r.querySelector('small').textContent = `共 ${b - a + 1} 題`; r.querySelector('button').setAttribute('aria-pressed', !cut(c)); }
  }
  const fillRow = r => r.querySelectorAll('input').forEach(i => { i.value = rng(+r.dataset.c)[i.dataset.k]; });
  $('ranges').addEventListener('input', e => {
    const r = e.target.closest('.range'), c = +r.dataset.c, [lo, hi] = LIM[c];
    let [a, b] = [...r.querySelectorAll('input')].map((i, k) => { const n = parseInt(i.value.normalize('NFKC').replace(/\D/g, ''), 10); return isNaN(n) ? LIM[c][k] : Math.min(hi, Math.max(lo, n)); });
    if (a > b) e.target.dataset.k === '0' ? b = a : a = b; // the end being typed wins, the other one follows
    cfg.part[c] = [a, b]; home();
  });
  $('ranges').addEventListener('focusin', e => { if (e.target.matches('input')) e.target.select(); });
  $('ranges').addEventListener('focusout', e => { if (e.target.matches('input')) fillRow(e.target.closest('.range')); });
  $('ranges').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) e.target.blur(); });
  $('ranges').addEventListener('click', e => { if (!e.target.closest('[data-whole]')) return; const r = e.target.closest('.range'); delete cfg.part[r.dataset.c]; fillRow(r); home(); Sound.fx('tap'); });
  $('worlds').onclick = e => {
    const b = e.target.closest('[data-c]'); if (!b) return; const c = b.dataset.c;
    if (c === 'mix') cfg.ch = cfg.ch.length === 4 ? [4] : [4, 5, 6, 7];
    else if (cfg.ch.length === 4) cfg.ch = [+c];
    else cfg.ch = cfg.ch.includes(+c) ? cfg.ch.filter(x => x !== +c) : [...cfg.ch, +c].sort();
    if (cfg.pool !== 'all' && !pool(cfg.pool).length) cfg.pool = 'all';
    home(); Sound.fx('tap'); $('worlds').querySelector(`[data-c="${c}"]`).focus({ preventScroll: true });
  };
  for (const id in SEG) $(id).onclick = e => { const b = e.target.closest('button'); if (!b) return; const [k, o] = SEG[id]; cfg[k] = o.find(x => String(x[0]) === b.dataset.v)[0]; home(); Sound.fx('tap'); $(id).querySelector(`[data-v="${b.dataset.v}"]`).focus({ preventScroll: true }); };
  $('resumeNo').onclick = () => { keep('mb.run', null); home(); };
  $('resumeGo').onclick = () => { const s = load('mb.run', null); if (s) begin(s); };

  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // Option order is a string such as "2013": place on screen -> original option. New questions keep the
  // handout's order; a repeated one gets a new order in which the right answer moves to another letter.
  const SAME = '0123';
  function order(q) {
    if (!stat[q.id]) return SAME;
    const last = stat[q.id][4] || SAME, pin = q.o[3].startsWith('以上'); let o; // "all of the above" stays last
    do o = shuffle([0, 1, 2, 3].slice(0, pin ? 3 : 4)).join('') + (pin ? 3 : ''); while (o.indexOf(q.a) === last.indexOf(q.a));
    return o;
  }
  const letter = (o, k) => 'ABCD'[o.indexOf(k)];
  function launch(list, seq, tag) { if (!list.length) return; const ids = list.map(q => q.id); begin({ ids: seq ? ids : shuffle(ids), ans: [], time: cfg.time, tag }); }
  function startRun() {
    let l = pool(cfg.pool); if (cfg.order === 'rand') l = shuffle(l.slice()); if (cfg.count) l = l.slice(0, cfg.count);
    const some = cfg.ch.filter(cut).map(c => (cfg.ch.length > 1 ? `CH ${c} ` : '') + span(rng(c))).join('、');
    launch(l, true, [some, { new: '沒做過的', miss: '錯題本' }[cfg.pool]].filter(Boolean).join('，'));
  }
  $('start').onclick = startRun;

  /* ---------- Gloria: watches every answer from the side of the stage ---------- */
  const Gloria = (() => {
    const who = $('gloria'), big = $('big'), bread = $('bread'); let moves = [], waits = [], spin;
    // her big drawings are two sheets, fetched after the questions; until they are in she stays in her corner
    const pen = big.getContext('2d'), near9 = { cols: 3, w: 750, h: 1000 }, act14 = { cols: 7, w: 540, h: 972 };
    const sheet = async (s, f) => { const r = await fetch(f); if (!r.ok) throw 0; const b = await r.blob(); if (window.createImageBitmap) s.img = await createImageBitmap(b); else { const m = new Image(); m.src = URL.createObjectURL(b); await m.decode(); s.img = m; } };
    const art = () => { sheet(near9, 'g-near.webp').catch(() => {}); sheet(act14, 'g-act.webp').catch(() => {}); new Image().src = 'g-bread.webp'; };
    const still = () => quick || !near9.img || !act14.img;
    function draw(s, n) { const h = s.h * big.width / s.w; pen.clearRect(0, 0, big.width, big.height); pen.drawImage(s.img, n % s.cols * s.w, (n / s.cols | 0) * s.h, s.w, s.h, 0, 0, big.width, h); }
    const pic = (s, n) => { clearInterval(spin); draw(s, n); }, loop = (s, list, ms) => { let i = 0; pic(s, list[0]); spin = setInterval(() => draw(s, list[++i % list.length]), ms); };
    const later = (f, ms) => waits.push(setTimeout(f, ms)), move = (el, ...a) => { const m = el.animate(...a); moves.push(m); return m; };
    function ready() { // sandwich back in hand
      waits.forEach(clearTimeout); moves.forEach(m => m.cancel()); waits = []; moves = []; clearInterval(spin);
      who.className = ''; $('say').hidden = $('shout').hidden = $('dash').hidden = bread.hidden = true; document.querySelectorAll('.crumb').forEach(c => c.remove());
    }
    // where she stands (corner, half size of the big drawing) and right in front of the player
    const corner = () => { const h = who.getBoundingClientRect(); return [h.left + h.width / 2, h.top + h.height / 2, .5]; };
    const near = () => { const k = innerHeight * 1.35 / 270; return [innerWidth / 2 - 150 * k * .02, innerHeight * .1 + 135 * k, k]; };
    const pose = ([x, y, k], turn = 0) => `translate(${x}px,${y}px) rotate(${turn}deg) scale(${k})`;
    function rush(there, b = near()) { // leans back, then runs at the player, growing as she comes
      const a = corner(), steps = [{ transform: pose(a) }, { transform: pose([a[0] + 5, a[1] + 4, .44], 7), offset: .2 }];
      for (let i = 1; i <= 12; i++) {
        const p = i / 12, z = p ** 2.4, hop = Math.abs(Math.sin(p * Math.PI * 3)) * 14 * (1 - p * .5);
        steps.push({ transform: pose([a[0] + (b[0] - a[0]) * p ** 1.5, a[1] + (b[1] - a[1]) * z - hop, a[2] + (b[2] - a[2]) * z], i === 12 ? 0 : Math.sin(p * Math.PI * 6) * 5), offset: .2 + p * .8 });
      }
      who.className = 'away'; $('dash').hidden = false; loop(act14, [0, 1, 2, 1], 90);
      move($('lines'), [{ opacity: 0 }, { opacity: 0, offset: .25 }, { opacity: 1 }], { duration: 600, fill: 'forwards' });
      move(big, steps, { duration: 600, fill: 'forwards' });
      later(() => { move(big, [{ transform: pose([b[0], b[1], b[2] * 1.06]) }, { transform: pose(b) }], { duration: 140, easing: 'ease-out', fill: 'forwards' }); there(b); }, 600);
    }
    function back(after) { // shrinks away into her corner
      const a = corner(); $('shout').hidden = true; loop(act14, after ? [3, 4, 5, 4] : [0, 1, 2, 1], 90);
      move($('lines'), [{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
      move(big, [{ transform: pose(a) }], { duration: 300, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
      later(() => { clearInterval(spin); $('dash').hidden = true; who.className = after; }, 300);
    }
    const reel = (s, list, ms) => list.forEach((n, i) => later(() => pic(s, n), i * ms));
    function burst(x, y, n, reach, cls, cols) {
      for (let i = 0; i < n; i++) {
        const c = document.createElement('i'), a = Math.random() * 6.3, d = reach * (.45 + Math.random() * .55); c.className = cls; c.style.cssText = `left:${x}px;top:${y}px;background:${cols[i % cols.length]}`; document.body.append(c);
        move(c, [{ transform: 'translate(0,0)' }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d * .7 - 20}px)`, opacity: 1, offset: .45 }, { transform: `translate(${Math.cos(a) * d * 1.25}px,${Math.sin(a) * d * .7 + 130}px)`, opacity: 0 }], { duration: 700, easing: 'ease-out', fill: 'forwards' }).onfinish = () => c.remove();
      }
    }
    function cheer() { // a bite, then thumbs up
      reel(near9, [0, 1, 2], 90);
      later(() => {
        loop(near9, [3, 4, 5, 4], 120); $('shout').hidden = false;
        move($('shout'), [{ transform: 'scale(0) rotate(-4deg)' }, { transform: 'scale(1.2) rotate(-4deg)', offset: .65 }, { transform: 'scale(1) rotate(-4deg)' }], { duration: 240, easing: 'ease-out' });
        later(() => back(''), 820); later(() => { $('say').hidden = false; }, 1120);
      }, 270);
    }
    function praise(leap) {
      ready(); if (still()) { $('say').hidden = false; return; }
      if (!leap) return rush(cheer);
      const mid = [innerWidth / 2, innerHeight * .5, innerHeight * .9 / 270];
      rush(() => { // crouches, jumps, punches the coin block, lands, comes right up close
        reel(act14, [6, 7, 8, 9, 10, 11], 80);
        later(() => { pic(act14, 12); burst(mid[0], mid[1] - 106 * mid[2], 22, 230, 'crumb gold', ['#ffcb2e', '#ffdf7a', '#f7a823']); }, 480);
        later(() => pic(act14, 13), 720);
        later(() => { pic(near9, 0); move(big, [{ transform: pose(mid) }, { transform: pose(near()) }], { duration: 200, easing: 'ease-in', fill: 'forwards' }); }, 800);
        later(cheer, 960);
      }, mid);
    }
    function toss(landed) {
      ready(); if (still()) { who.className = 'empty'; return landed(); }
      rush(b => { pic(near9, 7); later(() => { // throws from right in front of the player
        pic(near9, 8); bread.hidden = false;
        const s = [b[0] + Math.max(0, Math.min(18, 68 - innerWidth / 2 / b[2])) * b[2], b[1], b[2] * 1.05]; move(big, [{ transform: pose(s) }], { duration: 110, easing: 'ease-out', fill: 'forwards' }); // a step aside on narrow screens keeps the hand in view
        const x = s[0] - 48 * b[2] - innerWidth / 2, y = b[1] - 64 * b[2] - innerHeight * .46;
        const at = (px, py, turn, sx, sy = sx) => `translate(${px}px,${py}px) rotate(${turn}deg) scale(${sx},${sy})`, start = b[2] / 5.6;
        move(bread, [{ transform: at(x, y, -28, start) }, { transform: at(x * .5, y * .5 - 40, 150, start * 1.15), offset: .5 }, { transform: at(0, 0, 352, 1.5) }], { duration: 240, easing: 'ease-in', fill: 'forwards' });
        later(() => { // hits the screen, squashes, then slides off
          landed();
          move(bread, [{ transform: at(0, 0, -8, 1.7, 1.25) }, { transform: at(0, 4, -8, 1.45, 1.4), offset: .2 }, { transform: at(0, 10, -8, 1.4), opacity: 1, offset: .5 }, { transform: at(0, 230, -14, 1.4), opacity: 0 }], { duration: 760, easing: 'ease-in', fill: 'forwards' }).onfinish = () => { bread.hidden = true; };
          burst(innerWidth / 2, innerHeight * .46, 18, 220, 'crumb', ['#6cc644', '#e2402c', '#f29aa0', '#ffd84a', '#e8a952']);
          later(() => back('empty'), 300);
        }, 240);
      }, 170); });
    }
    return { ready, praise, toss, art };
  })();

  /* ---------- quiz ---------- */
  let beeped = 6, run, cur, left, total, live = false, paused = false, tick;
  const parked = () => ({ k: run.k, ids: run.ids, ans: run.ans, time: run.time, ord: run.ord, tag: run.tag });
  function begin(s) { // s = {k, ids, ans:[{id, pick (original option), ok, sec}], time, ord:{id: order}, tag}
    s.ids = s.ids.filter(id => byId[id]); run = s; run.k ||= NOW(); run.ord ||= {};
    run.ids.forEach((id, i) => { run.ord[id] ||= i < run.ans.length ? SAME : order(byId[id]); });
    if (run.ans.length >= run.ids.length) return finish();
    show('quiz'); Sound.fx('start'); scene.quiz.reset(run.ids.length, run.ans.map(a => a.ok)); scene.quiz.start(run.ids.length); ask();
  }
  function ask() {
    const i = run.ans.length; cur = byId[run.ids[i]];
    $('prog').textContent = `${i + 1}/${run.ids.length}`; $('coins').textContent = run.ans.filter(a => a.ok).length;
    $('where').textContent = `第 ${'四五六七'[cur.id[0] - 4]}章　第 ${cur.id.slice(2)} 題`;
    $('stem').textContent = cur.q;
    const ord = run.ord[cur.id];
    $('opts').innerHTML = [...ord].map((o, k) => `<button class="opt" data-k="${k}"><b>${'ABCD'[k]}</b><span>${esc(cur.o[o])}</span></button>`).join('');
    Gloria.ready(); $('fb').innerHTML = ''; $('fb').className = ''; $('card').classList.remove('shake', 'pop');
    $('next').hidden = true; $('hint').hidden = false; $('hint').textContent = ord === SAME ? '選一個答案' : '這題做過了，選項順序已更換';
    beeped = 6; total = left = run.time * (cur.s ? 2 : 1); $('timer').hidden = !total; live = true; paint();
    scrollTo(0, 0); let at = performance.now(); clearInterval(tick);
    let spent = 0; run.spent = () => spent;
    // short capped steps, so a locked phone or hidden tab does not use up the time
    tick = setInterval(() => {
      const n = performance.now(), d = Math.min(.3, (n - at) / 1000); at = n;
      if (!live || paused || document.hidden) return;
      spent += d; if (!total) return; left -= d; paint(); if (left <= 0) answer(-1);
    }, 100);
  }
  function paint() {
    if (!total) { $('secs').textContent = '不計時'; $('secs').className = ''; return; }
    const low = left <= 10, n = Math.ceil(left); if (n > 0 && n <= 5 && n < beeped) { beeped = n; Sound.fx('tick'); }
    $('secs').textContent = `剩 ${Math.max(0, Math.ceil(left))} 秒${cur.s ? '（計算題加倍）' : ''}`; $('secs').className = low ? 'low' : '';
    $('timer').classList.toggle('low', low); $('timer').firstElementChild.style.width = Math.max(0, left / total * 100) + '%';
  }
  function answer(k) { // k: place on screen, -1 when time ran out
    if (!live) return; live = false; clearInterval(tick);
    const i = run.ans.length, ord = run.ord[cur.id], at = ord.indexOf(cur.a), ok = k === at; run.ans.push({ id: cur.id, pick: k < 0 ? -1 : +ord[k], ok, sec: Math.round(run.spent()) });
    const s = stat[cur.id] || [0, 0, 0, 0]; stat[cur.id] = [s[0] + 1, s[1] + (ok ? 0 : 1), ok ? 1 : 0, NOW(), ord]; save(); record();
    keep('mb.run', run.ans.length < run.ids.length ? parked() : null);
    $('opts').querySelectorAll('button').forEach((b, j) => {
      b.disabled = true; const right = j === at, mine = j === k;
      b.classList.add(right ? 'right' : mine ? 'wrong' : 'dim');
      if (right || mine) b.insertAdjacentHTML('beforeend', `<em>${right ? '✓ 正確答案' : '✗ 你選的'}</em>`);
    });
    let streak = 0; for (let j = i; j >= 0 && run.ans[j].ok; j--) streak++;
    $('fb').className = `fb ${ok ? 'ok' : 'no'}`;
    $('fb').innerHTML = `<h3>${ok ? (streak > 2 ? `答對了，連對 ${streak} 題！` : '答對了！') : k < 0 ? `時間到，答案是 ${'ABCD'[at]}` : `答錯了，答案是 ${'ABCD'[at]}`}</h3>${why(cur, ord)}`;
    if (ok) { scene.quiz.hit(i); Gloria.praise(streak % 3 === 0); $('card').classList.add('pop'); $('coins').textContent = run.ans.filter(a => a.ok).length; Sound.fx(streak % 3 ? 'right' : 'streak'); }
    else { scene.quiz.miss(i); Gloria.toss(() => $('card').classList.add('shake')); Sound.fx(k < 0 ? 'timeup' : 'wrong'); }
    $('hint').hidden = true; $('next').hidden = false; $('next').textContent = run.ans.length < run.ids.length ? '下一題' : '看結果';
    $('next').focus({ preventScroll: true });
    if (!ok) setTimeout(() => { const r = $('fb').getBoundingClientRect(), max = innerHeight - 110; if (r.bottom > max && view === 'quiz') scrollBy({ top: Math.min(r.bottom - max, r.top - 90), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }, 450);
  }
  // explanations name options as (A)(C); point them at the letters shown on screen
  const relabel = (t, o) => t.replace(/(?:\([A-D]\))+/g, m => [...m.matchAll(/[A-D]/g)].map(x => letter(o, 'ABCD'.indexOf(x[0]))).sort().map(x => `(${x})`).join(''));
  const why = (q, o) => `<p>${esc(relabel(q.e, o))}</p>${q.s ? `<p class="calc"><b>算式</b>　${esc(q.s)}</p>` : ''}<p class="ref">複習：${pages(q.p)}</p>`;
  $('opts').onclick = e => { const b = e.target.closest('.opt'); if (b && !paused) answer(+b.dataset.k); };
  $('next').onclick = () => { if (live) return; if (run.ans.length < run.ids.length) { scene.quiz.go(run.ans.length); Sound.fx('step'); ask(); } else finish(); };
  function pause(on) { if (on) Sound.fx('pause'); Sound.hold(on); paused = on; $('paused').hidden = !on; if (on) $('unpause').focus(); }
  $('pause').onclick = () => pause(true); $('unpause').onclick = () => pause(false);
  $('finish').onclick = () => { pause(false); clearInterval(tick); live = false; keep('mb.run', null); run.ans.length ? finish() : (show('home'), home()); };
  $('leave').onclick = () => { pause(false); clearInterval(tick); live = false; if (run.ans.length < run.ids.length) keep('mb.run', parked()); show('home'); home(); };
  addEventListener('keydown', e => {
    if (view !== 'quiz' || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape') return pause(!paused);
    if (paused) return; const k = '1234'.indexOf(e.key) >= 0 ? '1234'.indexOf(e.key) : 'abcd'.indexOf(e.key.toLowerCase());
    if (k >= 0 && e.key.length === 1 && live) answer(k);
  });

  /* ---------- result ---------- */
  function group(ans) { // [{id, ok}] -> topics, weakest first
    const m = {}; for (const a of ans) { const q = byId[a.id], g = m[q.t] ||= { t: q.t, n: 0, bad: 0, p: new Set() }; g.n++; if (!a.ok) { g.bad++; q.p.forEach(p => g.p.add(p)); } }
    return Object.values(m).sort((a, b) => b.bad / b.n * Math.sqrt(b.bad) - a.bad / a.n * Math.sqrt(a.bad) || b.bad - a.bad);
  }
  const weakHTML = g => { const [name, , tip] = TOPIC[g.t]; return `<div class="weak"><h3>CH ${g.t[0]}　${name}</h3><div class="row"><span class="bar" aria-hidden="true"><span style="width:${g.bad / g.n * 100}%"></span></span><small>錯 ${g.bad}／${g.n} 題</small></div><p class="ref">複習：${pages([...g.p].sort((a, b) => a - b))}</p><p>${tip}</p><button class="mini" data-t="${g.t}">只練這個主題</button></div>`; };
  const missHTML = (id, pick, o) => { const q = byId[id]; return `<details><summary>${q.id.replace('-', '－')}　${esc(q.q)}</summary><p>${pick < 0 ? '時間到，沒有作答' : `你選 (${letter(o, pick)}) ${esc(q.o[pick])}`}</p><p><b>正確答案 (${letter(o, q.a)}) ${esc(q.o[q.a])}</b></p>${why(q, o)}</details>`; };
  function finish() {
    keep('mb.run', null); const A = run.ans, n = A.length, ok = A.filter(a => a.ok).length, pct = Math.round(ok / n * 100), miss = A.filter(a => !a.ok);
    let best = 0, c = 0; for (const a of A) { c = a.ok ? c + 1 : 0; best = Math.max(best, c); }
    const sec = Math.round(A.reduce((s, a) => s + a.sec, 0) / n), late = A.filter(a => a.pick < 0).length;
    scene.result.end(ok / n); show('result');
    $('score').innerHTML = `<div class="score"><strong>${pct}</strong><h1>${pct === 100 ? '完美通關！' : pct >= 80 ? '順利通關！' : pct >= 60 ? '過關了，再補幾個洞' : '這關還要再練一次'}</h1><span>答對 ${ok}／${n} 題</span></div><p class="facts"><span>最長連對 ${best} 題</span><span>平均每題 ${sec} 秒</span>${late ? `<span>超時 ${late} 題</span>` : ''}</p>`;
    const g = group(A), bad = g.filter(x => x.bad), good = g.filter(x => !x.bad);
    $('weakTitle').textContent = bad.length ? '需要加強的地方' : '這一輪沒有弱點';
    $('weak').innerHTML = bad.map(weakHTML).join('') + (good.length ? `<p style="margin-top:8px"><b>這一輪全對的主題：</b>${good.map(x => TOPIC[x.t][0]).join('、')}</p>` : '');
    $('missBox').hidden = !miss.length; $('redo').disabled = !miss.length; $('missTitle').textContent = `錯題回顧（${miss.length} 題）`;
    $('miss').innerHTML = miss.map(a => missHTML(a.id, a.pick, run.ord[a.id])).join('');
    Sound.fx(pct >= 60 ? 'win' : 'lose');
  }
  const drill = e => { const b = e.target.closest('[data-t]'); if (b) launch(Q.filter(q => q.t === b.dataset.t), false, `主題：${TOPIC[b.dataset.t][0]}`); };
  $('weak').onclick = drill; $('life').onclick = drill;
  $('redo').onclick = () => launch(run.ans.filter(a => !a.ok).map(a => byId[a.id]), false, '重做錯題');
  $('again').onclick = () => { if (!pool(cfg.pool).length) cfg.pool = 'all'; startRun(); };
  $('toHome').onclick = () => { show('home'); home(); };

  /* ---------- past rounds ---------- */
  // Saved after every answer, so a round that was never finished keeps its mistakes too.
  function record() {
    const A = run.ans, e = { k: run.k, at: NOW(), all: run.ids.length, n: A.length, ok: A.filter(a => a.ok).length, sec: A.reduce((s, a) => s + a.sec, 0), late: A.filter(a => a.pick < 0).length, tag: run.tag || '', ch: [...new Set(run.ids.map(id => id[0]))].sort().join(''), miss: A.filter(a => !a.ok).map(a => [a.id, a.pick, run.ord[a.id]]) };
    log = [e, ...log.filter(x => x.k !== e.k)].slice(0, 200); keep('mb.log', log);
  }
  const when = t => { const d = new Date(t), two = n => String(n).padStart(2, '0'); return `${d.getFullYear() === new Date().getFullYear() ? '' : d.getFullYear() + '/'}${d.getMonth() + 1}/${d.getDate()} ${two(d.getHours())}:${two(d.getMinutes())}`; };
  function logPage() {
    $('rounds').innerHTML = log.map(r => { const pct = Math.round(r.ok / r.n * 100); return `<details class="box round" data-r="${r.k}"><summary><span class="num">${pct}</span><span><b>${when(r.at)}</b><small>${r.ch.length === 4 ? '四章混合' : `CH ${[...r.ch].join('、')}`}${r.tag ? `，${esc(r.tag)}` : ''}</small><small>答對 ${r.ok}／${r.n} 題${r.miss.length ? `，錯 ${r.miss.length} 題` : ''}${r.n < r.all ? `（共 ${r.all} 題，沒做完）` : ''}</small></span><button class="mini del" data-del aria-label="刪除 ${when(r.at)} 這一輪">刪除</button></summary><div></div></details>`; }).join('') || '<p class="box panel">還沒有測驗紀錄。開始作答後，每一輪都會保存在這裡。</p>';
    $('wipeLog').hidden = !log.length; $('wipeAll').disabled = !log.length && !Object.keys(stat).length;
    show('log');
  }
  $('rounds').addEventListener('toggle', e => { // fill a round in when it is first opened
    const d = e.target.closest('.round'); if (e.target !== d || !d.open || d.lastElementChild.innerHTML) return;
    const r = log.find(x => x.k === +d.dataset.r), miss = r.miss.filter(m => byId[m[0]]);
    d.lastElementChild.innerHTML = `<p class="facts"><span>平均每題 ${Math.round(r.sec / r.n)} 秒</span>${r.late ? `<span>超時 ${r.late} 題</span>` : ''}</p>` + (miss.length ? `<button class="btn" data-redo>重做這 ${miss.length} 題</button>${miss.map(m => missHTML(...m)).join('')}` : '<p>這一輪全部答對，沒有錯題。</p>');
  }, true);
  const sure = (title, text, label) => new Promise(done => { // asks first: nothing deleted here can be brought back
    const d = $('sure'); $('sureTitle').textContent = title; $('sureText').textContent = text; $('sureYes').textContent = label;
    d.returnValue = ''; d.onclose = () => done(d.returnValue === 'yes'); d.showModal(); $('sureNo').focus();
  });
  $('sureYes').onclick = () => $('sure').close('yes'); $('sureNo').onclick = () => $('sure').close('');
  const open = k => { const s = load('mb.run', null); return s && (k == null || s.k === k); }; // an unfinished round would save itself again
  $('rounds').addEventListener('click', async e => {
    const b = e.target.closest('[data-del]'); if (!b) return; e.preventDefault(); const r = log.find(x => x.k === +b.closest('.round').dataset.r);
    if (!await sure('刪除這一輪？', `${when(r.at)}，答對 ${r.ok}／${r.n} 題。${open(r.k) ? '這一輪還沒做完，刪除後也不能繼續。' : ''}刪除後無法復原，錯題本和答對進度不受影響。`, '刪除')) return;
    if (open(r.k)) keep('mb.run', null); log = log.filter(x => x.k !== r.k); keep('mb.log', log); logPage();
  });
  $('wipeLog').onclick = async () => {
    if (!await sure('清除全部測驗紀錄？', `會刪除 ${log.length} 輪紀錄${open() ? '，還沒做完的那一輪也不能繼續' : ''}。刪除後無法復原，錯題本和答對進度會保留。`, '全部清除')) return;
    keep('mb.run', null); log = []; keep('mb.log', null); logPage();
  };
  $('wipeAll').onclick = async () => {
    if (!await sure('全部從頭開始？', '測驗紀錄、錯題本和各章答對進度都會刪除，無法復原。', '全部刪除')) return;
    keep('mb.run', null); log = []; keep('mb.log', null); stat = {}; wiped = NOW(); keep('mb.wiped', wiped); cfg.pool = 'all'; save(); logPage();
  };
  $('rounds').onclick = e => { const b = e.target.closest('[data-redo]'); if (!b) return; const r = log.find(x => x.k === +b.closest('.round').dataset.r); launch(r.miss.map(m => byId[m[0]]).filter(Boolean), false, '重做錯題'); };
  $('logGo').onclick = $('toLog').onclick = () => { logPage(); Sound.fx('tap'); };
  $('logBack').onclick = () => { show('home'); home(); Sound.fx('tap'); };

  /* ---------- boot: loading screen ---------- */
  const intro = Scene.make($('intro'), 'load'); intro.start(); audioUI(); home();
  const BYTES = 101269; // size of questions.json, for the progress bar
  let got = 0, shown = 0, ready = false, entered = false;
  function enter() {
    if (entered) return; entered = true; Sound.unlock();
    show('home'); home(); $('boot').classList.add('out');
    setTimeout(() => { $('boot').hidden = true; intro.stop(); }, quick ? 0 : 600);
  }
  const bar = setInterval(() => { // the bar eases toward the bytes received, so a fast load still reads as a run
    const goal = ready ? 1 : Math.min(.95, got / BYTES); shown = quick ? goal : Math.min(goal, shown + .035);
    $('loadBar').style.width = shown * 100 + '%'; $('loadPct').textContent = Math.round(shown * 100) + '%';
    if (shown >= 1) { clearInterval(bar); $('loading').hidden = true; $('enter').hidden = false; $('enter').focus({ preventScroll: true }); }
  }, 50);
  $('enter').onclick = () => { if (!Q.length) return location.reload(); enter(); Sound.fx('start'); };
  for (const t of ['touchend', 'click', 'keydown']) addEventListener(t, () => { if (entered) Sound.unlock(); }, { capture: true, passive: true });
  (async () => {
    const r = await fetch('questions.json'); if (!r.ok) throw 0;
    let text = ''; const dec = new TextDecoder();
    if (r.body) { const rd = r.body.getReader(); for (;;) { const { done, value } = await rd.read(); if (done) break; got += value.length; text += dec.decode(value, { stream: true }); } text += dec.decode(); } else text = await r.text();
    Q = JSON.parse(text); byId = Object.fromEntries(Q.map(q => [q.id, q])); ready = true; home(); Sound.load(); Gloria.art(); if (window.claude?.use) cloud();
    // after a republish reloads the page, drop back into the round that was open
    const hot = window.claude?.hot, back = d => { const s = load('mb.run', null); if (d?.view === 'quiz' && s && !entered) { enter(); begin(s); } };
    hot?.snapshot?.(() => ({ view })); hot?.ready ? hot.ready(back) : back(hot?.data);
  })().catch(() => { clearInterval(bar); $('loadText').textContent = '題庫載入失敗'; $('loadPct').textContent = '請檢查網路後再試一次'; $('enter').textContent = '重新載入'; $('enter').hidden = false; });
}
