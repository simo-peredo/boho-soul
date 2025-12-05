// assets/js/slide.js
document.addEventListener("DOMContentLoaded", function () {
  const slides = Array.from(document.querySelectorAll(".slide"));
  const dots = Array.from(document.querySelectorAll(".dot"));
  const btnLeft = document.querySelector(".arrow.left");
  const btnRight = document.querySelector(".arrow.right");

  if (!slides.length) return; // nada que hacer si no hay slides

  let current = slides.findIndex(s => s.classList.contains("active"));
  if (current === -1) current = 0;

  // actualización de estado visual/ARIA
  function update(index) {
    slides.forEach((s, i) => {
      const active = i === index;
      s.classList.toggle("active", active);
      s.setAttribute("aria-hidden", active ? "false" : "true");
    });

    dots.forEach((d, i) => {
      d.classList.toggle("active", i === index);
      d.setAttribute("aria-selected", i === index ? "true" : "false");
    });
  }

  function next() {
    current = (current + 1) % slides.length;
    update(current);
  }
  function prev() {
    current = (current - 1 + slides.length) % slides.length;
    update(current);
  }

  // autoplay
  let interval = setInterval(next, 5000);

  function resetAutoplay() {
    clearInterval(interval);
    interval = setInterval(next, 5000);
  }

  // botones
  if (btnRight) btnRight.addEventListener("click", () => { next(); resetAutoplay(); });
  if (btnLeft)  btnLeft.addEventListener("click", () => { prev(); resetAutoplay(); });

  // dots
  dots.forEach((dot, i) => {
    dot.addEventListener("click", () => {
      current = i;
      update(current);
      resetAutoplay();
    });
  });

  // swipe (touch)
  let startX = 0;
  let isTouching = false;

  function onTouchStart(e) {
    isTouching = true;
    startX = (e.touches && e.touches[0].clientX) || e.clientX;
  }

  function onTouchMove(e) {
    if (!isTouching) return;
    // opcional: podrías implementar arrastre visual
  }

  function onTouchEnd(e) {
    if (!isTouching) return;
    const endX = (e.changedTouches && e.changedTouches[0].clientX) || e.clientX;
    const diff = endX - startX;
    const threshold = 50; // px mínimos para considerar swipe
    if (diff > threshold) { prev(); resetAutoplay(); }
    else if (diff < -threshold) { next(); resetAutoplay(); }
    isTouching = false;
  }

  const container = document.querySelector(".slider-container");
  container.addEventListener("touchstart", onTouchStart, {passive:true});
  container.addEventListener("touchmove", onTouchMove, {passive:true});
  container.addEventListener("touchend", onTouchEnd, {passive:true});

  // teclado (izq/der)
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { prev(); resetAutoplay(); }
    if (e.key === "ArrowRight") { next(); resetAutoplay(); }
  });

  // inicializa estado
  update(current);
});
