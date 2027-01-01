/* Small helpers shared with the intros. */
const PI2 = Math.PI * 2, L3 = a => a.map(col);
const settle = (p, a = .45, b = .92) => io(seg(p, a, b), 2.6);                                   // slide from centred into the page
const sway = (t, T0) => Math.sin(Math.max(0, t - T0) * .32) * .055;                              // then breathe
const spin = (g, a) => { g.quaternion.setFromAxisAngle(UP, a).multiply(TURN) };                  // turn the world under the cross
const bump = (p, c, s) => Math.exp(-Math.pow((p - c) / s, 2));
const behind = (s, k, z = .12) => s.position.copy(UP).multiplyScalar(k).add(V(0, 0, -z));             // a glow that sits behind the cross, never through it
const aim = w => { const h = new T.Group(); h.rotation.x = -EL; w.scene.add(h); return h };       // a group whose z axis runs along the flight line
