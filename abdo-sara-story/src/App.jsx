import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import SeoulCityScene from './components/SeoulCityScene';
import FloatingMemories from './components/FloatingMemories';
import LoveLetterModal from './components/LoveLetterModal';

const NORMAL_VOLUME = 0.42;
const LETTER_VOLUME = 0.14;

function PixelLetterIcon() {
  return (
    <svg
      width="22"
      height="16"
      viewBox="0 0 22 16"
      fill="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Envelope outer border */}
      <rect x="1" y="1" width="20" height="14" fill="#6b3d28" />
      {/* Cream parchment body */}
      <rect x="2" y="2" width="18" height="12" fill="#fdf1dc" />
      {/* Flap shadow lines */}
      <rect x="3" y="3" width="2" height="2" fill="#cfa274" />
      <rect x="5" y="5" width="2" height="2" fill="#cfa274" />
      <rect x="7" y="7" width="2" height="2" fill="#cfa274" />
      <rect x="17" y="3" width="2" height="2" fill="#cfa274" />
      <rect x="15" y="5" width="2" height="2" fill="#cfa274" />
      <rect x="13" y="7" width="2" height="2" fill="#cfa274" />
      {/* Red pixel heart wax seal */}
      <rect x="9" y="6" width="1" height="2" fill="#e63956" />
      <rect x="12" y="6" width="1" height="2" fill="#e63956" />
      <rect x="10" y="7" width="2" height="3" fill="#e63956" />
      <rect x="9" y="8" width="4" height="1" fill="#e63956" />
      <rect x="10" y="10" width="2" height="1" fill="#e63956" />
      <rect x="10" y="7" width="1" height="1" fill="#ffb3c6" />
    </svg>
  );
}

function PixelPauseIcon({ isPaused }) {
  if (isPaused) {
    return (
      <svg
        width="14"
        height="16"
        viewBox="0 0 14 16"
        fill="none"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="2" height="12" fill="#ffd9ec" />
        <rect x="4" y="3" width="2" height="10" fill="#ffd9ec" />
        <rect x="6" y="4" width="2" height="8" fill="#ff7cc2" />
        <rect x="8" y="5" width="2" height="6" fill="#ff7cc2" />
        <rect x="10" y="6" width="2" height="4" fill="#ff4fa3" />
      </svg>
    );
  }
  return (
    <svg
      width="14"
      height="16"
      viewBox="0 0 14 16"
      fill="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="4" height="12" fill="#ffd9ec" />
      <rect x="8" y="2" width="4" height="12" fill="#ffd9ec" />
      <rect x="3" y="3" width="2" height="10" fill="#ff7cc2" />
      <rect x="9" y="3" width="2" height="10" fill="#ff7cc2" />
    </svg>
  );
}

