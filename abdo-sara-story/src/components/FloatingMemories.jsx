import { useEffect, useRef, useState } from 'react';

const STORY_STREAM = [
  {
    type: 'love',
    text: 'إلى سارة، حبيبتي ❤️',
  },
  {
    type: 'polaroid-dual',
    caption: 'أحلى ثنائي في الكون ♥',
    tilt: -2.5,
  },
  {
    type: 'love',
    text: 'لا أعرف كيف أصف لكِ كم أنتِ جميلة في عيني، وكم أصبحتِ جزءًا من كل شيء جميل في حياتي ✨',
  },
  {
    type: 'polaroid-scene',
    img: '/assets/polaroid_bridge.jpg',
    alt: 'Abdo and Sara on the cherry blossom bridge',
    caption: 'أنتي ليا وأنا ليكي للأبد ♥',
    tilt: 2.5,
  },
  {
    type: 'joke',
    text: 'تحذير مهم: ممنوع تفلتين يدي في سيول... أخاف أضيع بدونك 😂❤️',
  },
  {
    type: 'polaroid-single',
    img: '/assets/photo_sara.jpg',
    alt: 'Sara',
    caption: 'أجمل ضحكة في حياتي 🩷✨',
    tilt: -2.5,
  },
  {
    type: 'love',
    text: 'لا أبحث عن مكان مثالي، ولا عن مدينة أجمل من غيرها... كل ما أتمناه هو أن أكون بجانبكِ أينما أخذتنا الحياة 🌙',
  },
  {
    type: 'polaroid-scene',
    img: '/assets/polaroid_coffee.jpg',
    alt: 'Abdo teasing Sara outside the coffee shop',
    caption: 'حتى وهي زعلانة قمر 😂❤️',
    tilt: 2.5,
  },
  {
    type: 'joke',
    text: 'حتى أضواء سيول كلها تغار من ابتسامتك، وبصراحة معاهم حق 😌✨',
  },
  {
    type: 'polaroid-single',
    img: '/assets/photo_abdo.jpg',
    alt: 'Abdo',
    caption: 'اللي دايمًا يختارك كل يوم 🎧❤️',
    tilt: -2.5,
  },
  {
    type: 'love',
    text: 'مثلما نمشي الآن يدًا بيد في هذه المدينة، أتمنى أن نمضي العمر كله معًا 💫',
  },
  {
    type: 'joke',
    text: 'رسميًا: قلبي مسروق، والمشتبه بها لابسة جاكيت وردي 🩷🚨',
  },
  {
    type: 'love',
    text: 'نتشارك تفاصيل أيامنا الصغيرة، وضحكاتنا، وأحلامنا، وحتى لحظات صمتنا 🤍',
  },
  {
    type: 'polaroid-dual',
    caption: 'يدًا بيد... إلى الأبد ♥',
    tilt: 2,
  },
  {
    type: 'love',
    text: 'أنتِ لستِ مجرد شخص أحبه، أنتِ الشخص الذي أتمنى أن أعيش معه كل الحكايات التي لم تُكتب بعد 📖❤️',
  },
  {
    type: 'joke',
    text: 'اتفاقنا الأبدي: أنا أشيل هموم الدنيا، وأنتِ بس تبتسمي لي 🤝❤️',
  },
  {
    type: 'love',
    text: 'وإذا كان لي أمنية واحدة، فهي أن تبقي يدي في يدكِ، وأن أختاركِ كل يوم، وفي كل حياة ♥',
  },
  {
    type: 'letter-invite',
    text: '💌 اضغطي هنا لقراءة رسالتي الكاملة لكِ يا سارة ❤️',
  },
  {
    type: 'love',
    text: 'أحبكِ يا سارة، أكثر مما تستطيع الكلمات أن تصف ❤️ — ABDELRAHMAN',
  },
];

// Scattered small pop-ups (bubbles + photo Polaroids) and big centered comic Polaroids
const SCATTER_ITEMS = STORY_STREAM.filter((i) => i.type !== 'polaroid-scene');
const CENTER_ITEMS = STORY_STREAM.filter((i) => i.type === 'polaroid-scene');

const SCATTER_SPAWN_MS = 4200;
const SCATTER_DURATION_MS = 8400;
const SCATTER_MAX = 3;
const CENTER_FIRST_MS = 14000;
const CENTER_EVERY_MS = 24000;
const CENTER_DURATION_MS = 7500;

// Pre-defined scatter spots around the edges, away from Abdo & Sara in the lower middle
const SCATTER_SPOTS = [
  { side: 'left', x: 3, y: 11 },
  { side: 'right', x: 3, y: 20 },
  { side: 'left', x: 8, y: 30 },
  { side: 'right', x: 2, y: 34 },
  { side: 'left', x: 2, y: 20 },
  { side: 'right', x: 9, y: 11 },
  { side: 'left', x: 10, y: 36 },
  { side: 'right', x: 7, y: 27 },
];

