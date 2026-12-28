/* Home only: the timeline under the hero, and the raw-to-ready scroll section. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saver = !!(navigator.connection && navigator.connection.saveData);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const quiet = []; // sound-off callbacks: only one section is heard at a time

  /* ---------- timeline ---------- */
  (() => {
    const box = $('.hh'), tl = $('#tm'), hv = $('#hero-vid'), mv = $('#tm-vid');
    if (!box || !tl || !hv || !mv) return;
    const lane = $('#tm-lane'), head = $('#tm-head'), view = $('#tm-scroll'), clips = $$('.tm-clip');
    const play = $('#tm-play'), snd = $('#tm-sound'), hi = $('#hero-sound'), hiText = $('span', hi);
    const title = $('#tm-title'), kind = $('#tm-kind'), link = $('#tm-link'), time = $('#tm-t');
    const INTRO = 10, LEN = 38;
    let work = false, on = !still && !saver, seen = true, sound = false, justHi = false, cur = -1, touched = 0, raf = 0;

    hv.loop = false; hv.removeAttribute('loop');
    const now = () => work ? INTRO + mv.currentTime : Math.min(hv.currentTime, INTRO);
    const paint = () => {
      const t = clamp(now(), 0, LEN), w = lane.clientWidth, x = t / LEN * w;
      head.style.transform = `translateX(${x.toFixed(1)}px)`;
      time.textContent = '0:' + String(Math.floor(t)).padStart(2, '0');
      if (lane.scrollWidth > view.clientWidth && performance.now() - touched > 3500) {
        const to = clamp(x - view.clientWidth * .4, 0, view.scrollWidth - view.clientWidth);
        if (Math.abs(view.scrollLeft - to) > 1) view.scrollLeft = to;
      }
      let i = clips.findIndex((c, n) => t < (n + 1 < clips.length ? +clips[n + 1].dataset.s : 1e9));
      if (i !== cur) {
        cur = i;
        clips.forEach((c, n) => { c.classList.toggle('is-on', n === i); });
        const d = clips[i].dataset;
        title.textContent = d.t; kind.textContent = d.k; link.href = d.h || '/showcase';
        link.textContent = d.h ? 'See it in Showcase' : 'See all my work';
      }
    };
    const tick = () => { paint(); raf = on && seen ? requestAnimationFrame(tick) : 0; };
    const mute = () => {
      hv.muted = mv.muted = !sound;
      snd.setAttribute('aria-pressed', String(sound));
      const talking = sound && !work;
      hi.setAttribute('aria-pressed', String(talking));
      hiText.textContent = talking ? 'Sound on' : 'Hear me say hi';
    };
    const run = () => {
      const a = work ? mv : hv, b = work ? hv : mv, go = on && seen && !document.hidden;
      b.pause();
      if (go) { const p = a.play(); if (p) p.catch((e) => { if (e.name === 'NotAllowedError') { on = false; run(); } }); } else a.pause();
      tl.classList.toggle('is-paused', !on);
      play.setAttribute('aria-label', on ? 'Pause the timeline' : 'Play the timeline');
      if (go && !raf) raf = requestAnimationFrame(tick);
      paint();
    };
    const seek = (t) => {
      work = t >= INTRO;
      if (work) { if (hv.duration) hv.currentTime = Math.max(0, hv.duration - .05); mv.currentTime = t - INTRO + .01; }
      else hv.currentTime = t;
      mute();
    };
    const setSound = (s) => { sound = s; if (s) quiet.forEach((f) => f !== hush && f()); mute(); };
    const hush = () => { justHi = false; if (sound) setSound(false); };
    quiet.push(hush);

    hv.addEventListener('ended', () => { if (justHi) { justHi = false; sound = false; } work = true; mv.currentTime = 0; mute(); run(); });
    mv.addEventListener('ended', () => { work = false; hv.currentTime = 0; mute(); run(); });
    [hv, mv].forEach((v) => v.addEventListener('seeked', paint));
    hv.addEventListener('timeupdate', () => { if (hv.currentTime > 5) mv.preload = 'auto'; });
    play.addEventListener('click', () => { on = !on; run(); });
    snd.addEventListener('click', () => { justHi = false; setSound(!sound); if (sound && !on) { on = true; run(); } });
    hi.addEventListener('click', () => {
      if (sound && !work) { hush(); return; }
      setSound(true); justHi = true; seek(0); on = true; run();
    });
    clips.forEach((c) => c.addEventListener('click', (e) => {
      const r = c.getBoundingClientRect(), s = +c.dataset.s, d = +getComputedStyle(c.parentNode).getPropertyValue('--d');
      seek(s + (e.detail && !s ? clamp((e.clientX - r.left) / r.width, 0, .95) * d : 0));
      justHi = false; on = true; run();
    }));
    ['pointerdown', 'wheel', 'touchmove'].forEach((n) => view.addEventListener(n, () => { touched = performance.now(); }, { passive: true }));
    new IntersectionObserver(([e]) => { if (seen === e.isIntersecting) return; seen = e.isIntersecting; if (!seen) hush(); run(); }).observe(box);
    document.addEventListener('visibilitychange', run);
    addEventListener('resize', paint);
    if (!on) { hv.removeAttribute('autoplay'); hv.pause(); hv.currentTime = 0; }
    run();
  })();

  /* ---------- raw to ready ---------- */
  (() => {
    const box = $('#edit');
    if (!box) return;
    const cap = $('#ed-cap'), steps = $$('.ed-step', box), snd = $('#ed-sound'), sndText = $('span', snd);
    const W = [['Now', 0], ['watch.', .34], 0, ['Same', 1.32], ['guy,', 1.46], 0, ['same', 2.1], ['room.', 2.28], 0, ['Add', 3.24], ['color,', 3.44], 0, ['captions,', 4.18], 0, ['zooms', 4.94], 0, ['and', 5.2], ['sound', 5.44], 0, ['and', 5.82], ['suddenly', 6.3], 0, ['it', 6.74], ['feels', 7], ['like', 7.26], 0, ['a', 7.7], ['real', 8.12], ['video.', 8.38]];
    const lines = [[]];
    W.forEach((w) => { if (w) lines[lines.length - 1].push({ w: w[0], t: w[1] }); else lines.push([]); });
    let wipe = 1, bh = 1, near = false, seen = false, sound = false, line = -1, v = null, layers = null;

    const small = Math.min(innerWidth, 900) < 900 && devicePixelRatio < 3.5;
    const speak = (t) => {
      let i = 0;
      lines.forEach((l, n) => { if (t >= l[0].t) i = n; });
      if (i !== line) {
        line = i;
        cap.innerHTML = '<span>' + lines[i].map((x) => `<i>${x.w}</i>`).join(' ') + '</span>';
        if (cap.animate) cap.firstChild.animate([{ fontStretch: '68%', opacity: .3 }, { fontStretch: '112%', opacity: 1 }], { duration: 170, easing: 'cubic-bezier(.2,.7,.2,1)' });
      }
      const it = $$('i', cap);
      let k = -1;
      lines[i].forEach((x, n) => { if (t >= x.t) k = n; });
      it.forEach((el, n) => { el.className = n === k ? 'now' : n < k ? 'said' : ''; });
    };

    /* one video, two canvases: the whole frame, and him alone (the matte is the lower half of the video) */
    const layer = (cv, cut) => {
      const gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
      if (!gl) return null;
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
      const pr = gl.createProgram();
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'));
      gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, 'precision mediump float;uniform sampler2D t;uniform float w;varying vec2 v;void main(){float y=clamp(v.y*.5,.001,.499);vec3 c=texture2D(t,vec2(v.x,y)).rgb;float l=dot(c,vec3(.3,.59,.11));vec3 r=mix(vec3(l),c,.2)*.62+vec3(.225,.235,.23);c=mix(c,r,step(w,v.x));'
        + (cut ? 'float a=smoothstep(.3,.98,texture2D(t,vec2(v.x,y+.5)).g);gl_FragColor=vec4(c*a,a);}' : 'gl_FragColor=vec4(c,1.);}')));
      gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
      gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(pr, 'p'), uw = gl.getUniformLocation(pr, 'w');
      gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((k) => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
      [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach((k) => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR));
      cv.addEventListener('webglcontextlost', () => { layers = null; box.classList.remove('is-live'); });
      return () => {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v);
        gl.uniform1f(uw, wipe >= 1 ? 2 : wipe);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };
    };
    const load = () => {
      if (v || saver) return;
      const a = $('#ed-cv'), b = $('#ed-cut');
      if (small) [a, b].forEach((c) => { c.width = 432; c.height = 768; });
      const l1 = layer(a, false), l2 = layer(b, true);
      if (!l1 || !l2) return;
      v = document.createElement('video');
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
      v.style.cssText = 'position:absolute;width:2px;height:2px;opacity:.01;pointer-events:none;left:0;top:0';
      v.src = small ? 'img/home/edit-layers-m.mp4' : 'img/home/edit-layers.mp4';
      $('.ed-stage', box).appendChild(v);
      v.addEventListener('loadeddata', () => { layers = [l1, l2]; roll(); }, { once: true });
    };
    const roll = () => {
      if (!v) return;
      if (seen && !document.hidden) { const p = v.play(); if (p) p.catch(() => {}); } else v.pause();
    };
    const setSound = (s) => {
      sound = s; if (v) v.muted = !s;
      if (s) quiet.forEach((f) => f !== hush && f());
      snd.setAttribute('aria-pressed', String(s)); sndText.textContent = s ? 'Sound on' : 'Play with sound';
    };
    const hush = () => { if (sound) setSound(false); };
    quiet.push(hush);
    const start = () => {
    box.classList.add('is-scroll');
    steps.forEach((s) => { s.disabled = false; });
    sndText.textContent = 'Play with sound';
    snd.addEventListener('click', () => { load(); if (!v) return; setSound(!sound); if (sound) v.currentTime = 0; roll(); });

    /* scroll sets the target, the frame loop walks to it */
    let pos = -1, raf = 0;
    const ease = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
    const goal = () => { const r = box.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };
    const frame = () => {
      raf = 0;
      const g = goal();
      pos = pos < 0 ? g : Math.abs(g - pos) < .0004 ? g : pos + (g - pos) * .18;
      wipe = clamp((pos - .07) / .3); bh = ease(.62, .82, pos);
      const cp = ease(.42, .5, pos), st = box.style;
      st.setProperty('--wipe', wipe.toFixed(4)); st.setProperty('--cp', cp.toFixed(3)); st.setProperty('--bh', bh.toFixed(3));
      st.setProperty('--ln', (wipe >= 1 ? clamp(1 - (pos - .37) / .04) : 1).toFixed(2));
      st.setProperty('--fr', bh > 0 ? 1 : 0);
      [wipe, cp, bh].forEach((f, i) => steps[i].style.setProperty('--f', f.toFixed(3)));
      const n = pos < .4 ? 0 : pos < .61 ? 1 : 2;
      steps.forEach((s, i) => { s.classList.toggle('is-on', i === n); if (i === n) s.setAttribute('aria-current', 'step'); else s.removeAttribute('aria-current'); });
      if (layers && v.readyState >= 2) {
        try { layers[0](); if (bh > 0) layers[1](); box.classList.add('is-live'); } catch (e) { layers = null; box.classList.remove('is-live'); }
        speak(v.currentTime);
      }
      if (seen) raf = requestAnimationFrame(frame);
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
    new IntersectionObserver(([e]) => { if (e.isIntersecting && !near) { near = true; load(); } }, { rootMargin: '120% 0px' }).observe(box);
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (!seen) hush(); roll(); wake(); }).observe(box);
    document.addEventListener('visibilitychange', roll);
    steps.forEach((s) => s.addEventListener('click', () => {
      const r = box.getBoundingClientRect();
      scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * +s.dataset.p, behavior: 'smooth' });
    }));
    wake();
    };

    /* reduced motion: show the finished edit, and let the visitor turn the scroll effect on */
    const saved = () => { try { return localStorage.getItem('edit-motion') === 'on'; } catch (e) { return false; } };
    if (!still || saved()) { start(); return; }
    steps.forEach((s) => { s.disabled = true; });
    sndText.textContent = 'Turn on the scroll edit';
    snd.addEventListener('click', () => {
      try { localStorage.setItem('edit-motion', 'on'); } catch (e) { /* private mode */ }
      start();
      scrollTo({ top: scrollY + box.getBoundingClientRect().top, behavior: 'auto' });
    }, { once: true });
  })();
})();
