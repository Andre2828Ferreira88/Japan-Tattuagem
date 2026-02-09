(function(){
  const loader = document.querySelector("[data-loader]");
  if(!loader) return;

  // Simula carregamento suave (e garante fonts/layout)
  const done = () => {
    loader.setAttribute("aria-hidden","true");
    loader.classList.add("is-out");
    setTimeout(()=> loader.remove(), 650);
    document.documentElement.classList.add("is-ready");
  };

  window.addEventListener("load", () => {
    setTimeout(done, 650);
  });
})();
