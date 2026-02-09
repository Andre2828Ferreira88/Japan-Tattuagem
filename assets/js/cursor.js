(function(){
  const c = document.querySelector("[data-cursor]");
  if(!c) return;

  const dot = c.querySelector(".dot");
  const ring = c.querySelector(".ring");
  if(!dot || !ring) return;

  let x = window.innerWidth/2, y = window.innerHeight/2;
  let rx = x, ry = y;

  const set = (el, tx, ty, s = 1) => {
    el.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
  };

  const onMove = (e) => { x = e.clientX; y = e.clientY; };

  // click scale state (sem style.scale)
  let ringScale = 1;

  const tick = () => {
    rx += (x - rx) * 0.12;
    ry += (y - ry) * 0.08;

    set(dot, x, y, 1);
    set(ring, rx, ry, ringScale);

    requestAnimationFrame(tick);
  };

  document.addEventListener("mousemove", onMove, { passive:true });

  // esconde ao sair da janela / volta ao entrar
  document.addEventListener("mouseleave", () => c.style.opacity = "0");
  document.addEventListener("mouseenter", () => c.style.opacity = "1");
  window.addEventListener("blur", () => c.style.opacity = "0");
  window.addEventListener("focus", () => c.style.opacity = "1");

  // click pulse
  document.addEventListener("mousedown", () => { ringScale = 0.88; });
  document.addEventListener("mouseup", () => { ringScale = 1; });

  // hover states
  const hoverables = ["a","button",".g-card",".tat-btn",".chip",".mini",".btn"];
  const setHover = (on) => c.classList.toggle("is-hover", on);

  document.addEventListener("mouseover", (e)=>{
    if(e.target && e.target.closest(hoverables.join(","))) setHover(true);
  });

  document.addEventListener("mouseout", (e)=>{
    const to = e.relatedTarget;
    // só desativa se realmente saiu dos elementos “hoverables”
    if(!to || !to.closest || !to.closest(hoverables.join(","))) setHover(false);
  });

  // CSS do cursor (mantém tudo isolado)
  const style = document.createElement("style");
  style.textContent = `
    .art-cursor{
      position:fixed;
      inset:0;
      pointer-events:none;
      z-index:80;
      opacity:1;
      transition:opacity .25s;
    }
    .art-cursor .dot{
      position:absolute;
      width:6px;
      height:6px;
      border-radius:999px;
      background:rgba(255,255,255,.85);
      transform:translate(-999px,-999px);
      will-change: transform;
    }
    .art-cursor .ring{
      position:absolute;
      width:38px;
      height:38px;
      border-radius:999px;
      border:1px solid rgba(214,31,42,.55);
      transform:translate(-999px,-999px);
      will-change: transform;
    }
    .art-cursor.is-hover .ring{
      border-color: rgba(214,31,42,.85);
    }
  `;
  document.head.appendChild(style);

  tick();
})();
