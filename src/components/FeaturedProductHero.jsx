"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import Image from "next/image";
import Demo from "@/app/demo/page";
import { PRODUCTS } from "@/data/shoes";

export default function FeaturedProductHero({ onComplete }) {
  const [index, setIndex] = useState(0);
  const product = PRODUCTS[index];

  useEffect(() => {
    const id = setInterval(
      () => setIndex((i) => (i + 1) % PRODUCTS.length),
      4000
    );

    const done = setTimeout(() => {
      onComplete?.();
    }, 9000);

    return () => {
      clearInterval(id);
      clearTimeout(done);
    };
  }, [onComplete]);

  return (
    <motion.section
      className="relative flex items-center justify-center w-full min-h-screen overflow-hidden"
      //   animate={{ backgroundColor: product.bg }}
      transition={{ duration: 1 }}
      style={{
        background: `
          radial-gradient(
            60% 60% at 50% 45%,
            rgba(255,255,255,0.12) 0%,
            rgba(0,0,0,0.15) 45%,
            rgba(0,0,0,0.55) 100%
          )
        `,
      }}
    >
      {/* AI INPUT */}
      <div className="absolute z-50 top-6 w-full p-6 ">
        <Demo />
      </div>

      {/* CARD */}
      <div className="relative w-[700px] h-[480px] rounded-[40px] overflow-hidden">
        {/* BIG TEXT */}
        {/* <AnimatePresence mode="wait">
          <motion.div
            key={product.text}
            className="absolute inset-0 flex items-center justify-center
                       text-[160px] font-extrabold text-white/15 select-none"
            style={{ zIndex: 1 }}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.6 }}
          >
            {product.text}
          </motion.div>
        </AnimatePresence> */}

        {/* PRODUCT */}
        <AnimatePresence mode="wait">
          <motion.div
            key={product.image}
            className="absolute inset-0 flex items-center justify-center md:mt-20"
            style={{ zIndex: 2 }}
            initial={{ y: 120, rotate: -12, opacity: 0 }}
            animate={{
              y: [0, -12, 0],
              rotate: [0, -4, 0],
              opacity: 1,
            }}
            exit={{ y: -120, rotate: 12, opacity: 0 }}
            transition={{
              duration: 2.6,
              ease: "easeInOut",
            }}
          >
            <Image
              src={product.image}
              alt={product.text}
              width={300}
              height={300}
              priority
              className="block md:hidden"
            />
            <Image
              src={product.image}
              alt={product.text}
              width={420}
              height={420}
              priority
              className="hidden md:block"
            />
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="absolute bottom-15 md:bottom-15 p-6 max-w-160">
        <h1 className="font-bold ">
          BookoraAI is an intelligent voice enabled and text prompt location
          assistant that can help you discover and compare nearby places. You
          can ask natural questions like “Which gym is the best near me?” or
          “Find restaurants close by”, and the app ranks results using smart
          scoring based on distance and ratings provide by google maps.
        </h1>
      </div>
    </motion.section>
  );
}
