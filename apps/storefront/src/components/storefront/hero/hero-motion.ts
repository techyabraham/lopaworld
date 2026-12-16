/**
 * Entrance hero motion, loaded with a dynamic import only when the visitor allows motion.
 * Personality: energetic. Signature ease: expo.out. Three layers:
 *   primary   – (CSS) headline and collage cards fly in; (GSAP) the headline waves on label change;
 *   secondary – motifs draw in and re-pop, the label name punches in;
 *   ambient   – cards float, the pointer tilts the collage, the hero eases away on scroll.
 * The first-paint entrance is CSS (see globals.css "Entrance hero v2"); this module layers on top.
 * Only transforms and opacity are animated. Everything is created inside one gsap.context so a
 * single revert() removes every tween, ScrollTrigger and SplitText wrapper.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

export type HeroMotion = { relabel(): void; destroy(): void };

const EASE = 'expo.out';

export function startHeroMotion(root: HTMLElement, options: { onPointer?: (x: number, y: number) => void } = {}): HeroMotion {
  let splits: SplitText[] = [];
  let floats: gsap.core.Tween[] = [];
  let onScreen = true;
  const armFloats = () => {
    floats.forEach((tween) => tween.kill());
    floats = gsap.utils.toArray<HTMLElement>(root.querySelectorAll('.hero-card-float')).map((card, i) =>
      gsap.to(card, { y: i % 2 ? 14 : -14, rotate: i % 2 ? 1.5 : -1.5, duration: 3 + i * 0.4, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.2 + i * 0.2, paused: !onScreen }));
  };
  const ctx = gsap.context(() => {
    // First-paint entrances (copy, cards, rings) are CSS keyframes so nothing waits for hydration.
    // GSAP adds what CSS cannot: drawn motifs, a kinetic headline on label change, physics-ish ambient.
    const intro = gsap.timeline({ defaults: { ease: EASE } });

    drawMotifs(root, intro);

    // Ambient float: each card bobs on its own phase; re-armed when the collage re-renders.
    armFloats();

    // Pointer: parallax by depth (data-depth). quickTo setters are cached per element, and the
    // element list is read per event, so cards that re-mount on a label change still respond.
    const setters = new WeakMap<HTMLElement, { x: (v: number) => void; y: (v: number) => void }>();
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const box = root.getBoundingClientRect();
      const nx = (event.clientX - box.left) / box.width;
      const ny = (event.clientY - box.top) / box.height;
      root.querySelectorAll<HTMLElement>('[data-depth]').forEach((el) => {
        let set = setters.get(el);
        if (!set) {
          set = { x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3.out' }), y: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3.out' }) };
          setters.set(el, set);
        }
        const depth = Number(el.dataset.depth) || 1;
        set.x((nx - 0.5) * 28 * depth);
        set.y((ny - 0.5) * 22 * depth);
      });
      options.onPointer?.(nx, ny);
    };
    root.addEventListener('pointermove', onMove);

    // Scroll: the collage drifts up and the copy eases back as the hero leaves; ambient pauses off screen.
    ScrollTrigger.create({
      trigger: root, start: 'top bottom', end: 'bottom top',
      onToggle: (self) => { onScreen = self.isActive; floats.forEach((tween) => (onScreen ? tween.resume() : tween.pause())); },
    });
    gsap.to(root.querySelectorAll('.entrance-hero-collage'), { yPercent: -12, ease: 'none', scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to(root.querySelectorAll('.entrance-hero-copy'), { y: 60, autoAlpha: 0.25, ease: 'none', scrollTrigger: { trigger: root, start: '30% top', end: 'bottom top', scrub: true } });

    return () => root.removeEventListener('pointermove', onMove);
  }, root);

  return {
    /** A label change: cards re-mount (their CSS entrance replays), the headline waves, the name punches in, motifs re-pop. */
    relabel() {
      ctx.add(() => {
        // Split lazily, on the first label change: splitting at load would replace the headline's
        // text nodes and make the browser re-time the largest contentful paint.
        const headline = root.querySelector<HTMLElement>('.entrance-hero-headline');
        if (!splits.length && headline) splits.push(SplitText.create(headline, { type: 'chars,words', aria: 'auto' }));
        const chars = splits[0]?.chars ?? [];
        if (chars.length) gsap.fromTo(chars, { yPercent: 0 }, { keyframes: { yPercent: [0, -22, 6, 0] }, duration: 0.7, ease: 'power2.out', stagger: { each: 0.025 }, overwrite: 'auto' });
        armFloats();
        gsap.fromTo(root.querySelectorAll('.entrance-hero-name, .entrance-hero-line'), { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.7, ease: EASE, stagger: 0.06, overwrite: 'auto' });
        gsap.fromTo(root.querySelectorAll('[data-pop]'), { scale: 0.2, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.8, ease: 'back.out(2)', stagger: { each: 0.03, from: 'random' }, overwrite: 'auto' });
      });
    },
    destroy() {
      floats.forEach((tween) => tween.kill());
      ctx.revert();
      splits.forEach((split) => split.revert());
      splits = [];
    },
  };
}

/** Draws stroke motifs in with stroke-dashoffset (DrawSVG-style, no plugin needed for plain paths). */
function drawMotifs(root: HTMLElement, timeline: gsap.core.Timeline) {
  const paths = root.querySelectorAll<SVGGeometryElement>('[data-draw]');
  paths.forEach((path) => {
    const length = typeof path.getTotalLength === 'function' ? path.getTotalLength() : 600;
    gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
  });
  timeline.to(paths, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', stagger: 0.08 }, 0.3);
  timeline.from(root.querySelectorAll('[data-pop]'), { scale: 0, transformOrigin: '50% 50%', duration: 0.8, ease: 'back.out(2.2)', stagger: { each: 0.05, from: 'random' } }, 0.6);
}
