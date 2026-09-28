'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FiCheck, FiZap, FiStar, FiShield, FiArrowRight } from 'react-icons/fi';

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: '₹0',
    period: '/forever',
    description: 'Perfect for getting started with AI-powered fitness tracking.',
    badge: null,
    features: [
      'Basic Posture Detection',
      'Up to 3 Exercises',
      'Real-time Form Feedback',
      'Session History (7 days)',
      'Basic Progress Stats',
    ],
    notIncluded: [
      'Personalized Workout Plans',
      'Advanced AI Coaching',
      'Custom Workout Plans',
      'Detailed Analytics',
    ],
    cta: 'Get Started Free',
    highlighted: false,
    icon: FiZap,
  },
  {
    id: 'beginner',
    name: 'Beginner',
    price: '₹149',
    period: '/month',
    description: 'Great for learning the basics with personalized tracking.',
    badge: null,
    features: [
      'All Exercises Unlocked',
      'AI Posture Detection',
      'Session History (30 days)',
      'Basic Form Analytics',
      'Achievement Badges',
    ],
    notIncluded: [
      'Advanced AI Coaching',
      'Custom Workout Plans',
      'Detailed Analytics',
      'Priority Support',
    ],
    cta: 'Start Beginner Plan',
    highlighted: false,
    icon: FiStar,
  },
  {
    id: 'challenger',
    name: 'Challenger',
    price: '₹299',
    period: '/month',
    description: 'For fitness enthusiasts who want personalized coaching & tracking.',
    badge: 'MOST POPULAR',
    features: [
      'Everything in Beginner',
      'Personalized Workout Plans',
      'Full Session History',
      'Weekly Progress Reports',
      'Form Score Analytics',
      'Audio Voice Feedback',
      'Progressive Overload Engine',
    ],
    notIncluded: [
      'Custom AI Model',
      'Multi-device Sync',
    ],
    cta: 'Start Challenger Trial',
    highlighted: true,
    icon: FiZap,
  },
  {
    id: 'athlete',
    name: 'Athlete',
    price: '₹599',
    period: '/month',
    description: 'Advanced AI coaching with personalized models and deep analytics.',
    badge: null,
    features: [
      'Everything in Challenger',
      'Custom AI Coaching Model',
      'Advanced Movement Analysis',
      'Injury Prevention Alerts',
      'Detailed Joint Analytics',
      'Multi-device Sync',
      'WhatsApp Reminders',
      'Export Detailed Reports',
      'Priority Email Support',
    ],
    notIncluded: [],
    cta: 'Start Athlete Trial',
    highlighted: false,
    icon: FiShield,
  },
];

const TESTIMONIALS = [
  {
    quote: "FROZYN completely transformed my home workouts. The real-time posture correction caught mistakes I didn't even know I was making. My form score went from 45% to 92% in just 2 months.",
    name: "Arjun M.",
    role: "Fitness Enthusiast",
  },
  {
    quote: "As a gym owner, the Enterprise plan gave us AI-powered coaching for every member without hiring more trainers. Revenue increased 35% from the premium experience.",
    name: "Priya S.",
    role: "Gym Owner, Mumbai",
  },
  {
    quote: "The injury prevention alerts saved me from a serious shoulder issue. The AI detected my rotator cuff compensation before I even felt pain. Worth every rupee.",
    name: "Rahul K.",
    role: "Pro AI Member",
  },
];

