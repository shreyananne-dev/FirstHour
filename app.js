/* FirstHour: everything runs in your browser. Nothing is sent to any server. */
(function () {
  'use strict';

  var KEY = 'firsthour.v1';
  function blank() { return { case: null, safety: {}, quiz: { answers: {}, index: 0 } }; }
  function load() {
    try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); }
    catch (e) { return blank(); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private mode */ } }

  var state = load();
  var ui = { filter: 'all', editing: false, libQ: '', libGroup: 'All', txDate: '' };
  var clockTimer = null;

  // ---------- small helpers ----------
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function money(n) { return Number(n || 0).toLocaleString('en-IN'); }
  function pct(a, b) { return b ? Math.round(100 * a / b) : 0; }
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('show');
    setTimeout(function () { t.classList.remove('show'); }, 1800);
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast('Copied'); }, function () { toast('Could not copy'); });
    } else {
      var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast('Copied'); } catch (e) { toast('Could not copy'); }
      document.body.removeChild(ta);
    }
  }
  function localInput(d) {
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  function fmtDate(iso) {
    return new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  }

  // ---------- charts ----------
  var C = 326.73;
  function ring(p, color, big, small) {
    var off = C * (1 - Math.max(0, Math.min(100, p)) / 100);
    return '<div class="ring"><svg viewBox="0 0 120 120"><circle class="bg" cx="60" cy="60" r="52"/>' +
      '<circle class="fg' + (p <= 0 ? ' zero' : '') + '" cx="60" cy="60" r="52" stroke="' + color + '" stroke-dasharray="' + C + '" stroke-dashoffset="' + C + '" data-off="' + off.toFixed(1) + '"/></svg>' +
      '<div class="mid"><strong>' + big + '</strong><span>' + small + '</span></div></div>';
  }
  function donut(segs, centerBig, centerSmall) {
    var total = segs.reduce(function (a, s) { return a + s.value; }, 0), acc = 0, out = '';
    segs.forEach(function (s) {
      if (!s.value) return;
      var len = C * s.value / total;
      out += '<circle class="seg" cx="60" cy="60" r="52" stroke="' + s.color + '" stroke-dasharray="' + len.toFixed(1) + ' ' + (C - len).toFixed(1) + '" stroke-dashoffset="' + (-acc).toFixed(1) + '"/>';
      acc += len;
    });
    return '<div class="donut"><svg viewBox="0 0 120 120"><circle class="bg" cx="60" cy="60" r="52"/>' + out + '</svg>' +
      '<div class="mid"><strong>' + centerBig + '</strong><span>' + centerSmall + '</span></div></div>';
  }
  function bar(label, value, max, right) {
    return '<div class="bar"><div class="top"><span>' + esc(label) + '</span><strong>' + (right || value + '/' + max) + '</strong></div>' +
      '<div class="track"><div class="fill" style="width:0" data-w="' + pct(value, max) + '"></div></div></div>';
  }
  function animate() {
    setTimeout(function () {
      $$('[data-off]').forEach(function (e) { e.style.strokeDashoffset = e.getAttribute('data-off'); });
      $$('[data-w]').forEach(function (e) { e.style.width = e.getAttribute('data-w') + '%'; });
    }, 60);
  }
  function icon(name) { return '<svg viewBox="0 0 24 24">' + ICONS[name] + '</svg>'; }

  // ---------- case logic ----------
  function stepsFor(c) {
    return STEPS.filter(function (s) {
      return (!s.types || s.types.indexOf(c.type) > -1) && (!s.when || s.when(c));
    });
  }
  function counts(c) {
    var steps = stepsFor(c);
    return {
      steps: steps,
      sd: steps.filter(function (s) { return c.done[s.id]; }).length, st: steps.length,
      ed: EVIDENCE.filter(function (e) { return c.evidence[e.id]; }).length, et: EVIDENCE.length
    };
  }
  function elapsed(iso) {
    var ms = Math.max(0, Date.now() - new Date(iso).getTime()), s = Math.floor(ms / 1000);
    var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
    var text = h >= 24 ? Math.floor(h / 24) + 'd ' + (h % 24) + 'h ' + pad(m) + 'm' : pad(h) + ':' + pad(m) + ':' + pad(sec);
    var level = ms < 3600000 ? 'urgent' : ms < 86400000 ? 'warn' : 'ok';
    var label = level === 'urgent' ? 'First hour: act now' : level === 'warn' ? 'Report today: speed still matters' : 'It is not too late. Report now.';
    return { text: text, level: level, label: label };
  }
  function demoCase() {
    return {
      demo: true, type: 'upi', startedAt: new Date(Date.now() - 42 * 60000).toISOString(), amount: 18500,
      bank: 'Sample Bank (demo)', lostMoney: true,
      done: { stop: true, bankcall: true, call1930: true, passwords: true, screens: true },
      evidence: { chats: true, payments: true, statement: true },
      details: { scammerPhone: '+91 90000 00000', scammerUpi: 'sample@upi', txn: 'UTR 000000000001', ack1930: 'DEMO-0001', bankRef: 'DEMO-BANK-77' },
      name: 'Demo User', phone: '',
      story: 'Demo case with sample data. A "buyer" sent me a payment request and I entered my UPI PIN. Rs 18,500 left my account.'
    };
  }
  function summaryText(c) {
    var d = c.details || {}, t = TYPES[c.type] || TYPES.other, L = [];
    L.push('CYBER FRAUD INCIDENT SUMMARY');
    L.push('Prepared on: ' + fmtDate(new Date().toISOString()));
    L.push('');
    if (c.name || c.phone) L.push('Complainant: ' + [c.name, c.phone].filter(Boolean).join(', '));
    L.push('Type of incident: ' + t.label);
    L.push('Date and time of incident: ' + fmtDate(c.startedAt));
    if (c.lostMoney) L.push('Amount lost: Rs. ' + money(c.amount));
    if (c.bank) L.push('Bank or payment app: ' + c.bank);
    if (d.txn) L.push('Transaction ID(s):\n' + d.txn);
    if (d.scammerPhone) L.push('Fraudster phone or contact: ' + d.scammerPhone);
    if (d.scammerUpi) L.push('Fraudster UPI ID, account or wallet: ' + d.scammerUpi);
    if (d.scammerLink) L.push('Website, app or profile link: ' + d.scammerLink);
    if (c.story) { L.push(''); L.push('What happened:'); L.push(c.story); }
    var taken = stepsFor(c).filter(function (s) { return c.done[s.id] && s.cat !== 'evidence'; });
    if (taken.length) { L.push(''); L.push('Actions taken so far:'); taken.forEach(function (s) { L.push('- ' + s.title); }); }
    var refs = [];
    if (d.bankRef) refs.push('Bank complaint reference: ' + d.bankRef);
    if (d.ack1930) refs.push('1930 acknowledgement number: ' + d.ack1930);
    if (d.portalRef) refs.push('cybercrime.gov.in acknowledgement number: ' + d.portalRef);
    if (refs.length) { L.push(''); L.push('Reference numbers:'); refs.forEach(function (r) { L.push('- ' + r); }); }
    var ev = EVIDENCE.filter(function (e) { return c.evidence[e.id]; });
    L.push(''); L.push('Evidence available:');
    if (ev.length) ev.forEach(function (e) { L.push('- ' + e.label); }); else L.push('- (none recorded yet)');
    return L.join('\n');
  }
  function bankMessage(c) {
    var d = c.details || {}, L = [];
    L.push('Subject: Urgent: fraudulent electronic transaction, request to block and investigate');
    L.push(''); L.push('Dear Sir or Madam,'); L.push('');
    L.push('I am writing to report a cyber fraud involving my account' + (c.bank ? ' with ' + c.bank : '') + '.');
    L.push('- Date and time: ' + fmtDate(c.startedAt));
    if (c.lostMoney) L.push('- Amount: Rs. ' + money(c.amount));
    if (d.txn) L.push('- Transaction ID(s): ' + d.txn.replace(/\n+/g, ', '));
    var done = [];
    if (c.done.bankcall) done.push('informed your fraud helpline' + (d.bankRef ? ' (reference ' + d.bankRef + ')' : ''));
    if (c.done.call1930) done.push('reported on the national helpline 1930' + (d.ack1930 ? ' (acknowledgement ' + d.ack1930 + ')' : ''));
    if (c.done.portal) done.push('filed a complaint on cybercrime.gov.in' + (d.portalRef ? ' (acknowledgement ' + d.portalRef + ')' : ''));
    if (done.length) L.push('I have already ' + done.join(', ') + '.');
    L.push(''); L.push('Please:');
    L.push('1. Block my cards, UPI and net banking if needed, and flag the receiving account(s) for a hold where possible.');
    L.push('2. Investigate and share the outcome in writing.');
    L.push('3. Tell me the reversal or compensation process that applies to my case under the RBI customer-protection rules.');
    L.push('4. Acknowledge this complaint and give me a reference number.');
    L.push(''); L.push('Regards,'); L.push([c.name, c.phone].filter(Boolean).join(', ') || '(your name and phone)');
    return L.join('\n');
  }

  // ---------- pages ----------
  function needCase(what) {
    return '<div class="card"><div class="eyebrow">No case yet</div><h2>Start your first-hour plan</h2>' +
      '<p class="muted">The ' + what + ' uses the details of your case. Answer a few quick questions and it fills in for you.</p>' +
      '<div class="row"><a class="btn" href="#/act">Start my plan</a><button class="btn ghost" data-act="demo">See a demo case</button></div></div>';
  }

  function dashboard() {
    var c = state.case;
    var safety = SAFETY.reduce(function (a, g) { return a.concat(g.items); }, []);
    var sDone = safety.filter(function (i) { return state.safety[i.id]; }).length;
    var qAns = Object.keys(state.quiz.answers), qOk = qAns.filter(function (k) { return state.quiz.answers[k].ok; }).length;
    var prep = '<div class="card"><h3>Your preparedness</h3><div class="chart-row">' +
      ring(pct(sDone, safety.length), '#12b5a0', pct(sDone, safety.length) + '%', 'safety') +
      ring(pct(qOk, QUIZ.length), '#5b5bd6', qOk + '/' + QUIZ.length, 'scam quiz') +
      '<div><p class="muted small">Prevention is the best protection. Finish your check-up and the quiz to raise both scores.</p>' +
      '<div class="row"><a class="btn sm ghost" href="#/checkup">Safety check-up</a><a class="btn sm ghost" href="#/practice">Practice</a></div></div></div></div>';

    if (!c) {
      var tiles = PAGES.slice(1).map(function (p) {
        var desc = { act: 'A step-by-step plan for the first hour, built for your type of fraud.',
          evidence: 'Keep proof organised so your complaint is taken seriously.',
          report: 'Turn your notes into a clear summary and a message to your bank.',
          library: 'Learn how common scams work and what to do.',
          practice: 'Test yourself with real-style messages and calls.',
          checkup: 'Score your habits and close the gaps.',
          rights: 'See which RBI rules apply to your transaction date.' }[p.id];
        return '<a class="card tile" href="#/' + p.id + '"><div class="ic">' + icon(p.icon) + '</div><h3>' + esc(p.label) + '</h3><p>' + desc + '</p></a>';
      }).join('');
      return '<div class="hero"><div class="eyebrow">Cyber fraud first response</div><h2>Cheated online? The first hour matters most.</h2>' +
        '<p>FirstHour gives you a calm, step-by-step plan: who to call, what to save and how to report. Private by design, with no sign-up.</p>' +
        '<div class="row"><a class="btn danger" href="#/act">I need help now</a><button class="btn ghost" data-act="demo">See a demo case</button><a class="btn ghost" href="tel:1930">Call 1930</a></div></div>' +
        '<div class="grid tiles" style="margin-top:18px">' + tiles + '</div><div style="margin-top:18px">' + prep + '</div>';
    }

    var k = counts(c), el = elapsed(c.startedAt), done = k.sd + k.ed, total = k.st + k.et;
    var byCat = { secure: 0, report: 0, evidence: 0 };
    k.steps.forEach(function (s) { if (c.done[s.id]) byCat[s.cat]++; });
    var next = k.steps.filter(function (s) { return !c.done[s.id]; })[0];
    var phases = PHASES.map(function (p) {
      var list = k.steps.filter(function (s) { return s.phase === p.id; });
      return list.length ? bar(p.label, list.filter(function (s) { return c.done[s.id]; }).length, list.length) : '';
    }).join('');
    var tracker = [['bankcall', 'Bank informed'], ['call1930', '1930 called'], ['portal', 'Portal complaint filed']].filter(function (r) {
      return c.lostMoney || r[0] === 'portal';
    }).map(function (r) {
      return '<li><span class="dot" style="background:' + (c.done[r[0]] ? '#12b5a0' : '#c3c8e6') + '"></span>' + r[1] + (c.done[r[0]] ? ' <strong>done</strong>' : '') + '</li>';
    }).join('');

    return (c.demo ? '<div class="banner info"><strong>Demo case.</strong> Everything below is sample data, so you can explore. <button class="btn sm ghost" data-act="new-case">Clear demo</button></div>' : '') +
      '<div class="grid g4">' +
      '<div class="card clock-card"><h3>Time since the incident</h3><div class="clock" id="clock">' + el.text + '</div><span class="status ' + el.level + '">' + el.label + '</span></div>' +
      '<div class="card kpi t2"><div class="v">' + k.sd + '/' + k.st + '</div><div class="l">Plan steps done</div></div>' +
      '<div class="card kpi t3"><div class="v">' + k.ed + '/' + k.et + '</div><div class="l">Evidence collected</div></div>' +
      '<div class="card kpi t4"><div class="v">' + (c.lostMoney ? '&#8377;' + money(c.amount) : 'None') + '</div><div class="l">Amount reported lost</div></div></div>' +
      '<div class="grid g3" style="margin-top:16px">' +
      '<div class="card"><h3>Overall progress</h3><div class="chart-row">' + ring(pct(done, total), '#5b5bd6', pct(done, total) + '%', 'complete') +
      '<ul class="legend"><li><span class="dot" style="background:#5b5bd6"></span>' + done + ' of ' + total + ' items</li></ul></div></div>' +
      '<div class="card"><h3>What you have done</h3><div class="chart-row">' + donut([
        { value: byCat.secure, color: '#12b5a0' }, { value: byCat.report, color: '#ff5a4e' }, { value: byCat.evidence, color: '#f5a524' }], k.sd, 'steps') +
      '<ul class="legend"><li><span class="dot" style="background:#12b5a0"></span>Secure: ' + byCat.secure + '</li><li><span class="dot" style="background:#ff5a4e"></span>Report: ' + byCat.report + '</li><li><span class="dot" style="background:#f5a524"></span>Evidence: ' + byCat.evidence + '</li></ul></div></div>' +
      '<div class="card"><h3>Reporting tracker</h3><ul class="legend" style="margin-top:8px">' + tracker + '</ul><a class="btn sm ghost" href="#/report">Open report pack</a></div></div>' +
      '<div class="grid g2" style="margin-top:16px"><div class="card"><h3>Progress by phase</h3>' + phases + '</div>' +
      '<div>' + (next ? '<div class="card next"><div class="eyebrow">Next best action</div><h3>' + esc(next.title) + '</h3><p class="muted">' + esc(next.text) + '</p><a class="btn" href="#/act">Open my plan</a></div>'
        : '<div class="card next" style="border-left-color:#12b5a0"><div class="eyebrow" style="color:#12b5a0">All steps done</div><h3>Well done</h3><p class="muted">Keep your reference numbers safe and follow up with your bank.</p></div>') +
      '<div style="margin-top:16px">' + prep + '</div></div></div>';
  }

  function wizard(c) {
    var now = new Date(), start = c ? new Date(c.startedAt) : now;
    var types = Object.keys(TYPES).map(function (id, i) {
      var t = TYPES[id], on = c ? c.type === id : i === 0;
      return '<label class="type-card"><input type="radio" name="type" value="' + id + '"' + (on ? ' checked' : '') + '><span class="em">' + t.emoji + '</span><span>' + esc(t.label) + '<small>' + esc(t.blurb) + '</small></span></label>';
    }).join('');
    return '<div class="card"><div class="eyebrow">Step 1 of 1</div><h2>Tell us what happened</h2>' +
      '<p class="muted">Four quick questions. We build a plan that fits your situation. Never type passwords, PINs or OTPs here.</p>' +
      '<form class="form" id="caseForm"><div><strong class="small">What kind of fraud was it?</strong></div><div class="types">' + types + '</div>' +
      '<label class="switch"><input type="checkbox" name="lost"' + (!c || c.lostMoney ? ' checked' : '') + '> Money left my account</label>' +
      '<div class="grid g2"><label>Amount lost (Rs)<input type="number" name="amount" min="0" step="1" value="' + (c && c.amount ? c.amount : '') + '" placeholder="e.g. 5000"></label>' +
      '<label>Bank or payment app<input type="text" name="bank" maxlength="60" value="' + esc(c ? c.bank : '') + '" placeholder="e.g. your bank or UPI app"></label></div>' +
      '<label>When did it happen?<input type="datetime-local" name="when" value="' + localInput(start) + '" max="' + localInput(now) + '"></label>' +
      '<div class="chips no-print"><button class="chip" type="button" data-act="quick-time" data-min="0">Just now</button><button class="chip" type="button" data-act="quick-time" data-min="30">30 minutes ago</button><button class="chip" type="button" data-act="quick-time" data-min="180">3 hours ago</button><button class="chip" type="button" data-act="quick-time" data-min="1440">Yesterday</button></div>' +
      '<div class="row"><button class="btn" type="submit">' + (c ? 'Save changes' : 'Build my plan') + '</button>' + (c ? '<button class="btn ghost" type="button" data-act="cancel-edit">Cancel</button>' : '<button class="btn ghost" type="button" data-act="demo">See a demo case</button>') + '</div></form></div>';
  }

  function act() {
    var c = state.case;
    if (!c || ui.editing) return wizard(c);
    var k = counts(c), t = TYPES[c.type] || TYPES.other, el = elapsed(c.startedAt);
    var f = ui.filter;
    var cnt = { all: k.steps.length, secure: 0, report: 0, evidence: 0 };
    k.steps.forEach(function (s) { cnt[s.cat]++; });
    var chips = ['all', 'secure', 'report', 'evidence'].map(function (id) {
      return '<button class="chip' + (f === id ? ' on' : '') + '" data-act="filter" data-id="' + id + '">' + (id === 'all' ? 'All' : CATS[id]) + ' (' + cnt[id] + ')</button>';
    }).join('');
    var phases = PHASES.map(function (p) {
      var list = k.steps.filter(function (s) { return s.phase === p.id && (f === 'all' || s.cat === f); });
      if (!list.length) return '';
      return '<div class="phase"><h3>' + p.label + '<small>' + p.sub + '</small></h3>' + list.map(function (s) {
        var on = c.done[s.id];
        var acts = (s.actions || []).map(function (a) {
          if (a.page) return '<a class="btn sm ghost" href="#/' + a.page + '">' + esc(a.label) + '</a>';
          var ext = a.href.indexOf('http') === 0 ? ' target="_blank" rel="noopener"' : '';
          return '<a class="btn sm ' + (a.primary ? 'danger' : 'ghost') + '" href="' + a.href + '"' + ext + '>' + esc(a.label) + '</a>';
        }).join('');
        return '<div class="step ' + s.cat + (on ? ' done' : '') + '"><button class="check' + (on ? ' on' : '') + '" data-act="toggle-step" data-id="' + s.id + '" aria-label="Mark as done">' + (on ? '&#10003;' : '') + '</button>' +
          '<div><span class="pill ' + s.cat + '">' + CATS[s.cat] + '</span><h4>' + esc(s.title) + '</h4><p>' + esc(s.text) + '</p>' + (acts ? '<div class="row">' + acts + '</div>' : '') + '</div></div>';
      }).join('') + '</div>';
    }).join('');
    return (c.demo ? '<div class="banner info"><strong>Demo case.</strong> Sample data only.</div>' : '') +
      '<div class="card"><div class="chart-row">' + ring(pct(k.sd, k.st), '#12b5a0', k.sd + '/' + k.st, 'steps') +
      '<div style="flex:1;min-width:220px"><div class="eyebrow">Your plan</div><h2>' + t.emoji + ' ' + esc(t.label) + '</h2>' +
      '<p class="muted">Started ' + esc(fmtDate(c.startedAt)) + (c.lostMoney ? ' &middot; Rs. ' + money(c.amount) : '') + ' &middot; <span class="status ' + el.level + '">' + el.label + '</span></p>' +
      '<div class="row"><button class="btn sm ghost" data-act="edit-case">Edit details</button><button class="btn sm ghost" data-act="new-case">Start a new case</button></div></div></div></div>' +
      '<div class="chips">' + chips + '</div>' + phases;
  }

  function evidence() {
    var c = state.case;
    if (!c) return needCase('evidence locker');
    var d = c.details || {}, ev = counts(c);
    var list = EVIDENCE.map(function (e) {
      var on = c.evidence[e.id];
      return '<div class="step evidence' + (on ? ' done' : '') + '"><button class="check' + (on ? ' on' : '') + '" data-act="toggle-evidence" data-id="' + e.id + '" aria-label="Mark as saved">' + (on ? '&#10003;' : '') + '</button><div><h4>' + esc(e.label) + '</h4><p>' + esc(e.hint) + '</p></div></div>';
    }).join('');
    function field(label, key, type, ph) {
      return '<label>' + label + '<input type="' + (type || 'text') + '" data-field="details.' + key + '" value="' + esc(d[key] || '') + '" placeholder="' + esc(ph || '') + '" maxlength="200"></label>';
    }
    return '<div class="grid g2"><div><div class="card"><h3>Evidence checklist</h3>' + bar('Saved', ev.ed, ev.et) +
      '<p class="muted small">Tick each item once you have saved it on your phone or computer. Keep the originals. Do not delete chats.</p></div>' + list + '</div>' +
      '<div><div class="card"><h3>Details to save</h3><div class="warn-note">Never type passwords, PINs, OTPs or card numbers here.</div>' +
      '<div class="form" style="margin-top:12px">' + field('Fraudster phone or contact', 'scammerPhone', 'tel', '+91 ...') + field('Fraudster UPI ID, account or wallet', 'scammerUpi', 'text', 'name@bank') + field('Website, app or profile link', 'scammerLink', 'text', 'Copy the link, do not open it') +
      '<label>Transaction IDs (one per line)<textarea data-field="details.txn" maxlength="800" placeholder="UTR or transaction ID, amount, date">' + esc(d.txn || '') + '</textarea></label></div>' +
      '<p class="save-hint">&#10003; Saved automatically on this device</p></div>' +
      '<div class="card" style="margin-top:16px"><h3>Reference numbers</h3><div class="form">' + field('Bank complaint reference', 'bankRef') + field('1930 acknowledgement number', 'ack1930') + field('cybercrime.gov.in acknowledgement number', 'portalRef') + '</div></div></div></div>';
  }

  function report() {
    var c = state.case;
    if (!c) return needCase('report pack');
    var d = c.details || {};
    return '<div class="grid g2"><div class="no-print"><div class="card"><h3>About you (optional)</h3><div class="form">' +
      '<label>Your name<input type="text" data-field="name" value="' + esc(c.name || '') + '" maxlength="80"></label>' +
      '<label>Your phone number<input type="tel" data-field="phone" value="' + esc(c.phone || '') + '" maxlength="20"></label>' +
      '<label>What happened, in your own words<textarea data-field="story" maxlength="1500" placeholder="Who contacted you, how, what they said, and what you did.">' + esc(c.story || '') + '</textarea></label></div>' +
      '<p class="save-hint">&#10003; Saved on this device. Edit evidence and reference numbers in the <a href="#/evidence">locker</a>.</p></div>' +
      '<div class="card" style="margin-top:16px"><h3>Where to use this</h3><ol class="small"><li>Read it out when you call 1930.</li><li>Paste it into the narrative box on <a href="' + LINKS.portal + '" target="_blank" rel="noopener">cybercrime.gov.in</a>.</li><li>Email the bank message to your bank and keep a copy.</li></ol>' +
      '<div class="row"><button class="btn" data-act="copy-summary">Copy summary</button><button class="btn ghost" data-act="copy-bank">Copy bank message</button><button class="btn ghost" data-act="print">Print or save as PDF</button></div></div></div>' +
      '<div><div class="doc" id="preview">' + esc(summaryText(c)) + '</div>' +
      '<details class="card no-print" style="margin-top:16px"><summary><strong>Message to my bank</strong></summary><div class="doc" id="bankmsg" style="margin-top:12px">' + esc(bankMessage(c)) + '</div></details></div></div>';
  }

  function libList() {
    var q = ui.libQ.toLowerCase(), g = ui.libGroup;
    var items = SCAMS.filter(function (s) {
      var hay = (s.title + ' ' + s.summary + ' ' + s.how.join(' ') + ' ' + s.flags.join(' ')).toLowerCase();
      return (g === 'All' || s.group === g) && (!q || hay.indexOf(q) > -1);
    });
    if (!items.length) return '<p class="muted">No match. Try another word.</p>';
    function ul(a) { return '<ul>' + a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }
    return items.map(function (s) {
      return '<details class="scam"><summary><span class="em">' + s.emoji + '</span><span>' + esc(s.title) + '<small>' + esc(s.summary) + '</small></span></summary>' +
        '<div class="cols"><div><h4>How it works</h4>' + ul(s.how) + '<h4 style="margin-top:12px">Warning signs</h4>' + ul(s.flags) + '</div>' +
        '<div class="now"><h4>What to do now</h4>' + ul(s.now) + '</div><div class="never"><h4>Never do</h4>' + ul(s.never) + '</div></div></details>';
    }).join('');
  }
  function library() {
    var groups = ['All'].concat(SCAMS.map(function (s) { return s.group; }).filter(function (v, i, a) { return a.indexOf(v) === i; }));
    return '<p class="muted">Tap a scam to see how it works, the warning signs and what to do.</p>' +
      '<div class="form"><input type="text" id="libQ" placeholder="Search: UPI, parcel, KYC, video call..." value="' + esc(ui.libQ) + '" aria-label="Search scams"></div>' +
      '<div class="chips" id="libChips">' + groups.map(function (gr) { return '<button class="chip' + (ui.libGroup === gr ? ' on' : '') + '" data-act="lib-group" data-id="' + gr + '">' + gr + '</button>'; }).join('') + '</div>' +
      '<div id="libList">' + libList() + '</div>';
  }

  function practice() {
    var q = state.quiz, answers = q.answers;
    if (q.index >= QUIZ.length) {
      var ok = QUIZ.filter(function (i) { return answers[i.id] && answers[i.id].ok; }).length;
      var cats = QUIZ.map(function (i) { return i.cat; }).filter(function (v, i, a) { return a.indexOf(v) === i; });
      var bars = cats.map(function (ct) {
        var all = QUIZ.filter(function (i) { return i.cat === ct; });
        return bar(ct, all.filter(function (i) { return answers[i.id] && answers[i.id].ok; }).length, all.length);
      }).join('');
      var verdict = ok >= 9 ? 'Scam-proof. Excellent.' : ok >= 7 ? 'Sharp eyes. A few tricks can still catch you.' : 'Good start. Read the scam library and try again.';
      return '<div class="card"><div class="eyebrow">Your result</div><h2>' + verdict + '</h2><div class="chart-row">' + ring(pct(ok, QUIZ.length), '#5b5bd6', ok + '/' + QUIZ.length, 'correct') +
        '<div style="flex:1;min-width:220px">' + bars + '</div></div><div class="row"><button class="btn" data-act="quiz-retake">Try again</button><a class="btn ghost" href="#/library">Open scam library</a></div></div>';
    }
    var item = QUIZ[q.index], a = answers[item.id];
    var fb = a ? '<div class="feedback ' + (a.ok ? 'good' : 'bad') + '"><strong>' + (a.ok ? 'Correct. ' : 'Not quite. ') + (item.scam ? 'This is a scam.' : 'This looks genuine.') + '</strong><p style="margin:6px 0 10px">' + esc(item.why) + '</p>' +
      '<button class="btn sm" data-act="quiz-next">' + (q.index === QUIZ.length - 1 ? 'See my result' : 'Next message') + '</button></div>' : '';
    return '<div class="bar" style="max-width:440px;margin:0 auto 16px"><div class="top"><span>Message ' + (q.index + 1) + ' of ' + QUIZ.length + '</span><strong>' + esc(item.cat) + '</strong></div><div class="track"><div class="fill" style="width:' + pct(q.index + (a ? 1 : 0), QUIZ.length) + '%"></div></div></div>' +
      '<div class="phone"><div class="meta"><span>' + esc(item.channel) + '</span><span>' + esc(item.from) + '</span></div><div class="bubble">' + esc(item.text) + '</div></div>' +
      (a ? '' : '<div class="answers"><button class="btn danger" data-act="quiz-answer" data-pick="scam">&#9888; Scam</button><button class="btn" data-act="quiz-answer" data-pick="safe">&#10003; Looks genuine</button></div>') + fb;
  }

  function checkup() {
    var all = SAFETY.reduce(function (a, g) { return a.concat(g.items); }, []);
    var done = all.filter(function (i) { return state.safety[i.id]; }).length, p = pct(done, all.length);
    var msg = p >= 85 ? 'Excellent habits.' : p >= 50 ? 'Good progress. A few gaps to close.' : 'Plenty of easy wins ahead.';
    var groups = SAFETY.map(function (g) {
      var gd = g.items.filter(function (i) { return state.safety[i.id]; }).length;
      return '<div class="card" style="margin-top:16px"><h3>' + g.group + ' <small class="muted">' + gd + '/' + g.items.length + '</small></h3>' + g.items.map(function (i) {
        var on = state.safety[i.id];
        return '<div class="step secure' + (on ? ' done' : '') + '"><button class="check' + (on ? ' on' : '') + '" data-act="toggle-safety" data-id="' + i.id + '" aria-label="Mark as done">' + (on ? '&#10003;' : '') + '</button><div><p style="margin:0;color:inherit">' + esc(i.text) + '</p></div></div>';
      }).join('') + '</div>';
    }).join('');
    return '<div class="card"><div class="chart-row">' + ring(p, '#12b5a0', p + '%', 'safe') + '<div style="flex:1;min-width:220px"><div class="eyebrow">Safety score</div><h2>' + msg + '</h2><p class="muted">Tick what you already do. Each tick makes you a harder target.</p></div></div></div>' + groups;
  }

  function rights() {
    var c = state.case, start = new Date('2027-01-01T00:00:00');
    if (!ui.txDate) ui.txDate = localInput(c ? new Date(c.startedAt) : new Date()).slice(0, 10);
    var days = Math.ceil((start - new Date()) / 86400000);
    var count = days > 0 ? 'New RBI rules start in <strong>' + days + ' days</strong> (1 January 2027).' : 'The new RBI rules are <strong>now in force</strong> (from 1 January 2027).';
    var tx = ui.txDate ? new Date(ui.txDate + 'T00:00:00') : null;
    var after = tx ? tx >= start : null;
    function li(a) { return '<ul class="small">' + a.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; }
    var old = '<div class="card" style="' + (after === false ? 'border:2px solid #5b5bd6' : '') + '"><span class="pill">Before 1 Jan 2027</span><h3>RBI rules of July 2017</h3>' + li([
      'Report as soon as you can. Any loss after you report is borne by the bank.',
      'If the fault is neither yours nor the bank\'s (a third-party breach) and you report within <strong>3 working days</strong>, your liability is <strong>zero</strong>.',
      'Report in <strong>4 to 7 working days</strong>: your liability is limited to the transaction value or a cap (Rs 5,000 to Rs 25,000 by account type), whichever is lower.',
      'After 7 working days: as per your bank\'s board-approved policy.',
      'If you caused the loss, for example by sharing a password or OTP, you bear the loss until you report it. Banks may still choose to waive it.']) +
      '<a class="small" href="' + LINKS.rbi2017 + '" target="_blank" rel="noopener">Read the RBI circular</a></div>';
    var nw = '<div class="card" style="' + (after === true ? 'border:2px solid #ff5a4e' : '') + '"><span class="pill report">From 1 Jan 2027</span><h3>RBI Amendment Directions of June 2026</h3>' + li([
      'The RBI says the new directions widen the framework to cover <strong>fraudulent electronic banking transactions</strong>, shorten complaint-handling timelines, and add a <strong>compensation mechanism for small-value frauds</strong>.',
      'News reports say losses up to Rs 50,000 may qualify for compensation of up to Rs 25,000, and that banks carry more of the burden of proof. Check the exact conditions in the RBI release.',
      'Ask your bank, in writing, which provision applies to your case.']) +
      '<a class="small" href="' + LINKS.rbiRelease + '" target="_blank" rel="noopener">Read the RBI press release</a></div>';
    return '<div class="banner info">' + count + ' Rules can change, so always check with your bank and the RBI.</div>' +
      '<div class="card"><h3>Which rules apply to my transaction?</h3><div class="form" style="max-width:320px"><label>Date of the fraudulent transaction<input type="date" id="txDate" value="' + esc(ui.txDate) + '"></label></div>' +
      '<p class="muted small" style="margin-top:10px">' + (after === null ? 'Pick a date to see which rules apply.' : after ? 'Your transaction falls under the <strong>new rules</strong>.' : 'Your transaction falls under the <strong>2017 rules</strong>.') + '</p></div>' +
      '<div class="grid g2" style="margin-top:16px">' + old + nw + '</div>' +
      '<div class="grid g2" style="margin-top:16px"><div class="card"><h3>Where to report and complain</h3><ol class="small"><li><strong>Your bank:</strong> call the helpline on your card or app, then send a written complaint (see the <a href="#/report">report pack</a>).</li><li><strong>1930 and cybercrime.gov.in:</strong> report the fraud and keep the acknowledgement numbers.</li><li><strong>If the bank does not resolve it:</strong> use the <a href="' + LINKS.rbiComplaints + '" target="_blank" rel="noopener">RBI complaints page</a>.</li></ol></div>' +
      '<div class="card"><h3>Official contacts</h3><table><tr><td>National cyber fraud helpline</td><td><a href="tel:1930"><strong>1930</strong></a></td></tr><tr><td>Emergency (police, danger)</td><td><a href="tel:112"><strong>112</strong></a></td></tr><tr><td>Report cyber crime</td><td><a href="' + LINKS.portal + '" target="_blank" rel="noopener">cybercrime.gov.in</a></td></tr><tr><td>Report scam calls and SMS</td><td><a href="' + LINKS.chakshu + '" target="_blank" rel="noopener">Chakshu</a></td></tr><tr><td>Mobile connections in your name</td><td><a href="' + LINKS.sanchar + '" target="_blank" rel="noopener">Sanchar Saathi</a></td></tr></table></div></div>' +
      '<div class="card" style="margin-top:16px"><h3>Your data and privacy</h3><p class="muted small">FirstHour has no server and no account. Your case, notes and scores are stored only in this browser on this device. Nothing is uploaded.</p><button class="btn sm danger" data-act="clear-all">Delete all my data</button></div>';
  }

  // ---------- router ----------
  var views = { dashboard: dashboard, act: act, evidence: evidence, report: report, library: library, practice: practice, checkup: checkup, rights: rights };
  function nav() {
    var cur = currentId();
    $('#nav').innerHTML = PAGES.map(function (p) {
      return '<a href="#/' + p.id + '" class="' + (p.id === cur ? 'active' : '') + '">' + icon(p.icon) + '<span>' + esc(p.label) + '</span></a>';
    }).join('');
  }
  function currentId() {
    var id = location.hash.replace(/^#\/?/, '') || 'dashboard';
    return views[id] ? id : 'dashboard';
  }
  function render(keepScroll) {
    var y = window.scrollY, id = currentId(), page = PAGES.filter(function (p) { return p.id === id; })[0];
    clearInterval(clockTimer);
    $('#pageTitle').textContent = page.title; document.title = page.label + ' | FirstHour';
    nav();
    $('#view').innerHTML = views[id]();
    animate();
    if (state.case && (id === 'dashboard')) {
      clockTimer = setInterval(function () { var el = $('#clock'); if (el) el.textContent = elapsed(state.case.startedAt).text; }, 1000);
    }
    closeMenu();
    if (keepScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
  }
  function openMenu() { $('#sidebar').classList.add('open'); $('#scrim').classList.add('show'); }
  function closeMenu() { $('#sidebar').classList.remove('open'); $('#scrim').classList.remove('show'); }

  // ---------- events ----------
  function setPath(obj, path, value) {
    var p = path.split('.'), o = obj;
    for (var i = 0; i < p.length - 1; i++) { o[p[i]] = o[p[i]] || {}; o = o[p[i]]; }
    o[p[p.length - 1]] = value;
  }
  function refreshPreview() {
    var c = state.case, a = $('#preview'), b = $('#bankmsg');
    if (c && a) a.textContent = summaryText(c);
    if (c && b) b.textContent = bankMessage(c);
  }
  function newCase() { state.case = null; ui.editing = false; ui.filter = 'all'; save(); }

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var act = el.getAttribute('data-act'), id = el.getAttribute('data-id'), c = state.case;
    switch (act) {
      case 'demo': state.case = demoCase(); ui.editing = false; save(); location.hash = '#/dashboard'; render(); break;
      case 'new-case':
        if (confirm('Clear this case and start again?')) { newCase(); location.hash = '#/act'; render(); }
        break;
      case 'edit-case': ui.editing = true; render(); break;
      case 'cancel-edit': ui.editing = false; render(); break;
      case 'quick-time': var inp = $('input[name=when]'); if (inp) inp.value = localInput(new Date(Date.now() - Number(el.getAttribute('data-min')) * 60000)); break;
      case 'toggle-step': c.done[id] = !c.done[id]; save(); render(true); break;
      case 'toggle-evidence': c.evidence[id] = !c.evidence[id]; save(); render(true); break;
      case 'toggle-safety': state.safety[id] = !state.safety[id]; save(); render(true); break;
      case 'filter': ui.filter = id; render(true); break;
      case 'lib-group': ui.libGroup = id; $$('#libChips .chip').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-id') === id); }); $('#libList').innerHTML = libList(); break;
      case 'copy-summary': copyText(summaryText(c)); break;
      case 'copy-bank': copyText(bankMessage(c)); break;
      case 'print': window.print(); break;
      case 'quiz-answer':
        var item = QUIZ[state.quiz.index], pick = el.getAttribute('data-pick');
        state.quiz.answers[item.id] = { pick: pick, ok: (pick === 'scam') === item.scam }; save(); render(true); break;
      case 'quiz-next': state.quiz.index++; save(); render(); break;
      case 'quiz-retake': state.quiz = { answers: {}, index: 0 }; save(); render(); break;
      case 'clear-all':
        if (confirm('Delete your case, notes and scores from this device?')) { state = blank(); save(); location.hash = '#/dashboard'; render(); toast('All data deleted'); }
        break;
    }
  });

  document.addEventListener('submit', function (e) {
    if (e.target.id !== 'caseForm') return;
    e.preventDefault();
    var fd = new FormData(e.target), old = state.case, when = new Date(fd.get('when'));
    if (isNaN(when.getTime()) || when.getTime() > Date.now()) when = new Date();
    var lost = fd.get('lost') === 'on';
    var c = old || { done: {}, evidence: {}, details: {}, name: '', phone: '', story: '' };
    if (c.demo) c = { done: {}, evidence: {}, details: {}, name: '', phone: '', story: '' };
    c.type = fd.get('type') || 'other'; c.startedAt = when.toISOString(); c.lostMoney = lost;
    c.amount = lost ? Math.max(0, Number(fd.get('amount')) || 0) : 0; c.bank = String(fd.get('bank') || '').trim().slice(0, 60);
    state.case = c; ui.editing = false; save(); render();
  });

  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.id === 'libQ') { ui.libQ = t.value; $('#libList').innerHTML = libList(); return; }
    if (t.id === 'txDate') { ui.txDate = t.value; render(true); var n = $('#txDate'); if (n) n.focus(); return; }
    var path = t.getAttribute && t.getAttribute('data-field');
    if (path && state.case) { setPath(state.case, path, t.value); save(); refreshPreview(); }
  });

  $('#menuBtn').addEventListener('click', openMenu);
  $('#scrim').addEventListener('click', closeMenu);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  window.addEventListener('hashchange', function () { ui.editing = false; render(); });

  render();
})();