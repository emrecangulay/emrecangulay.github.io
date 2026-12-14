// Only the lit stripe moves. Its endpoints stay fixed through the pull and release.
export function playStripes(svg) {
  const paths = Array.from(svg.querySelectorAll('path'), path => ({
    path, flat: path.getAttribute('d'), y: path.getPointAtLength(0).y
  }));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const header = svg.closest('header');
  const viewer = document.querySelector('#demo');
  const interval = 1050;
  let visible = false, distance = 1, elapsed = 0, last = 0, frame = 0, current;

  function reset() {
    if (!current) return;
    current.path.setAttribute('d', current.flat);
    current.path.style.removeProperty('opacity');
    current = null;
  }

  function draw(now) {
    frame = requestAnimationFrame(draw);
    if (now - last < 1000 / 30 - 1) return;
    if (last) elapsed += Math.min(now - last, 80);
    last = now;
    const index = Math.floor(elapsed / interval) % paths.length;
    const t = elapsed % interval / interval;
    if (current !== paths[index]) {
      reset();
      current = paths[index];
    }

    // Draw the band down slowly, then let its small rebound die away.
    const release = (t - .44) / .56;
    const pull = release < 0
      ? .5 - .5 * Math.cos(Math.PI * t / .44)
      : Math.cos(release * Math.PI * 4) * (1 - release) ** 3;
    const { path, y } = current;
    const x = 420 + 46 * Math.sin(index * .87);
    const tip = (y + 12 * pull).toFixed(2);
    path.setAttribute('d', `M0 ${y} C230 ${y} ${x-26} ${tip} ${x} ${tip} S540 ${y} 600 ${y}`);
    path.style.opacity = (.19 + .69 * Math.sin(Math.PI * t) ** 2).toFixed(3);
  }

  function sync() {
    const fade = reduced.matches ? 1 : 1 - Math.min(1, Math.max(0, scrollY / distance));
    svg.style.opacity = fade;
    const active = visible && fade > 0 && !reduced.matches && !document.hidden && !viewer.open;
    if (active && !frame) frame = requestAnimationFrame(draw);
    if (!active && frame) {
      cancelAnimationFrame(frame);
      frame = last = 0;
    }
    if (reduced.matches) reset();
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) addEventListener('scroll', sync, {passive: true});
    else removeEventListener('scroll', sync);
    sync();
  }).observe(header);
  new ResizeObserver(([entry]) => {
    distance = Math.max(1, entry.contentRect.height * .8);
    sync();
  }).observe(header);
  reduced.addEventListener('change', sync);
  new MutationObserver(sync).observe(viewer, { attributes:true, attributeFilter:['open'] });
  document.addEventListener('visibilitychange', sync);
}
