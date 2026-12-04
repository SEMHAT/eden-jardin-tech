"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Float, Lightformer, Sparkles, ContactShadows } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";

// Profil de pomme (rayon, hauteur) pour la géométrie de révolution
function appleGeometry() {
  const pts: THREE.Vector2[] = [];
  const N = 64;
  for (let i = 0; i <= N; i++) {
    const t = i / N; // 0 = bas, 1 = haut
    const a = t * Math.PI;
    let r = Math.pow(Math.sin(a), 0.8) * (1 - 0.17 * Math.cos(a)) * (t < 0.5 ? 0.9 + 0.1 * Math.sin(a) : 1);
    let y = -Math.cos(a) * 0.95;
    if (t > 0.82) { const k = (t - 0.82) / 0.18; y -= k * k * 0.32; } // creux de la tige
    if (t < 0.12) { const k = (0.12 - t) / 0.12; y += k * k * 0.12; } // creux du fond
    r = Math.max(r, 0.0001);
    pts.push(new THREE.Vector2(r, y));
  }
  const g = new THREE.LatheGeometry(pts, 96);
  // légers lobes asymétriques
  const pos = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const ang = Math.atan2(v.z, v.x);
    const lobe = 1 + 0.045 * Math.cos(ang * 5) * Math.max(0, (v.y + 0.95) / 1.9) ;
    v.x *= lobe; v.z *= lobe;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

function leafGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0.18, 0.12, 0.42, 0.18, 0.62, 0.02);
  s.bezierCurveTo(0.42, -0.14, 0.18, -0.12, 0, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.015, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.012, bevelSegments: 3, curveSegments: 24 });
  g.center();
  return g;
}

function Apple() {
  const group = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Group>(null);
  const body = useMemo(appleGeometry, []);
  const leaf = useMemo(leafGeometry, []);
  const stem = useMemo(() => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.55, 0), new THREE.Vector3(0, 0.82, 0), new THREE.Vector3(0.02, 0.98, 0), new THREE.Vector3(0.2, 1.12, 0),
    ], false, "catmullrom", 0.1);
    return new THREE.TubeGeometry(c, 40, 0.032, 12, false);
  }, []);
  const { pointer, size } = useThree();
  const small = size.width < 820;

  useFrame((state, dt) => {
    const g = group.current; if (!g) return;
    const scroll = typeof window !== "undefined" ? window.scrollY / window.innerHeight : 0;
    const targetY = pointer.x * 0.5 + state.clock.elapsedTime * 0.18 + scroll * 2.2;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, targetY, 3, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -pointer.y * 0.25 + 0.1, 3, dt);
    g.position.y = THREE.MathUtils.damp(g.position.y, (small ? 0.95 : 0.2) + scroll * 1.2, 4, dt);
    const s = Math.max(0.6, 1 - scroll * 0.25) * (small ? 0.48 : 0.8);
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, s, 4, dt));
    if (ring.current) { ring.current.rotation.z += dt * 0.12; ring.current.rotation.x = 1.25 + Math.sin(state.clock.elapsedTime * 0.3) * 0.08; }
  });

  return (
    <group ref={group} position={[small ? 0 : 1.55, 0.15, 0]}>
      <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.6}>
        <mesh geometry={body} castShadow>
          <meshPhysicalMaterial color="#e1222a" roughness={0.22} metalness={0.05} clearcoat={1} clearcoatRoughness={0.08}
            iridescence={0.15} iridescenceIOR={1.3} sheen={0.4} sheenColor="#ff9a6a" />
        </mesh>
        <mesh geometry={stem}><meshStandardMaterial color="#f4efe6" roughness={0.35} metalness={0.3} /></mesh>
        <mesh position={[0.22, 1.13, 0]}><sphereGeometry args={[0.06, 24, 24]} /><meshStandardMaterial color="#f4efe6" emissive="#c8ff4d" emissiveIntensity={0.6} /></mesh>
        <mesh geometry={leaf} position={[-0.27, 0.98, 0.05]} rotation={[0.3, 0.5, 2.7]}>
          <meshPhysicalMaterial color="#7ad94a" emissive="#4cc36a" emissiveIntensity={0.35} roughness={0.4} clearcoat={0.6} side={THREE.DoubleSide} />
        </mesh>
      </Float>
      <group ref={ring}>
        <mesh><torusGeometry args={[1.75, 0.004, 8, 200]} /><meshBasicMaterial color="#c8ff4d" transparent opacity={0.55} /></mesh>
        <mesh rotation={[0, 0, 1]}><torusGeometry args={[2.15, 0.003, 8, 200]} /><meshBasicMaterial color="#f4efe6" transparent opacity={0.18} /></mesh>
        {[0, 1.7, 3.4, 4.6].map((a, i) => (
          <mesh key={i} position={[Math.cos(a) * 1.75, Math.sin(a) * 1.75, 0]}>
            <sphereGeometry args={[i === 0 ? 0.06 : 0.035, 16, 16]} />
            <meshBasicMaterial color={i === 0 ? "#ee2b2e" : "#c8ff4d"} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export default function AppleScene() {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0.2, 5.2], fov: 38 }} gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }} shadows>
      <ambientLight intensity={0.25} />
      <spotLight position={[4, 6, 4]} angle={0.4} penumbra={1} intensity={60} color="#fff3e6" castShadow />
      <pointLight position={[-4, 1, -2]} intensity={25} color="#c8ff4d" />
      <pointLight position={[3, -2, 2]} intensity={12} color="#ff7a45" />
      <Apple />
      <Sparkles count={70} scale={[9, 6, 4]} size={2.2} speed={0.35} color="#c8ff4d" opacity={0.7} />
      <ContactShadows position={[0, -1.6, 0]} opacity={0.45} scale={10} blur={2.6} far={3} color="#000" />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3} position={[0, 4, -6]} scale={[10, 2, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={2} position={[-5, 1, 1]} rotation-y={Math.PI / 2} scale={[6, 2, 1]} color="#c8ff4d" />
        <Lightformer form="rect" intensity={2.5} position={[5, 1, 1]} rotation-y={-Math.PI / 2} scale={[6, 2, 1]} color="#ffd2b8" />
      </Environment>
    </Canvas>
  );
}
