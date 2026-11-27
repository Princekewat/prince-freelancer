"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

const INTRO_DURATION_MS = 15000;
const FLYBY_SOUND_DURATION_MS = 2700;

async function playFlybySound() {
  if (!window.AudioContext) {
    throw new Error("Audio playback is not supported by this browser.");
  }

  const audioContext = new window.AudioContext();

  try {
    await audioContext.resume();

    const startTime = audioContext.currentTime;
    const endTime = startTime + FLYBY_SOUND_DURATION_MS / 1000;
    const masterGain = audioContext.createGain();
    masterGain.gain.setValueAtTime(0.0001, startTime);
    masterGain.gain.exponentialRampToValueAtTime(0.14, startTime + 0.18);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, endTime);
    masterGain.connect(audioContext.destination);

    const engineFilter = audioContext.createBiquadFilter();
    engineFilter.type = "lowpass";
    engineFilter.frequency.setValueAtTime(850, startTime);
    engineFilter.frequency.exponentialRampToValueAtTime(1800, startTime + 0.9);
    engineFilter.frequency.exponentialRampToValueAtTime(950, endTime);
    engineFilter.connect(masterGain);

    const engine = audioContext.createOscillator();
    engine.type = "sawtooth";
    engine.frequency.setValueAtTime(95, startTime);
    engine.frequency.exponentialRampToValueAtTime(310, startTime + 0.9);
    engine.frequency.exponentialRampToValueAtTime(165, endTime);
    engine.connect(engineFilter);

    const engineHarmonic = audioContext.createOscillator();
    const harmonicGain = audioContext.createGain();
    engineHarmonic.type = "triangle";
    engineHarmonic.frequency.setValueAtTime(190, startTime);
    engineHarmonic.frequency.exponentialRampToValueAtTime(620, startTime + 0.9);
    engineHarmonic.frequency.exponentialRampToValueAtTime(330, endTime);
    harmonicGain.gain.setValueAtTime(0.2, startTime);
    engineHarmonic.connect(harmonicGain);
    harmonicGain.connect(engineFilter);

    const noiseBuffer = audioContext.createBuffer(
      1,
      Math.ceil(audioContext.sampleRate * (FLYBY_SOUND_DURATION_MS / 1000)),
      audioContext.sampleRate,
    );
    const noiseData = noiseBuffer.getChannelData(0);
    for (let index = 0; index < noiseData.length; index += 1) {
      noiseData[index] = Math.random() * 2 - 1;
    }

    const wind = audioContext.createBufferSource();
    const windFilter = audioContext.createBiquadFilter();
    const windGain = audioContext.createGain();
    wind.buffer = noiseBuffer;
    windFilter.type = "lowpass";
    windFilter.frequency.setValueAtTime(900, startTime);
    windGain.gain.setValueAtTime(0.0001, startTime);
    windGain.gain.exponentialRampToValueAtTime(0.035, startTime + 0.35);
    windGain.gain.exponentialRampToValueAtTime(0.0001, endTime);
    wind.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(masterGain);

    const sources = [engine, engineHarmonic, wind];
    let activeSources = sources.length;
    sources.forEach((source) => {
      source.onended = () => {
        activeSources -= 1;
        if (activeSources === 0) {
          void audioContext.close().catch((error: unknown) => {
            console.error("Could not close intro audio context", error);
          });
        }
      };
      source.start(startTime);
      source.stop(endTime);
    });
  } catch (error) {
    await audioContext.close();
    throw error;
  }
}

