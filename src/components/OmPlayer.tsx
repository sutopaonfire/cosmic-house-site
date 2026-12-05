import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";

/**
 * OM chanting ambience for Cosmic House.
 *
 * Autoplay policy note: browsers block `audio.play()` until the visitor
 * interacts with the page. We try immediately on mount, and if blocked we
 * retry on the very first pointer/keyboard event (which usually arrives
 * within a second of the page loading).
 */
const OM_SOURCES = [
  // Direct archive node
  "https://ia800801.us.archive.org/21/items/OMChanting_201411/OM%20Chanting.mp3",
  // Redirecting endpoint (resolves to an available node)
  "https://archive.org/download/OMChanting_201411/OM%20Chanting.mp3",
];

const RETRY_EVENTS = [
  "pointerdown",
  "keydown",
  "touchstart",
  "click",
] as const;

export function OmPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const audio = new Audio();
    audio.loop = true;
    audio.volume = 0.12;
    audio.preload = "auto";
    audioRef.current = audio;

    let sourceIndex = 0;
    audio.src = OM_SOURCES[sourceIndex];
    audio.onerror = () => {
      sourceIndex += 1;
      if (sourceIndex < OM_SOURCES.length) {
        audio.src = OM_SOURCES[sourceIndex];
        audio.load();
      }
    };

    let cancelled = false;

    const tryPlay = () => {
      if (cancelled) return;
      audio
        .play()
        .then(() => {
          if (cancelled) {
            audio.pause();
            return;
          }
          setPlaying(true);
          setVisible(true);
        })
        .catch(() => {
          /* blocked until first interaction — retried below */
        });
    };

    tryPlay();

    const onFirstInteraction = () => {
      tryPlay();
      cleanup();
    };

    const cleanup = () => {
      for (const evt of RETRY_EVENTS) {
        window.removeEventListener(evt, onFirstInteraction);
      }
    };

    for (const evt of RETRY_EVENTS) {
      window.addEventListener(evt, onFirstInteraction, { once: false });
    }

    return () => {
      cancelled = true;
      cleanup();
      audio.pause();
      audio.src = "";
      audioRef.current = null;
    };
  }, []);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio
        .play()
        .then(() => {
          setPlaying(true);
          setVisible(true);
        })
        .catch(() => undefined);
    } else {
      audio.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = !audio.muted;
    setMuted(audio.muted);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.9 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="fixed bottom-5 right-5 z-50 print:hidden"
        >
          <div className="om-glow flex items-center gap-1 rounded-full border border-astrology-gold/40 bg-astrology-night/90 py-1.5 pr-1.5 pl-4 shadow-lg backdrop-blur-md">
            <motion.span
              className="text-lg leading-none text-astrology-gold"
              animate={
                playing && !muted
                  ? { scale: [1, 1.18, 1], opacity: [0.75, 1, 0.75] }
                  : { scale: 1, opacity: 0.6 }
              }
              transition={
                playing && !muted
                  ? { duration: 2.4, repeat: Infinity, ease: "easeInOut" }
                  : { duration: 0.3 }
              }
            >
              ॐ
            </motion.span>
            <Button
              size="icon"
              variant="ghost"
              onClick={toggleMute}
              aria-label={muted ? "Unmute OM chanting" : "Mute OM chanting"}
              className="size-7 rounded-full text-astrology-gold/80 hover:bg-astrology-gold/15 hover:text-astrology-gold"
            >
              {muted ? <VolumeX className="size-3.5" /> : <Volume2 className="size-3.5" />}
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={toggle}
              aria-label={playing ? "Pause OM chanting" : "Play OM chanting"}
              className="size-7 rounded-full text-astrology-gold/80 hover:bg-astrology-gold/15 hover:text-astrology-gold"
            >
              {playing ? (
                <span aria-hidden className="flex items-end gap-[2px]">
                  <span className="eq-bar h-2 w-[2px] rounded-full bg-current" />
                  <span className="eq-bar eq-bar-2 h-3 w-[2px] rounded-full bg-current" />
                  <span className="eq-bar eq-bar-3 h-2.5 w-[2px] rounded-full bg-current" />
                </span>
              ) : (
                <span aria-hidden className="text-[10px] leading-none">
                  ▶
                </span>
              )}
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
