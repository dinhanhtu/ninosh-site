(() => {
  const canvas = document.getElementById("dots");
  const ctx = canvas.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const PITCH = 16;
  let w, h, dpr, raf;

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth;
    h = innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // Two slow drifting waves, same dot pitch as the login and lock screens.
  function frame(t) {
    ctx.clearRect(0, 0, w, h);
    const s = t / 1000;
    for (let y = PITCH / 2; y < h; y += PITCH) {
      for (let x = PITCH / 2; x < w; x += PITCH) {
        const v = (Math.sin(x * 0.011 + s * 0.45) + Math.sin(y * 0.014 - s * 0.35) + Math.sin((x + y) * 0.007 + s * 0.2) + 3) / 6;
        const a = 0.05 + 0.4 * v * v * v;
        ctx.fillStyle = `rgba(0,176,240,${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, 0.8 + 1.1 * v, 0, 6.2832);
        ctx.fill();
      }
    }
    if (!reduce.matches) raf = requestAnimationFrame(frame);
  }

  function syncVideos() {
    for (const v of document.querySelectorAll("video.demo")) {
      if (reduce.matches) {
        v.removeAttribute("autoplay");
        v.pause();
      } else {
        v.setAttribute("autoplay", "");
        v.play().catch(() => {});
      }
    }
  }

  function start() {
    syncVideos();
    cancelAnimationFrame(raf);
    frame(performance.now());
  }

  addEventListener("resize", () => { resize(); start(); });
  reduce.addEventListener("change", start);
  resize();
  start();
})();
