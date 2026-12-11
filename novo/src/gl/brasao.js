// A águia de cromo: a malha inflada gerada por fonte/brasao.mjs, com material de metal polido que reflete o estúdio
// (palco.js). A pose vem de fora (diretor.js): centro e altura em px de tela, giro e opacidade. A mola do cursor
// inclina a peça na direção do mouse e passa um pouco do ponto antes de assentar.
import { REDUZIDO, TOQUE } from '../motion/ease.js';


export async function criarBrasao(palco, paleta) {
  const { THREE } = palco;
  // O logo oficial (o ícone "Ai" da AIBeck) como uma peça 3D: a placa arredondada do ícone extrudada, com o
  // desenho oficial nas duas faces (vidro brilhante) e a borda em metal polido que reflete o estúdio.
  const tex = await new THREE.TextureLoader().loadAsync(`${import.meta.env.BASE_URL}3d/logo-oficial.png`);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const L = 1, R = 0.22, PROF = 0.09, BIS = 0.035;
  const forma = new THREE.Shape();
  forma.moveTo(R, 0); forma.lineTo(L - R, 0); forma.quadraticCurveTo(L, 0, L, R); forma.lineTo(L, L - R);
  forma.quadraticCurveTo(L, L, L - R, L); forma.lineTo(R, L); forma.quadraticCurveTo(0, L, 0, L - R); forma.lineTo(0, R); forma.quadraticCurveTo(0, 0, R, 0);
  const geo = new THREE.ExtrudeGeometry(forma, { depth: PROF, bevelEnabled: true, bevelThickness: BIS, bevelSize: BIS, bevelSegments: 6, curveSegments: 18 });
  geo.translate(-L / 2, -L / 2, -PROF / 2);
  // as faces usam x,y da forma como UV (0..1): o ícone ocupa a placa inteira; o verso não fica espelhado
  const uv = geo.attributes.uv, pos = geo.attributes.position, nor = geo.attributes.normal;
  geo.computeVertexNormals();
  for (let i = 0; i < uv.count; i++) {
    const x = pos.getX(i) + L / 2, y = pos.getY(i) + L / 2, verso = pos.getZ(i) < 0;
    uv.setXY(i, verso ? 1 - x : x, y);
  }
  const face = new THREE.MeshPhysicalMaterial({ map: tex, emissiveMap: tex, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.85, metalness: 0.15, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 0.9 });
  const borda = new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#9fd8ff'), metalness: 1, roughness: 0.16, envMapIntensity: 1.4, iridescence: 0.25, iridescenceIOR: 1.4 });
  const malha = new THREE.Mesh(geo, [face, borda]);
  const altura = L + BIS * 2;
  malha.frustumCulled = false;

  const piv = new THREE.Group(); // a pose (posição e escala)
  const giro = new THREE.Group(); // giro da cena + mola do cursor
  giro.add(malha);
  piv.add(giro);
  piv.visible = false;
  palco.cena.add(piv);

  // pose pedida
  const pose = { x: innerWidth / 2, y: innerHeight * 0.7, h: innerHeight * 0.5, yaw: 0, pitch: 0, roll: 0, opacidade: 1, visivel: false };
  // mola do cursor (inclinação): posição + velocidade, pouco amortecida
  const mola = { x: 0, y: 0, vx: 0, vy: 0, ax: 0, ay: 0 };
  let ultimo = performance.now(), ocioso = 0;
  if (!TOQUE && !REDUZIDO) {
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      mola.ax = (e.clientX / innerWidth) * 2 - 1;
      mola.ay = (e.clientY / innerHeight) * 2 - 1;
    }, { passive: true });
  }

  const v = new THREE.Vector3();
  palco.aCadaQuadro(() => {
    const agora = performance.now(), dt = Math.min(0.05, (agora - ultimo) / 1000); ultimo = agora;
    const vis = pose.visivel && pose.opacidade > 0.01;
    if (vis !== piv.visible) { piv.visible = vis; palco.pedir(); } // sumiu ou voltou: redesenha uma vez
    if (!vis) return false;
    // mola: k 26, amortecimento 3,1 (passa do ponto e balança ~1,5 s)
    const K = 26, C = 3.1;
    mola.vx += (K * (mola.ax - mola.x) - C * mola.vx) * dt; mola.x += mola.vx * dt;
    mola.vy += (K * (mola.ay - mola.y) - C * mola.vy) * dt; mola.y += mola.vy * dt;
    // respiração de quem está parado no ar
    ocioso += dt;
    const resp = REDUZIDO ? 0 : 1;
    palco.mundo(pose.x, pose.y + Math.sin(ocioso * 0.9) * pose.h * 0.012 * resp, v);
    piv.position.copy(v);
    piv.scale.setScalar((pose.h * palco.k) / altura);
    giro.rotation.set(
      pose.pitch + mola.y * 0.16 + Math.sin(ocioso * 0.7) * 0.035 * resp,
      pose.yaw + mola.x * 0.32 + Math.sin(ocioso * 0.42) * 0.3 * resp,
      pose.roll + Math.sin(ocioso * 0.6 + 1) * 0.02 * resp,
    );
    const op = pose.opacidade;
    for (const m of malha.material) { m.transparent = op < 0.999; m.opacity = op; }
    return true; // a respiração e a mola não param enquanto a peça está na tela
  });

  return { pose, malha, altura, cor(c) { malha.material[1].color.set(c); palco.pedir(); } };
}
