(function(){
  const wrap = document.querySelector("[data-canvas-wrap]");
  const canvas = document.querySelector("[data-canvas]");
  const bodyImg = document.querySelector("[data-body]");
  const needle = document.querySelector("[data-needle]");
  const grid = document.querySelector("[data-tat-grid]");
  const locChips = document.querySelector("[data-loc-chips]");
  const opEl = document.querySelector("[data-opacity]");
  const scEl = document.querySelector("[data-scale]");
  const rotEl = document.querySelector("[data-rot]");
  const applyBtn = document.querySelector("[data-apply]");
  const resetBtn = document.querySelector("[data-reset]");
  const viewBtns = [...document.querySelectorAll("[data-view]")];

  if(!wrap || !canvas || !grid) return;

  const ctx = canvas.getContext("2d");
  const off = document.createElement("canvas");
  const offCtx = off.getContext("2d");

  // Body alpha mask (hard threshold) to prevent tattoo bleeding outside silhouette
  let bodyMask = document.createElement("canvas");
  let bodyMaskCtx = bodyMask.getContext("2d", { willReadFrequently: true });
  let _maskKey = "";

  function rebuildBodyMaskIfNeeded(){
    const r = wrap.getBoundingClientRect();
    const w = Math.round(r.width);
    const h = Math.round(r.height);

    if(!bodyImg || !bodyImg.complete) return;

    const key = (bodyImg.currentSrc || bodyImg.src || "") + "|" + w + "x" + h;
    if(key === _maskKey) return;
    _maskKey = key;

    bodyMask.width = w;
    bodyMask.height = h;

    bodyMaskCtx.setTransform(1,0,0,1,0,0);
    bodyMaskCtx.clearRect(0,0,w,h);

    // draw body in CSS pixels
    bodyMaskCtx.drawImage(bodyImg, 0, 0, w, h);

    // harden alpha (removes soft halo)
    const img = bodyMaskCtx.getImageData(0,0,w,h);
    const d = img.data;
    const TH = 35; // 20..60 (higher = tighter mask)

    for(let i=0;i<d.length;i+=4){
      d[i+3] = (d[i+3] > TH) ? 255 : 0;
    }
    bodyMaskCtx.putImageData(img, 0, 0);
  }

  // HiDPI
  function fitCanvas(){
    const rect = wrap.getBoundingClientRect();
    const dpr = Math.max(1, window.devicePixelRatio || 1);

    // canvas principal
    canvas.width = Math.floor(rect.width * dpr);
    canvas.height = Math.floor(rect.height * dpr);
    canvas.style.width = rect.width + "px";
    canvas.style.height = rect.height + "px";
    ctx.setTransform(dpr,0,0,dpr,0,0);

    // offscreen (mesmo tamanho)
    off.width = Math.floor(rect.width * dpr);
    off.height = Math.floor(rect.height * dpr);
    offCtx.setTransform(dpr,0,0,dpr,0,0);

    redraw();
  }

  // State
  const state = {
    tattoos: [],
    activeTat: null,
    loc: "shoulder",
    view: "front",
    gender: "female",
    x: 0, y: 0,
    dragging: false,
    opacity: parseFloat(opEl?.value || "0.75"),
    scale: parseFloat(scEl?.value || "1.0"),
    rot: parseFloat(rotEl?.value || "0"),
  };

  // Load tattoos.json
  async function loadTattoos(){
    const res = await fetch("data/tattoos.json");
    const data = await res.json();
    state.tattoos = data.items || [];
    renderTatGrid();
    if(state.tattoos[0]) setActiveTat(state.tattoos[0].id);
  }

  function renderTatGrid(){
    grid.innerHTML = "";
    state.tattoos.forEach(item=>{
      const b = document.createElement("button");
      b.className = "tat-btn";
      b.type = "button";
      b.dataset.id = item.id;
      b.innerHTML = `
        <img src="${item.thumb}" alt="${item.name}">
        <span>${item.tag || "Sumiê"}</span>
      `;
      b.addEventListener("click", ()=> setActiveTat(item.id));
      grid.appendChild(b);
    });
  }

  function setActiveTat(id){
    state.activeTat = state.tattoos.find(t=>t.id === id) || null;

    [...grid.querySelectorAll(".tat-btn")].forEach(b=>{
      b.classList.toggle("is-active", b.dataset.id === id);
    });

    if(state.activeTat){
      ensureTatImageLoaded(state.activeTat).then(()=>{
        centerTat();
        redraw();
      });
    } else {
      redraw();
    }
  }

  function centerTat(){
    const r = wrap.getBoundingClientRect();
    const a = getAnchorByLoc(state.loc, r.width, r.height);
    state.x = a.x;
    state.y = a.y;
  }

  // Location chips
  locChips?.addEventListener("click", (e)=>{
    const btn = e.target.closest("[data-loc]");
    if(!btn) return;

    state.loc = btn.dataset.loc;
    [...locChips.querySelectorAll("[data-loc]")].forEach(b=>{
      b.classList.toggle("is-active", b === btn);
    });

    centerTat();
    redraw();
  });

  // Opacity/Scale/Rot
  opEl?.addEventListener("input", ()=>{
    state.opacity = parseFloat(opEl.value || "0.75");
    redraw();
  });
  scEl?.addEventListener("input", ()=>{
    // permite diminuir MUITO e aumentar bastante
    const v = parseFloat(scEl.value || "1");

    // clamp de segurança (evita sumir / quebrar)
    state.scale = Math.min(3.5, Math.max(0.10, v));

    redraw();
  });

  rotEl?.addEventListener("input", ()=>{
    state.rot = parseFloat(rotEl.value || "0");
    redraw();
  });

  // View buttons (front/back/arm/chest/shoulder etc)
  viewBtns.forEach(b=>{
    b.addEventListener("click", ()=>{
      const view = b.dataset.view;
      if(!view) return;

      state.view = view;

      viewBtns.forEach(x=> x.classList.toggle("is-active", x === b));

      // troca imagem do corpo
      bodyImg.src = window.TattooMapper.getViewAsset(view, state.gender);

      // força rebuild de máscara na próxima render
      _maskKey = "";

      centerTat();
      redraw();
    });
  });

  // Gender toggle (se existir)
  document.addEventListener("click", (e)=>{
    const gbtn = e.target.closest("[data-gender]");
    if(!gbtn) return;

    state.gender = gbtn.dataset.gender || "female";
    document.querySelectorAll("[data-gender]").forEach(x=>{
      x.classList.toggle("is-active", x === gbtn);
    });

    bodyImg.src = window.TattooMapper.getViewAsset(state.view, state.gender);

    _maskKey = "";
    centerTat();
    redraw();
  });

  // Drag to move tattoo
  function getPos(ev){
    const r = wrap.getBoundingClientRect();
    const x = (ev.touches? ev.touches[0].clientX : ev.clientX) - r.left;
    const y = (ev.touches? ev.touches[0].clientY : ev.clientY) - r.top;
    return {x, y};
  }

  function onDown(ev){
    ev.preventDefault();
    state.dragging = true;
    const p = getPos(ev);
    state.x = p.x;
    state.y = p.y;
    redraw();
  }
  function onMove(ev){
    if(!state.dragging) return;
    ev.preventDefault();
    const p = getPos(ev);
    state.x = p.x;
    state.y = p.y;
    redraw();
  }
  function onUp(){
    state.dragging = false;
  }

  wrap.addEventListener("mousedown", onDown);
  wrap.addEventListener("mousemove", onMove);
  window.addEventListener("mouseup", onUp);

  wrap.addEventListener("touchstart", onDown, {passive:false});
  wrap.addEventListener("touchmove", onMove, {passive:false});
  window.addEventListener("touchend", onUp);

  // Rendering helpers
  function clear(){
    const r = wrap.getBoundingClientRect();
    ctx.clearRect(0,0,r.width,r.height);
  }

  function drawTatTo(targetCtx, alphaOverride){
    if(!state.activeTat || !state.activeTat._img) return;

    const img = state.activeTat._img;
    const r = wrap.getBoundingClientRect();

    const anchor = getAnchorByLoc(state.loc, r.width, r.height);

    const cx = state.x || anchor.x;
    const cy = state.y || anchor.y;

    const s = state.scale * anchor.scale;
    const rot = (state.rot + anchor.rot) * Math.PI/180;

    const w = img.width * 0.35 * s;
    const h = img.height * 0.35 * s;

    targetCtx.save();
    targetCtx.globalCompositeOperation = "multiply";
    targetCtx.globalAlpha = (alphaOverride != null ? alphaOverride : state.opacity);

    targetCtx.translate(cx, cy);
    targetCtx.rotate(rot);

    targetCtx.filter = "contrast(1.05) saturate(0.92)";
    targetCtx.drawImage(img, -w/2, -h/2, w, h);
    targetCtx.restore();

    targetCtx.globalAlpha = 1;
    targetCtx.globalCompositeOperation = "source-over";
    targetCtx.filter = "none";
  }

  function drawTatMasked(alphaOverride){
    const r = wrap.getBoundingClientRect();
    const dpr = Math.max(1, window.devicePixelRatio || 1);

    rebuildBodyMaskIfNeeded();

    // 1) tattoo no offscreen
    offCtx.clearRect(0,0,r.width,r.height);
    drawTatTo(offCtx, alphaOverride);

    // 2) recorta pela máscara do corpo (hard alpha)
    offCtx.save();
    offCtx.globalCompositeOperation = "destination-in";

    // bodyMask está em CSS px, então desenha com transform dpr->CSS
    offCtx.setTransform(dpr,0,0,dpr,0,0);
    offCtx.drawImage(bodyMask, 0, 0);

    offCtx.restore();
    offCtx.globalCompositeOperation = "source-over";

    // 3) joga no canvas principal
    ctx.drawImage(off, 0, 0, r.width, r.height);
  }

  function drawTatBase(alphaOverride){
    // compat: antigo desenho direto no ctx
    drawTatTo(ctx, alphaOverride);
  }

  function getAnchorByLoc(loc, W, H){
    const map = {
      shoulder:{ x: W*0.58, y: H*0.40, scale:1.0, rot: -6 },
      arm:     { x: W*0.63, y: H*0.53, scale:1.02, rot:  4 },
      chest:   { x: W*0.50, y: H*0.47, scale:1.10, rot:  0 },
      back:    { x: W*0.52, y: H*0.44, scale:1.18, rot:  0 },
      ribs:    { x: W*0.46, y: H*0.56, scale:1.06, rot:  8 },
      neck:    { x: W*0.56, y: H*0.30, scale:0.95, rot: -10 },
      thigh:   { x: W*0.52, y: H*0.70, scale:1.25, rot:  0 },
    };
    return map[loc] || map.shoulder;
  }

  function redraw(){
    clear();

    // sombreamento/realismo sutil
    const r = wrap.getBoundingClientRect();
    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = "rgba(0,0,0,.55)";
    ctx.beginPath();
    ctx.ellipse(r.width*0.5, r.height*0.62, r.width*0.33, r.height*0.25, 0, 0, Math.PI*2);
    ctx.fill();
    ctx.restore();

    drawTatMasked();
  }

  // Apply animation: “máquina” revelando aos poucos
  async function applyAnimation(){
    if(!state.activeTat) return;
    await ensureTatImageLoaded(state.activeTat);

    const r = wrap.getBoundingClientRect();
    const start = performance.now();
    const duration = 900;

    function frame(now){
      const t = Math.min(1, (now - start) / duration);

      clear();

      // ambient
      ctx.save();
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = "rgba(0,0,0,.55)";
      ctx.beginPath();
      ctx.ellipse(r.width*0.5, r.height*0.62, r.width*0.33, r.height*0.25, 0, 0, Math.PI*2);
      ctx.fill();
      ctx.restore();

      // máscara de revelação (clip horizontal com jitter)
      ctx.save();
      const jitter = (Math.sin(now/45)*6);
      const revealW = (r.width * 1.2) * t;
      ctx.beginPath();
      ctx.rect(-r.width*0.1 + jitter, 0, revealW, r.height);
      ctx.clip();

      // needle follow
      if(needle){
        needle.classList.add("is-on");
        needle.style.left = (r.width*0.18 + revealW*0.72) + "px";
        needle.style.top  = (r.height*0.46 + Math.sin(now/80)*10) + "px";
      }

      drawTatMasked(0.08 + state.opacity * t);

      ctx.restore();

      if(t < 1) requestAnimationFrame(frame);
      else {
        if(needle) needle.classList.remove("is-on");
        redraw();
      }
    }

    requestAnimationFrame(frame);
  }

  async function ensureTatImageLoaded(t){
    if(t._img) return t._img;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = t.src;
    await new Promise((res, rej)=>{
      img.onload = res;
      img.onerror = rej;
    });
    t._img = img;
    return img;
  }

  // Buttons
  applyBtn?.addEventListener("click", applyAnimation);
  resetBtn?.addEventListener("click", ()=>{
    clear();
    centerTat();
    redraw();
  });

  // Rebuild mask when body image loads (important on first render & view swaps)
  bodyImg?.addEventListener("load", ()=>{
    _maskKey = "";
    fitCanvas();
  });

  // Resize
  window.addEventListener("resize", fitCanvas);

  // Boot
  (async function init(){
    // body view default
    if(window.TattooMapper){
      bodyImg.src = window.TattooMapper.getViewAsset("front", state.gender);
      await window.TattooMapper.load(); // compat
    }

    await loadTattoos();

    if(state.activeTat) await ensureTatImageLoaded(state.activeTat);

    centerTat();
    fitCanvas();
  })();

})();