export default function PricingPage() {
  const [billing, setBilling] = useState('monthly');

  return (
    <div>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '48px' }}>
        <h1 className="page-title" style={{ fontSize: '3.2rem' }}>Plans For Every Athlete</h1>
        <p className="page-subtitle" style={{ maxWidth: '540px', margin: '0 auto 24px' }}>
          From beginners to gyms — choose the perfect plan for your fitness journey. Upgrade or cancel anytime.
        </p>

        {/* Billing Toggle */}
        <div style={{
          display: 'inline-flex',
          background: 'var(--bg-glass)',
          borderRadius: 'var(--radius-full)',
          padding: '4px',
          border: '1px solid var(--border-color)',
        }}>
          <button
            onClick={() => setBilling('monthly')}
            style={{
              padding: '8px 24px',
              borderRadius: 'var(--radius-full)',
              border: 'none',
              background: billing === 'monthly' ? 'var(--accent-blue)' : 'transparent',
              color: billing === 'monthly' ? 'white' : 'var(--text-secondary)',
              fontFamily: 'var(--font-display)',
              fontSize: '0.7rem',
              fontWeight: 700,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            Monthly
          </button>
          <button
            onClick={() => setBilling('yearly')}
            style={{
              padding: '8px 24px',
              borderRadius: 'var(--radius-full)',
              border: 'none',
              background: billing === 'yearly' ? 'var(--accent-blue)' : 'transparent',
              color: billing === 'yearly' ? 'white' : 'var(--text-secondary)',
              fontFamily: 'var(--font-display)',
              fontSize: '0.7rem',
              fontWeight: 700,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            Yearly
            <span style={{
              marginLeft: '6px',
              padding: '2px 6px',
              borderRadius: 'var(--radius-full)',
              background: 'rgba(34, 197, 94, 0.2)',
              color: 'var(--accent-green)',
              fontSize: '0.6rem',
            }}>-20%</span>
          </button>
        </div>
      </div>

      {/* Pricing Cards Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '20px',
        marginBottom: '64px',
      }}>
        {PLANS.map((plan, i) => {
          const Icon = plan.icon;
          const displayPrice = plan.price.startsWith('₹') && billing === 'yearly' && plan.price !== '₹0'
            ? `₹${Math.round(parseInt(plan.price.replace('₹', '').replace(',', '')) * 0.8)}`
            : plan.price;

          return (
            <div
              key={plan.id}
              className="animate-fade-in-up"
              style={{
                position: 'relative',
              }}
            >
              {/* Popular Badge */}
              {plan.badge && (
                <div style={{
                  position: 'absolute',
                  top: '-12px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  padding: '4px 16px',
                  borderRadius: 'var(--radius-full)',
                  background: 'var(--gradient-hero)',
                  color: 'white',
                  fontFamily: 'var(--font-display)',
                  fontSize: '0.6rem',
                  fontWeight: 700,
                  letterSpacing: '0.15em',
                  textTransform: 'uppercase',
                  whiteSpace: 'nowrap',
                  zIndex: 2,
                }}>
                  {plan.badge}
                </div>
              )}

              <div style={{
                background: plan.highlighted
                  ? 'linear-gradient(180deg, rgba(0, 180, 216, 0.12), rgba(18, 18, 18, 0.98))'
                  : 'var(--bg-card)',
                border: plan.highlighted
                  ? '1px solid rgba(0, 180, 216, 0.4)'
                  : '1px solid var(--border-color)',
                borderRadius: 'var(--radius-lg)',
                padding: '28px 24px',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                transition: 'all 0.3s ease',
                position: 'relative',
                overflow: 'hidden',
              }}
                className={plan.highlighted ? '' : 'card'}
                onMouseEnter={(e) => {
                  if (plan.highlighted) {
                    e.currentTarget.style.boxShadow = '0 0 40px rgba(0, 180, 216, 0.2)';
                    e.currentTarget.style.transform = 'translateY(-4px)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (plan.highlighted) {
                    e.currentTarget.style.boxShadow = 'none';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }
                }}
              >
                {/* Glow effect for highlighted */}
                {plan.highlighted && (
                  <div style={{
                    position: 'absolute',
                    top: '-50%',
                    left: '-50%',
                    width: '200%',
                    height: '200%',
                    background: 'radial-gradient(circle at 50% 0%, rgba(0, 180, 216, 0.08), transparent 50%)',
                    pointerEvents: 'none',
                  }} />
                )}

                {/* Plan Icon & Name */}
                <div style={{ position: 'relative', zIndex: 1 }}>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: 'var(--radius-md)',
                    background: plan.highlighted
                      ? 'linear-gradient(135deg, #0077b6, #00b4d8)'
                      : 'var(--bg-glass)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '16px',
                    border: plan.highlighted ? 'none' : '1px solid var(--border-color)',
                  }}>
                    <Icon size={22} color={plan.highlighted ? 'white' : 'var(--accent-blue)'} />
                  </div>

                  <h3 style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    letterSpacing: '0.15em',
                    textTransform: 'uppercase',
                    color: 'var(--text-secondary)',
                    marginBottom: '8px',
                  }}>
                    {plan.name}
                  </h3>

                  {/* Price */}
                  <div style={{ marginBottom: '8px', display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                    <span style={{
                      fontFamily: 'var(--font-big)',
                      fontSize: '3rem',
                      fontWeight: 400,
                      color: plan.highlighted ? '#00b4d8' : 'var(--text-primary)',
                      lineHeight: 1,
                      letterSpacing: '0.02em',
                    }}>
                      {displayPrice}
                    </span>
                    {plan.period && (
                      <span style={{
                        fontSize: '0.8rem',
                        color: 'var(--text-muted)',
                        fontFamily: 'var(--font-sans)',
                      }}>
                        {billing === 'yearly' && plan.price !== '₹0' && plan.price !== 'Custom' ? '/month' : plan.period}
                      </span>
                    )}
                  </div>

                  <p style={{
                    fontSize: '0.82rem',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.5,
                    marginBottom: '24px',
                    minHeight: '40px',
                  }}>
                    {plan.description}
                  </p>
                </div>

                {/* Features */}
                <div style={{ flex: 1, position: 'relative', zIndex: 1 }}>
                  <div style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '0.6rem',
                    fontWeight: 700,
                    letterSpacing: '0.2em',
                    textTransform: 'uppercase',
                    color: 'var(--text-muted)',
                    marginBottom: '12px',
                  }}>
                    What&apos;s Included
                  </div>

                  <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {plan.features.map((feature, j) => (
                      <li key={j} style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        fontSize: '0.82rem',
                        color: 'var(--text-secondary)',
                      }}>
                        <FiCheck size={14} style={{
                          color: plan.highlighted ? '#00b4d8' : 'var(--accent-green)',
                          flexShrink: 0,
                        }} />
                        {feature}
                      </li>
                    ))}
                    {plan.notIncluded.map((feature, j) => (
                      <li key={`no-${j}`} style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        fontSize: '0.82rem',
                        color: 'var(--text-muted)',
                        opacity: 0.5,
                        textDecoration: 'line-through',
                      }}>
                        <span style={{ width: '14px', textAlign: 'center', flexShrink: 0 }}>—</span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* CTA Button */}
                <div style={{ marginTop: '24px', position: 'relative', zIndex: 1 }}>
                  <Link
                    href={plan.id === 'enterprise' ? '#' : '/workout'}
                    className={plan.highlighted ? 'btn btn-primary btn-lg' : 'btn btn-ghost btn-lg'}
                    style={{
                      width: '100%',
                      fontFamily: 'var(--font-display)',
                      fontSize: '0.7rem',
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase',
                    }}
                  >
                    {plan.cta}
                    <FiArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Responsive override */}
      <style jsx>{`
        @media (max-width: 1200px) {
          div[style*="grid-template-columns: repeat(4"] {
            grid-template-columns: repeat(2, 1fr) !important;
          }
        }
        @media (max-width: 640px) {
          div[style*="grid-template-columns: repeat(4"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>

      {/* Testimonials Section */}
      <div style={{ marginBottom: '48px' }}>
        <h2 style={{
          fontFamily: 'var(--font-big)',
          fontSize: '2.4rem',
          textAlign: 'center',
          marginBottom: '32px',
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
          color: 'var(--text-primary)',
        }}>
          What Athletes Are Saying
        </h2>

        <div className="grid-3">
          {TESTIMONIALS.map((t, i) => (
            <div
              key={i}
              className="card-static animate-fade-in-up"
              style={{
                padding: '28px',
              }}
            >
              <div style={{
                fontSize: '0.88rem',
                color: 'var(--text-secondary)',
                lineHeight: 1.7,
                marginBottom: '20px',
                fontStyle: 'italic',
              }}>
                &ldquo;{t.quote}&rdquo;
              </div>
              <div style={{
                borderTop: '1px solid var(--border-color)',
                paddingTop: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
              }}>
                <div style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: 'var(--gradient-hero)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  color: 'white',
                }}>
                  {t.name[0]}
                </div>
                <div>
                  <div style={{
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    color: 'var(--text-primary)',
                  }}>{t.name}</div>
                  <div style={{
                    fontSize: '0.72rem',
                    color: 'var(--text-muted)',
                    fontFamily: 'var(--font-display)',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                  }}>{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="card-static" style={{
        textAlign: 'center',
        padding: '48px 32px',
        background: 'linear-gradient(135deg, rgba(0, 180, 216, 0.08), rgba(0, 119, 182, 0.04))',
        border: '1px solid rgba(0, 180, 216, 0.15)',
        marginBottom: '32px',
      }}>
        <h2 style={{
          fontFamily: 'var(--font-big)',
          fontSize: '2.6rem',
          color: 'var(--text-primary)',
          marginBottom: '12px',
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
        }}>
          Ready To Transform Your Fitness?
        </h2>
        <p style={{
          fontSize: '0.95rem',
          color: 'var(--text-secondary)',
          marginBottom: '28px',
          maxWidth: '500px',
          margin: '0 auto 28px',
          lineHeight: 1.6,
        }}>
          AI-powered posture detection. Personalized workout plans. Real-time coaching. Start your journey today.
        </p>
        <Link href="/workout/select" className="btn btn-primary btn-lg" style={{
          fontFamily: 'var(--font-display)',
          fontSize: '0.75rem',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          padding: '16px 40px',
        }}>
          <FiZap size={18} />
          Start Training Now
        </Link>
      </div>
    </div>
  );
}
