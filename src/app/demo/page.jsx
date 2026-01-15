"use client";

import { useEffect, useRef, useState } from "react";
import MapModal from "@/components/MapModal";
import ConversationPanel from "@/components/ConversationPanel";

/* =====================
   HELPERS
===================== */
function getDistanceKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;

  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export default function Demo() {
  /* =====================
     STATE
  ===================== */
  const [messages, setMessages] = useState([
    { role: "ai", text: "Hello! What are you looking for nearby?" },
  ]);
  const [input, setInput] = useState("");
  const [location, setLocation] = useState(null);

  const [rankedPlaces, setRankedPlaces] = useState([]);
  const [openDropdown, setOpenDropdown] = useState(false);

  const [listening, setListening] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [showMap, setShowMap] = useState(false);
  const [mode, setMode] = useState("driving");
  const [openConversation, setOpenConversation] = useState(false);


  const [saved, setSaved] = useState([]);

  const recognitionRef = useRef(null);

  /* =====================
     LOAD SAVED PLACES
  ===================== */
  useEffect(() => {
    const s = JSON.parse(localStorage.getItem("savedPlaces") || "[]");
    setSaved(s);
  }, []);

  function savePlace(place) {
    if (saved.find((p) => p.formattedAddress === place.formattedAddress))
      return;

    const next = [...saved, place];
    setSaved(next);
    localStorage.setItem("savedPlaces", JSON.stringify(next));
  }

  /* =====================
     LOCATION
  ===================== */
  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        }),
      () => alert("Location permission required")
    );
  }, []);

  /* =====================
     AUTO-OPEN / AUTO-CLOSE DROPDOWN
  ===================== */
  useEffect(() => {
    if (rankedPlaces.length > 0) {
      setOpenDropdown(true);
    }
  }, [rankedPlaces]);

  useEffect(() => {
    if (showMap) {
      setOpenDropdown(false);
    }
  }, [showMap]);

  /* =====================
     SPEECH RECOGNITION
  ===================== */
  useEffect(() => {
    if (!("webkitSpeechRecognition" in window)) return;

    const recognition = new webkitSpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = false;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);

    recognition.onresult = (e) => {
      setListening(false);
      sendMessage(e.results[0][0].transcript);
    };

    recognitionRef.current = recognition;
  }, []);

  /* =====================
     SPEECH OUTPUT
  ===================== */
  function speak(text) {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const voices = speechSynthesis.getVoices();

    u.voice =
      voices.find((v) => v.name.toLowerCase().includes("google")) || voices[0];
    u.rate = 0.95;
    u.pitch = 1.05;

    speechSynthesis.speak(u);
  }

  /* =====================
     SEND MESSAGE
  ===================== */
  async function sendMessage(text) {
    if (!text.trim()) return;

    setMessages((m) => [...m, { role: "user", text }]);

    const res = await fetch("/api/intent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        location,
        context: { travelMode: mode },
      }),
    });

    const data = await res.json();
    const rawPlaces = Array.isArray(data.places) ? data.places : [];

    const ranked = rawPlaces
      .filter((p) => p.location?.latitude && p.location?.longitude)
      .map((p) => {
        const distance = getDistanceKm(
          location.lat,
          location.lng,
          p.location.latitude,
          p.location.longitude
        );

        const rating = p.rating || 0;
        const score = rating * 2 + Math.max(0, 5 - distance);

        return { ...p, distance, score };
      })
      .sort((a, b) => b.score - a.score);

    setRankedPlaces(ranked);

    let reply = data.reply;
    if (text.toLowerCase().includes("best") && ranked[0]) {
      reply = `The best option nearby is ${
        ranked[0].displayName.text
      }. It has a rating of ${
        ranked[0].rating || "N/A"
      } and is about ${ranked[0].distance.toFixed(1)} km away.`;
    }

    setMessages((m) => [...m, { role: "ai", text: reply }]);
    speak(reply);
  }

  /* =====================
     UI
  ===================== */
  return (
    <div className="max-w-3xl mx-auto text-white flex flex-col items-center">
      <h1 className="text-4xl font-bold mb-2">Bookora AI</h1>
      {/* CONVERSATION PREVIEW */}
      {messages.length > 0 && (
        <div className="w-full">
          <div className="bg-black/40 border border-white/10 rounded-xl px-4 py-3 flex items-center justify-between">
            <p className="text-sm text-white/80 truncate max-w-[80%]">
              <b>AI:</b> {messages[messages.length - 1].text}
            </p>

            <button
              onClick={() => setOpenConversation((o) => !o)}
              className="text-xs text-white/60 hover:text-white"
            >
              {openConversation ? "Hide" : "View"}
            </button>
          </div>
        </div>
      )}
      <ConversationPanel
        messages={messages}
        open={openConversation}
        onClose={() => setOpenConversation(false)}
      />

      {/* INPUT */}
      <div className="w-full mt-1">
        <div className="flex items-center gap-2 bg-black/40 border border-white/10 rounded-full px-4 py-3 shadow-xl">
          <input
            className="flex-1 bg-transparent outline-none text-white placeholder-white/40 text-sm"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                sendMessage(input);
                setInput("");
              }
            }}
          />

          <button
            onClick={() => {
              if (!listening) recognitionRef.current?.start();
            }}
            className={`w-9 h-9 rounded-full flex items-center justify-center ${
              listening
                ? "bg-blue-500/20 text-blue-400 mic-ring"
                : "text-white/70 hover:text-white"
            }`}
          >
            🎤
          </button>

          <button
            onClick={() => {
              sendMessage(input);
              setInput("");
            }}
            className="w-9 h-9 rounded-full bg-white text-black"
          >
            ➤
          </button>
        </div>
      </div>

      {/* RESULTS DROPDOWN */}
      {rankedPlaces.length > 0 && (
        <div className="w-full mt-1">
          <button
            onClick={() => setOpenDropdown((o) => !o)}
            className="w-full bg-black/70 border border-white/10 rounded-xl px-4 py-3 flex justify-between"
          >
            <div className="text-left">
              <p className="text-sm opacity-60">Nearby places</p>
              <p className="font-semibold">
                Best: {rankedPlaces[0].displayName.text}
              </p>
            </div>

            <span
              className={`transition-transform ${
                openDropdown ? "rotate-180" : ""
              }`}
            >
              ⌄
            </span>
          </button>
          {openDropdown && (
            <div className="mt-2 bg-black/70 border border-white/10 rounded-xl overflow-hidden w-full">
              {/* HEADER (NON-SCROLLING) */}
              {/* <div className="px-4 py-3 border-b border-white/10 bg-[#111]">
                <p className="text-xs opacity-60">Nearby places</p>
                <p className="font-semibold">
                  Best: {rankedPlaces[0]?.displayName.text}
                </p>
              </div> */}

              {/* SCROLL AREA */}
              <div
                className="
        max-h-[400px]
        overflow-y-auto
        divide-y
        divide-white/10
        scrollbar-thin
        scrollbar-thumb-white/20
        scrollbar-track-transparent
      "
              >
                {rankedPlaces.map((p, i) => (
                  <div
                    key={i}
                    className="px-4 py-3 hover:bg-white/5 transition"
                  >
                    <div
                      className="cursor-pointer"
                      onClick={() => {
                        setSelectedPlace(p);
                        setShowMap(true);
                        setOpenDropdown(false); // ✅ auto-close when map opens
                      }}
                    >
                      <div className="font-medium">
                        #{i + 1} · {p.displayName.text}
                      </div>

                      <div className="text-xs opacity-60 mt-1">
                        ⭐ {p.rating || "N/A"} · {p.distance.toFixed(1)} km
                      </div>
                    </div>

                    <button
                      onClick={() => savePlace(p)}
                      className="text-xs text-green-400 mt-1 hover:text-green-300"
                    >
                      💾 Save place
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <MapModal
        open={showMap}
        onClose={() => setShowMap(false)}
        origin={location}
        destination={{
          lat: selectedPlace?.location?.latitude,
          lng: selectedPlace?.location?.longitude,
        }}
        mode={mode}
        setMode={setMode}
      />
    </div>
  );
}
