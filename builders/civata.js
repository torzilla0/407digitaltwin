// Cıvatalar — parça şekil üreticileri (BUILD.<id>). Ortak yardımcılar ./ortak.js'te.
// Koordinatlar motor çerçevesinde (bkz. ortak.js başı).
import * as THREE from 'three';
import { BUILD, C, PI, a_boltGeo, cylTheta, mesh, placeRod } from './ortak.js';

BUILD.kepcivata = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#b9ad86', { roughness: 0.45, metalness: 0.7 });
  const geo = a_boltGeo(0.0095, 0.006, 0.081);
  for (const x of C.mainX) for (const z of [0.045, -0.045]) {
    const b = mesh(geo, m, g); b.rotation.x = PI; b.position.set(x, -0.042, z);
  }
  return g;
};
BUILD.biyelcivata = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#b9ad86', { roughness: 0.45, metalness: 0.7 });
  const geo = a_boltGeo(0.0072, 0.0045, 0.05, 0.45);
  const sets = C.cylX.map(x => {
    const s = new THREE.Group(); s.userData.x = x;
    for (const z of [0.033, -0.033]) { const b = mesh(geo, m, s); b.rotation.x = PI; b.position.set(0, -0.028, z); }
    g.add(s); return s;
  });
  g.userData.anim = th => sets.forEach((s, i) => placeRod(s, cylTheta(th, i), s.userData.x));
  return g;
};

BUILD.kafacivata = ({ mat }) => {
  const g = new THREE.Group(), m = mat('#b9ad86', { roughness: 0.45, metalness: 0.7 });
  const geo = a_boltGeo(0.0095, 0.006, 0.126, 0.3);
  for (const x of C.mainX) for (const z of [0.075, -0.075]) { const b = mesh(geo, m, g); b.position.set(x, 0.318, z); }
  return g;
};
