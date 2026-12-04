"use client";
import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
export default function Gallery({ images, name }: { images: string[]; name: string }) {
  const [i, setI] = useState(0);
  const list = images.length ? images : ["/brand/mark-512-fond.png"];
  return (
    <div className="stack">
      <div className="ratio" style={{ aspectRatio: "1" }}>
        <AnimatePresence mode="popLayout">
          <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} style={{ position: "absolute", inset: 0 }}>
            <Image src={list[i]} alt={`${name}, vue ${i + 1}`} fill className="img-cover" priority sizes="(max-width:640px) 100vw, 50vw" />
          </motion.div>
        </AnimatePresence>
      </div>
      {list.length > 1 && (
        <div className="row" style={{ gap: 10 }}>
          {list.map((src, k) => (
            <button key={src} onClick={() => setI(k)} aria-label={`Vue ${k + 1}`} className="ratio" style={{ width: 84, height: 84, borderRadius: 14, outline: k === i ? "2px solid var(--encre)" : "none", outlineOffset: 2 }}>
              <Image src={src} alt="" fill className="img-cover" sizes="84px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
