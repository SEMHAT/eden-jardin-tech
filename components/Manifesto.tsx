"use client";
import { motion, useScroll, useTransform, MotionValue } from "framer-motion";
import { useRef } from "react";

function Word({ w, i, n, p }: { w: string; i: number; n: number; p: MotionValue<number> }) {
  const start = i / n, end = start + 1 / n;
  const o = useTransform(p, [start, end], [0.18, 1]);
  const hl = w.startsWith("*");
  return <motion.span style={{ opacity: o, color: hl ? "var(--pomme)" : undefined, fontStyle: hl ? "italic" : undefined }}>{w.replace(/\*/g, "")} </motion.span>;
}

export default function Manifesto({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 45%"] });
  const words = text.split(" ");
  return (
    <p ref={ref} className="serif" style={{ fontSize: "clamp(28px, 4.2vw, 62px)", lineHeight: 1.12, fontWeight: 300, letterSpacing: "-0.03em" }}>
      {words.map((w, i) => <Word key={i} w={w} i={i} n={words.length} p={scrollYProgress} />)}
    </p>
  );
}
