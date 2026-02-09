(function(){
  const items = [...document.querySelectorAll("[data-parallax]")];
  if(!items.length) return;

  let y = 0;
  const onScroll = () => y = window.scrollY || 0;
  window.addEventListener("scroll", onScroll, {passive:true});

  const tick = () => {
    for(const el of items){
      const k = parseFloat(el.getAttribute("data-parallax") || "0.1");
      el.style.transform = `translate3d(0, ${y*k}px, 0)`;
    }
    requestAnimationFrame(tick);
  };
  tick();
})();
