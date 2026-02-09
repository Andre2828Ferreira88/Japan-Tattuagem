(function(){
  const modal = document.querySelector("[data-modal]");
  const modalImg = document.querySelector("[data-modal-img]");
  const closeBtn = document.querySelector("[data-modal-close]");
  const cards = [...document.querySelectorAll("[data-gallery] .g-card")];

  if(!modal || !modalImg || !cards.length) return;

  const open = (src) => {
    modalImg.src = src;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden","false");
    document.body.style.overflow = "hidden";
  };

  const close = () => {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden","true");
    document.body.style.overflow = "";
  };

  cards.forEach(b=>{
    b.addEventListener("click", ()=> open(b.getAttribute("data-img")));
  });

  closeBtn.addEventListener("click", close);
  modal.addEventListener("click", (e)=>{ if(e.target === modal) close(); });
  window.addEventListener("keydown", (e)=>{ if(e.key === "Escape") close(); });
})();
