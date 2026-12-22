/* The scroll film and the lamp.
   Film: one cloud of characters is the portrait, then the ghungroo, the microphone, the journal.
   Each object is rendered once per hand-over; every character is given a pixel of that render, with its
   colour and its depth, so the letters land exactly on the surface and the object can take over.
   Classic script on purpose: module files don't load when the page is opened straight from a folder. */
(() => {
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
  const RAMP = " .'-:~+=icvoxwhmHM@";
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let T;

  /* ---------- textures, drawn rather than downloaded ---------- */
  function texture(size, paint, rx = 1, ry = 1) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    paint(c.getContext('2d'), size);
    const t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.anisotropy = 8;
    return t;
  }
  const grain = (lo, hi) => (g, n) => {
    const d = g.createImageData(n, n);
    for (let i = 0; i < d.data.length; i += 4) {
      d.data[i] = d.data[i + 1] = d.data[i + 2] = lo + Math.random() * (hi - lo);
      d.data[i + 3] = 255;
    }
    g.putImageData(d, 0, 0);
  };
  // hand-polished metal: smudges and fine scratches
  const worn = (g, n) => {
    g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, n, n);
    for (let i = 0; i < 90; i++) {
      const x = Math.random() * n, y = Math.random() * n, r = 10 + Math.random() * 60, v = Math.random() > .5 ? 255 : 0;
      const s = g.createRadialGradient(x, y, 0, x, y, r);
      s.addColorStop(0, `rgba(${v},${v},${v},.13)`); s.addColorStop(1, `rgba(${v},${v},${v},0)`);
      g.fillStyle = s; g.fillRect(0, 0, n, n);
    }
    for (let i = 0; i < 240; i++) {
      g.strokeStyle = `rgba(255,255,255,${Math.random() * .16})`;
      const x = Math.random() * n, y = Math.random() * n;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (Math.random() - .5) * 90, y + (Math.random() - .5) * 8); g.stroke();
    }
  };
  const mesh = (g, n) => {
    g.fillStyle = '#0b0b0c'; g.fillRect(0, 0, n, n);
    g.lineWidth = n * .24;
    for (const [a, b, c, d] of [[0, n / 2, n, n / 2], [n / 2, 0, n / 2, n]]) {
      const l = g.createLinearGradient(a ? n * .36 : 0, a ? 0 : n * .36, a ? n * .64 : 0, a ? 0 : n * .64);
      l.addColorStop(0, '#444'); l.addColorStop(.5, '#fff'); l.addColorStop(1, '#444');
      g.strokeStyle = l; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke();
    }
  };

  /* ---------- light: a dark studio with softboxes, used for every reflection ---------- */
  function studio(renderer) {
    const s = new T.Scene();
    s.add(new T.Mesh(new T.BoxGeometry(24, 14, 24), new T.MeshBasicMaterial({ color: 0x0c0e18, side: T.BackSide })));
    const box = (w, h, x, y, z, r, g, b) => {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(r, g, b), side: T.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
    };
    box(7, 4, -6, 6, 5, 13, 12, 10.5);
    box(1.6, 9, 9, 2, 3, 7, 8, 11);
    box(1.2, 8, -10, 1, -3, 9, 5.4, 2.6);
    box(9, 1.4, 0, 6.4, -7, 6, 6, 6.5);
    const p = new T.PMREMGenerator(renderer), e = p.fromScene(s, .025).texture;
    p.dispose();
    return e;
  }

  const put = (o, x, y, z) => (o.position.set(x, y, z), o);
  const shadowed = g => (g.traverse(o => { if (o.isMesh && !o.userData.lit) o.castShadow = o.receiveShadow = true; }), g);
  const v2 = pts => pts.map(p => new T.Vector2(...p));
  const turned = (pts, mat, seg = 96) => new T.Mesh(new T.LatheGeometry(v2(pts), seg), mat);
  const brass = () => new T.MeshStandardMaterial({ color: 0xc8892f, metalness: 1, roughness: .42, roughnessMap: texture(512, worn, 2, 2), bumpMap: texture(256, worn, 3, 3), bumpScale: .25 });
  const steel = () => new T.MeshStandardMaterial({ color: 0xc4c6cc, metalness: 1, roughness: .28 });

  /* ---------- microphone ---------- */
  function microphone() {
    const g = new T.Group();
    const body = new T.MeshStandardMaterial({ color: 0x25272f, metalness: .6, roughness: .42, bumpMap: texture(256, grain(90, 170), 6, 6), bumpScale: .25 });
    g.add(turned([[0, -2.35], [.2, -2.35], [.235, -2.31], [.24, -2.2], [.255, -1.2], [.31, -.3], [.38, .24], [.44, .4], [.44, .46]], body));
    g.add(turned([[.44, .46], [.5, .47], [.515, .5], [.515, .6], [.5, .63], [.44, .64]], steel()));
    const wire = texture(64, mesh, 46, 23), grille = new T.MeshStandardMaterial({ color: 0xb9bcc4, metalness: .9, roughness: .36, map: wire, bumpMap: wire, bumpScale: 1.6 });
    const ball = new T.Mesh(new T.SphereGeometry(.585, 96, 64), grille);
    ball.scale.y = .97;
    g.add(put(ball, 0, 1.08, 0));
    const band = new T.Mesh(new T.TorusGeometry(.583, .034, 16, 96), steel());
    band.rotation.x = Math.PI / 2;
    g.add(put(band, 0, 1.08, 0));
    const plate = new T.Mesh(new T.CapsuleGeometry(.075, .26, 6, 16), steel()); plate.scale.z = .3;
    g.add(put(plate, 0, -.42, .3));
    const key = new T.Mesh(new T.BoxGeometry(.07, .12, .06), body);
    g.add(put(key, 0, -.36, .335));
    return g;
  }

  /* ---------- ghungroo: a dancer's ankle bells ---------- */
  function ghungroo() {
    const g = new T.Group(), metal = brass(), R = 1.13, r = .15, rows = 3, per = 24, count = rows * per;
    const cloth = new T.MeshStandardMaterial({ color: 0x7a1420, roughness: .95, side: T.DoubleSide, bumpMap: texture(64, mesh, 90, 10), bumpScale: 2 });
    g.add(new T.Mesh(new T.CylinderGeometry(.99, .99, .86, 120, 1, true), cloth));
    for (const y of [-.43, .43]) { const hem = new T.Mesh(new T.TorusGeometry(.99, .032, 10, 120), cloth); hem.rotation.x = Math.PI / 2; g.add(put(hem, 0, y, 0)); }
    const pts = [];
    for (let i = 0; i <= 30; i++) { const a = -Math.PI / 2 + i / 30 * Math.PI, bump = Math.exp(-((a / .09) ** 2)) * .02; pts.push([Math.cos(a) * (r + bump), Math.sin(a) * r]); }
    const parts = [
      new T.InstancedMesh(new T.LatheGeometry(v2(pts), 32), metal, count),
      new T.InstancedMesh(new T.TorusGeometry(r * 1.004, .0135, 8, 28, Math.PI * .8), new T.MeshStandardMaterial({ color: 0x080503, roughness: 1 }), count),
      new T.InstancedMesh(new T.TorusGeometry(.045, .014, 8, 18), metal, count)];
    const o = new T.Object3D(), down = new T.Vector3(0, -1, 0), out = new T.Vector3(), spin = new T.Quaternion(), q = new T.Quaternion(), arc = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), Math.PI * 1.1), off = new T.Vector3();
    for (let i = 0; i < count; i++) {
      const row = i / per | 0, a = ((i % per) + (row % 2) * .5) / per * Math.PI * 2;
      out.set(Math.cos(a), (row - 1) * .16 + (Math.random() - .5) * .22, Math.sin(a)).normalize();
      o.position.set(Math.cos(a) * R, (row - 1) * .285, Math.sin(a) * R);
      q.setFromUnitVectors(down, out);
      spin.setFromAxisAngle(down, Math.random() * Math.PI);
      o.quaternion.copy(q).multiply(spin); o.updateMatrix(); parts[0].setMatrixAt(i, o.matrix);
      const base = o.quaternion.clone(), at = o.position.clone();
      o.quaternion.copy(base).multiply(arc); o.updateMatrix(); parts[1].setMatrixAt(i, o.matrix);
      off.copy(out).multiplyScalar(-r + .05); o.position.add(off); o.quaternion.copy(base); o.updateMatrix(); parts[2].setMatrixAt(i, o.matrix);
      o.position.copy(at);
    }
    g.add(...parts);
    return g;
  }

  /* ---------- journal and fountain pen ---------- */
  function slab(w, h, d, r, mat) {
    const s = new T.Shape(), x = w / 2, y = d / 2;
    s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
    s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
    const m = new T.Mesh(new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 4, curveSegments: 10 }), mat);
    m.rotation.x = -Math.PI / 2;
    return m;
  }
  function journal() {
    const g = new T.Group();
    const leather = new T.MeshStandardMaterial({ color: 0x3d1c0e, roughness: .55, bumpMap: texture(256, grain(40, 220), 2.2, 2.2), bumpScale: 1.1 });
    const edge = texture(128, (c, n) => { c.fillStyle = '#d9ccb4'; c.fillRect(0, 0, n, n); for (let y = 0; y < n; y += 3) { c.fillStyle = `rgba(70,50,30,${.12 + Math.random() * .3})`; c.fillRect(0, y, n, 1); } }, 1, 4);
    const paper = new T.MeshStandardMaterial({ color: 0xe6dac4, roughness: .95, map: edge });
    g.add(put(slab(2.3, .04, 3.1, .12, leather), 0, .03, 0));
    g.add(put(slab(2.16, .24, 2.94, .08, paper), .03, .1, 0));
    g.add(put(slab(2.3, .04, 3.1, .12, leather), 0, .39, 0));
    const elastic = new T.Mesh(new T.BoxGeometry(.09, .47, 3.19), new T.MeshStandardMaterial({ color: 0x07080f, roughness: .9 }));
    g.add(put(elastic, .86, .235, 0));
    return g;
  }
  function pen() {
    const g = new T.Group();
    const lacquer = new T.MeshPhysicalMaterial({ color: 0x0a0d1f, roughness: .22, metalness: .1, clearcoat: 1, clearcoatRoughness: .04 }), gold = new T.MeshStandardMaterial({ color: 0xe0ad55, metalness: 1, roughness: .2 });
    g.add(turned([[0, -1.55], [.06, -1.54], [.095, -1.48], [.13, -1.1], [.15, -.4], [.15, .32]], lacquer, 64));
    g.add(turned([[.15, .32], [.163, .33], [.163, .4], [.15, .41]], gold, 64));
    g.add(turned([[.14, .41], [.115, .8], [.118, .95], [.1, .97]], lacquer, 64));
    const s = new T.Shape(); s.moveTo(-.085, 0); s.quadraticCurveTo(-.11, .24, 0, .52); s.quadraticCurveTo(.11, .24, .085, 0); s.lineTo(-.085, 0);
    const hole = new T.Path(); hole.absarc(0, .2, .02, 0, 7); s.holes.push(hole);
    const nib = new T.Mesh(new T.ExtrudeGeometry(s, { depth: .012, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 2 }), gold);
    g.add(put(nib, 0, .94, .05));
    g.add(turned([[.075, .94], [.06, 1.1], [.02, 1.3], [0, 1.31]], new T.MeshStandardMaterial({ color: 0x08090d, roughness: .5 }), 32));
    return g;
  }

  /* ---------- vilakku: the standing brass lamp ---------- */
  function lamp(scene) {
    const g = new T.Group();
    const profile = [[0, 0], [1.22, 0], [1.3, .05], [1.3, .13], [1.12, .2], [1.08, .27], [.78, .36], [.52, .52], [.32, .74], [.24, .9], [.35, .99], [.36, 1.07], [.22, 1.16], [.155, 1.4], [.19, 1.68], [.31, 1.84], [.32, 1.92], [.19, 2.03], [.14, 2.3], [.155, 2.68], [.25, 2.84], [.42, 2.94], [.43, 3.02], [.23, 3.1], [.22, 3.2], [.55, 3.27], [1.08, 3.38], [1.3, 3.53], [1.35, 3.64], [1.29, 3.65], [1.18, 3.52], [.5, 3.46], [.18, 3.5], [.12, 3.8], [.2, 3.94], [.22, 4.04], [.1, 4.16], [.15, 4.3], [.07, 4.46], [.02, 4.72], [0, 4.74]];
    const curve = new T.SplineCurve(v2(profile)), pts = curve.getPoints(420).map(p => new T.Vector2(Math.max(0, p.x), p.y));
    const geo = new T.LatheGeometry(pts, 200), P = geo.attributes.position;
    // pull the rim of the dish out into five spouts
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), r = Math.hypot(x, z);
      if (r < .95 || y < 3.3 || y > 3.72) continue;
      const k = 1 + .2 * Math.max(0, Math.cos(5 * Math.atan2(z, x))) ** 9 * (r - .95) / .4;
      P.setX(i, x * k); P.setZ(i, z * k);
    }
    geo.computeVertexNormals();
    const metal = brass(); metal.side = T.DoubleSide;
    g.add(new T.Mesh(geo, metal));
    const oil = new T.Mesh(new T.CircleGeometry(1.2, 64), new T.MeshPhysicalMaterial({ color: 0x3a1c04, roughness: .06, clearcoat: 1 }));
    oil.rotation.x = -Math.PI / 2; g.add(put(oil, 0, 3.545, 0));
    shadowed(g);
    const shape = []; for (let i = 0; i <= 26; i++) { const t = i / 26; shape.push([Math.sin(Math.PI * t ** .62) * .088 * (1 - t * .35), t * .56]); }
    const fire = new T.LatheGeometry(v2(shape), 24), c = [], F = fire.attributes.position;
    for (let i = 0; i < F.count; i++) { const t = F.getY(i) / .56; c.push(...(t < .12 ? [.9, .3, .12] : t < .3 ? [2, 1, .22] : t < .62 ? [2.6, 1.5, .42] : t < .84 ? [2, .85, .14] : [1.4, .4, .05])); }
    fire.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    const flames = [];
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * Math.PI * 2, x = Math.cos(a) * 1.47, z = Math.sin(a) * 1.47;
      const wick = new T.Mesh(new T.CylinderGeometry(.022, .026, .34, 8), new T.MeshStandardMaterial({ color: 0x2a2018, roughness: 1 }));
      wick.rotation.set(0, -a, -1.1); g.add(put(wick, Math.cos(a) * 1.33, 3.63, Math.sin(a) * 1.33));
      const f = put(new T.Mesh(fire, new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false })), x, 3.68, z);
      g.add(f); flames.push(f);
    }
    scene.add(put(new T.DirectionalLight(0xffe2b8, 1.6), -5, 6, 8));
    const glow = put(new T.PointLight(0xff9a3c, 16, 12, 1.7), 0, 4.5, .4); g.add(glow);
    scene.add(g);
    return { spin: g, tick(t) {
      flames.forEach((f, i) => { const s = t * 6 + i * 2.1, n = Math.sin(s) * .5 + Math.sin(s * 2.3 + 1) * .3 + Math.sin(s * 4.1) * .2; f.scale.set(1 - n * .05, 1 + n * .12, 1 - n * .05); f.rotation.z = Math.sin(t * 1.7 + i) * .07; });
      glow.intensity = 16 + Math.sin(t * 9) * 1.3 + Math.sin(t * 23) * .8;
    } };
  }

  /* ---------- shaders ---------- */
  const TONE = `
    vec3 tone(vec3 c){ c = (c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); return pow(clamp(c,0.,1.), vec3(1./2.2)); }
    float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }`;
  const SPLIT = `bool held(vec2 id, vec2 cell, vec2 edge, vec2 res, float amount){ return ((id.x*cell.x - edge.x) + (id.y*cell.y - res.y*.5)*.28)/edge.y + hash(id)*.16 < 1.-amount*2.4; }`;
  const FLAT = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
  // the lamp: characters below the threshold, the photographed object above it
  const LAMP = `
    uniform sampler2D view, glyphs; uniform vec2 res, cell; uniform float cut; varying vec2 vUv; ${TONE}
    vec4 shot(vec2 p){ vec4 s = texture2D(view, vec2(p.x, res.y-p.y)/res); return vec4(tone(s.rgb/max(s.a,.001))*s.a, s.a); }
    void main(){
      vec2 p = vec2(vUv.x, 1.-vUv.y)*res, id = floor(p/cell), f = fract(p/cell);
      if (.7*(1.-id.y*cell.y/res.y) + .3*hash(id) < cut) { gl_FragColor = shot(p); return; }
      vec4 s = vec4(0.);
      for (int i=0;i<3;i++) for (int j=0;j<3;j++) s += shot((id+(vec2(float(i),float(j))+.5)/3.)*cell);
      s /= 9.;
      if (s.a < .02) { gl_FragColor = vec4(0.); return; }
      vec3 c = s.rgb/s.a; float L = pow(dot(c, vec3(.3,.59,.11)), .8);
      float n = clamp(floor(1.+L*19.), 1., 18.), g = texture2D(glyphs, vec2((n+f.x)/19., 1.-f.y)).r;
      gl_FragColor = vec4(min(vec3(1.), c*.3 + (c*1.35+.05)*g)*s.a, s.a);
    }`;
  // the film: the solid object arrives and leaves cell by cell
  const SOLID = `
    uniform sampler2D view; uniform vec2 res, cell, edge; uniform float amount, raw; varying vec2 vUv; ${TONE} ${SPLIT}
    void main(){
      vec2 p = vec2(vUv.x, 1.-vUv.y)*res, id = floor(p/cell); float h = hash(id);
      if (amount < 1.) {
        if (raw > .5) { if (held(id, cell, edge, res, amount)) discard; }
        else if (.45*h + .55*id.y*cell.y/res.y > amount) discard;
      }
      vec4 s = texture2D(view, vUv); if (s.a < .004) discard;
      vec3 c = s.rgb/s.a; c = raw > .5 ? pow(clamp(c,0.,1.), vec3(1./2.2)) : tone(c);
      gl_FragColor = vec4(c*s.a, s.a);
    }`;
  const FLY_V = `
    attribute vec3 a, b, ca, cb; attribute float r, order;
    uniform float m, clock, px, spread; uniform vec2 h; varying vec3 vC; varying float vN, vArc;
    void main(){
      float d = order*.3 + r*.18, k = clamp((m-d)/.52, 0., 1.); k = k*k*(3.-2.*k);
      float arc = sin(3.14159265*k), r2 = fract(r*91.7), t = arc*(1.7+r2*1.6)*(r2>.5?1.:.72);
      vec3 q = mix(a, b, k);
      q.xy *= 1. + arc*spread*(.25+r2*.9);
      q.xz = mat2(cos(t),-sin(t),sin(t),cos(t))*q.xz;
      q.z += arc*(r*5.4-1.2);
      vec4 v = modelViewMatrix*vec4(q,1.); gl_Position = projectionMatrix*v;
      float away = mix(h.x*(10.-a.z), h.y*(10.-b.z), k);
      gl_PointSize = min(90., away/max(.4,-v.z)*px*1.04);
      vC = mix(ca, cb, k); vArc = arc;
      float L = pow(dot(vC, vec3(.3,.59,.11)), .8);
      vN = arc > .02 && arc < .995 ? floor(4.+fract(r*7.3+k*5.)*14.) : clamp(floor(1.+L*19.),1.,18.);
    }`;
  const FLY_F = `
    uniform sampler2D glyphs; uniform vec2 res, cell, edge; uniform float amount, raw; varying vec3 vC; varying float vN, vArc; ${TONE} ${SPLIT}
    void main(){
      if (raw > .5 && amount > 0. && !held(floor(vec2(gl_FragCoord.x, res.y-gl_FragCoord.y)/cell), cell, edge, res, amount)) discard;
      vec2 u = vec2((gl_PointCoord.x-.5)*1.75+.5, gl_PointCoord.y); if (u.x<0.||u.x>1.) discard;
      float g = texture2D(glyphs, vec2((vN+u.x)/19., 1.-u.y)).r, land = 1.-smoothstep(0.,.35,vArc);
      float al = max(g, land); if (al < .08) discard;
      vec3 lit = mix(vC*1.35+.05, vC*1.1+vec3(.26,.2,.13), vArc);
      gl_FragColor = vec4(min(vec3(1.), vC*.3*land + lit*g), al);
    }`;
  function glyphSheet(w, h) {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = w * RAMP.length; c.height = h;
    g.fillStyle = '#000'; g.fillRect(0, 0, c.width, h);
    g.fillStyle = '#fff'; g.font = `700 ${w * 1.72}px ui-monospace,Menlo,Consolas,monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
    [...RAMP].forEach((ch, i) => g.fillText(ch, (i + .5) * w, h / 2));
    const t = new T.CanvasTexture(c); t.minFilter = t.magFilter = T.LinearFilter; t.generateMipmaps = false;
    return t;
  }

  /* ---------- the film ---------- */
  function film(cv) {
    let phone = innerWidth < 821;
    const N = phone ? 15000 : 34000, STEP = 1.5;
    const renderer = new T.WebGLRenderer({ canvas: cv, alpha: true, powerPreference: 'high-performance' });
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.setClearColor(0, 0); renderer.autoClear = false;
    const scene = new T.Scene(); scene.environment = studio(renderer);
    const camera = new T.PerspectiveCamera(30, 1, .1, 60); camera.position.z = 10;
    const sun = put(new T.DirectionalLight(0xfff0dc, 2.4), -4, 6, 7);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
    Object.assign(sun.shadow.camera, { left: -3.5, right: 3.5, top: 3.5, bottom: -3.5, near: 1, far: 20 }); scene.add(sun);

    // actors: tilt holds the pose, spin turns with the scroll
    const actor = (model, tilt, size, from, turn) => { const spin = new T.Group(), hold = new T.Group(); spin.add(model); hold.add(spin); hold.rotation.set(...tilt); hold.userData = { spin, size, from, turn }; hold.visible = false; scene.add(shadowed(hold)); return hold; };
    const mic = new T.Group(); mic.add(put(microphone(), 0, .35, 0));
    const desk = new T.Group(), book = put(journal(), 0, -.25, 0), ink = put(pen(), .05, .37, .1); ink.rotation.set(Math.PI / 2, 2.4, 0, 'YXZ'); desk.add(book, ink);
    const face = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ transparent: true, toneMapped: false })); face.visible = false; scene.add(face);
    const cast = [face, actor(ghungroo(), [.5, 0, .1], 1.5, -.5, 1.5), actor(mic, [.35, 0, -.62], 1.12, -1.1, 1.9), actor(desk, [.95, 0, .06], 1.22, -.75, 1.0)];

    const target = new T.WebGLRenderTarget(2, 2, { samples: 4, type: T.HalfFloatType });
    const S = { view: { value: target.texture }, res: { value: new T.Vector2 }, cell: { value: new T.Vector2 }, edge: { value: new T.Vector2 }, amount: { value: 1 }, raw: { value: 0 } };
    const flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new T.Scene();
    quad.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: S, vertexShader: FLAT, fragmentShader: SOLID, depthTest: false, transparent: true, premultipliedAlpha: true })));
    const geo = new T.BufferGeometry(), F = { glyphs: { value: null }, m: { value: 0 }, px: { value: 1 }, clock: { value: 0 }, h: { value: new T.Vector2 }, spread: { value: phone ? .5 : .9 }, res: S.res, cell: S.cell, edge: S.edge, amount: S.amount, raw: S.raw };
    const cloud = new T.Points(geo, new T.ShaderMaterial({ uniforms: F, vertexShader: FLY_V, fragmentShader: FLY_F, transparent: true, depthTest: false, depthWrite: false })); cloud.frustumCulled = false;
    const sky = new T.Scene(); sky.add(cloud);
    const R = new Float32Array(N), O = new Float32Array(N); for (let i = 0; i < N; i++) { R[i] = Math.random(); O[i] = i / N; }
    geo.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3)); geo.setAttribute('r', new T.BufferAttribute(R, 1)); geo.setAttribute('order', new T.BufferAttribute(O, 1));
    { const sheet = glyphSheet(20, 35); sheet.generateMipmaps = true; sheet.minFilter = T.LinearMipmapLinearFilter; F.glyphs.value = sheet; }

    // writes the distance from the camera into two colour bytes
    const ruler = new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: 'varying float vZ;void main(){\n#include <begin_vertex>\n#include <project_vertex>\nvZ=-mvPosition.z;}', fragmentShader: 'varying float vZ;void main(){float v=clamp(vZ/20.,0.,.999)*255.;gl_FragColor=vec4(floor(v)/255.,fract(v),0.,1.);}' });
    const portrait = new Image();
    let W, H, d, shots = [], box = null, ray = new T.Vector3();
    const lift = (x, y, z) => { ray.set(x / W * 2 - 1, 1 - y / H * 2, .5).applyMatrix4(camera.projectionMatrixInverse); ray.multiplyScalar(-z / ray.z); return [ray.x, ray.y, ray.z + 10]; };

    // points: [x, y, z, r, g, b]. Sorted loosely from bottom to top so neighbours travel together.
    function cloudOf(list, ch) {
      for (const p of list) p[6] = p[1] * .8 + p[0] * .25 + Math.random() * 1.1;
      list.sort((p, q) => p[6] - q[6]);
      const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), M = list.length;
      for (let i = 0; i < N; i++) { const p = list[Math.min(M - 1, M >= N ? (i + Math.random()) * M / N | 0 : i * M / N | 0)] || [0, 0, 0, 0, 0, 0]; pos.set(p.slice(0, 3), i * 3); col.set(p.slice(3, 6), i * 3); }
      return { pos: new T.BufferAttribute(pos, 3), col: new T.BufferAttribute(col, 3), ch };
    }
    const cellFor = area => { const w = Math.max(phone ? 2.6 : 3.4, Math.sqrt(area / N / 1.75)); return [w, w * 1.75]; };
    function read(w, h, draw, type) { const t = new T.WebGLRenderTarget(w, h, { type: type || T.UnsignedByteType }); renderer.setRenderTarget(t); renderer.clear(); draw(t); const px = new Uint8Array(w * h * 4); renderer.readRenderTargetPixels(t, 0, 0, w, h, px); renderer.setRenderTarget(null); t.dispose(); return px; }
    function measure(w, h) { scene.overrideMaterial = ruler; const env = scene.environment; const px = read(w, h, () => renderer.render(scene, camera)); scene.overrideMaterial = null; scene.environment = env; return px; }
    function capture(hold, yaw) {
      cast.forEach(c => { c.visible = c === hold; }); hold.userData.spin.rotation.y = yaw; scene.updateMatrixWorld(true);
      const lw = Math.round(W / 4), lh = Math.round(H / 4), rough = measure(lw, lh); let n = 0; for (let i = 3; i < rough.length; i += 4) n += rough[i] > 0;
      const [cw, ch] = cellFor(n * 16), C = Math.ceil(W / cw), K = Math.ceil(H / ch), depth = measure(C, K);
      target.setSize(C * 3, K * 3); renderer.setRenderTarget(target); renderer.clear(); renderer.render(scene, camera);
      S.res.value.set(C * 3, K * 3); S.amount.value = 1; S.raw.value = 0;
      const px = read(C * 3, K * 3, () => renderer.render(quad, flat)), list = [];
      for (let y = 0; y < K; y++) for (let x = 0; x < C; x++) {
        const i = ((K - 1 - y) * C + x) * 4; if (!depth[i + 3]) continue;
        const z = (depth[i] + depth[i + 1] / 255) / 255 * 20; if (z < 1) continue;
        let r = 0, g = 0, b = 0, s = 0;
        for (let v = 0; v < 3; v++) for (let u = 0; u < 3; u++) { const j = (((K - 1 - y) * 3 + v) * C * 3 + x * 3 + u) * 4; r += px[j]; g += px[j + 1]; b += px[j + 2]; s += px[j + 3]; }
        if (s < 255) continue;
        list.push([...lift((x + .5) * W / C, (y + .5) * H / K, z), r / s, g / s, b / s]);
      }
      return cloudOf(list, ch);
    }
    function portraitCloud() {
      const k = 676 / 690, h = phone ? Math.min(W * 1.02, 540) / k : Math.min(H * .86, W * .56 * 1.02), w = h * k;
      box = phone ? [(W - w) / 2, NAV() - 6, w, h] : [W - w - Math.max(0, W / 2 - 780), H - h, w, h];
      const [cw, ch] = cellFor(w * h * .62), C = Math.round(w / cw), K = Math.round(h / ch), c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
      const paint = (a, b) => { c.width = a; c.height = b; g.drawImage(portrait, 0, 0, a, b); g.globalCompositeOperation = 'destination-out'; const l = g.createLinearGradient(0, b * .84, 0, b); l.addColorStop(0, '#0000'); l.addColorStop(1, '#000'); g.fillStyle = l; g.fillRect(0, 0, a, b); g.globalCompositeOperation = 'source-over'; };
      paint(C, K); const px = g.getImageData(0, 0, C, K).data, list = [];
      for (let y = 0; y < K; y++) for (let x = 0; x < C; x++) { const i = (y * C + x) * 4, A = px[i + 3] / 255; if (A < .3) continue; list.push([...lift(box[0] + (x + .5) * w / C, box[1] + (y + .5) * h / K, 10), px[i] / 255 * A, px[i + 1] / 255 * A, px[i + 2] / 255 * A]); }
      paint(portrait.naturalWidth, portrait.naturalHeight); face.material.map?.dispose(); const t = new T.CanvasTexture(Object.assign(document.createElement('canvas'), { width: c.width, height: c.height })); t.image.getContext('2d').drawImage(c, 0, 0); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; face.material.map = t; face.material.needsUpdate = true;
      const q = [[0, 1], [1, 1], [1, 0], [0, 0]].map(([u, v]) => lift(box[0] + u * w, box[1] + v * h, 10)).flat();
      face.geometry.setAttribute('position', new T.Float32BufferAttribute(q, 3)); face.geometry.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); face.geometry.setIndex([0, 1, 2, 0, 2, 3]); face.geometry.computeBoundingSphere();
      return cloudOf(list, ch);
    }
    const NAV = () => document.getElementById('nav').offsetHeight;
    // letters that are nowhere yet: a wide shell around the viewer
    function dust(like) { const pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const a = Math.random() * 6.283, r = 3 + Math.random() * 7; pos.set([Math.cos(a) * r, Math.sin(a) * r * .7, -6 + Math.random() * 13], i * 3); } return { pos: new T.BufferAttribute(pos, 3), col: like.col, ch: like.ch }; }

    function build() {
      W = cv.clientWidth; H = cv.clientHeight; if (!W || !H) return;
      phone = innerWidth < 821; F.spread.value = phone ? .5 : .9;
      d = Math.min(devicePixelRatio || 1, phone ? 1.6 : 1.75); renderer.setSize(Math.round(W * d), Math.round(H * d), false);
      camera.aspect = W / H; camera.setViewOffset(W, H, phone ? 0 : -W * .2, phone ? H * .1 : -H * .03, W, H); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
      const fit = Math.min(1, 5.36 * W / H * (phone ? 1 : .62) / 4.5);
      cast.slice(1).forEach(c => c.scale.setScalar(c.userData.size * fit));
      const p = portraitCloud(); shots = [[dust(p), p]]; let out = p;
      for (const c of cast.slice(1)) { const { from, turn } = c.userData; shots.push([out, capture(c, from)]); out = capture(c, from + turn); }
      target.setSize(Math.round(W * d), Math.round(H * d)); S.res.value.set(W * d, H * d); S.cell.value.set(Math.round(4 * d), Math.round(7 * d)); F.px.value = d; S.edge.value.set((box[0] + box[2] / 2) * d, box[2] * d * .5); shown = -1;
    }
    let shown = -1, u = -1, intro = 0, near = true, going = false, prev = 0;
    const load = i => { if (i === shown) return; shown = i; const [a, b] = shots[i]; geo.setAttribute('a', a.pos); geo.setAttribute('b', b.pos); geo.setAttribute('ca', a.col); geo.setAttribute('cb', b.col); F.h.value.set(a.ch, b.ch); };
    const ramp = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, line = (a, b, x) => Math.max(0, Math.min(1, (x - a) / (b - a)));

    function draw(t) {
      const s = t / 1000, act = Math.min(3, Math.max(0, Math.floor((u + .5) / STEP + .0001))), x = u - act * STEP; // x: -.5 lands, 0 centre, 1 next lands
      let actorShown = cast[act], amount, m = 1, seg = act;
      if (act === 0 && intro < 1) { seg = 0; m = intro; amount = 0; }
      else if (x < -.1 && act) { amount = line(-.5, -.18, x); }
      else if (act < 3 && x > .14) { amount = 1 - line(.14, .3, x); if (x > .24) { seg = act + 1; m = line(.3, .98, x); } else { seg = act + 1; m = 0; } }
      else amount = 1;
      // the portrait never gives itself away completely: one side stays in letters
      if (act === 0 && intro >= 1) amount *= Math.min(1, (s - since) / 1.6) * (.465 + .025 * Math.sin(s * .55));
      cast.forEach(c => { c.visible = c === actorShown; });
      if (act) { const { spin, from, turn } = actorShown.userData; spin.rotation.y = from + turn * ramp(-.18, .14, x); }
      load(seg); F.m.value = m; F.clock.value = s; S.amount.value = amount; S.raw.value = act ? 0 : 1;
      renderer.setRenderTarget(null); renderer.clear();
      if (amount < 1) renderer.render(sky, camera);
      if (amount > 0) { renderer.setRenderTarget(target); renderer.clear(); renderer.render(scene, camera); renderer.setRenderTarget(null); renderer.render(quad, flat); }
    }
    let since = 0;
    function frame(t) {
      if (!near || document.hidden) { going = false; return; }
      requestAnimationFrame(frame);
      const goal = Math.max(0, scrollY / H), dt = Math.min(.05, (t - prev) / 1000 || .016); prev = t;
      const before = u; u = u < 0 || Math.abs(goal - u) > 2.5 ? goal : u + (goal - u) * (1 - Math.exp(-dt * 9)); if (Math.abs(goal - u) < .0004) u = goal;
      if (playing && intro < 1) { intro = Math.min(1, intro + dt / 2.6); if (u > .14) intro = 1; if (intro === 1) since = t / 1000; }
      if (u === before && intro >= 1 && u > .3 && !dirty) return; // nothing moves while the page rests on an object
      dirty = false; draw(t);
    }
    let playing = false, dirty = true;
    const run = () => { if (!going && near) { going = true; dirty = true; requestAnimationFrame(frame); } };
    portrait.onload = () => {
      build(); document.documentElement.classList.add('live');
      if (!document.getElementById('load')) { intro = 1; since = performance.now() / 1000; } // no curtain: the photo was already there
      window.filmLive = true; dispatchEvent(new Event('film')); run();
      let w = W, h = H, timer; new ResizeObserver(() => { if (cv.clientWidth === w && cv.clientHeight === h) return; w = cv.clientWidth; h = cv.clientHeight; clearTimeout(timer); timer = setTimeout(() => { build(); dirty = true; }, 160); }).observe(cv);
      new IntersectionObserver(([e]) => { near = e.isIntersecting; run(); }).observe(cv); document.addEventListener('visibilitychange', run);
    };
    addEventListener('lift', () => { playing = true; setTimeout(() => { playing = true; }, 0); }, { once: true });
    portrait.src = ART.portrait;
  }
  if (!still) import(THREE_URL).then(m => { T ??= m; film(document.getElementById('film')); }).catch(err => console.warn('Film unavailable, showing the photo:', err));

  function stage(cv, { build, eye, look, fov, wide }) {
    const renderer = new T.WebGLRenderer({ canvas: cv, alpha: true, powerPreference: 'low-power' });
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.setClearColor(0, 0);
    const scene = new T.Scene(); scene.environment = studio(renderer);
    const model = build(scene), camera = new T.PerspectiveCamera(fov, 1, .1, 60);
    const target = new T.WebGLRenderTarget(2, 2, { samples: 4, type: T.HalfFloatType });
    const U = { view: { value: target.texture }, glyphs: { value: null }, res: { value: new T.Vector2 }, cell: { value: new T.Vector2 }, cut: { value: 0 } };
    const post = new T.Scene(), flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    post.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: U, fragmentShader: LAMP, vertexShader: FLAT, blending: T.NoBlending, depthTest: false })));
    let W, H, d, near = false, last = 0, held = null, speed = 0, yaw = 0, cut = 0, going = false;

    function size() {
      W = cv.clientWidth; H = cv.clientHeight; if (!W || !H) return;
      d = Math.min(devicePixelRatio || 1, 1.75);
      const w = Math.round(W * d), h = Math.round(H * d), cw = Math.round((W < 500 ? 3.6 : 4.8) * d), ch = Math.round(cw * 1.75);
      renderer.setSize(w, h, false); target.setSize(w, h);
      camera.aspect = W / H;
      const back = Math.max(1, wide / camera.aspect);
      camera.position.set(...eye).sub(new T.Vector3(...look)).multiplyScalar(back).add(new T.Vector3(...look));
      camera.lookAt(...look); camera.updateProjectionMatrix();
      U.res.value.set(w, h); U.cell.value.set(cw, ch);
      U.glyphs.value?.dispose(); U.glyphs.value = glyphSheet(cw, ch);
      draw(performance.now());
    }
    function draw(t) {
      if (!W) return;
      const s = t / 1000, r = cv.getBoundingClientRect(), goal = Math.max(0, Math.min(1, (innerHeight * .98 - r.top - r.height * .5) / (innerHeight * .36)));
      cut += (goal - cut) * (still ? 1 : .14); U.cut.value = still ? 1 : cut * 1.02;
      model.spin.rotation.y = yaw; model.tick?.(s);
      renderer.setRenderTarget(target); renderer.clear(); renderer.render(scene, camera);
      renderer.setRenderTarget(null); renderer.render(post, flat);
    }
    function frame(t) {
      if (!near || document.hidden) { going = false; return; }
      requestAnimationFrame(frame);
      if (t - last < 30) return;
      const dt = Math.min(.1, (t - last) / 1000); last = t;
      if (!held) { speed += ((still ? 0 : .16) - speed) * Math.min(1, dt * 1.6); yaw += speed * dt; }
      draw(t);
    }
    const run = () => { if (!going && near) { going = true; requestAnimationFrame(frame); } };

    cv.addEventListener('pointerdown', e => { held = { x: e.clientX, t: e.timeStamp }; speed = 0; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => {
      if (!held) return;
      const dx = (e.clientX - held.x) * .008; yaw += dx; speed = speed * .6 + dx / Math.max(.008, (e.timeStamp - held.t) / 1000) * .4;
      held = { x: e.clientX, t: e.timeStamp };
    });
    for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { held = null; });
    cv.addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { speed = k * 2.4; if (still) yaw += k * .3; e.preventDefault(); } });
    new ResizeObserver(size).observe(cv);
    new IntersectionObserver(([e]) => { near = e.isIntersecting; run(); }, { rootMargin: '80px' }).observe(cv);
    document.addEventListener('visibilitychange', run);
  }

  const STAGES = {
    lamp: { build: lamp, eye: [0, 5.6, 14], look: [0, 2.45, 0], fov: 23, wide: .68 },
  };
  for (const cv of document.querySelectorAll('canvas[data-stage]')) {
    new IntersectionObserver(async ([e], o) => {
      if (!e.isIntersecting) return;
      o.disconnect();
      try { T ??= await import(THREE_URL); stage(cv, STAGES[cv.dataset.stage]); cv.classList.add('ready'); }
      catch (err) { console.warn('3D stage unavailable:', err); cv.remove(); }
    }, { rootMargin: '900px' }).observe(cv);
  }
})();
