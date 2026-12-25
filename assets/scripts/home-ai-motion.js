(() => {
  const section = document.querySelector('.home-ai');
  if (!section || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const animations = new Set();
  const seen = new WeakSet();
  let observer;
  const canMove = () => !preference.matches && !document.documentElement.classList.contains('home-motion-off');
  function setup() {
    observer?.disconnect();
    animations.forEach(animation => animation.cancel());
    animations.clear();
    if (!canMove()) return;
    observer = new IntersectionObserver(entries => {
      let index = 0;
      entries.forEach(entry => {
        if (!entry.isIntersecting || seen.has(entry.target) || !canMove()) return;
        seen.add(entry.target);
        observer.unobserve(entry.target);
        const animation = entry.target.animate([
          {opacity: .2, translate: '0 16px'},
          {opacity: 1, translate: '0 0'}
        ], {duration: 480, delay: index++ * 85, fill: 'backwards', easing: 'cubic-bezier(.22,.7,.2,1)'});
        animations.add(animation);
        animation.onfinish = animation.oncancel = () => animations.delete(animation);
      });
    }, {threshold: .12});
    section.querySelectorAll('.chapter-intro, .ai-notes article, .ai-notes > a').forEach(element => {
      if (!seen.has(element)) observer.observe(element);
    });
  }
  preference.addEventListener('change', setup);
  document.addEventListener('portfolio:motionchange', setup);
  section.addEventListener('focusin', event => {
    animations.forEach(animation => {
      if (animation.effect?.target?.contains(event.target)) animation.cancel();
    });
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) animations.forEach(animation => animation.cancel());
  });
  setup();
})();
