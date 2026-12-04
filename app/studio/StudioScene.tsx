"use client";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, PresentationControls, RoundedBox } from "@react-three/drei";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

export type Kind = "phone" | "laptop" | "tablet" | "case";
export type Look = { color: string; finish: "mat" | "brillant" | "givre"; pattern: string; text: string; font: "serif" | "sans"; mark: boolean };

const MARK_BODY = "M60 37C50 28 29 26 20 46C11 67 24 98 43 104C51 107 55 102 60 102C65 102 69 107 77 104C96 98 109 67 100 46C91 26 70 28 60 37Z";
const MARK_LEAF = "M59.5 29C45 30 36 20 39.5 8C52.5 6.5 61.5 16 59.5 29Z";

const SIZE: Record<Kind, { w: number; h: number; d: number; r: number }> = {
  phone: { w: 0.76, h: 1.56, d: 0.085, r: 0.11 },
  tablet: { w: 1.12, h: 1.56, d: 0.06, r: 0.07 },
  laptop: { w: 1.7, h: 1.12, d: 0.05, r: 0.05 },
  case: { w: 1.1, h: 1.1, d: 0.22, r: 0.2 },
};

function lum(hex: string) { const n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; }
function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16); const f = (c: number) => Math.max(0, Math.min(255, Math.round(c + (k > 0 ? (255 - c) * k : c * k))));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

// Texture du dos : motif, pomme Eden et gravure, dessinés dans un canvas.
function useBackTexture(kind: Kind, look: Look) {
  const tex = useMemo(() => {
    const s = SIZE[kind]; const W = 1024, H = Math.round((1024 * s.h) / s.w);
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return { c, t, W, H };
  }, [kind]);
  useEffect(() => {
    const { c, t, W, H } = tex; const g = c.getContext("2d")!;
    g.clearRect(0, 0, W, H); g.fillStyle = look.color; g.fillRect(0, 0, W, H);
    const dark = lum(look.color) < 0.55;
    // motifs
    if (look.pattern === "kente") {
      for (let x = 0; x < W; x += 120) { g.fillStyle = "rgba(184,138,62,.75)"; g.fillRect(x + 50, 0, 26, H); g.fillStyle = "rgba(27,26,23,.35)"; g.fillRect(x + 92, 0, 10, H); }
      for (let y = 0; y < H; y += 150) { g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect(0, y, W, 22); }
    } else if (look.pattern === "wax") {
      for (let y = 0; y < H + 90; y += 90) for (let x = 0; x < W + 90; x += 90) {
        const o = (y / 90) % 2 ? 45 : 0;
        g.beginPath(); g.arc(x + o, y, 24, 0, Math.PI * 2); g.fillStyle = dark ? "rgba(255,255,255,.22)" : "rgba(0,0,0,.16)"; g.fill();
        g.beginPath(); g.arc(x + o, y, 10, 0, Math.PI * 2); g.fillStyle = "rgba(184,138,62,.7)"; g.fill();
      }
    } else if (look.pattern === "feuilles") {
      g.save();
      for (let y = 0; y < H + 140; y += 140) for (let x = 0; x < W + 140; x += 140) {
        g.save(); g.translate(x + ((y / 140) % 2 ? 70 : 0), y); g.rotate(-0.6);
        g.beginPath(); g.ellipse(0, 0, 18, 46, 0, 0, Math.PI * 2); g.fillStyle = dark ? "rgba(255,255,255,.16)" : "rgba(47,93,70,.28)"; g.fill(); g.restore();
      }
      g.restore();
    }
    const ink = dark ? shade(look.color, 0.62) : shade(look.color, -0.62); // aspect gravé
    const cx = W / 2, cy = kind === "phone" ? H * 0.56 : H / 2;
    if (look.mark) {
      const k = (kind === "laptop" ? 1.9 : kind === "phone" ? 2.1 : 1.7) * (W / 1024);
      g.save(); g.translate(cx - 60 * k, cy - 70 * k - (look.text ? 70 : 0)); g.scale(k, k);
      g.fillStyle = ink; g.fill(new Path2D(MARK_BODY)); g.fill(new Path2D(MARK_LEAF));
      g.strokeStyle = ink; g.lineWidth = 4; g.lineCap = "round"; g.stroke(new Path2D("M60 38V24L69 15"));
      g.restore();
    }
    if (look.text) {
      const size = kind === "laptop" ? 110 : 112;
      g.font = look.font === "serif" ? `italic 400 ${size}px Fraunces, Georgia, serif` : `600 ${size * 0.8}px "Inter Tight", Arial, sans-serif`;
      g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = ink;
      const txt = look.font === "sans" ? look.text.toUpperCase().split("").join(String.fromCharCode(8202)) : look.text;
      g.fillText(txt, cx, cy + (look.mark ? 170 : 0));
    }
    t.needsUpdate = true;
  }, [tex, look, kind]);
  return tex.t;
}

