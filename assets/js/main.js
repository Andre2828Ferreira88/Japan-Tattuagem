(function(){
  // ano
  const y = document.querySelector("[data-year]");
  if (y) y.textContent = new Date().getFullYear();

  const burger = document.querySelector("[data-burger]");
  const mobile = document.querySelector("[data-mobile]");

  // cria estrutura do drawer (sem mexer no HTML)
  function ensureDrawer(){
    if(!mobile) return;

    if(!mobile.querySelector(".m-panel")){
      const panel = document.createElement("div");
      panel.className = "m-panel";

      const header = document.createElement("div");
      header.className = "m-head";
      header.innerHTML = `
        <div class="m-brand">
          <span class="m-mark">Sumiê</span>
          <span class="m-sub">Tattoo</span>
        </div>
        <button class="m-close" type="button" aria-label="Fechar menu">✕</button>
      `;

      const body = document.createElement("div");
      body.className = "m-body";

      // move todos os links atuais pra dentro do body
      const items = [...mobile.children];
      items.forEach(el => body.appendChild(el));

      panel.appendChild(header);
      panel.appendChild(body);
      mobile.appendChild(panel);
    }
  }

  function setMenu(open){
    if(!burger || !mobile) return;
    ensureDrawer();

    mobile.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", open ? "true" : "false");

    document.documentElement.classList.toggle("menu-open", open);
    document.body.classList.toggle("menu-open", open);
  }

  if(burger && mobile){
    ensureDrawer();

    burger.addEventListener("click", ()=> setMenu(!mobile.classList.contains("is-open")));

    // fecha ao clicar fora do painel (overlay)
    mobile.addEventListener("click", (e)=>{
      if(e.target === mobile) setMenu(false);
    });

    // fecha no X
    mobile.addEventListener("click", (e)=>{
      const btn = e.target.closest(".m-close");
      if(btn) setMenu(false);
    });

    // fecha ao clicar em links
    mobile.addEventListener("click", (e)=>{
      const a = e.target.closest("a");
      if(a) setMenu(false);
    });

    // ESC
    window.addEventListener("keydown", (e)=>{
      if(e.key === "Escape") setMenu(false);
    });
  }

  // Whats / IG
  const WHATS =
    "https://wa.me/5500000000000?text=Oi!%20Quero%20fazer%20uma%20tatuagem%20no%20estilo%20sumi%C3%AA.%20Podemos%20agendar%20a%20entrevista%3F";
  const IG = "https://instagram.com/sumietattoo";

  document.querySelectorAll("[data-whats]").forEach((a) => {
    a.setAttribute("href", WHATS);
    a.setAttribute("target", "_blank");
    a.setAttribute("rel", "noopener");
  });

  document.querySelectorAll("[data-ig]").forEach((a) => {
    a.setAttribute("href", IG);
    a.setAttribute("target", "_blank");
    a.setAttribute("rel", "noopener");
  });

  // magnetic (leve)
  const mags = document.querySelectorAll("[data-magnetic]");
  mags.forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
      const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
      el.style.transform = `translate(${dx * 8}px, ${dy * 8}px)`;
    });
    el.addEventListener("mouseleave", () => (el.style.transform = ""));
  });
})();
