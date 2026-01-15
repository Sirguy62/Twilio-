"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef } from "react";

export default function ConversationPanel({ messages, open, onClose }) {
  const bottomRef = useRef(null);

  // Auto-scroll to latest
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25 }}
          className="
            mt-3
            w-full
            max-h-[260px]
            bg-black/70
            border border-white/10
            rounded-xl
            overflow-hidden
          "
        >
          {/* HEADER */}
          <div className="flex items-center justify-between px-4 py-2 border-b border-white/10">
            <p className="text-sm opacity-70">Conversation</p>
            <button
              onClick={onClose}
              className="text-xs text-white/60 hover:text-white"
            >
              ✕ Close
            </button>
          </div>

          {/* MESSAGES */}
          <div className="overflow-y-auto max-h-[220px] px-4 py-3 space-y-2 text-sm">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`leading-relaxed ${
                  m.role === "ai" ? "text-white" : "text-white/70"
                }`}
              >
                <span className="font-semibold mr-1">
                  {m.role === "ai" ? "AI:" : "You:"}
                </span>
                {m.text}
              </div>
            ))}

            <div ref={bottomRef} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