export default function FloatingMemories({ started, isPaused, hideForLetter, onOpenLetter }) {
  const [items, setItems] = useState([]);

  const stateRef = useRef(null);
  const resetState = () => {
    stateRef.current = {
      items: [],
      uid: 0,
      scatterIdx: 0,
      centerIdx: 0,
      spotIdx: 0,
      sinceScatter: SCATTER_SPAWN_MS - 1200,
      sinceCenter: CENTER_EVERY_MS - CENTER_FIRST_MS,
    };
  };
  if (!stateRef.current) resetState();

  useEffect(() => {
    if (!started) {
      resetState();
      setItems([]);
    }
  }, [started]);

  // Pause-aware ticker: everything freezes while paused or while the letter is open
  useEffect(() => {
    if (!started || isPaused || hideForLetter) return;

    let last = performance.now();
    const tick = setInterval(() => {
      const now = performance.now();
      const dt = now - last;
      last = now;
      const s = stateRef.current;

      s.items.forEach((it) => (it.age += dt));
      s.items = s.items.filter((it) => it.age < it.duration);
      const centerActive = s.items.some((it) => it.centered);

      s.sinceCenter += dt;
      const centerDue = s.sinceCenter >= CENTER_EVERY_MS && CENTER_ITEMS.length > 0;
      const scatterActive = s.items.some((it) => !it.centered);
      // Wait for the scattered pop-ups to clear so the big comic Polaroid has the stage alone
      if (!centerActive && centerDue && !scatterActive) {
        const item = CENTER_ITEMS[s.centerIdx % CENTER_ITEMS.length];
        s.centerIdx += 1;
        s.sinceCenter = 0;
        s.items.push({
          ...item,
          id: ++s.uid,
          centered: true,
          age: 0,
          duration: CENTER_DURATION_MS,
        });
      }

      s.sinceScatter += dt;
      const scatterCount = s.items.filter((it) => !it.centered).length;
      const nowCentered = s.items.some((it) => it.centered);
      if (!nowCentered && !centerDue && s.sinceScatter >= SCATTER_SPAWN_MS && scatterCount < SCATTER_MAX) {
        const item = SCATTER_ITEMS[s.scatterIdx % SCATTER_ITEMS.length];
        const spot = SCATTER_SPOTS[s.spotIdx % SCATTER_SPOTS.length];
        s.scatterIdx += 1;
        s.spotIdx += 1;
        s.sinceScatter = 0;
        s.items.push({
          ...item,
          id: ++s.uid,
          centered: false,
          spot,
          age: 0,
          duration: SCATTER_DURATION_MS,
        });
      }

      setItems([...s.items]);
    }, 100);

    return () => clearInterval(tick);
  }, [started, isPaused, hideForLetter]);

  if (!started || hideForLetter || items.length === 0) return null;

  const pauseClass = isPaused ? 'mem-paused' : '';

  const renderItem = (item) => {
    const placeClass = item.centered ? 'memory-centered' : 'memory-scattered';
    const style = { '--tilt': `${item.tilt || 0}deg` };
    if (!item.centered) {
      style.top = `${item.spot.y}%`;
      style[item.spot.side] = `${item.spot.x}%`;
    }
    const base = `memory-item ${placeClass} ${pauseClass}`;

    if (item.type === 'polaroid-single' || item.type === 'polaroid-scene') {
      return (
        <div
          key={item.id}
          className={`${base} polaroid-bubble ${item.type === 'polaroid-scene' ? 'polaroid-scene' : ''}`}
          style={style}
        >
          <span className="polaroid-tape" aria-hidden="true" />
          <div className="polaroid-photo-wrap">
            <img src={item.img} alt={item.alt} className="polaroid-photo" />
          </div>
          <p className="polaroid-caption" dir="rtl" lang="ar">
            {item.caption}
          </p>
        </div>
      );
    }

    if (item.type === 'polaroid-dual') {
      return (
        <div key={item.id} className={`${base} polaroid-bubble polaroid-dual`} style={style}>
          <span className="polaroid-tape" aria-hidden="true" />
          <div className="polaroid-dual-grid">
            <div className="polaroid-photo-wrap">
              <img src="/assets/photo_abdo.jpg" alt="Abdo" className="polaroid-photo" />
            </div>
            <span className="polaroid-dual-heart" aria-hidden="true">♥</span>
            <div className="polaroid-photo-wrap">
              <img src="/assets/photo_sara.jpg" alt="Sara" className="polaroid-photo" />
            </div>
          </div>
          <p className="polaroid-caption" dir="rtl" lang="ar">
            {item.caption}
          </p>
        </div>
      );
    }

    if (item.type === 'letter-invite') {
      return (
        <button
          key={item.id}
          type="button"
          className={`${base} pixel-speech-bubble bubble-invite`}
          style={style}
          onClick={(e) => {
            e.stopPropagation();
            onOpenLetter?.();
          }}
          dir="rtl"
          lang="ar"
        >
          <span className="bubble-text">{item.text}</span>
        </button>
      );
    }

    return (
      <div
        key={item.id}
        className={`${base} pixel-speech-bubble ${item.type === 'joke' ? 'bubble-joke' : 'bubble-love'}`}
        style={style}
        dir="rtl"
        lang="ar"
      >
        <span className="bubble-tag" aria-hidden="true">
          {item.type === 'joke' ? '✦' : '♥'}
        </span>
        <span className="bubble-text">{item.text}</span>
      </div>
    );
  };

  return (
    <div className="floating-memories-layer" aria-live="polite">
      {items.map(renderItem)}
    </div>
  );
}
