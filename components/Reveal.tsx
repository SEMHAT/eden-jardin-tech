"use client";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";

export function Reveal({ children, delay = 0, y = 40, className, style }: { children: React.ReactNode; delay?: number; y?: number; className?: string; style?: React.CSSProperties }) {
  return (
    <motion.div className={className} style={style} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }} transition={{ duration: 1, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}

// Titre révélé mot à mot, masque ligne par ligne
export function SplitTitle({ text, className, as: Tag = "h2", delay = 0 }: { text: string; className?: string; as?: "h1" | "h2" | "h3" | "p"; delay?: number }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const inView = useInView(ref, { once: true, margin: "-8% 0px" });
  // *mot* = italique sève, _mot_ = italique rouge pomme
  const words = text.split(" ");
  return (
    <Tag ref={ref as never} className={className} aria-label={text.replace(/[*_]/g, "")}>
      {words.map((w, i) => {
        const em = w.startsWith("*") ? "em" : w.startsWith("_") ? "rouge" : null;
        const clean = w.replace(/[*_]/g, "");
        return (
          <span key={i} aria-hidden="true" style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", paddingBottom: "0.08em", marginBottom: "-0.08em" }}>
            <motion.span style={{ display: "inline-block" }} initial={{ y: "110%" }} animate={inView ? { y: "0%" } : {}}
              transition={{ duration: 1.1, delay: delay + i * 0.05, ease: [0.22, 1, 0.36, 1] }}>
              {em === "em" ? <em>{clean}</em> : em === "rouge" ? <span className="rouge">{clean}</span> : clean}
              {i < words.length - 1 ? " " : ""}
            </motion.span>
          </span>
        );
      })}
    </Tag>
  );
}
