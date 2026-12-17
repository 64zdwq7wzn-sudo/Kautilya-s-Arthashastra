// Procedures: each chapter's process as swimlanes, stepped through one step at a time.
(function () {
  const { h, s, stxt, part, ROMAN } = KTU;
  const COL_W = 92, LANE_H = 56, BOX = 40;

  KTV.processes = function (root, arg) {
    const P = KT.processes, roles = KTU.IDX.role(), recs = KTU.IDX.record(), terms = KTU.IDX.term();
    let timer = null;

    function parse(a) {
      const [pid, step] = (a || '').split('/');
      const proc = P.find(p => p.id === pid);
      if (!proc) return { pid: P[0].id, step: 1 };
      const n = Number(step);
      return { pid: proc.id, step: Number.isInteger(n) && n >= 1 && n <= proc.steps.length ? n : 1 };
    }
    const setHash = st => history.replaceState(null, '', `#processes/${st.pid}/${st.step}`);

    root.append(
      KTU.vhead('h2', 'अध्यक्षप्रचारः', 'KA 2', 'Procedures', true),
      h('p', { class: 'lede' }, "Each chapter's work as a procedure: who acts, in what order, and which register they write. Step through it with the buttons or the arrow keys, or play it."));
    const tabs = h('div', { class: 'ptabs', role: 'group', 'aria-label': 'Choose a procedure' });
    const pends = h('p', { class: 'pends' });
    const lanes = h('div', { class: 'lanes card', tabindex: '0', 'aria-label': 'Swimlane diagram. Use the left and right arrow keys to move between steps.' });
    const player = h('div', { class: 'player' });
    const card = h('div', { class: 'stepcard card', 'aria-live': 'polite' });
    let lastKey = '', prevTok = null;
    root.append(tabs, pends, lanes, player, card);

    const stop = () => { if (timer) { clearInterval(timer); timer = null; } };

    const ui = part(root, Object.assign(parse(arg), { playing: false }), (el, st, set) => {
      const proc = P.find(p => p.id === st.pid);
      const n = proc.steps.length;
      const go = patch => { const next = Object.assign({}, st, patch); setHash(next); set(patch); };

      KTU.fill(tabs, ...P.map(p => h('button', {
        class: 'chip', type: 'button', 'data-k': 'ptab-' + p.id, 'aria-pressed': String(p.id === st.pid),
        onclick: () => { stop(); go({ pid: p.id, step: 1, playing: false }); },
      }, h('span', { class: 'n' }, 'Ch. ' + ROMAN[p.ch]), ' ', p.name)));

      KTU.fill(pends, h('span', {}, h('b', {}, 'Starts: '), proc.start), h('span', {}, h('b', {}, 'Ends: '), proc.end), h('span', {}, h('a', { href: '#chapters/' + proc.ch }, 'Chapter ' + ROMAN[proc.ch] + ' overview')));

      // Swimlanes: one row per role, in order of first appearance; one box per step.
      const laneRoles = [...new Set(proc.steps.map(x => x.role))];
      const labelW = Math.min(330, Math.max(170, 24 + 7.4 * Math.max(...laneRoles.map(r => roles[r].name.length))));
      const W = labelW + n * COL_W + 24, H = laneRoles.length * LANE_H;
      const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'group', 'aria-label': `${proc.name}: ${n} steps across ${laneRoles.length} officials` });
      laneRoles.forEach((r, i) => {
        svg.append(s('rect', { class: 'lane' + (i % 2 ? ' alt' : ''), x: 0, y: i * LANE_H, width: W, height: LANE_H }));
        const name = roles[r].name.length > 44 ? roles[r].name.slice(0, 42) + '…' : roles[r].name;
        svg.append(stxt({ class: 'lane-label', x: 12, y: i * LANE_H + LANE_H / 2 + 4 }, name));
      });
      const pos = x => ({ cx: labelW + (x.n - 1) * COL_W + COL_W / 2, cy: laneRoles.indexOf(x.role) * LANE_H + LANE_H / 2 });
      proc.steps.slice(1).forEach((x, i) => {
        const a = pos(proc.steps[i]), b = pos(x);
        svg.append(s('path', { class: 'flow' + (x.n <= st.step ? ' past' : ''), d: `M${a.cx + BOX / 2} ${a.cy} H${(a.cx + b.cx) / 2} V${b.cy} H${b.cx - BOX / 2}` }));
      });
      proc.steps.forEach(x => {
        const { cx, cy } = pos(x);
        const g = s('g', { class: 'step' + (x.n === st.step ? ' on' : x.n < st.step ? ' past' : ''), tabindex: '0', role: 'button', 'data-k': 'step-' + x.n, 'aria-label': `Step ${x.n}: ${x.action}`, 'aria-current': x.n === st.step ? 'step' : null });
        g.append(s('rect', { x: cx - BOX / 2, y: cy - BOX / 2, width: BOX, height: BOX, rx: 8 }));
        g.append(stxt({ x: cx, y: cy + 5, 'text-anchor': 'middle' }, x.n));
        const pick = () => { stop(); go({ step: x.n, playing: false }); };
        g.addEventListener('click', pick);
        KTU.tip(g, `${x.n}. ${x.action} (${roles[x.role].name})`);
        g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
        svg.append(g);
      });
      // The token: a gold coin that sits on the current step and glides between steps.
      const cur = pos(proc.steps[st.step - 1]);
      const to = `translate(${cur.cx}px,${cur.cy - BOX / 2 - 9}px)`;
      const tok = s('circle', { class: 'token', r: 6, cx: 0, cy: 0, style: `transform:${to}` });
      svg.append(tok);
      KTU.fill(lanes, svg);
      if (prevTok && prevTok !== to && !KTU.reduced() && tok.animate) tok.animate([{ transform: prevTok }, { transform: to }], { duration: 600, easing: 'cubic-bezier(.16,1,.3,1)' });
      prevTok = to;
      // Keep the current step in view when the diagram scrolls sideways.
      const lx = cur.cx - lanes.clientWidth / 2;
      if (lanes.scrollWidth > lanes.clientWidth) lanes.scrollLeft = Math.max(0, lx);

      const play = () => {
        stop();
        if (st.step >= n) go({ step: 1 });
        set({ playing: true });
        KTU.phEv('process_played', { process: st.pid });
        timer = setInterval(() => {
          if (!root.isConnected) { stop(); return; }
          const c2 = ui.get();
          const p2 = P.find(p => p.id === c2.pid);
          if (c2.step >= p2.steps.length) { stop(); set({ playing: false }); return; }
          const next = c2.step + 1;
          setHash({ pid: c2.pid, step: next });
          set({ step: next, playing: next < p2.steps.length });
          if (next >= p2.steps.length) stop();
        }, KTU.reduced() ? 4000 : 2600);
      };
      KTU.fill(player, 
        h('button', { class: 'btn', type: 'button', 'data-k': 'prev', 'aria-label': 'Previous step', disabled: st.step <= 1, onclick: () => { stop(); go({ step: st.step - 1, playing: false }); } }, '← Previous'),
        st.playing
          ? h('button', { class: 'btn primary', type: 'button', 'data-k': 'play', onclick: () => { stop(); set({ playing: false }); } }, 'Pause')
          : h('button', { class: 'btn primary', type: 'button', 'data-k': 'play', onclick: play }, st.step >= n ? 'Replay' : 'Play'),
        h('button', { class: 'btn', type: 'button', 'data-k': 'next', 'aria-label': 'Next step', disabled: st.step >= n, onclick: () => { stop(); go({ step: st.step + 1, playing: false }); } }, 'Next →'),
        h('span', { class: 'bar', 'aria-hidden': 'true' }, h('i', { style: `width:${(st.step / n) * 100}%` })),
        h('span', { class: 'pos num' }, `Step ${st.step} of ${n}`));

      const x = proc.steps[st.step - 1];
      const rec = x.record ? recs[x.record] : null;
      const role = roles[x.role], rt = role.term ? terms[role.term] : null;
      card.setAttribute('data-step', `${st.pid}/${st.step}`);
      const key = `${st.pid}/${st.step}`;
      if (key !== lastKey && lastKey && !KTU.reduced()) { card.classList.remove('swap'); void card.offsetWidth; card.classList.add('swap'); }
      lastKey = key;
      KTU.fill(card, ...[
        h('p', { class: 'who' }, `Step ${x.n} · `, role.name, rt ? [' (', KTU.termBtn(rt), ')'] : null, ' · Chapter ', ROMAN[proc.ch]),
        h('h3', {}, x.action),
        x.reading ? h('p', {}, KTU.readingLabel(x.verses)) : null,
        rec ? h('div', { class: 'ledger', style: 'max-width:34rem;margin-bottom:1rem' }, h('p', { class: 'lh' }, 'Writes: ', rec.name, ' · closes ', rec.closes), h('ol', {}, rec.fields.map(f => h('li', {}, h('span', {}, f))))) : null,
        KTU.verseList(x.verses)].flat().filter(Boolean));
      document.title = `${proc.name} · Procedures · Kautilya's Treasury`;
    });
    lanes.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const st = ui.get(), proc = P.find(p => p.id === st.pid);
      const step = Math.min(proc.steps.length, Math.max(1, st.step + (e.key === 'ArrowRight' ? 1 : -1)));
      if (step !== st.step) { e.preventDefault(); stop(); setHash({ pid: st.pid, step }); ui.set({ step, playing: false }); }
    });

    return { route(a) { stop(); ui.set(Object.assign(parse(a), { playing: false })); } };
  };
})();
