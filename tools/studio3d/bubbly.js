import * as THREE from 'three';
// Bubbly Ducks host "Bubbly": the one and only 3D model. Every video uses this file unchanged.
// createBubbly() -> { root, parts, setPose(state) }. Pose channels (all 0..1 unless noted):
// beak, blink, wing (or wingL/wingR), hop (scene units), squash, tilt, look (-1..1), nod,
// stepL, stepR (foot lift), sway (body lean, radians). Named nodes survive GLB export.
const M = (c, r = 0.55, extra = {}) => new THREE.MeshPhysicalMaterial({color: c, roughness: r, sheen: 0.15, sheenColor: new THREE.Color('#fff2b0'), ...extra});
const mesh = (geo, mat, cast = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; return m; };
const sph = (r, seg = 48) => new THREE.SphereGeometry(r, seg, seg / 2);
export const COLORS = {yellow: '#ffc400', wing: '#f5a800', belly: '#ffe680', beak: '#ff7a00', bowtie: '#1f6bff', cheek: '#ff9aa8'};

export function createBubbly() {
  // ---------- Bubbly (all primitives, every part on its own pivot)
  const YEL = M('#ffc400', 0.5), YEL_D = M('#f5a800', 0.55), BELLY = M('#ffe680', 0.6), ORA = M('#ff7a00', 0.35, {sheen: 0, clearcoat: 0.6});
  const WHITE = new THREE.MeshPhysicalMaterial({color: '#ffffff', roughness: 0.15, clearcoat: 1});
  const DARK = new THREE.MeshPhysicalMaterial({color: '#2a1d18', roughness: 0.1, clearcoat: 1});
  const PINKM = new THREE.MeshStandardMaterial({color: '#ff9aa8', roughness: 0.8, transparent: true, opacity: 0.8});
  const BLUE = M('#2f7cf6', 0.4, {sheen: 0, clearcoat: 0.4}), MOUTH = new THREE.MeshStandardMaterial({color: '#c8323f', roughness: 0.6});
  
  const B = new THREE.Group(); B.name = 'Bubbly';           // root on the ground
  const squash = new THREE.Group(); B.add(squash);       // squash & stretch from the feet
  const bodyG = new THREE.Group(); squash.add(bodyG);
  const body = mesh(sph(1.0, 64), YEL); body.position.y = 1.0; body.scale.set(1.08, 0.95, 1.0); bodyG.add(body);
  const belly = mesh(sph(0.62, 48), BELLY); belly.position.set(0, 0.88, 0.55); belly.scale.set(1.0, 1.0, 0.55); bodyG.add(belly);
  const feet = [];
  for (const s of [-1, 1]) { const f = mesh(sph(0.34, 32), ORA); f.position.set(s * 0.42, 0.08, 0.45); f.scale.set(1.0, 0.32, 1.4); squash.add(f); feet.push(f); }
  const wings = [];
  for (const s of [-1, 1]) {
    const piv = new THREE.Group(); piv.position.set(s * 0.98, 1.25, 0.05); bodyG.add(piv);
    const w = mesh(sph(0.42, 32), YEL_D); w.position.set(s * 0.12, -0.38, 0); w.scale.set(0.42, 0.95, 0.75); piv.add(w);
    wings.push(piv);
  }
  const bow = new THREE.Group(); bow.position.set(0, 1.78, 0.78); bodyG.add(bow);
  for (const s of [-1, 1]) { const c = mesh(new THREE.ConeGeometry(0.26, 0.5, 24), BLUE); c.rotation.z = s * Math.PI / 2; c.position.x = s * 0.24; c.scale.z = 0.5; bow.add(c); }
  const knot = mesh(sph(0.12, 24), BLUE); knot.scale.z = 0.7; bow.add(knot);
  
  const head = new THREE.Group(); head.position.y = 2.55; bodyG.add(head);
  const skull = mesh(sph(1.08, 64), YEL); skull.scale.set(1.0, 0.95, 0.97); head.add(skull);
  const tufts = [];
  for (const [x, rz, h] of [[-0.25, 0.45, 0.42], [0, 0, 0.52], [0.25, -0.45, 0.42]]) {
    const t = mesh(new THREE.CapsuleGeometry(0.09, h, 8, 16), YEL); t.position.set(x, 1.05 + h * 0.3, 0); t.rotation.z = rz; head.add(t); tufts.push(t);
  }
  const eyes = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(s * 0.38, 0.18, 0.86); e.rotation.y = s * 0.28; head.add(e);
    const white = mesh(sph(0.27, 40), WHITE); white.scale.set(0.9, 1.08, 0.5); e.add(white);
    const pupil = mesh(sph(0.16, 32), DARK); pupil.position.set(0, -0.02, 0.1); pupil.scale.set(1, 1.05, 0.55); e.add(pupil);
    const hl = mesh(sph(0.05, 16), WHITE); hl.position.set(0.06, 0.07, 0.19); e.add(hl);
    // upper eyelid: a cap of a sphere around the eye; its lower edge slides down from the brow
    const lid = mesh(new THREE.SphereGeometry(0.29, 40, 20, 0, Math.PI * 2, 0, 0.6), YEL); lid.scale.set(0.95, 1.12, 0.92); lid.rotation.x = -0.35; e.add(lid);
    const lash = mesh(new THREE.TorusGeometry(0.2, 0.018, 8, 40, Math.PI), DARK, false); lash.rotation.z = Math.PI; lash.scale.set(1, 0.45, 1); lash.position.set(0, 0.02, 0.27); e.add(lash);
    eyes.push({e, pupil, hl, lid, lash});
  }
  for (const s of [-1, 1]) { const ch = mesh(sph(0.2, 24), PINKM, false); ch.position.set(s * 0.68, -0.22, 0.72); ch.scale.set(1, 0.6, 0.35); ch.rotation.y = s * 0.7; head.add(ch); }
  const beakTop = mesh(sph(0.38, 40), ORA); beakTop.position.set(0, -0.2, 0.98); beakTop.scale.set(1.15, 0.33, 0.75); head.add(beakTop);
  const mouthIn = mesh(sph(0.3, 32), new THREE.MeshStandardMaterial({color: '#7a1f2b', roughness: 0.9}), false); mouthIn.position.set(0, -0.27, 0.86); mouthIn.scale.set(1.0, 0.05, 0.6); head.add(mouthIn);
  const jaw = new THREE.Group(); jaw.position.set(0, -0.27, 0.82); head.add(jaw);
  const beakBot = mesh(sph(0.32, 40), M('#f0701a', 0.4, {sheen: 0})); beakBot.position.set(0, -0.04, 0.16); beakBot.scale.set(1.1, 0.28, 0.75); jaw.add(beakBot);
  const tongue = mesh(sph(0.18, 24), MOUTH); tongue.position.set(0, 0.02, 0.16); tongue.scale.set(1.1, 0.3, 0.7); jaw.add(tongue);
  
  
  // ---------- clothes (hidden unless the pose asks: hat, chef, scarf, boots = 0..1 pop)
  const RED = M('#e8323c', 0.8, {sheen: 0.5}), CREAM = M('#fff6e6', 0.9, {sheen: 0.5}), TEAL = M('#17a2a2', 0.8, {sheen: 0.5});
  const hat = new THREE.Group(); hat.rotation.x = -0.12; head.add(hat);
  { const cap = mesh(new THREE.SphereGeometry(1.15, 48, 24, 0, Math.PI * 2, 0, 1.08), RED); cap.scale.y = 1.05; hat.add(cap);
    const band = mesh(new THREE.TorusGeometry(0.99, 0.15, 16, 56), CREAM); band.rotation.x = Math.PI / 2; band.scale.z = 1.25; band.position.y = 0.6; hat.add(band);
    const pom = mesh(sph(0.27, 24), CREAM); pom.position.y = 1.38; hat.add(pom); }
  const dino = new THREE.Group(); dino.rotation.x = -0.12; head.add(dino); const dtail = new THREE.Group(); body.add(dtail);
  { const G = M('#3fae5a', 0.7), Y = M('#ffb02e', 0.5), W = M('#ffffff', 0.5);
    const cap = mesh(new THREE.SphereGeometry(1.15, 48, 24, 0, Math.PI * 2, 0, 1.12), G); cap.scale.y = 1.05; dino.add(cap);
    const rim = mesh(new THREE.TorusGeometry(1.02, 0.1, 16, 56), G); rim.rotation.x = Math.PI / 2; rim.position.y = 0.54; dino.add(rim);
    for (let i = 0; i < 5; i++) { const a = 0.55 - i * 0.48; const c = mesh(new THREE.ConeGeometry(0.2, 0.5 - Math.abs(i - 1.5) * 0.04, 20), Y); c.position.set(0, Math.cos(a) * 1.36, Math.sin(a) * 1.3); c.rotation.x = a; dino.add(c); }
    for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * 1.5; const c = mesh(new THREE.ConeGeometry(0.075, 0.17, 12), W); c.position.set(Math.sin(a) * 1.05, 0.45, Math.cos(a) * 1.05); c.rotation.x = Math.PI; dino.add(c); }
    for (let i = 0; i < 7; i++) { const u = i / 6; const b = mesh(sph(0.55 * (1 - u * 0.8), 24), G); b.position.set(0, -0.35 + u * u * 0.75, -0.95 - u * 1.25); dtail.add(b); if (i < 6) { const c = mesh(new THREE.ConeGeometry(0.13 * (1.2 - u * 0.6), 0.34 * (1.2 - u * 0.6), 16), Y); c.position.set(0, -0.35 + u * u * 0.75 + 0.55 * (1 - u * 0.8) + 0.08, -0.95 - u * 1.25); dtail.add(c); } } }
  const chef = new THREE.Group(); chef.rotation.x = -0.12; head.add(chef);
  { const W = M('#ffffff', 0.8); const b = mesh(new THREE.CylinderGeometry(0.72, 0.68, 0.5, 40), W); b.position.y = 1.0; chef.add(b);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const q = mesh(sph(0.42, 24), W); q.position.set(Math.cos(a) * 0.48, 1.42, Math.sin(a) * 0.48); chef.add(q); }
    const c = mesh(sph(0.55, 28), W); c.position.y = 1.55; chef.add(c); }
  const scarf = new THREE.Group(); scarf.position.y = 1.7; bodyG.add(scarf);
  { const r = mesh(new THREE.TorusGeometry(0.76, 0.2, 20, 56), TEAL); r.rotation.x = Math.PI / 2; scarf.add(r);
    const tail = new THREE.Group(); tail.position.set(0.42, -0.1, 0.74); tail.rotation.set(0.1, 0.35, 0.12); scarf.add(tail);
    for (let i = 0; i < 4; i++) { const b = mesh(new THREE.BoxGeometry(0.34, 0.21, 0.12), i % 2 ? CREAM : TEAL); b.position.y = -0.12 - i * 0.2; b.position.z = 0.17 + i * 0.03; tail.add(b); } }
  const boots = [];
  for (const s of [-1, 1]) { const b = new THREE.Group(); const c = mesh(sph(0.37, 32), RED); c.scale.set(1.0, 0.55, 1.4); c.position.y = 0.12; b.add(c);
    const sh = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.42, 28), RED); sh.position.set(0, 0.34, -0.12); b.add(sh);
    const cu = mesh(new THREE.TorusGeometry(0.29, 0.09, 12, 32), CREAM); cu.rotation.x = Math.PI / 2; cu.position.set(0, 0.52, -0.12); b.add(cu);
    b.position.set(s * 0.44, 0.08, 0.5); squash.add(b); boots.push(b); }

  squash.name = 'squash'; bodyG.name = 'body'; head.name = 'head'; jaw.name = 'jaw'; bow.name = 'bowtie';
  wings[0].name = 'wing_L'; wings[1].name = 'wing_R'; feet[0].name = 'foot_L'; feet[1].name = 'foot_R';
  eyes.forEach((e, i) => { e.e.name = i ? 'eye_R' : 'eye_L'; e.lid.name = i ? 'eyelid_R' : 'eyelid_L'; });
  const setPose = (st) => {
    for (const [g, k] of [[hat, st.hat], [dino, st.dino], [dtail, st.dino], [chef, st.chef], [scarf, st.scarf]]) { g.visible = (k || 0) > 0.02; g.scale.setScalar(Math.max(0.02, k || 0)); }
    chef.scale.multiplyScalar(0.8); chef.position.y = 0.2;
    tufts.forEach(t => t.visible = !(st.hat > 0.02 || st.dino > 0.02 || st.chef > 0.02));
    if (st.scarf > 0.02) bow.position.set(0, 1.36, 0.98); else bow.position.set(0, 1.78, 0.78);
    boots.forEach((b, i) => { const on = (st.boots || 0) > 0.02; b.visible = on; feet[i].visible = !on; b.scale.setScalar(Math.max(0.02, st.boots || 0));
      b.position.y = 0.08 + ((i ? st.stepR : st.stepL) || 0); b.rotation.x = -((i ? st.stepR : st.stepL) || 0) * 1.2; b.position.z = 0.5 + ((i ? st.stepR : st.stepL) || 0) * 0.9; });
    const sq = st.squash || 0;
    squash.scale.set(1 + sq * 0.5, 1 - sq, 1 + sq * 0.5);
    B.position.y = (st.hop || 0) + (B.userData.inTub ? 0.35 : 0);
    feet[0].position.y = 0.08 + (st.stepL || 0); feet[1].position.y = 0.08 + (st.stepR || 0);
    feet[0].position.z = 0.45 + (st.stepL || 0) * 0.9; feet[1].position.z = 0.45 + (st.stepR || 0) * 0.9;
    feet[0].rotation.x = -(st.stepL || 0) * 1.2; feet[1].rotation.x = -(st.stepR || 0) * 1.2;
    B.rotation.z = -(st.sway || 0); B.position.x = (st.sway || 0) * 0.6;
    bodyG.rotation.z = (st.tilt || 0) * 0.6;
    head.rotation.z = (st.tilt || 0) * 0.8; head.rotation.y = (st.look || 0) * 0.25; head.rotation.x = -(st.nod || 0) * 0.15;
    jaw.rotation.x = (st.beak || 0) * 0.75; mouthIn.scale.y = 0.05 + (st.beak || 0) * 0.55; mouthIn.position.y = -0.27 - (st.beak || 0) * 0.08;
    wings[0].rotation.z = -(0.15 + (st.wingL ?? st.wing ?? 0) * 0.9); wings[1].rotation.z = 0.15 + (st.wingR ?? st.wing ?? 0) * 0.9;
    { const c = st.clap || 0; if (c > 0) { wings[0].rotation.z = wings[0].rotation.z * (1 - c) + 0.55 * c; wings[1].rotation.z = wings[1].rotation.z * (1 - c) - 0.55 * c; }
      wings[0].rotation.x = wings[1].rotation.x = -c * 0.95; }
    B.rotation.y = st.turn || 0;
    const bl = Math.min(1, Math.max(0, st.blink || 0));
    for (const e of eyes) {
      const th = 0.55 + bl * (Math.PI - 0.55);               // cap angle: 0.55 open (thin lid line) .. PI fully closed
      e.lid.geometry.dispose(); e.lid.geometry = new THREE.SphereGeometry(0.29, 40, 20, 0, Math.PI * 2, 0, th);
      e.lash.visible = bl > 0.85;                            // closed eye shows a soft lash line
      e.pupil.position.x = (st.look || 0) * 0.06; e.hl.position.x = 0.06 + (st.look || 0) * 0.06;
    }
  };
  
  return {root: B, parts: {head, jaw, wings, feet, eyes, bow, body: bodyG}, setPose};
}