export default function App() {
  const [started, setStarted] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [letterOpen, setLetterOpen] = useState(false);
  const [musicOn, setMusicOn] = useState(false);

  const audioRef = useRef(null);
  const musicMutedByUserRef = useRef(false);
  const volumeTweenRef = useRef(null);

  const tweenVolume = useCallback((targetVol, duration = 0.9) => {
    const audio = audioRef.current;
    if (!audio) return;
    volumeTweenRef.current?.kill();
    volumeTweenRef.current = gsap.to(audio, {
      volume: targetVol,
      duration,
      ease: 'power2.out',
    });
  }, []);

  useEffect(() => {
    const audio = new Audio('/assets/cropped_from_2m03s.mp3');
    audio.loop = false;
    audio.preload = 'auto';
    audio.volume = 0;
    audioRef.current = audio;

    // When the song finishes, stop everything and return cleanly to the "طريقنا" button
    const handleSongEnded = () => {
      volumeTweenRef.current?.kill();
      audio.currentTime = 0;
      setMusicOn(false);
      setLetterOpen(false);
      setUserPaused(false);
      setStarted(false);
    };

    audio.addEventListener('ended', handleSongEnded);

    return () => {
      audio.removeEventListener('ended', handleSongEnded);
      volumeTweenRef.current?.kill();
      audio.pause();
      audio.src = '';
    };
  }, []);

  // Everything begins when "طريقنا" is clicked
  const handleStartJourney = useCallback(() => {
    setUserPaused(false);
    setLetterOpen(false);
    setStarted(true);
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    if (musicMutedByUserRef.current) return;
    audio.volume = 0;
    audio
      .play()
      .then(() => {
        setMusicOn(true);
        tweenVolume(NORMAL_VOLUME, 1.3);
      })
      .catch(() => {});
  }, [tweenVolume]);

  // Smooth volume ducking when love letter opens/closes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || audio.paused) return;
    tweenVolume(letterOpen ? LETTER_VOLUME : NORMAL_VOLUME, 0.95);
  }, [letterOpen, tweenVolume]);

  // Pause / Resume journey so Sara can pause and read any bubble or Polaroid
  const handleTogglePause = (e) => {
    e.stopPropagation();
    const audio = audioRef.current;
    setUserPaused((prev) => {
      const nextPaused = !prev;
      if (audio) {
        if (nextPaused && !audio.paused) {
          volumeTweenRef.current?.kill();
          audio.pause();
        } else if (!nextPaused && !musicMutedByUserRef.current && started) {
          audio
            .play()
            .then(() => {
              setMusicOn(true);
              tweenVolume(letterOpen ? LETTER_VOLUME : NORMAL_VOLUME, 0.6);
            })
            .catch(() => {});
        }
      }
      return nextPaused;
    });
  };

  const handleToggleMusic = (e) => {
    e.stopPropagation();
    const audio = audioRef.current;
    if (!audio) return;

    if (musicOn && !audio.paused) {
      musicMutedByUserRef.current = true;
      setMusicOn(false);
      volumeTweenRef.current?.kill();
      volumeTweenRef.current = gsap.to(audio, {
        volume: 0,
        duration: 0.45,
        ease: 'power2.out',
        onComplete: () => audio.pause(),
      });
    } else {
      musicMutedByUserRef.current = false;
      if (userPaused) {
        setMusicOn(true);
        return;
      }
      audio.volume = 0;
      audio
        .play()
        .then(() => {
          setMusicOn(true);
          tweenVolume(letterOpen ? LETTER_VOLUME : NORMAL_VOLUME, 0.85);
        })
        .catch(() => {});
    }
  };

  const handleOpenLetter = useCallback(() => {
    setLetterOpen(true);
  }, []);

  const handleCloseLetter = useCallback(() => {
    setLetterOpen(false);
  }, []);

  const scenePaused = !started || userPaused || letterOpen;

  return (
    <main className="scene-wrapper">
      <SeoulCityScene isPaused={scenePaused} dimmed={letterOpen} />

      <FloatingMemories
        started={started}
        isPaused={userPaused}
        hideForLetter={letterOpen}
        onOpenLetter={handleOpenLetter}
      />

      <div className="cinematic-vignette" aria-hidden="true" />

      <div className="story-badge">
        <span>ABDO</span>
        <span className="pixel-heart-dot">♥</span>
        <span>SARA</span>
      </div>

      <div className="top-controls">
        {started && !letterOpen && (
          <>
            <button
              type="button"
              className={`pixel-btn pixel-icon-btn ${userPaused ? 'is-active' : ''}`}
              onClick={handleTogglePause}
              aria-label={userPaused ? 'Resume walk' : 'Pause to read'}
              title={userPaused ? 'Resume walk' : 'Pause to read'}
            >
              <PixelPauseIcon isPaused={userPaused} />
            </button>

            <button
              type="button"
              className="pixel-btn pixel-icon-btn"
              onClick={handleOpenLetter}
              aria-label="Open love letter"
              title="Open love letter"
            >
              <PixelLetterIcon />
            </button>
          </>
        )}

        {started && (
          <button
            type="button"
            className="pixel-btn"
            onClick={handleToggleMusic}
            aria-label={musicOn ? 'Mute music' : 'Play music'}
            title={musicOn ? 'Music ON' : 'Music OFF'}
          >
            <span className={`music-bars ${musicOn && !userPaused ? '' : 'muted'}`} aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <span>{musicOn ? 'ON' : 'OFF'}</span>
          </button>
        )}
      </div>

      {/* Opening "طريقنا" button before the journey begins (and returns once the song ends) */}
      {!started && (
        <div className="start-gate">
          <button
            type="button"
            className="start-journey-btn"
            onClick={handleStartJourney}
            dir="rtl"
            lang="ar"
          >
            <span className="start-btn-heart" aria-hidden="true">♥</span>
            <span className="start-btn-label">طريقنا</span>
            <span className="start-btn-heart" aria-hidden="true">♥</span>
          </button>
        </div>
      )}

      <LoveLetterModal isOpen={letterOpen} onClose={handleCloseLetter} />
    </main>
  );
}
