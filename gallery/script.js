// VECTOR Photos · Photo gallery — zero dependencies.
// The markup in index.html is Mina Park's library on Sun, Dec 20, 2026: a trip to Port Alder, Oct 11–14.
// Library: drag a photo onto the album — it lands as the new cover, the count goes up, the grid closes the gap.
// Places: tap a group on the map — its photos spread along the streets and the day's path draws in shooting order.
// Edit: drag the compare line across the photo — the edited half grows from the left.
// Memories: Play opens the memory in place — the first segment fills, the next photo slides in.
// Library in the sidebar starts over.
;(() => {
  'use strict';

  const mount = (root) => {
    const q = (s, el = root) => el.querySelector(s), qa = (s, el = root) => [...el.querySelectorAll(s)];
    const view = v => q(`.vp-view[data-v="${v}"]`);
    const st = { view: null, added: false, open: false, split: 0, play: false };
    let timers = [], anims = [];
    const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };
    const run = (el, cls = 'is-swap') => { el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); };
    // the app may be shown scaled (the reel stage, a preview): work in the app's own 1440 × 900 pixels
    const k = () => root.getBoundingClientRect().width / root.offsetWidth;
    const box = el => { const r = el.getBoundingClientRect(), R = root.getBoundingClientRect(), s = k(); return { x: (r.left - R.left) / s, y: (r.top - R.top) / s, w: r.width / s, h: r.height / s }; };
    const pt = e => { const R = root.getBoundingClientRect(), s = k(); return { x: (e.clientX - R.left) / s, y: (e.clientY - R.top) / s }; };
    const inside = (p, b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;

    // ——— Library ———
    const grid = q('.vp-grid'), pick = q('[data-drag]'), album = q('[data-album]'), cover = q('[data-cover]'), count = q('[data-n]');
    const home = { cover: cover.getAttribute('src'), n: count.textContent, next: pick.nextElementSibling };
    let drag = null;
    const place = (el, b) => Object.assign(el.style, { left: `${b.x}px`, top: `${b.y}px`, width: `${b.w}px`, height: `${b.h}px` });
    // the photo in flight: the outer layer follows the pointer 1:1 by translate, the inner one shrinks and tilts around the grab point
    const startDrag = (e) => {
      const p = pt(e), b = box(pick);
      const fly = document.createElement('figure');
      fly.className = 'vp-fly';
      fly.innerHTML = `<div class="vp-fly-in"><img class="vp-ph" src="${pick.querySelector('img').getAttribute('src')}" alt="" draggable="false"></div>`;
      place(fly, b);
      const inner = fly.firstChild;
      inner.style.transformOrigin = `${p.x - b.x}px ${p.y - b.y}px`;
      root.appendChild(fly);
      drag = { fly, inner, b, p0: p, ox: p.x - b.x, oy: p.y - b.y };
      pick.classList.add('is-hole');
      album.classList.add('is-target');
      void fly.getBoundingClientRect();
      inner.style.transform = 'scale(.74) rotate(-4deg)';
    };
    const moveDrag = (e) => { const p = pt(e); drag.fly.style.transform = `translate(${p.x - drag.p0.x}px, ${p.y - drag.p0.y}px)`; };
    // where the photo lands: the inner layer scales to the target size around the grab point, the outer one moves it into place
    const landOn = ({ fly, inner, b, ox, oy }, t, fade) => {
      const sx = t.w / b.w, sy = t.h / b.h;
      fly.classList.add('is-land');
      inner.style.transform = `scale(${sx}, ${sy})`;
      fly.style.transform = `translate(${t.x - b.x - ox * (1 - sx)}px, ${t.y - b.y - oy * (1 - sy)}px)`;
      if (fade) inner.style.opacity = '0';
    };
    // FLIP: every later cell slides from where it was into the gap
    const closeGap = () => {
      const cells = qa('.vp-cell', grid).filter(c => c !== pick), before = cells.map(c => c.getBoundingClientRect());
      pick.remove();
      const s = k();
      cells.forEach((c, i) => {
        const a = before[i], z = c.getBoundingClientRect(), dx = (a.left - z.left) / s, dy = (a.top - z.top) / s;
        if (dx || dy) anims.push(c.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.23, 1, .32, 1)' }));
      });
    };
    const endDrag = (e) => {
      const d = drag, p = pt(e);
      drag = null;
      if (!inside(p, box(album))) {   // let go elsewhere: the photo flies back to its cell
        landOn(d, d.b, false);
        album.classList.remove('is-target');
        later(() => { d.fly.remove(); pick.classList.remove('is-hole'); }, 380);
        return;
      }
      st.added = true;
      landOn(d, box(cover), true);
      closeGap();
      later(() => {
        d.fly.remove();
        cover.setAttribute('src', pick.querySelector('img').getAttribute('src')); run(cover);
        album.classList.remove('is-target'); album.classList.add('is-done');
        count.textContent = String(+home.n + 1); run(count);
      }, 300);
    };

    // ——— Places ———
    const map = q('[data-map]');
    qa('.vp-pin', map).forEach((el, i) => el.style.setProperty('--pd', `${i * 50}ms`));
    qa('.vp-pside').forEach(side => qa('.vp-row', side).forEach((r, i) => r.style.setProperty('--sd', `${i * 30}ms`)));
    const sides = on => qa('.vp-pside').forEach(s => s.classList.toggle('is-cur', s.dataset.side === (on ? 'open' : 'clusters')));
    const district = (on, animate = true) => {
      st.open = on;
      map.classList.toggle('is-anim', animate);
      map.classList.toggle('is-open', on);
      sides(on);
      if (animate) run(q(`.vp-pside[data-side="${on ? 'open' : 'clusters'}"]`));
    };

    // ——— Edit ———
    const edit = view('edit'), stage = q('[data-stage]');
    let cmp = false;
    const split = v => { st.split = Math.max(0, Math.min(100, v)); stage.style.setProperty('--split', `${st.split}%`); edit.classList.toggle('is-cmp', st.split > 3); };
    const splitAt = e => { const p = pt(e), b = box(stage); split((p.x - b.x) / b.w * 100); };

    // ——— Memories ———
    const mem = view('memories'), player = q('[data-player]'), pcount = q('[data-count]'), pcap = q('[data-pcap]'), ptime = q('[data-pt]');
    const mhome = { count: pcount.textContent, cap: pcap.textContent, time: ptime.textContent };
    const play = () => {
      if (st.play) return;
      st.play = true;
      mem.classList.add('is-play', 'is-grow');
      later(() => mem.classList.remove('is-grow'), 520);
      later(() => {   // 0.88 s: the first segment is full, the next photo slides in
        player.classList.add('is-next'); mem.classList.add('is-next');
        pcount.textContent = mhome.count.replace(/^1/, '2'); run(pcount);
        pcap.textContent = 'Tram 12 · Old Quarter · Oct 11, 21:40';
        ptime.textContent = '0:02';
      }, 880);
    };

    // a new section: the old one fades in 0.2 s, the new one's blocks rise with shrinking gaps
    const go = (v, enter = true) => {
      if (v === st.view && enter) return;
      const prev = st.view && view(st.view), next = view(v);
      st.view = v;
      qa('.vp-view').forEach(e => e.classList.toggle('is-on', e === next));
      qa('[data-nav]').forEach(b => b.setAttribute('aria-current', b.dataset.nav === v ? 'page' : 'false'));
      if (enter && prev && prev !== next) {
        prev.classList.add('is-out');
        later(() => prev.classList.remove('is-out'), 280);
        run(next, 'is-enter');
        later(() => next.classList.remove('is-enter'), 1000);
      }
    };

    const reset = () => {
      timers.forEach(clearTimeout); timers = [];
      anims.forEach(a => a.cancel()); anims = [];
      qa('.vp-fly').forEach(f => f.remove());
      drag = null;
      qa('.is-out, .is-enter, .is-swap, .is-anim, .is-grow')
        .forEach(e => e.classList.remove('is-out', 'is-enter', 'is-swap', 'is-anim', 'is-grow'));
      if (!pick.isConnected) grid.insertBefore(pick, home.next);
      pick.classList.remove('is-hole');
      album.classList.remove('is-target', 'is-done');
      cover.setAttribute('src', home.cover); count.textContent = home.n;
      st.added = false;
      district(false, false);
      split(0);
      st.play = false;
      mem.classList.remove('is-play', 'is-next'); player.classList.remove('is-next');
      pcount.textContent = mhome.count; pcap.textContent = mhome.cap; ptime.textContent = mhome.time;
      st.view = null; go('library', false);
    };

    root.addEventListener('pointerdown', e => {
      if (e.button) return;
      if (!st.added && e.target.closest('[data-drag]')) { e.preventDefault(); if (e.isTrusted) root.setPointerCapture?.(e.pointerId); return startDrag(e); }
      if (e.target.closest('[data-stage]')) { e.preventDefault(); if (e.isTrusted) root.setPointerCapture?.(e.pointerId); cmp = true; return splitAt(e); }
    });
    root.addEventListener('pointermove', e => { if (drag) moveDrag(e); else if (cmp) splitAt(e); });
    const up = e => { if (drag) endDrag(e); cmp = false; };
    root.addEventListener('pointerup', up);
    root.addEventListener('pointercancel', up);

    root.addEventListener('click', e => {
      const t = e.target;
      const nav = t.closest('[data-nav]');
      if (nav) {
        e.preventDefault();
        if (nav.dataset.nav === 'library') {   // Library starts over: the photo back in the grid, the map closed, the line at the edge
          const was = st.view;
          reset();
          if (was && was !== 'library') { const p = view(was); p.classList.add('is-on', 'is-out'); later(() => { p.classList.remove('is-out'); if (st.view !== was) p.classList.remove('is-on'); }, 280); }   // a later click may have opened that view again: keep it
          const l = view('library'); run(l, 'is-enter'); later(() => l.classList.remove('is-enter'), 820);   // the rise ends by 0.62 s: drop its layer so the screen settles to the very first frame
          return;
        }
        return go(nav.dataset.nav);
      }
      if (t.closest('[data-clu="oldq"]') && !st.open) return district(true);
      if (t.closest('[data-play]')) return play();
    });

    const gaps = n => Math.round(120 * (1 - Math.pow(.62, n))) + 'ms';
    qa('.vp-view').forEach(v => [...v.children].forEach((c, n) => c.style.setProperty('--rd', gaps(n))));
    reset();
    // end states without the way there: the canvas artboards and ui-check use them
    const addNow = () => {
      if (st.added) return;
      st.added = true; pick.remove();
      cover.setAttribute('src', pick.querySelector('img').getAttribute('src'));
      album.classList.add('is-done'); count.textContent = String(+home.n + 1);
    };
    const playNow = () => {
      play(); timers.forEach(clearTimeout); timers = [];
      mem.classList.remove('is-grow'); player.classList.add('is-next'); mem.classList.add('is-next');
      pcount.textContent = mhome.count.replace(/^1/, '2'); pcap.textContent = 'Tram 12 · Old Quarter · Oct 11, 21:40'; ptime.textContent = '0:02';
    };
    root.vp = { go, district, split, play, addNow, playNow, reset, state: st };
  };

  document.querySelectorAll('.vp[data-live]').forEach(mount);
})();
