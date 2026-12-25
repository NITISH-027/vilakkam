(function () {
  'use strict';

  var HINDI = [
    'आज हम किरचॉफ का वोल्टेज लॉ पढ़ेंगे।',
    'यह लॉ कहता है कि किसी भी क्लोज्ड लूप में सारे वोल्टेज ड्रॉप्स का एल्जेब्राइक सम ज़ीरो होता है।',
    'अगर लूप में बैटरी का वोल्टेज वी है और रेज़िस्टर पर ड्रॉप वी1 और वी2 है, तो वी - वी1 - वी2 = 0।',
    'डायरेक्शन बहुत इम्पॉर्टेन्ट है, तो ध्यान रखो।'
  ];
  var TERMS = {
    "Kirchhoff's Voltage Law": 'மின்னழுத்த விதி',
    'closed loop': 'மூடிய சுற்று',
    'voltage drop': 'மின்னழுத்த வீழ்ச்சி',
    'voltage drops': 'மின்னழுத்த வீழ்ச்சிகள்',
    'algebraic sum': 'குறியுடன் கூட்டல்',
    'battery': 'மின்கலம்',
    'voltage': 'மின்னழுத்தம்',
    'resistor': 'மின்தடை',
    'resistors': 'மின்தடைகள்',
    'equation': 'சமன்பாடு'
  };
  var LINES = [
    ['இன்னைக்கு நாம ', ["Kirchhoff's Voltage Law"], ' பத்தி பாக்க போறோம்.'],
    ['இந்த rule என்ன சொல்லுதுன்னா, எந்த ஒரு ', ['closed loop'], ' உள்ளயும் எல்லா ', ['voltage drops'], ' ஓட ', ['algebraic sum'], ' zero ஆக இருக்கும்.'],
    ['இப்போ ஒரு simple circuit எடுத்துக்கலாம்.'],
    ['அந்த loop உள்ள ஒரு ', ['battery'], ' இருக்கு, அதோட ', ['voltage'], ' V.'],
    ['அதே loop உள்ள ரெண்டு ', ['resistors'], ' இருக்குன்னு வெச்சுப்போம்.'],
    ['அந்த ரெண்டு resistors மேலயும் நடக்குற voltage drops முறையே V1 மற்றும் V2 அப்படின்னு வெச்சுப்போம்.'],
    ['அப்போ இந்த ', ['equation'], ' படி பார்த்தா, V − V1 − V2 = 0 அப்படின்னு வரும்.']
  ];

  // ---- real data layer -------------------------------------------------
  var API = window.VILAKKAM_API || 'http://127.0.0.1:8000';
  var DATA = null;
  var TRANSCRIPT = null;
  var LANG = 'ta';
  var SAMPLE = LINES.slice();

  function sentences(text) {
    return String(text).replace(/\s+/g, ' ')
      .split(/(?<=[.?!।])\s+/)
      .map(function (s) { return s.trim(); })
      .filter(function (s) { return s.length > 1; });
  }

  function withTerms(line) {
    var keys = Object.keys(TERMS).sort(function (a, b) { return b.length - a.length; });
    var out = [line];
    keys.forEach(function (k) {
      var next = [];
      out.forEach(function (part) {
        if (Array.isArray(part) || part.toLowerCase().indexOf(k.toLowerCase()) === -1) { next.push(part); return; }
        var re = new RegExp('(' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'i');
        part.split(re).forEach(function (chunk) {
          if (!chunk) return;
          next.push(chunk.toLowerCase() === k.toLowerCase() ? [k] : chunk);
        });
      });
      out = next;
    });
    return out;
  }

  function useLanguage(code) {
    if (!DATA || !DATA.languages || !DATA.languages[code]) return false;
    LANG = code;
    LINES = DATA.languages[code].map(function (x) { return withTerms(x.text); });
    return true;
  }

  function setStatus(msg) {
    var el = $('#dropBtn');
    var sub = el && el.querySelector('.drop-s');
    if (sub) sub.textContent = msg;
  }

  function loadLecture(file) {
    var body = new FormData();
    body.append('file', file);
    setStatus('Listening, then teaching it back in four languages…');
    var started = performance.now();
    fetch(API + '/api/lecture', { method: 'POST', body: body })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (json) {
        DATA = json;
        TRANSCRIPT = json.transcript || null;
        if (!useLanguage(LANG) && json.languages) { LANG = Object.keys(json.languages)[0]; useLanguage(LANG); }
        setStatus('Ready · ' + Math.round(json.duration) + 's · ' + Object.keys(json.languages).join(' '));
        startHearing();
      })
      .catch(function (err) {
        setStatus('Backend not reachable (' + err.message + '). Playing the built-in sample.');
        LINES = SAMPLE.slice();
        startHearing();
      });
  }

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var screens = {
    door: $('#s-door'), hearing: $('#s-hearing'), teaching: $('#s-teaching'),
    page: $('#s-page'), library: $('#s-library')
  };

  var state = 'door';
  var voice = { playing: false, level: 1, lean: 0 };
  var queue = { i: -1, t: 0, dur: 0 };
  var speed = 1;
  var notes = [];
  var raf = 0, last = 0;
  var root = document.documentElement;

  function show(name) {
    state = name;
    Object.keys(screens).forEach(function (k) { screens[k].classList.toggle('is-on', k === name); });
    $('#crumb').textContent = name === 'library' ? 'Your lectures' : "Kirchhoff's Voltage Law";
  }

  function paintFlame(now) {
    var wob = Math.sin(now / 190) * 0.035 + Math.sin(now / 71) * 0.018;
    var lv = voice.level + wob;
    root.style.setProperty('--fh', (0.72 + lv * 0.55).toFixed(3));
    root.style.setProperty('--lean', (voice.lean + Math.sin(now / 430) * 1.6).toFixed(2) + 'deg');
    root.style.setProperty('--halo', (0.32 + lv * 0.55).toFixed(3));
  }

  function startHearing() {
    show('hearing');
    var box = $('#hear');
    box.innerHTML = '';
    var words = [];
    var source = TRANSCRIPT ? TRANSCRIPT.split(/(?<=[.?!।])\s+/) : HINDI;
    source.forEach(function (line) {
      line.split(/\s+/).forEach(function (w) {
        var s = document.createElement('span');
        s.className = 'w';
        if (/किरचॉफ|वोल्टेज|लूप|ड्रॉप्स|एल्जेब्राइक|बैटरी|रेज़िस्टर|वी1|वी2|लॉ/.test(w)) s.classList.add('term');
        s.textContent = w + ' ';
        box.appendChild(s);
        words.push(s);
      });
      box.appendChild(document.createElement('br'));
    });

    var total = words.length;
    var dur = reduce ? 900 : 9000;
    var t0 = performance.now();
    (function step(now) {
      if (state !== 'hearing') return;
      var p = Math.min(1, (now - t0) / dur);
      var upto = Math.floor(p * total);
      for (var i = 0; i < upto; i++) if (!words[i].classList.contains('lit')) words[i].classList.add('lit');
      if (p < 1) requestAnimationFrame(step);
      else {
        $('#hearNote').classList.add('on');
        setTimeout(startTeaching, reduce ? 400 : 1200);
      }
    })(t0);
  }

  function buildLines() {
    var box = $('#lines');
    box.innerHTML = '';
    LINES.forEach(function (parts, idx) {
      var p = document.createElement('p');
      p.className = 'line';
      p.dataset.i = idx;
      parts.forEach(function (part) {
        if (Array.isArray(part)) {
          var s = document.createElement('span');
          s.className = 'term';
          s.textContent = part[0];
          p.appendChild(s);
        } else {
          p.appendChild(document.createTextNode(part));
        }
      });
      box.appendChild(p);
    });
  }

  function textOf(i) {
    return LINES[i].map(function (p) { return Array.isArray(p) ? p[0] : p; }).join('');
  }

  function startTeaching() {
    show('teaching');
    buildLines();
    $('#lines').style.transform = 'none';
    queue.i = -1;
    voice.playing = true;
    next();
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }

  function next() {
    queue.i++;
    if (queue.i >= LINES.length) return finish();
    queue.t = 0;
    var timed = DATA && DATA.languages && DATA.languages[LANG] && DATA.languages[LANG][queue.i];
    queue.dur = (timed
      ? Math.max(1500, (timed.end - timed.start) * 1000)
      : Math.max(1800, textOf(queue.i).length * 62)) / speed;

    var lines = $$('.line');
    lines.forEach(function (el, i) {
      el.classList.toggle('now', i === queue.i);
      el.classList.toggle('past', i < queue.i);
    });

    var col = $('.col').getBoundingClientRect();
    var cur = lines[queue.i];
    if (cur) {
      var r = cur.getBoundingClientRect();
      var off = r.top - col.top;
      var y = off + r.height / 2;
      if (off > col.height * 0.58) {
        var shift = off - col.height * 0.34;
        $('#lines').style.transform = 'translateY(' + Math.round(-shift) + 'px)';
        y = col.height * 0.34;
      }
      $('.pool').style.setProperty('--pool-y', Math.round(y) + 'px');
    }
    $('#prog').style.width = ((queue.i / LINES.length) * 100).toFixed(1) + '%';
  }

  function loop(now) {
    var dt = Math.min(64, now - last);
    last = now;

    if (state === 'teaching' && voice.playing) {
      queue.t += dt;
      var p = queue.dur ? queue.t / queue.dur : 1;
      voice.level = 0.84 + Math.sin(now / 260) * 0.06 + (1 - Math.abs(p - 0.5) * 2) * 0.12;
      voice.lean = Math.sin(now / 520) * 3;
      if (p >= 1) next();
    } else if (!voice.playing) {
      voice.level += (0.24 - voice.level) * 0.10;
      voice.lean += (-17 - voice.lean) * 0.09;
    }
    paintFlame(now);
    raf = requestAnimationFrame(loop);
  }

  var doubtText = 'V1 and V2 எப்படி வரும்?';
  var doubtAns = 'V1 and V2 are the drops across each resistor. Current I is the same through both because they are in series, so V1 = I×R1 and V2 = I×R2, and together they add up to V.';

  function interrupt() {
    if (state !== 'teaching' || !voice.playing) return;
    voice.playing = false;
    var btn = $('#doubtBtn');
    btn.classList.add('listening');
    btn.querySelector('.label').textContent = 'Listening';

    var cur = $$('.line')[queue.i];
    if (!cur) return;
    var typed = document.createElement('span');
    typed.className = 'note';
    typed.innerHTML = '<b>You:</b> <span class="tw"></span>';
    cur.appendChild(typed);
    var tw = $('.tw', typed);

    var i = 0;
    var typer = setInterval(function () {
      tw.textContent = doubtText.slice(0, ++i);
      if (i >= doubtText.length) {
        clearInterval(typer);
        setTimeout(answer, 360);
      }
    }, 34);

    function answer() {
      btn.classList.remove('listening');
      btn.querySelector('.label').textContent = 'Hold to ask a doubt';
      var ans = document.createElement('span');
      ans.className = 'note';
      ans.innerHTML = '<b>Teacher:</b> ' + doubtAns;
      cur.appendChild(ans);
      notes.push({ at: queue.i + 1, q: doubtText });
      setTimeout(function () {
        voice.playing = true;
        queue.t = 0;
      }, 620);
    }
  }

  function finish() {
    voice.playing = false;
    show('page');
    var tl = $('#terms');
    tl.innerHTML = '';
    Object.keys(TERMS).forEach(function (k) {
      var li = document.createElement('li');
      li.innerHTML = '<em style="font-style:normal">' + k + '</em><span>' + TERMS[k] + '</span>';
      tl.appendChild(li);
    });
    var nl = $('#notes');
    nl.innerHTML = '';
    if (!notes.length) {
      nl.innerHTML = '<li class="muted">None yet. Interrupt any time during the lesson.</li>';
    } else {
      notes.forEach(function (n) {
        var li = document.createElement('li');
        li.innerHTML = '<b>Line ' + n.at + '</b> ' + n.q;
        nl.appendChild(li);
      });
    }
  }

  var LIB = [
    { t: "Kirchhoff's Voltage Law", s: 'Hindi · 21s · Tamil · stopped at line 4', lit: true },
    { t: 'Thevenin and Norton equivalents', s: 'Hindi · 38s · Tamil · finished', lit: false },
    { t: 'Diode clipping circuits', s: 'Hindi · 26s · Tamil · not started', lit: false }
  ];
  function buildLibrary() {
    var ul = $('#lib');
    ul.innerHTML = '';
    LIB.forEach(function (x, i) {
      var li = document.createElement('li');
      li.innerHTML = '<button type="button" class="' + (x.lit ? 'lit' : '') + '">' +
        '<span class="wickdot"></span><span class="t">' + x.t + '</span><span class="s">' + x.s + '</span></button>';
      li.firstChild.addEventListener('click', function () {
        if (i === 0) startTeaching(); else show('door');
      });
      ul.appendChild(li);
    });
  }

  var picker = document.createElement('input');
  picker.type = 'file';
  picker.accept = 'audio/*';
  picker.style.display = 'none';
  document.body.appendChild(picker);
  picker.addEventListener('change', function () {
    if (picker.files && picker.files[0]) loadLecture(picker.files[0]);
  });

  $('#sampleBtn').addEventListener('click', function () {
    if (DATA) { LINES = DATA.languages[LANG].map(function (x) { return withTerms(x.text); }); }
    else { LINES = SAMPLE.slice(); }
    startHearing();
  });
  $('#dropBtn').addEventListener('click', function () { picker.click(); });
  $('#doubtBtn').addEventListener('click', interrupt);
  $('#againBtn').addEventListener('click', startTeaching);
  $('#exportBtn').addEventListener('click', function () { window.print(); });
  $('#backBtn').addEventListener('click', function () { show('door'); });
  $('.mark').addEventListener('click', function (e) { e.preventDefault(); buildLibrary(); show('library'); });
  $$('.langs button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.langs button').forEach(function (x) { x.classList.remove('is-on'); });
      b.classList.add('is-on');
      $('#langBtn').textContent = b.textContent;
      var map = { 'தமிழ்': 'ta', 'മലയാളം': 'ml', 'తెలుగు': 'te', 'ಕನ್ನಡ': 'kn' };
      var code = map[b.textContent.trim()];
      if (code && useLanguage(code) && state === 'teaching') { buildLines(); queue.i = -1; next(); }
      else if (code) useLanguage(code);
    });
  });
  $('#langBtn').addEventListener('click', function () { show('door'); });

  document.addEventListener('keydown', function (e) {
    if (e.code === 'Space' && state === 'teaching') { e.preventDefault(); interrupt(); }
  });

  buildLibrary();
  show('door');
  requestAnimationFrame(function (t) { last = t; loop(t); });
})();
