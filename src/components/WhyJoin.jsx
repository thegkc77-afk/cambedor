import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// Settle motion for the card stack: a card arrives slightly tilted and shrunk,
// then eases into its resting position while its photo drifts (parallax).
// No dependency: scroll position drives the progress, rAF throttles the writes.
const SETTLE_TILT = 2.4;      // degrees at the far end of the approach
const SETTLE_SCALE = 0.045;   // how much smaller the card starts
const IMAGE_DRIFT = 9;        // px the photo drifts while the card travels
const IMAGE_ZOOM = 0.16;      // extra crop while moving, so the drift has room

export const WhyJoin = () => {
  const navigate = useNavigate();
  const cardRefs = useRef([]);

  const cards = [
    {
      title: 'Proof of Work',
      subtitle: 'Authenticated Startup Portfolio',
      badge: 'Founder Verified',
      image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=500',
      bullets: [
        'Build a verified proof-of-work portfolio authenticated directly by company founders.',
        'Showcase real marketing, event management, and product research achievements.'
      ],
      path: '/signup'
    },
    {
      title: 'Stipends & Rewards',
      subtitle: 'Earn while you learn',
      badge: 'Monetary Rewards',
      image: 'https://images.unsplash.com/photo-1553729459-efe14ef6055d?auto=format&fit=crop&q=80&w=500',
      bullets: [
        'Earn monthly performance stipends, milestone cash bonuses, and exclusive swags.',
        'Instant payouts upon verified completion of campaign deliverables.'
      ],
      path: '/signup'
    },
    {
      title: 'Campus Marketing',
      subtitle: 'Reach Gen-Z at scale',
      badge: 'Student Ambassador',
      image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&q=80&w=500',
      bullets: [
        'Become the primary point of contact for top startups on your university campus.',
        'Authentic campus marketing through student ambassador networks and viral campaigns.'
      ],
      path: '/explore'
    },
    {
      title: 'Career Trajectory',
      subtitle: 'Fast-track your dream role',
      badge: 'Direct Hiring',
      image: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&q=80&w=500',
      bullets: [
        'Get fast-tracked for internships, full-time roles, and founder recommendations.',
        'Direct access to Y-Combinator startups and high-growth venture-backed teams.'
      ],
      path: '/signup'
    },
    {
      title: 'Gig Economy',
      subtitle: 'Flexible student tasks',
      badge: 'Active Gigs',
      image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=500',
      bullets: [
        'Find 100+ active gigs with quick payouts from 50+ leading brands.',
        'Flexible opportunities that fit your academic schedule and boost your income.'
      ],
      path: '/explore'
    }
  ];

  useEffect(() => {
    const cards = cardRefs.current.filter(Boolean);
    if (cards.length === 0) return undefined;

    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileQuery = window.matchMedia('(max-width: 860px)');
    let pinnedTops = [];
    let frameId = 0;

    const photoOf = (el) => el.querySelector('.why-join-card-img');

    const rest = (el) => {
      el.style.transform = '';
      el.style.transformOrigin = '';
      const photo = photoOf(el);
      if (photo) {
        photo.style.removeProperty('--why-img-shift');
        photo.style.removeProperty('--why-img-zoom');
      }
    };

    // Sticky tops are static per layout, so read them once instead of every frame.
    const measure = () => {
      pinnedTops = cards.map((el, idx) => {
        const top = parseFloat(window.getComputedStyle(el).top);
        return Number.isFinite(top) ? top : 110 + idx * 96;
      });
    };

    const paint = () => {
      frameId = 0;
      const viewport = window.innerHeight;
      const stacked = !mobileQuery.matches;
      // Where a card counts as "arrived", and how far out it starts from.
      const arrival = viewport * 0.32;
      const travel = stacked
        ? Math.min(Math.max(viewport * 0.55, 300), 640)
        : Math.max(viewport * 0.55, 260);
      const tilt = stacked ? SETTLE_TILT : SETTLE_TILT * 0.65;
      const shrink = stacked ? SETTLE_SCALE : SETTLE_SCALE * 0.7;

      cards.forEach((el, idx) => {
        const target = stacked ? pinnedTops[idx] : arrival;
        const raw = 1 - (el.getBoundingClientRect().top - target) / travel;
        const clamped = Math.min(1, Math.max(0, raw));
        const eased = 1 - Math.pow(1 - clamped, 3);

        if (eased > 0.995) {
          // Fully settled: drop the transform so the text stays crisp.
          rest(el);
          return;
        }

        const away = 1 - eased;
        el.style.transformOrigin = '50% 85%';
        el.style.transform = `rotate(${(away * -tilt).toFixed(2)}deg) scale(${(1 - away * shrink).toFixed(4)})`;
        const photo = photoOf(el);
        if (photo) {
          photo.style.setProperty('--why-img-shift', `${(away * IMAGE_DRIFT).toFixed(2)}px`);
          photo.style.setProperty('--why-img-zoom', (1 + away * IMAGE_ZOOM).toFixed(4));
        }
      });
    };

    const schedule = () => {
      if (!frameId) frameId = requestAnimationFrame(paint);
    };

    const onResize = () => {
      measure();
      schedule();
    };

    const detach = () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', onResize);
    };

    const sync = () => {
      detach();
      if (frameId) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      }
      cards.forEach(rest);
      if (reduceQuery.matches) return;
      measure();
      paint();
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', onResize);
    };

    sync();
    reduceQuery.addEventListener('change', sync);
    mobileQuery.addEventListener('change', sync);

    return () => {
      detach();
      if (frameId) cancelAnimationFrame(frameId);
      reduceQuery.removeEventListener('change', sync);
      mobileQuery.removeEventListener('change', sync);
      cards.forEach(rest);
    };
  }, []);

  return (
    <section style={{
      padding: '5.5rem 0 7.5rem 0',
      backgroundColor: '#FFFFFF',
      color: '#0F172A',
      position: 'relative',
      borderBottom: '1px solid #F1F5F9'
    }}>
      {/* Background Ambient Glow */}
      <div style={{
        position: 'absolute',
        top: '10%',
        right: '5%',
        width: '500px',
        height: '500px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(22, 163, 74, 0.08) 0%, rgba(255,255,255,0) 70%)',
        filter: 'blur(60px)',
        pointerEvents: 'none'
      }} />

      <div className="container-custom" style={{ maxWidth: '1240px', margin: '0 auto', padding: '0 1.5rem' }}>
        {/* Big Banner Header */}
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <span style={{
            fontSize: 'clamp(2.5rem, 5vw, 4rem)',
            fontWeight: '900',
            letterSpacing: '0.08em',
            color: '#0F172A',
            display: 'block',
            textTransform: 'uppercase',
            lineHeight: '1'
          }}>
            CAMBEDOR <span style={{ color: '#15803D' }}>UNIVERSE</span>
          </span>
        </div>

        {/* 2-Column Grid Layout */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(280px, 1fr) minmax(320px, 1.4fr)',
          gap: '3.5rem',
          alignItems: 'start'
        }} className="why-join-grid">

          {/* Left Column: Pinned Sticky Title & Subtitle (unpinned on phones) */}
          <div className="why-join-intro" style={{ position: 'sticky', top: '120px', alignSelf: 'start' }}>
            <h2 style={{
              fontSize: 'clamp(2rem, 3.5vw, 2.75rem)',
              fontWeight: '900',
              color: '#0F172A',
              lineHeight: '1.15',
              marginBottom: '1.25rem'
            }}>
              Inside <br />
              <span style={{ color: '#15803D' }}>Cambedor Universe</span>
            </h2>

            <p style={{
              fontSize: '1.125rem',
              color: '#334155',
              lineHeight: '1.7',
              maxWidth: '380px',
              marginBottom: '2rem'
            }}>
              A collaborative, youth-driven & innovative approach to campus engagement and student community building.
            </p>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/signup')}
              style={{
                backgroundColor: '#16A34A',
                color: '#FFFFFF',
                fontWeight: '700',
                fontSize: '0.95rem',
                padding: '0.85rem 1.75rem',
                borderRadius: 'var(--radius-pill)',
                border: 'none',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                boxShadow: '0 8px 20px rgba(22, 163, 74, 0.3)'
              }}
            >
              <span>Join Universe Now</span>
              <ArrowRight size={18} />
            </motion.button>
          </div>

          {/* Right Column: Sticky Stacking Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', position: 'relative' }} className="why-join-cards-column">
            {cards.map((card, idx) => (
              <React.Fragment key={idx}>
              <div
                ref={(el) => { cardRefs.current[idx] = el; }}
                className="why-join-card"
                style={{
                  position: 'sticky',
                  top: `calc(110px + ${idx * 96}px)`,
                  zIndex: idx + 1,
                  backgroundColor: '#FFFFFF',
                  color: '#111827',
                  borderRadius: '1.25rem',
                  padding: '1.75rem 2rem 2rem 2rem',
                  boxShadow: '0 -8px 30px rgba(0, 0, 0, 0.07), 0 20px 45px rgba(0, 0, 0, 0.1)',
                  cursor: 'pointer',
                  border: '1px solid #E2E8F0',
                  borderTop: '3px solid #E11D48',
                  isolation: 'isolate'
                }}
                onClick={() => navigate(card.path)}
              >
                {/* Header Title & Subtitle */}
                <div style={{ marginBottom: '1.5rem' }}>
                  <h3 style={{
                    fontSize: '1.75rem',
                    fontWeight: '900',
                    color: '#0F172A',
                    marginBottom: '0.25rem'
                  }}>
                    {card.title}
                  </h3>
                  <p style={{
                    fontSize: '0.90rem',
                    fontWeight: '600',
                    color: '#64748B'
                  }}>
                    {card.subtitle}
                  </p>
                </div>

                {/* Body Content Grid: Left Image with Badge + Right Bullets */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '170px 1fr',
                  gap: '1.5rem',
                  alignItems: 'center'
                }} className="why-join-card-body">
                  {/* Left Thumbnail Image with Overlay Badge */}
                  <div style={{
                    position: 'relative',
                    height: '140px',
                    borderRadius: '1rem',
                    overflow: 'hidden',
                    backgroundColor: '#E2E8F0'
                  }}>
                    <img
                      src={card.image}
                      alt={card.title}
                      className="why-join-card-img"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover'
                      }}
                    />
                    <div style={{
                      position: 'absolute',
                      bottom: '0.625rem',
                      left: '0.625rem',
                      backgroundColor: '#0F172A',
                      color: '#FFFFFF',
                      fontSize: '0.70rem',
                      fontWeight: '700',
                      padding: '0.25rem 0.625rem',
                      borderRadius: 'var(--radius-pill)',
                      border: '1px solid rgba(255, 255, 255, 0.2)'
                    }}>
                      {card.badge}
                    </div>
                  </div>

                  {/* Right Bullet Points */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                    {card.bullets.map((bullet, bIdx) => (
                      <div key={bIdx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.625rem' }}>
                        <div style={{ color: '#E11D48', marginTop: '0.15rem', flexShrink: 0 }}>
                          <ChevronRight size={18} strokeWidth={3} />
                        </div>
                        <p style={{
                          fontSize: '0.925rem',
                          color: '#334155',
                          lineHeight: '1.5',
                          fontWeight: '500'
                        }}>
                          {bullet}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Red Round Floating Arrow Action Button at Bottom Right */}
                <motion.div
                  whileHover={{ scale: 1.15 }}
                  style={{
                    position: 'absolute',
                    bottom: '1.5rem',
                    right: '1.5rem',
                    width: '42px',
                    height: '42px',
                    borderRadius: '50%',
                    backgroundColor: '#E11D48',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 6px 16px rgba(225, 29, 72, 0.35)'
                  }}
                >
                  <ArrowRight size={20} />
                </motion.div>
              </div>
              {idx < cards.length - 1 && (
                <div
                  className="why-join-card-gap"
                  aria-hidden="true"
                  style={{ height: '40vh', flexShrink: 0 }}
                />
              )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        /* Parallax: the scroll handler writes --why-img-shift / --why-img-zoom,
           so the photo drifts and crops in slightly while its card travels,
           then lands back at its normal crop. At rest both are neutral, which
           keeps the resting image exactly as before. */
        .why-join-card-img {
          translate: 0 var(--why-img-shift, 0px);
          scale: var(--why-img-zoom, 1);
          transform: scale(1);
          transition: transform 500ms ease-out;
        }
        .why-join-card-img:hover {
          transform: scale(1.1);
        }
        @media (prefers-reduced-motion: reduce) {
          .why-join-card-img {
            transition: none;
          }
        }
        @media (max-width: 860px) {
          .why-join-grid {
            grid-template-columns: 1fr !important;
            gap: 2rem !important;
          }
          .why-join-card-body {
            grid-template-columns: 1fr !important;
          }
          /* Below tablet the deck cannot work: a wrapped title is taller than
             any fixed peek, and five pinned cards do not fit the screen. */
          .why-join-card {
            position: static !important;
            top: auto !important;
            margin-bottom: 1.25rem !important;
          }
          .why-join-card-gap {
            display: none !important;
          }
          /* A pinned intro cannot work beside a scrolling list: the cards
             would ride over the paragraph and cut it mid-sentence. */
          .why-join-intro {
            position: static !important;
            top: auto !important;
          }
        }
      `}</style>
    </section>
  );
};

export default WhyJoin;
