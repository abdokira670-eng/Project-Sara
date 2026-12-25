import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';

const AMBIENT_ITEMS = Array.from({ length: 22 }, (_, i) => ({
  id: i,
  type: i % 3 === 0 ? 'heart' : i % 3 === 1 ? 'star' : 'petal',
  left: `${4 + ((i * 17) % 92)}%`,
  dur: `${6 + (i % 5) * 1.4}s`,
  delay: `${(i % 7) * 0.65}s`,
  drift: `${(i % 2 === 0 ? 1 : -1) * (18 + (i % 4) * 14)}px`,
  size: i % 3 === 0 ? 14 + (i % 3) * 4 : 10 + (i % 3) * 3,
}));

export default function LoveLetterModal({ isOpen, onClose }) {
  const [phase, setPhase] = useState('envelope'); // 'envelope' | 'letter'
  const overlayRef = useRef(null);
  const envelopeRef = useRef(null);
  const flapRef = useRef(null);
  const sealRef = useRef(null);
  const parchmentRef = useRef(null);
  const closingRef = useRef(false);

  const particles = useMemo(() => AMBIENT_ITEMS, []);

  useEffect(() => {
    if (!isOpen) return;
    closingRef.current = false;
    setPhase('envelope');

    const ctx = gsap.context(() => {
      gsap.fromTo(
        overlayRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.65, ease: 'power2.out' }
      );

      const tl = gsap.timeline();
      tl.fromTo(
        envelopeRef.current,
        { scale: 0.65, y: 30, opacity: 0 },
        { scale: 1, y: 0, opacity: 1, duration: 0.5, ease: 'back.out(1.6)' }
      )
        .to(sealRef.current, {
          scale: 1.22,
          duration: 0.2,
          yoyo: true,
          repeat: 1,
          ease: 'power1.inOut',
        })
        .to(sealRef.current, { opacity: 0, scale: 0.4, duration: 0.18 })
        .to(
          flapRef.current,
          { rotateX: -175, duration: 0.5, ease: 'power2.inOut' },
          '-=0.12'
        )
        .to(envelopeRef.current, {
          y: 22,
          scale: 0.92,
          opacity: 0,
          duration: 0.35,
          ease: 'power2.in',
          onComplete: () => setPhase('letter'),
        });
    }, overlayRef);

    return () => ctx.revert();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || phase !== 'letter' || !parchmentRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        parchmentRef.current,
        { opacity: 0, scaleY: 0.28, scaleX: 0.92, y: 26 },
        {
          opacity: 1,
          scaleY: 1,
          scaleX: 1,
          y: 0,
          duration: 0.78,
          ease: 'power3.out',
        }
      );
    }, parchmentRef);
    return () => ctx.revert();
  }, [isOpen, phase]);

  const handleClose = () => {
    if (closingRef.current) return;
    closingRef.current = true;
    const target = phase === 'letter' ? parchmentRef.current : envelopeRef.current;
    const tl = gsap.timeline({
      onComplete: () => {
        onClose?.();
      },
    });
    if (target) {
      tl.to(target, {
        opacity: 0,
        scale: 0.9,
        y: 18,
        duration: 0.4,
        ease: 'power2.in',
      });
    }
    tl.to(overlayRef.current, { opacity: 0, duration: 0.35, ease: 'power2.out' }, '-=0.15');
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, phase]);

  if (!isOpen) return null;

  return (
    <div
      ref={overlayRef}
      className="letter-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Love letter from Abdo to Sara"
      onClick={(e) => {
        if (e.target === overlayRef.current && phase === 'letter') {
          handleClose();
        }
      }}
    >
      {/* Floating pixel hearts, stars & cherry blossom petals */}
      <div className="letter-ambient" aria-hidden="true">
        {particles.map((p) =>
          p.type === 'petal' ? (
            <span
              key={p.id}
              className="ambient-petal"
              style={{
                left: p.left,
                '--dur': p.dur,
                '--delay': p.delay,
                '--drift': p.drift,
              }}
            />
          ) : (
            <span
              key={p.id}
              className="ambient-particle"
              style={{
                left: p.left,
                fontSize: `${p.size}px`,
                color: p.type === 'heart' ? '#ff5c93' : '#ffe28a',
                textShadow:
                  p.type === 'heart'
                    ? '0 0 10px rgba(255, 79, 163, 0.85)'
                    : '0 0 10px rgba(255, 226, 138, 0.9)',
                '--dur': p.dur,
                '--delay': p.delay,
                '--drift': p.drift,
              }}
            >
              {p.type === 'heart' ? '♥' : '✦'}
            </span>
          )
        )}
      </div>

      {phase === 'envelope' ? (
        <div ref={envelopeRef} className="envelope-stage">
          <div className="pixel-envelope">
            <div ref={flapRef} className="envelope-flap" />
            <div className="envelope-pocket" />
            <div ref={sealRef} className="envelope-seal">
              ♥
            </div>
          </div>
          <p className="envelope-caption">A letter for Sara ♥</p>
        </div>
      ) : (
        <article ref={parchmentRef} className="parchment-card">
          <span className="corner-heart tl" aria-hidden="true">♥</span>
          <span className="corner-heart tr" aria-hidden="true">♥</span>
          <span className="corner-heart bl" aria-hidden="true">♥</span>
          <span className="corner-heart br" aria-hidden="true">♥</span>

          <button
            type="button"
            className="letter-close-btn"
            onClick={handleClose}
            aria-label="Close letter"
            title="Close letter"
          >
            ✕
          </button>

          <div className="letter-header-divider" aria-hidden="true">
            <span>✦ ♥ ✦</span>
          </div>

          <div className="letter-scroll-body" dir="rtl" lang="ar">
            <h1 className="letter-greeting">إلى سارة، حبيبتي ❤️</h1>

            <p className="letter-paragraph">
              لا أعرف كيف أصف لكِ كم أنتِ جميلة في عيني، وكم أصبحتِ جزءًا من كل شيء جميل في حياتي.
            </p>

            <p className="letter-paragraph">
              أريد أن أخبركِ أنني لا أبحث عن مكان مثالي، ولا عن مدينة أجمل من غيرها، لأن كل ما أتمناه هو أن أكون بجانبكِ أينما أخذتنا الحياة.
            </p>

            <p className="letter-paragraph">
              مثلما نمشي الآن يدًا بيد في هذه المدينة، أتمنى أن نمضي العمر كله معًا، نتشارك تفاصيل أيامنا الصغيرة، وضحكاتنا، وأحلامنا، وحتى لحظات صمتنا.
            </p>

            <p className="letter-paragraph">
              أنتِ لستِ مجرد شخص أحبه، أنتِ الشخص الذي أتمنى أن أعيش معه كل الحكايات التي لم تُكتب بعد.
            </p>

            <p className="letter-paragraph">
              وإذا كان لي أمنية واحدة، فهي أن تبقي يدي في يدكِ، وأن أختاركِ كل يوم، وفي كل حياة.
            </p>

            <p className="letter-paragraph">
              أحبكِ يا سارة، أكثر مما تستطيع الكلمات أن تصف.
            </p>

            <div className="letter-signature">
              إلى الأبد،
              <span className="letter-signature-name">❤️ABDELRAHMAN</span>
            </div>
          </div>

          <div className="letter-footer-hint">✦ Tap ✕ to continue our walk ✦</div>
        </article>
      )}
    </div>
  );
}
