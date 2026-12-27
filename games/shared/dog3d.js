/* Dogs for three.js r128: own skeleton, baked 15 fps clips (walk run idle wag sit) with cross-fades. Data: dog_<id>.js, made by source/crew3d/convert_dog.py
   DOG3D.make(id) -> { root, play(name), update(dt), headWorld(), speed(name) }   +Z forward, metres */
(function () {
  const THREE = window.THREE, V = a => new THREE.Vector3(...a), cache = {};
  const dec = (s, T) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); }, f = (a, k) => Float32Array.from(a, x => x * k);
  function base(id) {
    if (cache[id]) return cache[id]; const D = window.DOG3D_DATA[id], g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(f(dec(D.p, Int16Array), D.ps), 3)); g.setAttribute('normal', new THREE.BufferAttribute(f(dec(D.nr, Int8Array), 1 / 127), 3)); g.setAttribute('uv', new THREE.BufferAttribute(f(dec(D.uv, Uint16Array), 1 / 65535), 2));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(Uint16Array.from(dec(D.j, Uint8Array)), 4)); const w = f(dec(D.w, Uint8Array), 1 / 255);
    for (let i = 0; i < w.length; i += 4) { const s = w[i] + w[i + 1] + w[i + 2] + w[i + 3] || 1; for (let k = 0; k < 4; k++) w[i + k] /= s; }
    g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4)); g.setIndex(new THREE.BufferAttribute(dec(D.i, Uint16Array), 1));
    const im = new Image(), t = new THREE.Texture(im); t.flipY = false; t.anisotropy = 4; t.encoding = THREE.sRGBEncoding; im.onload = () => { t.needsUpdate = true; }; im.src = 'data:image/jpeg;base64,' + D.map;
    const clips = {}; for (const k in D.clips) { const c = D.clips[k]; clips[k] = { d: c.d, f: c.f, v: c.v, r: dec(c.r, Int16Array), q: dec(c.q, Int16Array) }; }
    return (cache[id] = { D, g, clips, mat: new THREE.MeshStandardMaterial({ map: t, roughness: .85, metalness: 0, skinning: true }) });
  }
  function make(id) {
    const A = base(id), B = A.D.bones, n = B.length, root = new THREE.Group(), mesh = new THREE.SkinnedMesh(A.g, A.mat);
    const bones = B.map(b => { const o = new THREE.Bone(); o.name = b[0]; o.position.copy(V(b[2])); o.quaternion.set(...b[3]); return o; });
    B.forEach((b, i) => { if (b[1] >= 0) bones[b[1]].add(bones[i]); }); mesh.add(bones[0]); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(bones), new THREE.Matrix4());
    mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; root.add(mesh);
    let cur = 'idle', t = Math.random(), old = null, ot = 0, w = 1; const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), p1 = new THREE.Vector3(), p2 = new THREE.Vector3(), head = bones.find(b => b.name === 'head_01');
    const at = (c, time) => { const x = time / c.d * (c.f - 1), a = Math.min(c.f - 1, Math.floor(x)); return [a, Math.min(c.f - 1, a + 1), x - Math.floor(x)]; };
    const rd = (c, i, x, o) => { const k = (x * n + i) * 4; return o.set(c.q[k], c.q[k + 1], c.q[k + 2], c.q[k + 3]).normalize(); };
    const quat = (c, i, k, o) => rd(c, i, k[0], o).slerp(rd(c, i, k[1], q3), k[2]);
    const pos = (c, k, o) => { const m = j => (c.r[k[0] * 3 + j] * (1 - k[2]) + c.r[k[1] * 3 + j] * k[2]) / 10000; return o.set(m(0), m(1), m(2)); };
    return { id, root, mesh, get anim() { return cur; }, speed: name => A.clips[name].v,
      play(name) { if (name === cur) return; old = cur; ot = t; cur = name; t = 0; w = 0; },
      update(dt, rate = 1) { const c = A.clips[cur]; t = (t + dt * rate) % c.d; w = Math.min(1, w + dt / .3); const k = at(c, t), o = old && w < 1 ? A.clips[old] : null; let ko; if (o) { ot = (ot + dt) % o.d; ko = at(o, ot); }
        const e = w * w * (3 - 2 * w); for (let i = 0; i < n; i++) { quat(c, i, k, q1); if (o) bones[i].quaternion.copy(quat(o, i, ko, q2).slerp(q1, e)); else bones[i].quaternion.copy(q1); }
        pos(c, k, p1); if (o) p1.lerp(pos(o, ko, p2), 1 - e); bones[0].position.copy(p1); },
      headWorld() { return head.getWorldPosition(new THREE.Vector3()); } };
  }
  window.DOG3D = { make };
})();