export default function SiteIntro({ children }: { children: ReactNode }) {
  const [introComplete, setIntroComplete] = useState(false);
  const [animationStarted, setAnimationStarted] = useState(false);
  const soundAttempted = useRef(false);

  useEffect(() => {
    if (introComplete) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [introComplete]);

  useEffect(() => {
    if (introComplete) return;

    if (!soundAttempted.current) {
      soundAttempted.current = true;
      void playFlybySound().catch((error: unknown) => {
        console.error("Could not autoplay intro sound", error);
      });
    }

    const animationFrame = window.requestAnimationFrame(() => {
      setAnimationStarted(true);
    });
    const timer = window.setTimeout(
      () => setIntroComplete(true),
      INTRO_DURATION_MS,
    );

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.clearTimeout(timer);
    };
  }, [introComplete]);

  return (
    <>
      <div
        className={`site-experience-content${introComplete ? " is-visible" : ""}`}
        aria-hidden={!introComplete}
        inert={!introComplete}
      >
        {children}
      </div>

      {!introComplete && (
        <div
          className={`site-intro${animationStarted ? " is-animating" : ""}`}
          role="img"
          aria-label="A red supercar flying through a blue sky"
        >
          <div className="site-intro-sky" aria-hidden="true">
            <div className="intro-sun" />
            <div className="intro-cloud intro-cloud-one" />
            <div className="intro-cloud intro-cloud-two" />
            <div className="intro-cloud intro-cloud-three" />
            <div className="intro-cloud intro-cloud-four" />
            <svg className="intro-flying-car" viewBox="0 0 520 230">
              <defs>
                <linearGradient id="intro-car-body" x1="0" x2="1" y1="0" y2="1">
                  <stop offset="0" stopColor="#ffc2b8" />
                  <stop offset="0.28" stopColor="#ef4444" />
                  <stop offset="0.58" stopColor="#a5122a" />
                  <stop offset="0.82" stopColor="#dc2626" />
                  <stop offset="1" stopColor="#4c0519" />
                </linearGradient>
                <linearGradient id="intro-car-glass" x1="0" x2="0.8" y1="0" y2="1">
                  <stop offset="0" stopColor="#172554" />
                  <stop offset="0.55" stopColor="#3b5f82" />
                  <stop offset="1" stopColor="#c7e9f8" />
                </linearGradient>
                <linearGradient id="intro-car-trail" x1="0" x2="1">
                  <stop offset="0" stopColor="#fb923c" stopOpacity="0" />
                  <stop offset="1" stopColor="#fff7ed" stopOpacity="0.9" />
                </linearGradient>
                <radialGradient id="intro-car-rim">
                  <stop offset="0" stopColor="#f8fafc" />
                  <stop offset="0.45" stopColor="#94a3b8" />
                  <stop offset="0.48" stopColor="#263447" />
                  <stop offset="1" stopColor="#111827" />
                </radialGradient>
              </defs>
              <ellipse
                cx="278"
                cy="202"
                rx="192"
                ry="13"
                fill="#2563eb"
                opacity="0.16"
              />
              <path
                className="intro-car-trail"
                d="M8 165h112l38 12H34z"
                fill="url(#intro-car-trail)"
              />
              <circle cx="143" cy="177" r="31" fill="#111827" stroke="#dbe4ef" strokeWidth="4" />
              <circle cx="143" cy="177" r="20" fill="url(#intro-car-rim)" stroke="#dbe4ef" strokeWidth="2" />
              <circle cx="390" cy="177" r="31" fill="#111827" stroke="#dbe4ef" strokeWidth="4" />
              <circle cx="390" cy="177" r="20" fill="url(#intro-car-rim)" stroke="#dbe4ef" strokeWidth="2" />
              <path
                d="M65 166Q75 151 101 145L151 137Q179 132 205 110 226 88 258 85h37q28 1 48 22l35 28 68 8q25 5 34 22l5 13-60 2c-2-24-17-39-36-39s-35 15-37 39H180c-2-24-17-39-37-39s-35 15-38 39l-30-2Z"
                fill="url(#intro-car-body)"
                stroke="#f8fafc"
                strokeOpacity="0.9"
                strokeWidth="4"
              />
              <path
                d="m174 125 36-32q18-15 43-16h33q25 1 42 21l22 27Z"
                fill="url(#intro-car-glass)"
                stroke="#dbeafe"
                strokeWidth="2.5"
              />
              <path
                d="M285 127v43m-92-45h14m121 13h16m-50 24q14 4 27-1"
                fill="none"
                stroke="#dbeafe"
                strokeOpacity="0.72"
                strokeWidth="2"
              />
              <path
                d="M324 147h20m-111 0h18m76 15q13 4 25-1"
                fill="none"
                stroke="#f8fafc"
                strokeLinecap="round"
                strokeWidth="4"
              />
              <path
                d="M75 157 95 150"
                fill="none"
                stroke="#fb7185"
                strokeLinecap="round"
                strokeWidth="6"
              />
              <path
                d="M68 166h24m385 0h12m-5-7 15 4"
                fill="none"
                stroke="#fde68a"
                strokeLinecap="round"
                strokeWidth="5"
              />
            </svg>
          </div>
        </div>
      )}
    </>
  );
}
