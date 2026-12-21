// Shared speaking recorder: start, pause, resume, stop, replay, delete, timer,
// and a take history kept in the browser (IndexedDB) so a take survives a reload.
// Nothing is uploaded anywhere. If IndexedDB is unavailable the takes stay in memory.
(function () {
  var DB = 'popy_audio', STORE = 'takes', mem = {}, memOk = false;

  function open() {
    return new Promise(function (res, rej) {
      if (!window.indexedDB) return rej(new Error('no idb'));
      var r = indexedDB.open(DB, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore(STORE, { keyPath: 'id' }); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function tx(mode, fn) {
    return open().then(function (db) {
      return new Promise(function (res, rej) {
        var t = db.transaction(STORE, mode), s = t.objectStore(STORE);
        var q = fn(s);
        t.oncomplete = function () { res(q && q.result); };
        t.onerror = function () { rej(t.error); };
      });
    });
  }
  function save(rec) {
    if (memOk) { (mem[rec.key] = mem[rec.key] || []).unshift(rec); return Promise.resolve(); }
    return tx('readwrite', function (s) { return s.put(rec); }).catch(function () { memOk = true; (mem[rec.key] = mem[rec.key] || []).unshift(rec); });
  }
  function list(key) {
    if (memOk) return Promise.resolve((mem[key] || []).slice());
    return tx('readonly', function (s) { return s.getAll(); }).then(function (all) {
      return (all || []).filter(function (r) { return r.key === key; }).sort(function (a, b) { return b.ts - a.ts; });
    }).catch(function () { memOk = true; return (mem[key] || []).slice(); });
  }
  function del(id) {
    if (memOk) { Object.keys(mem).forEach(function (k) { mem[k] = mem[k].filter(function (r) { return r.id !== id; }); }); return Promise.resolve(); }
    return tx('readwrite', function (s) { return s.delete(id); }).catch(function () {});
  }

  function mmss(ms) {
    var s = Math.floor(ms / 1000);
    return ('0' + Math.floor(s / 60)).slice(-2) + ':' + ('0' + (s % 60)).slice(-2);
  }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  function mount(host) {
    if (!host || host.dataset.ready) return;
    host.dataset.ready = '1';
    var key = host.dataset.key || 'general';
    host.innerHTML = '';
    var row = el('div', 'recrow');
    var bRec = el('button', 'btn sm', '🎙️ রেকর্ড করুন');
    var bPause = el('button', 'btn ghost sm', '⏸ বিরতি');
    var bStop = el('button', 'btn ghost sm', '⏹ থামান');
    var time = el('span', 'rectime', '00:00');
    var state = el('span', 'recstate muted', '');
    bPause.hidden = true; bStop.hidden = true;
    row.append(bRec, bPause, bStop, time, state);
    var hist = el('div', 'rechist');
    host.append(row, hist);
    var note = el('p', 'rechint muted small', 'রেকর্ডিং শুধু আপনার ডিভাইসে থাকে, কোথাও আপলোড হয় না।');
    host.append(note);

    var rec = null, chunks = [], stream = null, startedAt = 0, pausedMs = 0, pauseAt = 0, tick = null;

    function setTime(ms) { time.textContent = mmss(ms); }
    function running() { return rec && rec.state === 'recording'; }
    function reset() {
      bRec.textContent = '🎙️ রেকর্ড করুন';
      bPause.hidden = true; bStop.hidden = true;
      bPause.textContent = '⏸ বিরতি';
      clearInterval(tick); tick = null;
      if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; }
    }

    function render() {
      list(key).then(function (takes) {
        hist.innerHTML = '';
        if (!takes.length) {
          hist.append(el('p', 'muted small', 'এখনো কোনো রেকর্ডিং নেই। উপরের বোতাম চেপে শুরু করুন।'));
          return;
        }
        var title = el('p', 'rechist-t', takes.length === 1 ? 'শেষ রেকর্ডিং' : 'শেষ ' + takes.length + 'টি রেকর্ডিং');
        hist.append(title);
        takes.slice(0, 5).forEach(function (t, i) {
          var line = el('div', 'rectake');
          var label = el('span', 'rectake-d', '#' + (takes.length - i) + ' · ' + mmss(t.dur || 0) + ' · ' + new Date(t.ts).toLocaleString('bn-BD', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }));
          var au = el('audio'); au.controls = true; au.preload = 'none';
          au.src = URL.createObjectURL(t.blob);
          var bDel = el('button', 'btn ghost sm', '🗑 মুছুন');
          bDel.onclick = function () { del(t.id).then(render); };
          line.append(label, au, bDel);
          hist.append(line);
        });
      });
    }

    bRec.onclick = function () {
      if (!navigator.mediaDevices || !window.MediaRecorder) {
        state.textContent = 'এই ব্রাউজারে রেকর্ডিং চলে না। ক্রোম বা সাফারির নতুন সংস্করণ ব্যবহার করুন।';
        return;
      }
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
        stream = st; chunks = []; startedAt = Date.now(); pausedMs = 0;
        rec = new MediaRecorder(st);
        rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
        rec.onstop = function () {
          var dur = Date.now() - startedAt - pausedMs;
          var blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
          reset();
          if (!blob.size) { state.textContent = 'কিছু রেকর্ড হয়নি, আবার চেষ্টা করুন।'; return; }
          save({ id: key + '-' + Date.now(), key: key, ts: Date.now(), dur: dur, blob: blob }).then(function () {
            state.textContent = 'সেভ হয়েছে। শুনে মিলিয়ে নিন।';
            render();
          });
        };
        rec.start();
        bRec.disabled = true;
        bPause.hidden = false; bStop.hidden = false;
        bPause.textContent = '⏸ বিরতি';
        state.textContent = 'রেকর্ড হচ্ছে...';
        tick = setInterval(function () { if (running()) setTime(Date.now() - startedAt - pausedMs); }, 250);
      }).catch(function (e) {
        var n = (e && e.name) || '';
        state.textContent = n === 'NotAllowedError'
          ? 'মাইক্রোফোনের অনুমতি দেওয়া হয়নি। ব্রাউজারের ঠিকানার পাশে 🔒 চেপে মাইক চালু করুন, তারপর আবার চেষ্টা করুন।'
          : n === 'NotFoundError'
            ? 'কোনো মাইক্রোফোন পাওয়া যায়নি। হেডফোন বা অন্য মাইক লাগিয়ে দেখুন।'
            : 'মাইক চালু করা যায়নি। অনুমতি ও ডিভাইস দেখে আবার চেষ্টা করুন।';
      });
    };

    bPause.onclick = function () {
      if (!rec) return;
      if (rec.state === 'recording') {
        rec.pause(); pauseAt = Date.now();
        bPause.textContent = '▶ চালিয়ে যান';
        state.textContent = 'বিরতিতে আছে...';
      } else if (rec.state === 'paused') {
        rec.resume(); pausedMs += Date.now() - pauseAt;
        bPause.textContent = '⏸ বিরতি';
        state.textContent = 'রেকর্ড হচ্ছে...';
      }
    };

    bStop.onclick = function () {
      if (rec && (rec.state === 'recording' || rec.state === 'paused')) rec.stop();
    };

    render();
  }

  window.RecUI = {
    mountAll: function (root) {
      (root || document).querySelectorAll('.rec[data-key]').forEach(mount);
    }
  };
  document.addEventListener('DOMContentLoaded', function () { window.RecUI.mountAll(document); });
})();
