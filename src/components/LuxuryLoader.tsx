"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

interface LuxuryLoaderProps {
  logoUrl: string;
  companyName: string;
  tagline: string;
}

export function LuxuryLoader({ logoUrl, companyName, tagline }: LuxuryLoaderProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 1150);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.55, ease: "easeInOut" } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0B0B0B] px-6 text-center"
        >
          <div className="relative mb-6 flex h-32 w-32 items-center justify-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 rounded-full border border-[#C9A44C]/35 border-t-[#E8D6A3]"
            />
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
              className="absolute inset-2 rounded-full border border-[#C9A44C]/20 border-b-[#C9A44C]"
            />
            <img
              src={logoUrl || "/media/brand/logo.jpg"}
              alt={companyName}
              className="h-24 w-24 rounded-full object-cover shadow-[0_0_35px_rgba(201,164,76,0.35)]"
            />
          </div>

          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="font-serif text-2xl font-semibold tracking-[0.25em] text-[#E8D6A3] sm:text-3xl"
          >
            {companyName}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.45 }}
            className="mt-2 text-xs tracking-[0.22em] text-[#C9A44C]/85 uppercase"
          >
            {tagline}
          </motion.p>

          <div className="mt-7 h-[2px] w-48 overflow-hidden rounded-full bg-[#171717]">
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: "0%" }}
              transition={{ duration: 1.0, ease: "easeInOut" }}
              className="h-full w-full bg-gradient-to-r from-[#8C6F2E] via-[#E8D6A3] to-[#C9A44C]"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
