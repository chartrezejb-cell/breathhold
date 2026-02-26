import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

// ─────────────────────────────────────────────
// NOTE: Add this to tailwind.config.js:
//
// theme: {
//   extend: {
//     colors: {
//       abyss:  '#080C10',
//       salt:   '#EDE9E0',
//       depth:  '#1A2530',
//       tide:   '#4A8FA8',
//       breath: '#C8B89A',  // FIX: was #C8B8B89A (8-digit invalid)
//     }
//   }
// }
// ─────────────────────────────────────────────

const App = () => {
  const [scrolled, setScrolled]       = useState(false);
  const [submitted, setSubmitted]     = useState(false);
  const [firstName, setFirstName]     = useState('');   // FIX: separate state
  const [email, setEmail]             = useState('');   // FIX: separate state

  const heroRef      = useRef(null);
  const ctaButtonRef = useRef(null);
  const appRef       = useRef(null);   // FIX: scope ref for gsap.context()

  // ── Noise overlay + CSS variables ──────────────────────────────
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      :root {
        --abyss:  #080C10;
        --salt:   #EDE9E0;
        --depth:  #1A2530;
        --tide:   #4A8FA8;
        --breath: #C8B89A;
      }
      body::before {
        content: "";
        position: fixed;
        top: 0; left: 0; width: 100%; height: 100%;
        background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E");
        pointer-events: none;
        z-index: 9998;
      }
      @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;1,300&family=DM+Sans:wght@400;500;700&family=DM+Mono&display=swap');
      .font-serif { font-family: 'Cormorant Garamond', serif; }
      .font-sans  { font-family: 'DM Sans', sans-serif; }
      .font-mono  { font-family: 'DM Mono', monospace; }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  // ── Scroll → navbar ────────────────────────────────────────────
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // ── Magnetic CTA button ────────────────────────────────────────
  useEffect(() => {
    const btn = ctaButtonRef.current;
    if (!btn) return;

    const onMove = (e) => {
      const r  = btn.getBoundingClientRect();
      const dx = Math.min(Math.max((e.clientX - (r.left + r.width  / 2)) / 10, -8), 8);
      const dy = Math.min(Math.max((e.clientY - (r.top  + r.height / 2)) / 10, -8), 8);
      gsap.to(btn, { x: dx, y: dy, duration: 0.2, ease: 'power2.out' });
    };
    const onLeave = () => gsap.to(btn, { x: 0, y: 0, duration: 0.3, ease: 'power2.out' });

    btn.addEventListener('mousemove', onMove);
    btn.addEventListener('mouseleave', onLeave);
    return () => {
      btn.removeEventListener('mousemove', onMove);
      btn.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  // ── Hero GSAP animations ───────────────────────────────────────
  useEffect(() => {
    // FIX: pass appRef.current as scope so ctx.revert() actually cleans up
    const ctx = gsap.context(() => {
      // Staggered hero text fade-up
      gsap.from('[data-hero-line]', {
        y: 40,
        opacity: 0,
        duration: 1.1,
        stagger: 0.15,
        ease: 'power3.out',
        delay: 0.3,
      });

      // Depth indicator scrolls downward
      gsap.to('[data-depth]', {
        y: 300,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: '+=100%',
          scrub: true,
        },
      });
    }, appRef);

    return () => ctx.revert();
  }, []);

  // ── Count-up stats ─────────────────────────────────────────────
  useEffect(() => {
    const ctx = gsap.context(() => {
      const stats = [
        { id: 'stat-312',  target: 312,  suffix: '+' },
        { id: 'stat-40',   target: 40,   suffix: 'm'  },
        { id: 'stat-3',    target: 3,    suffix: ''   },
        { id: 'stat-2009', target: 2009, suffix: ''   },
      ];

      ScrollTrigger.create({
        trigger: '#stats-section',
        start: 'top bottom-=150px',
        once: true,  // only fires once
        onEnter: () => {
          stats.forEach(({ id, target, suffix }) => {
            const el = document.getElementById(id);
            if (!el) return;

            // FIX: use a plain object counter with gsap.to() — no ticker.frame()
            const counter = { value: 0 };
            gsap.to(counter, {
              value: target,
              duration: 1.8,
              ease: 'power3.out',
              onUpdate() {
                el.textContent = Math.floor(counter.value) + suffix;
              },
              onComplete() {
                el.textContent = target + suffix;
              },
            });
          });
        },
      });
    }, appRef);

    return () => ctx.revert();
  }, []);

  // ── Philosophy parallax ────────────────────────────────────────
  useEffect(() => {
    const ctx = gsap.context(() => {
      const texture = document.getElementById('philosophy-texture');
      if (!texture) return;

      gsap.to(texture, {
        backgroundPositionY: '30%',
        ease: 'none',
        scrollTrigger: {
          trigger: '#philosophy-section',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, appRef);

    return () => ctx.revert();
  }, []);

  // ── Course card hover ──────────────────────────────────────────
  useEffect(() => {
    const ctx = gsap.context(() => {
      document.querySelectorAll('.course-card').forEach((card) => {
        card.addEventListener('mouseenter', () => {
          gsap.to(card, { y: -6, duration: 0.4, ease: 'power2.out' });
          gsap.to(card, {
            boxShadow: '0 0 0 1px #4A8FA8',
            duration: 0.4,
            ease: 'power2.out',
          });
        });
        card.addEventListener('mouseleave', () => {
          gsap.to(card, { y: 0, duration: 0.4, ease: 'power2.out' });
          gsap.to(card, {
            boxShadow: '0 0 0 0px #4A8FA8',
            duration: 0.4,
            ease: 'power2.out',
          });
        });
      });
    }, appRef);

    return () => ctx.revert();
  }, []);

  // ── Font refresh ───────────────────────────────────────────────
  useEffect(() => {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }, []);

  // ── Waitlist submit ────────────────────────────────────────────
  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div ref={appRef} className="bg-[#080C10] text-[#EDE9E0] min-h-screen overflow-x-hidden">

      {/* ── NAVBAR ─────────────────────────────────────────────── */}
      <nav className={`fixed top-0 w-full z-[100] transition-all duration-[600ms] ease-in-out px-6 py-4 flex justify-between items-center ${
        scrolled
          ? 'bg-[#080C10]/85 backdrop-blur-xl border-b border-white/[0.08]'
          : ''
      }`}>
        <a href="#" className="font-serif tracking-[0.4em] text-[#EDE9E0] hover:text-[#4A8FA8] transition-colors duration-300">
          BREATH HOLD
        </a>
        <a
          href="#waitlist"
          className="bg-[#4A8FA8] text-[#080C10] px-5 py-2 rounded-full text-sm font-sans tracking-wider hover:brightness-110 hover:scale-[1.04] transition-all duration-[400ms]"
        >
          JOIN WAITLIST
        </a>
      </nav>

      {/* ── HERO ───────────────────────────────────────────────── */}
      <section
        ref={heroRef}
        id="hero"
        className="relative h-[100dvh] flex items-end pb-16 overflow-hidden"
      >
        <img
          src="https://images.unsplash.com/photo-1559825481-12a05cc00344?auto=format&fit=crop&w=2070&q=80"
          alt="Underwater abyss"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,#080C10_80%)]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080C10] via-transparent to-[#080C10]/40" />

        {/* Depth indicator */}
        <div
          data-depth
          className="fixed right-6 top-0 bottom-0 z-20 hidden md:flex flex-col justify-between py-8 pointer-events-none"
        >
          {['0m', '10m', '20m', '30m+'].map((d) => (
            <span key={d} className="font-mono text-[#EDE9E0]/30 text-[0.6rem] tracking-[0.3em] flex items-center gap-2">
              {d}<span className="block w-px h-[6px] bg-[#EDE9E0]/20" />
            </span>
          ))}
        </div>

        <div className="relative z-10 px-6 md:px-16 max-w-5xl">
          <p data-hero-line className="font-mono text-[#4A8FA8] tracking-[0.4em] text-xs mb-6">
            MARTINIQUE.
          </p>
          <h1 data-hero-line className="font-serif text-[11vw] font-light leading-none text-[#EDE9E0]">
            Go
          </h1>
          <p data-hero-line className="font-serif italic text-[11vw] font-light leading-none text-[#EDE9E0] mb-8">
            deeper.
          </p>
          <p data-hero-line className="font-sans text-base max-w-[380px] text-[#C8B89A] leading-[1.7] mb-10">
            Freediving courses for beginners to advanced. Learn to hold your breath, silence your mind, and descend with intention.
          </p>
          <button
            ref={ctaButtonRef}
            onClick={() => document.getElementById('waitlist')?.scrollIntoView({ behavior: 'smooth' })}
            data-hero-line
            className="inline-flex items-center gap-2 bg-[#4A8FA8] text-[#080C10] px-8 py-4 rounded-full font-sans tracking-wider hover:brightness-110 transition-all duration-[400ms]"
          >
            JOIN THE WAITLIST <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* ── STATS ──────────────────────────────────────────────── */}
      <section id="stats-section" className="bg-[#080C10] py-24 px-6 md:px-16">
        <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-white/10">
          {[
            { id: 'stat-312',  label: 'Students certified',  suffix: '+' },
            { id: 'stat-40',   label: 'Maximum depth reached', suffix: 'm' },
            { id: 'stat-3',    label: 'Course levels',         suffix: ''  },
            { id: 'stat-2009', label: 'Est. Martinique',        suffix: ''  },
          ].map(({ id, label }) => (
            <div key={id} className="px-8 py-6 first:pl-0">
              <p
                id={id}
                className="font-serif italic text-[4rem] leading-none text-[#4A8FA8] mb-2"
              >
                —
              </p>
              <p className="font-mono text-[0.65rem] text-[#EDE9E0]/50 tracking-[0.2em] uppercase">
                {label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── COURSES ────────────────────────────────────────────── */}
      <section id="courses" className="bg-[#1A2530] py-24 px-6 md:px-16">
        <div className="flex items-center gap-8 mb-16">
          <h2 className="font-serif text-[5vw] font-light whitespace-nowrap">The Courses</h2>
          <span className="block w-full h-px bg-white/10" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1.2fr_1fr_1fr] gap-6">
          {[
            { title: 'Freediver I',   depth: '–10m',  duration: '2 days', price: '€290', desc: 'Your first breath-hold. Pool sessions, equalization, and open water descent.' },
            { title: 'Freediver II',  depth: '–20m',  duration: '3 days', price: '€390', desc: 'Refine technique, extend depth, learn rescue and safety protocols.' },
            { title: 'Freediver III', depth: '–40m+', duration: '4 days', price: '€590', desc: 'Advanced depth work. Dive with performance freedivers. No ceiling.' },
          ].map((course, i) => (
            <div
              key={i}
              className="course-card bg-[#080C10] rounded-2xl overflow-hidden relative p-8 min-h-[280px] flex flex-col justify-between"
              // FIX: box-shadow used for border to avoid layout shift (no border-tide class needed)
            >
              <div>
                <div className="flex justify-between items-start mb-6">
                  <h3 className="font-sans font-bold text-[#EDE9E0] text-lg">{course.title}</h3>
                  <span className="font-mono text-[#4A8FA8] text-sm">{course.depth}</span>
                </div>
                <p className="font-mono text-[0.65rem] text-[#EDE9E0]/60 mb-6 tracking-wider">
                  {course.duration} · {course.price}
                </p>
                <p className="font-serif italic text-[#C8B89A] leading-relaxed text-base">
                  "{course.desc}"
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── PHILOSOPHY ─────────────────────────────────────────── */}
      <section id="philosophy-section" className="bg-[#1A2530] py-32 px-6 md:px-16 relative overflow-hidden">
        <div
          id="philosophy-texture"
          className="absolute inset-0 opacity-[0.15]"
          style={{
            backgroundImage: 'url("https://images.unsplash.com/photo-1583212292454-1fe6229603b7?auto=format&fit=crop&w=1950&q=80")',
            backgroundSize: 'cover',
            backgroundPositionY: '0%',
          }}
        />
        <div className="relative z-10 max-w-4xl">
          <h2 className="font-serif text-[4.5vw] font-light leading-[1.05] mb-10">
            The ocean does not forgive<br />the unprepared.
          </h2>
          <p className="font-sans text-base text-[#EDE9E0]/50 max-w-[480px] mb-20 leading-[1.7]">
            Every course at Breath Hold is built on one principle: safety first, depth second.
            We teach you to read your body before you read the depth gauge.
          </p>

          <div className="flex flex-col gap-0">
            {[
              { n: '01', title: 'Equalization', desc: 'The gate to depth.'    },
              { n: '02', title: 'Relaxation',   desc: 'The source of time.'   },
              { n: '03', title: 'Safety',        desc: 'Non-negotiable.'       },
            ].map(({ n, title, desc }, i) => (
              <div key={i} className="flex items-start gap-8 py-8 border-b border-white/10 last:border-0">
                <span className="font-mono text-[#4A8FA8] text-sm w-8 shrink-0">{n}</span>
                <div>
                  <p className="font-sans font-bold text-[#EDE9E0] mb-1">{title}</p>
                  <p className="font-serif italic text-[#C8B89A]">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── WAITLIST ───────────────────────────────────────────── */}
      <section id="waitlist" className="bg-[#080C10] py-32 px-6 flex flex-col items-center text-center">
        <h2 className="font-serif italic text-[6vw] leading-none mb-6">Limited spots.</h2>
        <p className="font-sans text-base text-[#C8B89A]/70 max-w-[400px] mb-12 leading-[1.7]">
          Next session: March 2026. 12 spots available.<br />Reserve yours before they're gone.
        </p>

        {submitted ? (
          <p className="font-mono text-[#4A8FA8] text-lg tracking-wider">
            ✦ You're on the list.
          </p>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-xl flex flex-col md:flex-row gap-4"
          >
            <input
              type="text"
              placeholder="First name"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}  // FIX: own state
              className="flex-1 bg-transparent border-b border-[#EDE9E0]/20 px-2 py-3 font-mono text-[#EDE9E0] text-sm focus:outline-none focus:border-[#4A8FA8] transition-colors placeholder:text-[#EDE9E0]/30"
            />
            <input
              type="email"
              placeholder="Email address"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}       // FIX: own state
              className="flex-1 bg-transparent border-b border-[#EDE9E0]/20 px-2 py-3 font-mono text-[#EDE9E0] text-sm focus:outline-none focus:border-[#4A8FA8] transition-colors placeholder:text-[#EDE9E0]/30"
            />
            <button
              type="submit"
              className="shrink-0 bg-[#4A8FA8] text-[#080C10] px-6 py-3 rounded-full font-sans text-sm tracking-wider hover:brightness-110 hover:scale-[1.04] transition-all duration-[400ms]"
            >
              RESERVE MY SPOT
            </button>
          </form>
        )}

        <p className="font-mono text-[#EDE9E0]/20 text-xs tracking-[0.3em] mt-16">
          NEXT SESSION · MARCH 2026
        </p>
      </section>

      {/* ── FOOTER ─────────────────────────────────────────────── */}
      <footer className="bg-[#080C10] rounded-t-[3rem] border-t border-white/5 px-6 md:px-16 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 items-start mb-12">
          <div>
            <p className="font-serif tracking-[0.4em] text-[#EDE9E0] mb-1">BREATH HOLD</p>
            <p className="font-mono text-xs text-[#C8B89A]/60">Martinique, FWI</p>
          </div>

          <div className="flex gap-8">
            {['Courses', 'Philosophy', 'Contact'].map((link) => (
              <a
                key={link}
                href={`#${link.toLowerCase()}`}
                className="font-sans text-sm text-[#C8B89A]/70 hover:text-[#4A8FA8] transition-colors duration-300"
              >
                {link}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#4A8FA8] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#4A8FA8]" />
            </span>
            <p className="font-mono text-[0.6rem] text-[#C8B89A]/60 tracking-[0.2em]">
              ACCEPTING APPLICATIONS
            </p>
          </div>
        </div>

        <div className="border-t border-white/5 pt-8">
          <p className="font-mono text-xs text-[#C8B89A]/30 tracking-[0.2em]">
            © 2025 Breath Hold. All depths reserved.
          </p>
        </div>
      </footer>

    </div>
  );
};

export default App;
