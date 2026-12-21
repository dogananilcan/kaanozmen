/* Kaan Özmen Sanat Merkezi — Nota Avı oyunu ve günün sözü */
(function () {
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a, n) => shuffle(a).slice(0, n);

  /* ---------------- günün sözü ---------------- */
  const QUOTES = [
    ['Müzik olmasaydı, hayat bir hata olurdu.', 'Friedrich Nietzsche'],
    ['Müzik, söylenemeyeni ve üzerine susmanın imkânsız olduğunu dile getirir.', 'Victor Hugo'],
    ['Müzik, duyguların kısa yoludur.', 'Lev Tolstoy'],
    ['Hayat demek müzik demektir. Müzik ile ilgisi olmayan mahlûk insan değildir.', 'Mustafa Kemal Atatürk'],
    ['Sanatsız kalan bir milletin hayat damarlarından biri kopmuş olur.', 'Mustafa Kemal Atatürk'],
    ['Her çocuk bir sanatçıdır. Sorun, büyüdükten sonra da sanatçı kalabilmektir.', 'Pablo Picasso'],
    ['Sanat, gördüğün şey değil; başkalarına gösterdiğindir.', 'Edgar Degas'],
    ['Dans, ruhun gizli dilidir.', 'Martha Graham'],
    ['Doksan yaşında neden hâlâ çalışıyorum? Çünkü hâlâ ilerlediğimi hissediyorum.', 'Pablo Casals'],
    ['Müzik, bilgelik ve felsefeden daha yüce bir vahiydir.', 'Ludwig van Beethoven'],
    ['Basit olmak zordur; ama sonunda sanatın en yüce noktası sadeliktir.', 'Frédéric Chopin'],
    ['Müzik notaların içinde değil, aralarındaki sessizliktedir.', 'W. A. Mozart’a atfedilir'],
  ];
  const TIPS = [
    'Her gün 15 dakika düzenli çalışmak, haftada bir kez 2 saat çalışmaktan daha etkilidir.',
    'Zor bir pasajı önce yavaş çalın; hız, doğru tekrarla kendiliğinden gelir.',
    'Metronomla çalışmak ritim duygunuzu güçlendirir. Rahat bir tempoyla başlayın.',
    'Çalmadan önce birkaç dakika ısınma yapın: parmaklar, bilekler, omuzlar.',
    'Kendinizi kaydedip dinleyin; çalarken fark etmediğiniz şeyleri duyarsınız.',
    'Sevdiğiniz bir parçayı dinlerken ritme eşlik etmek kulağınızı geliştirir.',
    'Dans çalışmasından önce mutlaka ısının, sonrasında esneyin.',
    'Resim yaparken ışığın nereden geldiğine bakın; gölgeler biçimi anlatır.',
    'Sesinizi korumak için bol su için ve bağırmaktan kaçının.',
    'Hata yapmaktan korkmayın; her hata bir sonraki çalışmanın notudur.',
  ];
  function quoteOfDay(offset = 0) {
    const all = [...QUOTES.map(q => ({ t: q[0], a: q[1] })), ...TIPS.map(t => ({ t, a: 'Günün ipucu' }))];
    const d = new Date(); const n = Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 864e5);
    return all[((n + offset) % all.length + all.length) % all.length];
  }

  /* ---------------- ses ---------------- */
  let ac = null, muted = false;
  try { muted = localStorage.getItem('ko-mute') === '1'; } catch (_) {}
  function tone(freq, dur = 0.6, type = 'triangle', vol = 0.25) {
    if (muted) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(), o2 = ac.createOscillator(), g2 = ac.createGain();
      o.type = type; o.frequency.value = freq; o2.type = 'sine'; o2.frequency.value = freq * 2;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      g2.gain.setValueAtTime(0.0001, t); g2.gain.exponentialRampToValueAtTime(vol / 4, t + 0.015); g2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.6);
      o.connect(g).connect(ac.destination); o2.connect(g2).connect(ac.destination);
      o.start(t); o2.start(t); o.stop(t + dur); o2.stop(t + dur);
    } catch (_) {}
  }
  const ding = () => { tone(784, 0.18, 'sine', 0.2); setTimeout(() => tone(1175, 0.35, 'sine', 0.2), 110); };
  const buzz = () => tone(140, 0.35, 'sawtooth', 0.08);

  /* ---------------- porte ---------------- */
  const NOTES = [ // step: alt çizgi Mi(E4)=0
    { n: 'Do', s: -2, f: 261.63 }, { n: 'Re', s: -1, f: 293.66 }, { n: 'Mi', s: 0, f: 329.63 }, { n: 'Fa', s: 1, f: 349.23 },
    { n: 'Sol', s: 2, f: 392.0 }, { n: 'La', s: 3, f: 440.0 }, { n: 'Si', s: 4, f: 493.88 }, { n: 'Do', s: 5, f: 523.25 },
    { n: 'Re', s: 6, f: 587.33 }, { n: 'Mi', s: 7, f: 659.25 }, { n: 'Fa', s: 8, f: 698.46 }, { n: 'Sol', s: 9, f: 783.99 }, { n: 'La', s: 10, f: 880.0 },
  ];
  const NAMES = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
  const CLEF = '<path d="M42 118c-9 1-14-7-9-13 6-6 15-1 13 7-2 9-18 9-21-3-4-17 24-29 24-52 0-12-8-16-10-6-3 15 7 63 7 79 0 10-8 12-12 6" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>';
  function staffSVG(step, head = 'fill', opts = {}) {
    const W = 300, y0 = 104, gap = 12, x = opts.x || 175, y = y0 - step * gap / 2;
    let s = `<svg class="staff-q" viewBox="0 0 ${W} 150" role="img" aria-label="Porte üzerinde bir nota">`;
    for (let i = 0; i < 5; i++) s += `<line x1="12" x2="${W - 12}" y1="${y0 - i * gap}" y2="${y0 - i * gap}" stroke="currentColor" stroke-width="1.6"/>`;
    if (opts.clef !== false) s += `<g transform="translate(6 -8)">${CLEF}</g>`;
    for (let k = -2; k >= step; k -= 2) s += `<line x1="${x - 15}" x2="${x + 15}" y1="${y0 - k * gap / 2}" y2="${y0 - k * gap / 2}" stroke="currentColor" stroke-width="1.6"/>`;
    for (let k = 10; k <= step; k += 2) s += `<line x1="${x - 15}" x2="${x + 15}" y1="${y0 - k * gap / 2}" y2="${y0 - k * gap / 2}" stroke="currentColor" stroke-width="1.6"/>`;
    s += noteGlyph(x, y, step < 4 ? 'up' : 'down', head);
    return s + '</svg>';
  }
  function noteGlyph(x, y, dir, kind) {
    const hollow = kind === 'whole' || kind === 'half' || kind === 'dhalf';
    let g = `<ellipse cx="${x}" cy="${y}" rx="${kind === 'whole' ? 9 : 7.6}" ry="5.6" transform="rotate(-20 ${x} ${y})" fill="${hollow ? 'var(--card)' : 'currentColor'}" stroke="currentColor" stroke-width="2.2"/>`;
    if (kind === 'whole') return g;
    const up = dir === 'up', sx = up ? x + 6.6 : x - 6.6, sy2 = up ? y - 38 : y + 38;
    g += `<line x1="${sx}" x2="${sx}" y1="${y}" y2="${sy2}" stroke="currentColor" stroke-width="2"/>`;
    const flags = kind === 'eighth' ? 1 : kind === 'sixteenth' ? 2 : 0;
    for (let i = 0; i < flags; i++) {
      const fy = sy2 + (up ? i * 9 : -i * 9);
      g += up ? `<path d="M${sx} ${fy} c 2 9 14 11 10 24" fill="none" stroke="currentColor" stroke-width="2.4"/>`
              : `<path d="M${sx} ${fy} c 2 -9 14 -11 10 -24" fill="none" stroke="currentColor" stroke-width="2.4"/>`;
    }
    if (kind === 'dhalf') g += `<circle cx="${x + 15}" cy="${y - 2}" r="2.8" fill="currentColor"/>`;
    return g;
  }
  const DURS = [
    { k: 'whole', a: 'Birlik nota · 4 vuruş' }, { k: 'half', a: 'İkilik nota · 2 vuruş' }, { k: 'dhalf', a: 'Noktalı ikilik · 3 vuruş' },
    { k: 'quarter', a: 'Dörtlük nota · 1 vuruş' }, { k: 'eighth', a: 'Sekizlik nota · ½ vuruş' }, { k: 'sixteenth', a: 'Onaltılık nota · ¼ vuruş' },
  ];
  function durSVG(k) { return `<svg class="staff-q" viewBox="0 0 300 150" role="img" aria-label="Bir nota değeri">${noteGlyph(150, 92, 'up', k)}</svg>`; }

  /* ---------------- bilgi soruları ---------------- */
  const KNOW = [
    ['Piyanoda standart olarak kaç tuş vardır?', '88', ['61', '76', '96']],
    ['Notaların yazıldığı beş paralel çizgiye ne denir?', 'Porte', ['Ölçü', 'Anahtar', 'Akor']],
    ['Sol anahtarı hangi çizgideki notayı “Sol” olarak belirler?', 'Alttan 2. çizgi', ['Alttan 1. çizgi', 'Alttan 3. çizgi', 'En üst çizgi']],
    ['Bir oktavda kaç yarım ses vardır?', '12', ['7', '8', '10']],
    ['Diyez (♯) işareti sesi nasıl değiştirir?', 'Yarım ses inceltir', ['Yarım ses kalınlaştırır', 'Bir tam ses inceltir', 'Sesi uzatır']],
    ['Bemol (♭) işareti sesi nasıl değiştirir?', 'Yarım ses kalınlaştırır', ['Yarım ses inceltir', 'Sesi kısaltır', 'Bir oktav düşürür']],
    ['Natürel (♮) işaretinin görevi nedir?', 'Diyez veya bemolün etkisini kaldırır', ['Sesi yarım ses inceltir', 'Notayı tekrarlatır', 'Sessizlik gösterir']],
    ['“Allegro” tempo terimi ne anlama gelir?', 'Çabuk, neşeli', ['Çok ağır', 'Orta yavaş', 'Giderek yavaşlayarak']],
    ['“Adagio” tempo terimi ne anlama gelir?', 'Ağır, yavaş', ['Çok hızlı', 'Kesik kesik', 'Giderek hızlanarak']],
    ['Notanın altındaki “p” (piano) işareti ne söyler?', 'Hafif, yumuşak çal', ['Kuvvetli çal', 'Hızlı çal', 'Piyanoyla çal']],
    ['“f” (forte) dinamik işareti ne söyler?', 'Kuvvetli çal', ['Hafif çal', 'Bağlı çal', 'Yavaş çal']],
    ['“Crescendo” ne demektir?', 'Giderek kuvvetlenerek', ['Giderek hafifleyerek', 'Giderek yavaşlayarak', 'Aynı güçte']],
    ['Metronom ne işe yarar?', 'Tempoyu (hızı) gösterir', ['Akort yapar', 'Sesi yükseltir', 'Notaları yazar']],
    ['Standart akort sesi La (A4) kaç hertzdir?', '440 Hz', ['220 Hz', '432 Hz', '880 Hz']],
    ['4/4’lük ölçünün bir ölçüsünde kaç dörtlük vardır?', '4', ['2', '3', '8']],
    ['Bir birlik nota kaç dörtlük notaya eşittir?', '4', ['2', '3', '8']],
    ['Darbuka hangi çalgı grubundandır?', 'Vurmalı çalgılar', ['Telli çalgılar', 'Üflemeli çalgılar', 'Tuşlu çalgılar']],
    ['Klarnet hangi çalgı grubundandır?', 'Tahta üflemeli', ['Bakır üflemeli', 'Vurmalı', 'Telli']],
    ['Bağlama hangi çalgı grubundandır?', 'Telli (mızraplı) çalgılar', ['Yaylı çalgılar', 'Vurmalı çalgılar', 'Üflemeli çalgılar']],
    ['Kemanın kaç teli vardır?', '4', ['3', '5', '6']],
    ['Klasik gitarın kaç teli vardır?', '6', ['4', '5', '7']],
    ['Standart gitar akordunda en kalın tel hangi notadır?', 'Mi', ['Do', 'Sol', 'La']],
    ['Kadın seslerinin en incesine ne denir?', 'Soprano', ['Alto', 'Tenor', 'Bas']],
    ['Erkek seslerinin en kalınına ne denir?', 'Bas', ['Tenor', 'Bariton', 'Alto']],
    ['Bale terimleri çoğunlukla hangi dildedir?', 'Fransızca', ['İtalyanca', 'Rusça', 'Almanca']],
    ['Do majör dizisinde kaç diyez veya bemol vardır?', 'Hiç yoktur', ['1 diyez', '1 bemol', '2 diyez']],
    ['Ölçüleri birbirinden ayıran dikey çizgiye ne denir?', 'Ölçü çizgisi', ['Bitiş çizgisi', 'Ek çizgi', 'Porte']],
    ['“Legato” nasıl çalmak demektir?', 'Bağlı ve akıcı', ['Kesik kesik', 'Çok kuvvetli', 'Çok hızlı']],
    ['“Staccato” nasıl çalmak demektir?', 'Kesik kesik', ['Bağlı ve akıcı', 'Çok yavaş', 'Titreterek']],
    ['Türk müziğinde ezgilerin dizisine ve seyrine ne denir?', 'Makam', ['Usul', 'Taksim', 'Peşrev']],
    ['Türk müziğinde ritim kalıplarına ne denir?', 'Usul', ['Makam', 'Perde', 'Mızrap']],
    ['Bağlama ailesinin en küçük (kısa saplı) üyesi hangisidir?', 'Cura', ['Divan sazı', 'Meydan sazı', 'Bas bağlama']],
    ['Dokuzuncu Senfoni’yi besteleyen, ileri yaşta işitme yetisini kaybeden besteci kimdir?', 'Beethoven', ['Mozart', 'Bach', 'Chopin']],
    ['Hangisi “Türk Beşleri” olarak bilinen bestecilerdendir?', 'Ahmed Adnan Saygun', ['Itri', 'Dede Efendi', 'Hacı Arif Bey']],
    ['Mozart hangi ülkede doğmuştur?', 'Avusturya', ['Almanya', 'İtalya', 'Fransa']],
    ['Resimde ana renkler hangileridir?', 'Kırmızı, sarı, mavi', ['Yeşil, mor, turuncu', 'Siyah, beyaz, gri', 'Kırmızı, yeşil, mor']],
    ['Sarı ile maviyi karıştırınca hangi renk elde edilir?', 'Yeşil', ['Mor', 'Turuncu', 'Kahverengi']],
  ];

  const MODES = { nota: 'Nota okuma', deger: 'Nota değerleri', bilgi: 'Müzik ve sanat bilgisi', karisik: 'Karışık' };
  function makeQuestions(mode, n = 10) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const m = mode === 'karisik' ? ['nota', 'nota', 'deger', 'bilgi'][Math.floor(Math.random() * 4)] : mode;
      if (m === 'nota') {
        const nt = NOTES[Math.floor(Math.random() * NOTES.length)];
        out.push({ type: 'nota', q: 'Bu nota hangisi?', svg: staffSVG(nt.s), answer: nt.n, opts: shuffle([nt.n, ...pick(NAMES.filter(x => x !== nt.n), 3)]), freq: nt.f });
      } else if (m === 'deger') {
        const d = DURS[Math.floor(Math.random() * DURS.length)];
        out.push({ type: 'deger', q: 'Bu nota değeri hangisi? (4/4’lük ölçüde)', svg: durSVG(d.k), answer: d.a, opts: shuffle([d.a, ...pick(DURS.filter(x => x.k !== d.k).map(x => x.a), 3)]) });
      } else {
        const k = KNOW[Math.floor(Math.random() * KNOW.length)];
        if (out.some(o => o.q === k[0])) { i--; continue; }
        out.push({ type: 'bilgi', q: k[0], answer: k[1], opts: shuffle([k[1], ...k[2]]) });
      }
    }
    return out;
  }

  /* ---------------- oyun ekranı ---------------- */
  function render(el, ctx) {
    let state = { screen: 'menu' };
    let timer = null;
    const T = 15;
    function draw() {
      clearInterval(timer);
      if (state.screen === 'menu') {
        const best = ctx.myBest ? ctx.myBest() : 0;
        el.innerHTML = `<div class="game">
          <div class="g-hero"><div>${staffSVG(3, 'quarter', { x: 230 })}</div><div><h2>Nota Avı</h2><p>10 soru, her biri 15 saniye. Hızlı ve doğru cevaplar daha çok puan getirir.</p>${best ? `<p class="g-best">En iyi skorunuz: <b>${best}</b></p>` : ''}</div></div>
          <div class="g-modes">${Object.entries(MODES).map(([k, v]) => `<button class="g-mode" data-g="start" data-m="${k}"><b>${v}</b><span>${{ nota: 'Porte üzerindeki notayı bul', deger: 'Birlik, ikilik, dörtlük…', bilgi: 'Çalgılar, terimler, besteciler', karisik: 'Hepsinden biraz' }[k]}</span></button>`).join('')}</div>
          <div class="g-foot"><button class="btn s" data-g="mute">${muted ? '🔇 Ses kapalı' : '🔊 Ses açık'}</button></div>
          <div id="g-lb"></div></div>`;
        drawBoard();
      } else if (state.screen === 'q') {
        const q = state.qs[state.i];
        el.innerHTML = `<div class="game">
          <div class="g-top"><span>Soru ${state.i + 1}/${state.qs.length}</span><span>Puan <b>${state.score}</b>${state.streak > 1 ? ` · 🔥 ${state.streak}` : ''}</span></div>
          <div class="g-timer"><i id="g-t" style="width:100%"></i></div>
          <div class="g-card"><h3>${esc(q.q)}</h3>${q.svg || ''}</div>
          <div class="g-opts">${q.opts.map((o, i) => `<button class="g-opt" data-g="ans" data-i="${i}">${esc(o)}</button>`).join('')}</div></div>`;
        state.t0 = Date.now(); state.locked = false;
        timer = setInterval(() => {
          const left = Math.max(0, T - (Date.now() - state.t0) / 1000), bar = document.getElementById('g-t');
          if (bar) bar.style.width = (left / T * 100) + '%';
          if (left <= 0) { clearInterval(timer); answer(-1); }
        }, 100);
      } else if (state.screen === 'end') {
        const right = state.right, n = state.qs.length;
        const msg = right === n ? 'Mükemmel! Tam bir usta 🎉' : right >= n * 0.7 ? 'Harika iş çıkardın! 👏' : right >= n * 0.4 ? 'Güzel! Biraz daha pratikle zirve senin.' : 'Her ustanın ilk notası budur. Tekrar dene!';
        el.innerHTML = `<div class="game"><div class="g-card g-end"><h2>${state.score} puan</h2><p>${right}/${n} doğru · ${esc(MODES[state.mode])}</p><p class="g-msg">${msg}</p>
          <div class="df" style="justify-content:center"><button class="btn p" data-g="start" data-m="${state.mode}">Tekrar oyna</button><button class="btn" data-g="menu">Oyunlar</button></div></div><div id="g-lb"></div></div>`;
        drawBoard();
      }
    }
    async function drawBoard() {
      const box = el.querySelector('#g-lb'); if (!box || !ctx.leaderboard) return;
      try {
        const rows = await ctx.leaderboard();
        if (!rows.length) return;
        box.innerHTML = `<div class="g-card g-lb"><h3>Skor tablosu</h3><ol>${rows.map(r => `<li><span>${esc(r.name)}</span><b>${r.score}</b></li>`).join('')}</ol></div>`;
      } catch (_) {}
    }
    function answer(i) {
      if (state.locked) return; state.locked = true; clearInterval(timer);
      const q = state.qs[state.i], ok = i >= 0 && q.opts[i] === q.answer;
      const secs = (Date.now() - state.t0) / 1000;
      if (ok) { state.right++; state.streak++; state.score += 10 + Math.max(0, Math.round((T - secs) / 3)) + (state.streak >= 3 ? 2 : 0); q.freq ? tone(q.freq, 0.9) : ding(); }
      else { state.streak = 0; buzz(); }
      el.querySelectorAll('.g-opt').forEach((b, k) => { b.disabled = true; if (q.opts[k] === q.answer) b.classList.add('ok'); else if (k === i) b.classList.add('bad'); });
      if (!ok && i < 0) el.querySelector('.g-top').insertAdjacentHTML('beforeend', '<span class="bad-t">Süre doldu</span>');
      setTimeout(() => {
        state.i++;
        if (state.i >= state.qs.length) { state.screen = 'end'; ctx.saveScore && ctx.saveScore(state.score, state.mode); }
        draw();
      }, ok ? 800 : 1500);
    }
    el.onclick = e => {
      const b = e.target.closest('[data-g]'); if (!b) return;
      const a = b.dataset.g;
      if (a === 'start') { state = { screen: 'q', mode: b.dataset.m, qs: makeQuestions(b.dataset.m), i: 0, score: 0, right: 0, streak: 0 }; draw(); }
      else if (a === 'ans') answer(+b.dataset.i);
      else if (a === 'menu') { state = { screen: 'menu' }; draw(); }
      else if (a === 'mute') { muted = !muted; try { localStorage.setItem('ko-mute', muted ? '1' : '0'); } catch (_) {} draw(); }
    };
    draw();
    return () => clearInterval(timer);
  }

  window.KO_GAME = { render, quoteOfDay, staffSVG, _test: { makeQuestions, KNOW, NOTES } };
})();