function Device({ kind, look }: { kind: Kind; look: Look }) {
  const s = SIZE[kind];
  const map = useBackTexture(kind, look);
  const mat = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({ color: look.color });
    if (look.finish === "mat") { m.roughness = 0.78; m.clearcoat = 0; m.sheen = 0.4; m.sheenRoughness = 0.8; m.sheenColor = new THREE.Color("#ffffff"); }
    if (look.finish === "brillant") { m.roughness = 0.18; m.clearcoat = 1; m.clearcoatRoughness = 0.04; }
    if (look.finish === "givre") { m.roughness = 0.42; m.clearcoat = 0.6; m.clearcoatRoughness = 0.5; m.transmission = 0; }
    return m;
  }, [look.color, look.finish]);
  const backMat = useMemo(() => { const m = mat.clone(); m.map = map; m.color = new THREE.Color("#ffffff"); return m; }, [mat, map]);
  const glass = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#050607", roughness: 0.05, metalness: 0.2, clearcoat: 1 }), []);
  const metal = useMemo(() => new THREE.MeshStandardMaterial({ color: "#9a9ca0", roughness: 0.25, metalness: 1 }), []);

  // Plan du dos légèrement en retrait des bords arrondis
  const backGeo = useMemo(() => {
    const w = s.w - 0.02, h = s.h - 0.02, r = s.r - 0.008;
    const sh = new THREE.Shape(); sh.moveTo(-w / 2 + r, -h / 2); sh.lineTo(w / 2 - r, -h / 2); sh.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    sh.lineTo(w / 2, h / 2 - r); sh.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); sh.lineTo(-w / 2 + r, h / 2); sh.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    sh.lineTo(-w / 2, -h / 2 + r); sh.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    const g = new THREE.ShapeGeometry(sh, 24);
    const uv = g.attributes.uv as THREE.BufferAttribute; const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + w / 2) / w, (p.getY(i) + h / 2) / h);
    return g;
  }, [s]);

  return (
    <group rotation={[0, Math.PI, 0]}>
      <RoundedBox args={[s.w, s.h, s.d]} radius={Math.min(s.r, s.d / 2 - 0.001)} smoothness={6} material={mat} castShadow />
      {/* dos personnalisé (face -z, tournée vers la caméra) */}
      <mesh geometry={backGeo} material={backMat} position={[0, 0, -s.d / 2 - 0.0015]} rotation={[0, Math.PI, 0]} />
      {/* écran */}
      {kind !== "case" && <mesh position={[0, 0, s.d / 2 + 0.001]}><planeGeometry args={[s.w - 0.05, s.h - 0.05]} /><primitive object={glass} attach="material" /></mesh>}
      {kind === "phone" && (
        <group position={[s.w / 2 - 0.2, s.h / 2 - 0.2, -s.d / 2 - 0.02]}>
          <RoundedBox args={[0.32, 0.32, 0.04]} radius={0.08} smoothness={4}><meshPhysicalMaterial color={look.color} roughness={0.25} clearcoat={1} /></RoundedBox>
          {[[-0.075, 0.075], [0.075, 0.075], [-0.075, -0.075]].map(([x, y], i) => (
            <group key={i} position={[x, y, -0.03]} rotation={[Math.PI / 2, 0, 0]}>
              <mesh material={metal}><cylinderGeometry args={[0.058, 0.058, 0.03, 40]} /></mesh>
              <mesh position={[0, -0.016, 0]} material={glass}><cylinderGeometry args={[0.046, 0.046, 0.005, 40]} /></mesh>
            </group>
          ))}
          <mesh position={[0.075, -0.075, -0.022]}><sphereGeometry args={[0.018, 16, 16]} /><meshStandardMaterial color="#fff7e0" emissive="#fff2c0" emissiveIntensity={0.3} /></mesh>
        </group>
      )}
      {kind === "tablet" && (
        <group position={[s.w / 2 - 0.1, s.h / 2 - 0.1, -s.d / 2 - 0.012]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh material={metal}><cylinderGeometry args={[0.045, 0.045, 0.02, 40]} /></mesh>
        </group>
      )}
    </group>
  );
}

export default function StudioScene({ kind, look }: { kind: Kind; look: Look }) {
  const zoom = kind === "laptop" ? 3.9 : kind === "case" ? 3.4 : 3.3;
  return (
    <Canvas dpr={[1, 2]} shadows camera={{ position: [0, 0.15, zoom], fov: 35 }} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 4, 4]} intensity={1.6} castShadow shadow-mapSize={[1024, 1024]} />
      <PresentationControls global snap={false} rotation={[0.08, -0.35, 0]} polar={[-0.5, 0.5]} azimuth={[-Infinity, Infinity]}>
        <Device kind={kind} look={look} />
      </PresentationControls>
      <ContactShadows position={[0, -0.95, 0]} opacity={0.35} scale={6} blur={2.6} far={2} color="#3a2e24" />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={2.4} position={[0, 3, 3]} scale={[6, 2, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[-4, 0, 2]} rotation-y={Math.PI / 2.5} scale={[4, 3, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[4, 1, -2]} rotation-y={-Math.PI / 2} scale={[4, 3, 1]} color="#fff1e6" />
        <Lightformer form="circle" intensity={0.6} position={[0, -2, 4]} scale={3} />
      </Environment>
    </Canvas>
  );
}
