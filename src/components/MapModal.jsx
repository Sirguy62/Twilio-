"use client";

import { motion, AnimatePresence } from "framer-motion";

export default function MapModal({
  open,
  onClose,
  origin,
  destination,
  mode,
  setMode,
}) {
  if (!open || !origin || !destination?.lat) return null;

  const travelMode = mode === "walking" ? "walking" : "driving";

  const mapUrl = `https://www.google.com/maps/embed/v1/directions?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY}&origin=${origin.lat},${origin.lng}&destination=${destination.lat},${destination.lng}&mode=${travelMode}`;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        {/* MODAL */}
        <motion.div
          className="relative w-[95%] max-w-3xl h-[75vh] bg-[#0b0b0b] rounded-2xl overflow-hidden shadow-2xl"
          initial={{ scale: 0.95, y: 30 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.95, y: 30 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* HEADER */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
            <h3 className="text-white font-semibold text-sm">Directions</h3>

            <div className="flex items-center gap-2">
              {/* MODE TOGGLE */}
              <button
                onClick={() => setMode("driving")}
                className={`px-3 py-1 text-xs rounded-full transition ${
                  mode === "driving"
                    ? "bg-white text-black"
                    : "text-white/60 hover:text-white"
                }`}
              >
                🚗 Driving
              </button>

              <button
                onClick={() => setMode("walking")}
                className={`px-3 py-1 text-xs rounded-full transition ${
                  mode === "walking"
                    ? "bg-white text-black"
                    : "text-white/60 hover:text-white"
                }`}
              >
                🚶 Walking
              </button>

              {/* CLOSE */}
              <button
                onClick={onClose}
                className="ml-2 text-white/60 hover:text-white text-lg"
              >
                ✕
              </button>
            </div>
          </div>

          {/* MAP */}
          <iframe
            key={travelMode}
            src={mapUrl}
            className="w-full h-full border-0"
            loading="lazy"
            allowFullScreen
          />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
