/* UNCLES crew rig for three.js r128: Meshy bodies + code-driven poses. Objects lead, hands follow (IK), so a hand can never float off a glass.
   CREW3D.make(id) -> { root, update(dt), sit(), stand(), move('walk'|'run'|null), look(worldVec|null), act(name), drink(), throwCard(), ... }  Model space: +Z forward, left hand = +X, metres. */
(function () {
  const THREE = window.THREE, V = (x, y, z) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sm = x => (x = clamp(x, 0, 1), x * x * (3 - 2 * x)), lerp = (a, b, k) => a + (b - a) * k;
  const FACE = { maew: { mouth: [1.262, .172], chin: [1.2, .15] }, ploen: { mouth: [1.252, .192], chin: [1.175, .155] }, jum: { mouth: [1.375, .12], chin: [1.31, .115] }, ped: { mouth: [1.205, .19], chin: [1.14, .186] },
    // 26 Dec: card table guests. cz = how far the belly keeps the hands in front; head = [y0, y1, radius] when the head is skinned to the neck bone
    baitoey: { mouth: [1.42, .16], chin: [1.36, .136], cz: .14 }, fluke: { mouth: [1.365, .187], chin: [1.29, .178], cz: .25 }, tontoey: { mouth: [1.28, .178], chin: [1.22, .147], cz: .16, head: [1.2, 1.62, .19] }, fon: { mouth: [1.28, .199], chin: [1.21, .187], cz: .24 },
    // aom, jay, kai: arms cut free from the jacket by source/crew3d/free_arms.py (27 Dec)
    aom: { mouth: [1.3, .205], chin: [1.24, .179], cz: .2, cut: 1 }, jay: { mouth: [1.31, .182], chin: [1.25, .193], cz: .25, cut: 1 }, kai: { mouth: [1.28, .166], chin: [1.22, .157], cz: .2, cut: 1 },
    // 28 Dec: the uncle gang, dressed for a night of drinking, big heads (convert_glb.py head scale)
    jo: { mouth: [1.285, .265], chin: [1.21, .25], cz: .3, hold: [.165, .04] }, singh: { mouth: [1.32, .2], chin: [1.25, .193], cz: .27, hold: [.145, .034] }, bangfai: { mouth: [1.18, .21], chin: [1.11, .197], cz: .25, hold: [.135, .032] } };
  const dec = (s, T) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };
  const cache = {};
  function base(id) {
    if (cache[id]) return cache[id]; const D = window.CREW3D_DATA[id], g = new THREE.BufferGeometry(), f = (a, k) => Float32Array.from(a, x => x * k);
    g.setAttribute('position', new THREE.BufferAttribute(f(dec(D.p, Int16Array), D.ps), 3)); g.setAttribute('normal', new THREE.BufferAttribute(f(dec(D.nr, Int8Array), 1 / 127), 3));
    const uv = f(dec(D.uv, Uint16Array), 1 / 65535); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(Uint16Array.from(dec(D.j, Uint8Array)), 4));
    const w = f(dec(D.w, Uint8Array), 1 / 255); for (let i = 0; i < w.length; i += 4) { const s = w[i] + w[i + 1] + w[i + 2] + w[i + 3] || 1; for (let k = 0; k < 4; k++) w[i + k] /= s; }
    g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4)); g.setIndex(new THREE.BufferAttribute(dec(D.i, Uint16Array), 1));
    const tex = (b, srgb) => { const im = new Image(), t = new THREE.Texture(im); t.flipY = false; t.anisotropy = 4; if (srgb) t.encoding = THREE.sRGBEncoding; im.onload = () => { t.needsUpdate = true; }; im.src = 'data:image/jpeg;base64,' + b; return t; };
    const mat = new THREE.MeshStandardMaterial({ map: tex(D.map, 1), normalMap: tex(D.nm), roughness: .72, metalness: 0, skinning: true }); if (FACE[id].cut) mat.side = THREE.DoubleSide;
    const B = D.bones.map(b => ({ n: b[0], p: b[1], pos: V(...b[2]), q: new THREE.Quaternion(...b[3]) })), ix = {}; B.forEach((b, i) => ix[b.n] = i);
    const inv = B.map(b => new THREE.Matrix4().compose(b.pos, b.q, V(1, 1, 1)).invert());
    const clips = {}; for (const k in D.clips) { const c = D.clips[k], q = {}; for (const n in c.q) q[ix[n]] = dec(c.q[n], Int16Array); clips[k] = { d: c.d, f: c.f, y: c.y, q }; }
    let hy0 = 9, hy1 = 0, hr = 0; const J = dec(D.j, Uint8Array), P = g.attributes.position; for (let i = 0; i < P.count; i++) if (J[i * 4] === ix.Head && w[i * 4] > .6) { hy0 = Math.min(hy0, P.getY(i)); hy1 = Math.max(hy1, P.getY(i)); hr = Math.max(hr, Math.abs(P.getX(i))); }
    if (FACE[id].head) [hy0, hy1, hr] = FACE[id].head;
    return (cache[id] = { D, g, mat, B, ix, inv, clips, head: { c: V(0, (hy0 + hy1) / 2, B[ix.Head].pos.z + .02), r: V(hr, (hy1 - hy0) / 2, hr * .98) } });
  }
  const basis = (x, n) => { const X = x.clone().normalize(), Z = n.clone().addScaledVector(X, -n.dot(X)).normalize(), Y = Z.clone().cross(X); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); };
  const FWD = V(0, 0, 1), UP = V(0, 1, 0), GR = .037, GH = .055;   // glass radius, half height
  function make(id, opt = {}) {
    const A = base(id), B = A.B, ix = A.ix, n = B.length, bones = B.map(b => { const o = new THREE.Bone(); o.name = b.n; return o; });
    B.forEach((b, i) => { if (b.p >= 0) { const iq = B[b.p].q.clone().invert(); bones[i].position.copy(b.pos).sub(B[b.p].pos).applyQuaternion(iq); bones[b.p].add(bones[i]); } });
    const mesh = new THREE.SkinnedMesh(A.g, A.mat), root = new THREE.Group(); mesh.add(bones[0]); mesh.bind(new THREE.Skeleton(bones, A.inv), new THREE.Matrix4()); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; root.add(mesh);
    const D = B.map(Q), set = new Array(n).fill(false), pos = B.map(b => b.pos.clone()), LQ = B.map(Q), hipsRest = B[0].pos, fp = FACE[id];
    const HOLD = fp.hold || [.1, .02], side = [1, -1].map(s => { const p = s > 0 ? 'Left' : 'Right', a = ix[p + 'Arm'], e = ix[p + 'ForeArm'], h = ix[p + 'Hand'], d1 = B[e].pos.clone().sub(B[a].pos), d2 = B[h].pos.clone().sub(B[e].pos), f = d2.clone().normalize(), pn = (s > 0 ? f.clone().cross(FWD) : FWD.clone().cross(f)).normalize();
      const fing = B.map((b, i) => [i, b.n]).filter(b => b[1].startsWith(p + 'Hand') && /(Index|Middle|Ring|Pinky)\d/.test(b[1])).map(b => [b[0], +b[1].slice(-1)]), th = B.map((b, i) => [i, b.n]).filter(b => b[1].startsWith(p + 'HandThumb')).map(b => b[0]);
      const mb = B.find(b => b.n === p + 'HandMiddle1'), hl = mb ? mb.pos.distanceTo(B[h].pos) : .1; return { s, a, e, h, hl, l1: d1.length(), l2: d2.length(), rb1: basis(d1, d1.clone().cross(FWD)).invert(), rb2: basis(d2, d2.clone().cross(FWD)).invert(), rbh: basis(f, pn).invert(), axis: f.clone().cross(pn).normalize(), oax: FWD.clone().addScaledVector(f, -f.z).cross(pn).normalize(), opp: 0, to: 0, fing, th, w: V(s * .3, .7, .1), f: V(0, -1, 0), p: V(-s, 0, 0), curl: .3, tw: V(0, 0, 0), tf: V(0, 0, 0), tp: V(0, 0, 0), tc: .3, hard: 0 }; });
    const L = side[0], R = side[1], legs = [1, -1].map(s => { const p = s > 0 ? 'Left' : 'Right', u = ix[p + 'UpLeg'], k = ix[p + 'Leg'], f = ix[p + 'Foot']; return { s, u, k, f, d1: B[k].pos.clone().sub(B[u].pos).normalize(), d2: B[f].pos.clone().sub(B[k].pos).normalize() }; });
    const S = { sit: 0, sitT: 0, seat: .6, table: 0, t: Math.random() * 20, lean: 0, leanT: 0, twist: 0, twistT: 0, roll: 0, rollT: 0, hy: 0, hp: 0, hr: 0, clip: null, cw: 0, ct: 0, act: '', at: 0, ad: 0, talk: 0, drunk: 0, out: 0, outT: 0, lookW: null, glass: null, fan: null, dk: -1, th: null, shake: 0, dn: null };
    const tmp = V(0, 0, 0), q1 = Q(), q2 = Q(), eu = new THREE.Euler();
    const fk = i => { const b = B[i]; if (b.p < 0) return; if (!set[i]) D[i].copy(D[b.p]); pos[i].copy(b.pos).sub(B[b.p].pos).applyQuaternion(D[b.p]).add(pos[b.p]); };
    const put = (i, q) => { D[i].copy(q); set[i] = true; };
    const headPt = (y, z, o) => o.set(0, y, z).sub(B[ix.Head].pos).applyQuaternion(D[ix.Head]).add(pos[ix.Head]);
    const toModel = v => root.worldToLocal(v.clone());
    function hand(h, w, f, p, c) { h.tw.copy(w); h.tf.copy(f).normalize(); h.tp.copy(p).normalize(); h.tc = c; }
    // hand frame that wraps a glass whose centre is g and whose tilt is a (top leans toward the face)
    function grip(h, g, a, inward) { const s = h.s, f = V(-s * inward, 0, Math.sqrt(1 - inward * inward)), p = s > 0 ? f.clone().cross(UP) : UP.clone().cross(f); q1.setFromAxisAngle(V(1, 0, 0), -a); f.applyQuaternion(q1); p.applyQuaternion(q1); hand(h, g.clone().addScaledVector(f, -HOLD[0]).addScaledVector(p, -(GR + HOLD[1])), f, p, 1.05); }
    // ---- dancing: stand up, step back from the stool, dance, sit down again. S.dn = {k: kind, u: seconds, d: length, bp: place on the floor}
    function endDance() { const N = S.dn; if (!N) return; S.dn = null; root.position.copy(N.bp); S.sitT = N.sit; S.table = N.table; root.updateWorldMatrix(true, false); }
    let paintBlush = null;
    function pose(dt) {
      let dnE = 0, dk = ''; if (S.dn) { const N = S.dn; N.u += dt; if (N.u >= N.d) endDance(); else { dk = N.k; dnE = sm(N.u / .6) * sm((N.d - N.u) / .6); const back = N.sit ? .3 * dnE : 0; root.position.copy(N.bp).addScaledVector(tmp.set(0, 0, -1).applyQuaternion(root.quaternion), back); if (N.sit) S.sitT = N.d - N.u < .55 ? 1 : 0; root.updateWorldMatrix(true, false); } }
      const t = S.t += dt, k = r => 1 - Math.exp(-dt * r), tb = S.table, seated = S.sitT > .5; S.sit += (S.sitT - S.sit) * k(6); S.out += (S.outT - S.out) * k(2.2);
      const cz = fp.cz || .5 * (A.D.h > 1.6 && id !== 'maew' ? .2 : .42), shY = () => pos[L.a].y;
      let act = S.act; if (act) { S.at += dt; if (S.at > S.ad) { S.act = act = ''; } } if (S.talk > 0) S.talk -= dt;
      const au = act ? S.at / S.ad : 0, env = act ? sm(S.at / .3) * sm((S.ad - S.at) / .4) : 0, talking = S.talk > 0 && !act;
      // ---- spine + head targets
      let lean = seated ? .1 : .02, twist = 0, roll = 0, hp = 0, hy = 0, hr = 0; const br = Math.sin(t * 1.5);
      if (S.lookW) { const l = toModel(S.lookW).sub(tmp.copy(pos[ix.Head]).setY(pos[ix.Head].y + .12)); hy = clamp(Math.atan2(l.x, l.z), -1, 1); hp = clamp(-Math.atan2(l.y, Math.hypot(l.x, l.z)), -.25, .42); }
      if (act === 'cheer') { lean = -.06; hp = -.18; } if (act === 'shock') { lean = -.16; hp = -.08; } if (act === 'angry') { lean = .2; hp = .05; } if (act === 'laugh') { lean = -.08 + Math.sin(t * 13) * .02; hp = -.16; } if (act === 'sick') { lean = .28; hp = .35; } if (act === 'think') { lean = .14; hr = -.1; hp = .16; } if (act === 'shy') { lean = .12; hy *= .25; hp = .26; hr = .2; twist = Math.sin(t * 3.2) * .16; }
      if (paintBlush) paintBlush(Math.max(S.bk || 0, act === 'shy' ? .9 : 0));
      if (talking) { hp += Math.sin(t * 5.1) * .04; hr += Math.sin(t * 2.3) * .05; }
      const bt = t * 5.45, sb = Math.sin(bt); if (dnE > 0) { const e = dnE; roll += sb * e * (dk === 'fly' ? .34 : dk === 'robot' ? 0 : .2); twist += e * (dk === 'robot' ? Math.sign(sb) * .35 : dk === 'hips' ? sb * .75 : sb * .4); lean = lerp(lean, dk === 'jog' ? .12 : -.02, e); hr += -sb * .16 * e; hp -= .08 * e; }
      const dr = S.drunk; twist += Math.sin(t * .35) * .015; roll += Math.sin(t * 1.1) * .11 * dr; lean += Math.sin(t * .8) * .05 * dr + dr * .05; hr += Math.sin(t * 1.1 - .7) * .16 * dr; hp += dr * .1;
      if (S.shake > 0) { S.shake -= dt; roll += Math.sin(t * 34) * .04; }
      let dkA = 0; if (S.dk >= 0) { const u = S.dk; dkA = sm((u - 1.35) / .5) * sm((3 - u) / .45); hp = lerp(hp, -.1 - .12 * dkA, sm((u - .6) / .6) * sm((3.6 - u) / .6)); hy *= 1 - sm((u - .6) / .5) * sm((3.6 - u) / .5); lean = lerp(lean, .06, .5); }
      const o = S.out; lean = lerp(lean, 1.0, o); hp = lerp(hp, .5, o); hy = lerp(hy, .9, o); hr = lerp(hr, 0, o); twist = lerp(twist, .12, o);
      S.lean += (lean - S.lean) * k(5); S.twist += (twist - S.twist) * k(4); S.roll += (roll - S.roll) * k(5); S.hy += (hy - S.hy) * k(5); S.hp += (hp - S.hp) * k(6); S.hr += (hr - S.hr) * k(5);
      // ---- body
      set.fill(false); const hipY = lerp(hipsRest.y, S.seat + .125, S.sit); pos[0].set(sb * .05 * dnE, hipY - (1 - S.sit) * .006 * (1 + br) + Math.abs(sb) * .03 * dnE, hipsRest.z); bones[0].position.copy(pos[0]);
      put(0, q1.setFromEuler(eu.set(S.lean * .3, S.twist * .3, S.roll * .4))); const sp = [ix.Spine, ix.Spine1, ix.Spine2];
      for (let i = 1; i < n; i++) { fk(i); const a = sp.indexOf(i); if (a >= 0) put(i, q1.setFromEuler(eu.set(S.lean * (.3 + .24 * (a + 1)) - br * .006 * a, S.twist * (.3 + .25 * (a + 1)), S.roll * (.4 + .2 * (a + 1)))));
        if (i === ix.Neck) put(i, q1.setFromEuler(eu.set(lerp(S.lean * .55, S.hp, .45), S.hy * .45, S.hr * .5, 'YXZ'))); if (i === ix.Head) put(i, q1.setFromEuler(eu.set(S.hp + S.lean * .12, S.hy, S.hr, 'YXZ'))); }
      for (const l of legs) { if (S.sit < .01) break; q1.setFromUnitVectors(l.d1, tmp.set(l.s * .3, -.06, 1).normalize()); q2.identity().slerp(q1, S.sit); put(l.u, q2); q1.setFromUnitVectors(l.d2, tmp.set(l.s * .04, -1, -.12).normalize()); q2.identity().slerp(q1, S.sit); put(l.k, q2); put(l.f, q2.identity()); }
      for (let i = 1; i < n; i++) fk(i);
      // ---- hand targets: defaults
      for (const h of side) { const s = h.s, sx = Math.abs(pos[h.a].x);
        if (tb) hand(h, V(s * (sx + .03), tb + .028, cz + .13), V(-s * .55, -.08, 1), V(0, -1, -.05), .22);
        else if (seated) hand(h, V(s * .14, S.seat + .2, .2), V(-s * .3, -.2, 1), V(0, -1, 0), .25);
        else hand(h, V(s * (sx + .13), hipY + .0 + br * .004, .05), V(-s * .06, -1, .14), V(-s, 0, -.12), .45);
        if (talking && (s < 0 || !S.fan)) { const a = t * 3.3 + s; hand(h, V(s * (sx + .02), (tb || hipY + .1) + .15 + Math.sin(a) * .04, cz + .16 + Math.sin(a * .7) * .03), V(-s * .35, .35 + Math.sin(a * 1.3) * .2, 1), V(-s * .6, .55, -.2), .35); }
        if (env > 0) { const e = env, W = (w, f, p, c) => { h.tw.lerp(w, e); h.tf.lerp(f.normalize(), e).normalize(); h.tp.lerp(p.normalize(), e).normalize(); h.tc = lerp(h.tc, c, e); };
          const free = !S.fan || s < 0, y = shY();
          if (act === 'cheer' && free) W(V(s * (sx + .2), y + .3 + Math.sin(t * 9) * .035, .12), V(0, 1, .1), V(-s * .3, 0, 1), 1.5);
          if (act === 'shock' && free) W(V(s * (sx + .08), y + .02, cz + .12), V(s * .1, 1, .1), V(0, .1, 1), .1);
          if (act === 'angry' && s < 0) W(V(s * (sx + .02), (tb || y - .2) + .05 + Math.abs(Math.sin(S.at * 5)) * .12, cz + .16), V(-s * .3, -.1, 1), V(-s, -.1, 0), 1.5);
          if (act === 'shy' && free) W(headPt(fp.mouth[0] - .02, A.head.c.z + A.head.r.z * .55, V(0, 0, 0)).add(V(s * (A.head.r.x * .8 + .02), -.09, .02)), V(-s * .12, 1, -.05), V(-s, 0, -.35), .25);
          if (act === 'laugh' && free) W(V(s * .12, y - .2, cz + .04), V(-s, .1, -.1), V(0, .1, -1), .3);
          if ((act === 'think' || act === 'sick') && s < 0) { const c = headPt(...(act === 'think' ? fp.chin : fp.mouth), V(0, 0, 0)), f = act === 'think' ? V(.35, .9, .05).normalize() : V(.8, .55, .1).normalize(); if (act === 'think') W(c.addScaledVector(f, -.125).add(V(-.012, -.012, .03)), f, V(.1, .1, -1), 1.35); else W(c.addScaledVector(f, -.13).add(V(0, 0, .035)), f, V(0, 0, -1), .25); }
        } }
      if (dnE > 0) for (const h of side) { const s = h.s, y = shY(), e = dnE, sx = Math.abs(pos[h.a].x), q = Math.sign(sb) * s > 0, W = (w, f, p, c) => { h.tw.lerp(w, e); h.tf.lerp(f.normalize(), e).normalize(); h.tp.lerp(p.normalize(), e).normalize(); h.tc = lerp(h.tc, c, e); };
        if (dk === 'pump') W(V(s * (sx + .16), y + .24 + Math.abs(Math.sin(bt + s)) * .12, .14), V(0, 1, .1), V(-s * .3, 0, 1), 1.5);
        else if (dk === 'fly') W(V(s * (sx + .42), y - .02 + s * sb * .14, .06), V(s, s * sb * .3, .1), V(0, -1, .1), .1);
        else if (dk === 'robot') W(V(s * (sx + .16), y + (q ? .12 : -.3), cz + .06), V(0, q ? 1 : -.25, q ? .1 : 1), V(-s, 0, .1), .15);
        else if (dk === 'jog') W(V(s * (sx + .05), y - .2 + Math.sin(bt * 2) * s * .08, cz + .04 + Math.sin(bt * 2) * s * .1), V(-s * .25, .5, 1), V(-s, 0, 0), 1.4);
        else if (dk === 'hips') W(V(s * (sx + .1), hipY + .13, .08), V(-s * .7, -.3, .5), V(-s * .4, -.3, -1), .4);
        else W(V(s * (sx + .1), y - .04 + Math.sin(bt + s * 1.2) * .13, cz + .1), V(s * .35, 1, .15), V(-s * .2, .1, 1), .12); }
      // ---- cards in the left hand: the fan is placed first, the hand follows it
      // fingers lie slanted behind the cards, palm to the player, thumb over the faces; a fan out of reach is pulled toward the shoulder
      L.to = 0; if (S.fan) { const sx = Math.abs(pos[L.a].x), fq = Q().setFromEuler(eu.set(.3, .3, .1)), f = V(-.86, .5, 0).applyQuaternion(fq), p = V(0, 0, -1).applyQuaternion(fq), u = V(.5, .86, 0).applyQuaternion(fq);
        const piv = V(.05 + Math.max(0, sx - .17) * .6 + dr * Math.sin(t) * .01, tb + .115 + br * .003 - S.out * .1, cz + .13), w = piv.clone().addScaledVector(f, -clamp(L.hl * 1.05, .07, .14)).addScaledVector(u, .012).addScaledVector(p, -.024), d = w.clone().sub(pos[L.a]), mx = (L.l1 + L.l2) * .93; if (d.length() > mx) { d.multiplyScalar(mx / d.length() - 1); w.add(d); piv.add(d); }
        if (S.out < .5) { hand(L, w, f, p, .2); L.hard = 1; L.to = 1; } S.piv = piv; S.fan.visible = S.out < .5; S.fan.position.copy(root.localToWorld(piv.clone())); S.fan.quaternion.copy(root.quaternion).multiply(fq); }
      // ---- glass in the right hand
      if (S.glass) { const G = S.glass, home = toModel(G.home); let c = home.clone().setY(home.y + GH), a = 0;
        if (S.dk >= 0) { S.dk += dt * (S.dkr || 1); const u = S.dk, lift = sm((u - .55) / .8) * sm((3.75 - u) / .75); a = dkA * .95; const m = headPt(...fp.mouth, V(0, 0, 0)).add(V(0, 0, .004)), up = V(0, Math.cos(a), -Math.sin(a)), rd = V(0, -Math.sin(a), -Math.cos(a));
          const at = m.addScaledVector(up, -GH).addScaledVector(rd, -GR); c.lerp(at, lift); c.z += Math.sin(lift * Math.PI) * .05; const keep = { w: R.tw.clone(), f: R.tf.clone(), p: R.tp.clone(), c: R.tc }; grip(R, c, a, lerp(.45, .8, lift)); const r = sm(u / .5) * sm((4.3 - u) / .5);
          R.tw.lerpVectors(keep.w, R.tw, r); R.tf.lerpVectors(keep.f, R.tf, r).normalize(); R.tp.lerpVectors(keep.p, R.tp, r).normalize(); R.tc = lerp(keep.c, R.tc, r); R.hard = r; if (u > 4.3) { S.dk = -1; R.hard = 0; } }
        G.obj.position.copy(root.localToWorld(c.clone().addScaledVector(V(0, Math.cos(a), -Math.sin(a)), -(G.base == null ? GH : G.base)))); G.obj.quaternion.copy(root.quaternion).multiply(q1.setFromAxisAngle(V(1, 0, 0), -a)); S.gc = c; }
      // ---- playing a card: reach to the fan, carry, release
      if (S.th) { const T = S.th; T.u += dt * (T.rate || 1); const from = T.from ? T.from.clone() : S.piv ? S.piv.clone().add(V(-.03, .09, .01)) : V(.03, tb + .2, cz + .16), to = toModel(T.to).setY(tb + .07), sh = pos[R.a], d = to.clone().sub(sh), mx = (R.l1 + R.l2) * .97; if (d.length() > mx) to.copy(sh).addScaledVector(d, mx / d.length()).setY(tb + .07);
        const a = sm(T.u / .35), b = sm((T.u - .42) / .42), c = sm((1.35 - T.u) / .4), w = from.clone().lerp(to, b); w.y += Math.sin(b * Math.PI) * .05; const f = V(.45 * (1 - b) + .1, -.1 - .15 * b, 1 - .2 * (1 - b)).normalize(), e = a * c; R.tw.lerp(w.addScaledVector(f, -.16), e); R.tf.lerp(f, e).normalize(); R.tp.lerp(V(.2, -1, 0), e).normalize(); R.tc = lerp(R.tc, .5, e);
        if (!T.g && T.u > .36) { T.g = 1; T.onGrab && T.onGrab(); } if (!T.r && T.u > .84) { T.r = 1; T.onRelease && T.onRelease(); } if (T.u > 1.35) S.th = null; }
      // ---- solve arms
      const hc = A.head.c.clone().sub(B[ix.Head].pos).applyQuaternion(D[ix.Head]).add(pos[ix.Head]), hrd = A.head.r; S.pen = 0;
      if (!fp.stiff) for (const h of side) { const r = h.hard > 0 ? lerp(k(9), 1, h.hard) : k(9); h.w.lerp(h.tw, r); h.f.lerp(h.tf, r).normalize(); h.p.lerp(h.tp, r).normalize(); h.curl = lerp(h.curl, h.tc, r); h.opp = lerp(h.opp, h.to, r); if (h === L && !S.fan) L.hard = 0;
        if (!h.hard && S.act !== 'think' && S.act !== 'sick' && S.cw < .5) for (const al of [0, .1, .19]) { const x = h.w.clone().addScaledVector(h.f, al).sub(hc), m = Math.sqrt((x.x / (hrd.x + .05)) ** 2 + (x.y / (hrd.y + .05)) ** 2 + (x.z / (hrd.z + .05)) ** 2); if (m < 1) h.w.add(x.multiplyScalar(1 / Math.max(m, .2) - 1)); }
        const sh = pos[h.a], d = h.w.clone().sub(sh), l = clamp(d.length(), .12, (h.l1 + h.l2) * .995); d.normalize(); const ca = clamp((h.l1 * h.l1 + l * l - h.l2 * h.l2) / (2 * h.l1 * l), -1, 1), pole = V(h.s * .75, -.75, -.35 - .2 * (1 - S.sit)); pole.addScaledVector(d, -pole.dot(d)).normalize();
        const el = sh.clone().addScaledVector(d, h.l1 * ca).addScaledVector(pole, h.l1 * Math.sqrt(1 - ca * ca)), w = sh.clone().addScaledVector(d, l), u1 = el.clone().sub(sh), u2 = w.clone().sub(el), nn = u1.clone().cross(u2).normalize();
        put(h.a, basis(u1, nn).multiply(h.rb1)); const f0 = basis(u2, nn).multiply(h.rb2), H = basis(h.f, h.p).multiply(h.rbh), ax = u2.clone().normalize(), rel = H.clone().multiply(f0.clone().invert()), tw = 2 * Math.atan2(rel.x * ax.x + rel.y * ax.y + rel.z * ax.z, rel.w), tn = Math.atan2(Math.sin(tw), Math.cos(tw));
        put(h.e, q1.setFromAxisAngle(ax, tn * .5).multiply(f0)); put(h.h, H); h.err = w.distanceTo(h.tw);
        for (const [i, j] of h.fing) put(i, q2.copy(H).multiply(q1.setFromAxisAngle(h.axis, h.curl * (j === 1 ? .7 : j === 2 ? 1.5 : 1.9)))); h.th.forEach((i, j) => put(i, q2.copy(H).multiply(q1.setFromAxisAngle(h.axis, h.curl * .25 * (j + 1))).multiply(q1.setFromAxisAngle(h.oax, h.opp * (.45 + .22 * j)))));
        pos[h.e].copy(el); pos[h.h].copy(w); }
      for (let i = 1; i < n; i++) fk(i);
      // ---- write local rotations, blending the walk / run clip
      S.cw += ((S.clip ? 1 : 0) - S.cw) * k(7); let C = S.cl; if (S.clip) C = S.cl = A.clips[S.clip]; if (C) S.ct = (S.ct + dt * (S.rate || 1)) % C.d;
      for (let i = 0; i < n; i++) { const p = B[i].p; q1.copy(D[i]).multiply(B[i].q); if (p >= 0) LQ[i].copy(q2.copy(D[p]).multiply(B[p].q).invert()).multiply(q1); else LQ[i].copy(q1);
        if (C && S.cw > .01 && C.q[i]) { const a = C.q[i], x = S.ct / C.d * (C.f - 1), i0 = Math.floor(x), i1 = Math.min(C.f - 1, i0 + 1), fr = x - i0; q1.set(a[i0 * 4], a[i0 * 4 + 1], a[i0 * 4 + 2], a[i0 * 4 + 3]).normalize(); q2.set(a[i1 * 4], a[i1 * 4 + 1], a[i1 * 4 + 2], a[i1 * 4 + 3]).normalize(); q1.slerp(q2, fr); if (B[i].n !== 'Head' && B[i].n !== 'Neck') LQ[i].slerp(q1, S.cw); }
        bones[i].quaternion.copy(LQ[i]); }
      if (C) bones[0].position.y += C.y[Math.min(C.f - 1, Math.round(S.ct / C.d * (C.f - 1)))] * S.cw;
    }
    const ch = { id, root, mesh, S, side, bones, height: A.D.h, anim: '',
      sit(seat, table) { S.sitT = 1; if (S.sit < .001 && !S.warm) { S.sit = 1; } S.seat = seat; S.table = table || 0; return ch; }, stand() { S.sitT = 0; S.table = 0; return ch; }, move(m, rate) { S.clip = m === 'walk' ? 'Walking' : m === 'run' ? 'Running' : null; S.rate = rate || 1; },
      look(w) { S.lookW = w || null; }, dance(kind, sec) { if (S.fan || S.th || S.dk >= 0 || S.dn || S.out > .3) return false; S.act = ''; S.dn = { k: kind || 'wave', u: 0, d: sec || 4, bp: root.position.clone(), sit: S.sitT, table: S.table }; S.table = 0; return true; }, endDance, get dancing() { return !!S.dn; }, act(a, sec) { if (S.dn) return; S.act = a; S.at = 0; S.ad = sec || 2.6; }, say(sec) { S.talk = sec; },
      blush(k) { S.bk = k; paintBlush(Math.max(k, S.act === 'shy' ? .9 : 0)); }, paintBlush(k) { if ((A.bl || 0) === k) return; A.bl = k; const P = A.g.attributes.position, h = A.head; let c = A.g.attributes.color;
        if (!c) { const J = A.g.attributes.skinIndex, w = A.bw = new Float32Array(P.count), cx = h.r.x * .5, cy = fp.mouth[0] + .04, rr = h.r.x * .42; for (let i = 0; i < P.count; i++) if (P.getZ(i) > h.c.z + h.r.z * .25 && J.getX(i) === ix.Head) { const d = Math.hypot(Math.abs(P.getX(i)) - cx, P.getY(i) - cy) / rr; if (d < 1) w[i] = (1 - d * d) ** 1.5; }
          c = new THREE.BufferAttribute(new Float32Array(P.count * 3).fill(1), 3); A.g.setAttribute('color', c); A.mat.vertexColors = true; A.mat.needsUpdate = true; }
        for (let i = 0; i < P.count; i++) if (A.bw[i]) c.setXYZ(i, 1, 1 - .62 * A.bw[i] * k, 1 - .55 * A.bw[i] * k); c.needsUpdate = true; }, shake(s) { S.shake = s || .6; }, setGlass(obj, home, baseH) { S.glass = obj ? { obj, home: home.clone(), base: baseH } : null; }, setFan(o) { if (o) endDance(); S.fan = o; },
      drink() { if (S.dk < 0 && !S.dn && S.glass && !S.th && S.out < .3) { S.act = ''; S.dk = 0; return true; } return false; }, get busy() { return S.dk >= 0 || !!S.th; }, throwCard(to, onGrab, onRelease, rate) { endDance(); S.act = S.act === 'think' ? '' : S.act; S.dk = -1; R.hard = 0; S.th = { u: 0, to: to.clone(), onGrab, onRelease, rate }; },
      reach(to, onTouch, rate) { endDance(); S.act = ''; S.dk = -1; R.hard = 0; S.th = { u: .36, g: 1, from: R.w.clone(), to: to.clone(), onRelease: onTouch, rate }; },   // stretch the right hand toward something on the table
      tip(i, al = .16) { return root.localToWorld(pos[side[i].h].clone().addScaledVector(side[i].f, al).addScaledVector(side[i].p, .02)); }, headWorld(dy = .2) { return root.localToWorld(pos[ix.Head].clone().setY(pos[ix.Head].y + dy)); },
      check() { const hc = A.head.c.clone().sub(B[ix.Head].pos).applyQuaternion(D[ix.Head]).add(pos[ix.Head]); let m = 9; for (const h of side) for (const al of [0, .1, .17]) { const x = pos[h.h].clone().addScaledVector(h.f, al).sub(hc); m = Math.min(m, Math.hypot(x.x / A.head.r.x, x.y / A.head.r.y, x.z / A.head.r.z)); } const gr = S.dk > .5 && S.dk < 3.8 ? pos[R.h].clone().addScaledVector(R.f, HOLD[0]).addScaledVector(R.p, GR + HOLD[1]).distanceTo(S.gc) : 0; return { head: m, grip: gr, errL: L.err, errR: R.err }; },
      // same calls as the old mannequin rig, so the hangar can use either
      play(name) { ch.anim = name; const m = { Walk_Loop: 'walk', Jog_Fwd_Loop: 'run' }[name]; ch.move(m || null); if (name === 'Idle_Talking_Loop') S.talk = Math.max(S.talk, .2); if (name === 'Sitting_Idle_Loop') { S.sitT = 1; S.seat = .45; S.outT = 0; } else if (!S.table) S.sitT = 0; }, bone: nm => bones[ix[nm === 'DEF-head' ? 'Head' : nm]],
      update(dt) { S.warm = 1; pose(Math.min(dt, .1)); } };
    paintBlush = ch.paintBlush; for (const h of side) h.w.copy(pos[h.h]); if (opt.seat) ch.sit(opt.seat, opt.table); return ch;
  }
  window.CREW3D = { make, has: id => !!(window.CREW3D_DATA && window.CREW3D_DATA[id]) };
})();
