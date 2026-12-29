// Kino sahnalar: letterbox, kesimlar, sekin kamera harakati, subtitr, o'tkazib yuborish.
import * as W from './world.js';
const $ = (i) => document.getElementById(i); let skipAll = false, live = false;
$('skip').onclick = () => { skipAll = true; };
addEventListener('keydown', (e) => { if (live && (e.code === 'Space' || e.code === 'Escape')) { e.preventDefault(); skipAll = true; } });
export const fade = async (k, dur = 0.35) => { $('fade').style.transitionDuration = dur + 's'; $('fade').style.opacity = k; await new Promise((r) => setTimeout(r, dur * 1000 + 30)); };
export function bars(on) { document.body.classList.toggle('cine', on); if (!on) $('sub').textContent = ''; }
// shots: [{a:[kamera, nigoh], b:[kamera, nigoh], d: soniya, fov, t: matn, on: funksiya}]
export async function play(shots, { keep = false, skippable = true } = {}) {
  skipAll = false; live = true; bars(true); $('skip').hidden = !skippable;
  for (const s of shots) {
    if (skipAll && !s.must) continue; s.on?.(); W.setCam(s.a[0], s.a[1], (s.fov ?? 34) * (W.camera.aspect < 0.95 ? 1.5 : 1)); $('sub').textContent = s.t || '';
    const b = s.b || s.a; let done = false; const p0 = s.a[0], t0 = s.a[1];
    await new Promise((res) => { let t = 0; const f = (dt, tt) => { t += dt; const k = Math.min(1, t / s.d), e = W.reduced ? 0 : W.ease.soft(k) * 0.55 + k * 0.45; W.camera.position.lerpVectors(p0, b[0], e); W.look.lerpVectors(t0, b[1], e); if (!W.reduced) { const q = s.shake ?? 0.004; W.look.x += Math.sin(tt * 1.7) * q; W.look.y += Math.sin(tt * 2.3 + 1) * q; } if ((k >= 1 || skipAll) && !done) { done = true; W.ticks.delete(f); res(); } }; W.ticks.add(f); });
  }
  live = false; $('skip').hidden = true; if (!keep) bars(false); return !skipAll;
}
