"use client";
import dynamic from "next/dynamic";
const AppleScene = dynamic(() => import("./AppleScene"), { ssr: false, loading: () => null });
export default function HeroCanvas() { return <div className="hero-canvas"><AppleScene /></div>; }
