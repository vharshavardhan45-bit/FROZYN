'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FiSearch, FiX, FiChevronRight, FiChevronDown, FiArrowLeft, FiZap, FiTarget } from 'react-icons/fi';
import { MUSCLE_GROUPS, getAllExercises, getExerciseId, getTotalExerciseCount } from '@/lib/exerciseDatabase';

export default function ExerciseSelectPage() {
  const router = useRouter();
  const [step, setStep] = useState(1); // 1 = muscle group, 2 = exercise
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [expandedSubs, setExpandedSubs] = useState({});
  const [hoveredCard, setHoveredCard] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const searchRef = useRef(null);

  const totalCount = useMemo(() => getTotalExerciseCount(), []);
  const allExercises = useMemo(() => getAllExercises(), []);

  const filteredExercises = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase().trim();
    return allExercises.filter(
      (ex) => ex.name.toLowerCase().includes(q) || ex.muscleGroup.toLowerCase().includes(q) || ex.subcategory.toLowerCase().includes(q)
    );
  }, [searchQuery, allExercises]);

  const isSearching = searchQuery.trim().length > 0;

  const pickGroup = (group) => {
    setSelectedGroup(group);
    setStep(2);
    setExpandedSubs({});
  };

  const goBack = () => {
    setStep(1);
    setSelectedGroup(null);
    setSearchQuery('');
  };

  const toggleSub = (key) => {
    setExpandedSubs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const selectExercise = (name, muscle) => {
    const id = getExerciseId(name);
    router.push(`/workout?exercise=${encodeURIComponent(id)}&name=${encodeURIComponent(name)}&muscle=${encodeURIComponent(muscle)}`);
  };

  useEffect(() => {
    const handler = (e) => {
      if (e.key === '/' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); searchRef.current?.focus(); }
      if (e.key === 'Escape') { setSearchQuery(''); searchRef.current?.blur(); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', paddingBottom: 80 }}>
      {/* Hero */}
      <div className="select-hero">
        <div style={{ position: 'relative', zIndex: 2 }}>
          {step === 2 && (
            <button className="btn btn-ghost btn-sm" onClick={goBack} style={{ marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
              <FiArrowLeft size={16} /> Back to Muscle Groups
            </button>
          )}
          <div className="select-hero-badge"><FiZap size={14} /><span>{totalCount}+ Exercises</span></div>
          <h1 className="page-title" style={{ fontSize: '2.4rem', marginBottom: 8 }}>
            {step === 1 ? 'Select Muscle Group' : selectedGroup?.name}
          </h1>
          <p className="page-subtitle" style={{ marginBottom: 24, maxWidth: 500 }}>
            {step === 1 ? 'Choose a muscle group to browse exercises' : `${selectedGroup?.description} — pick an exercise to begin`}
          </p>
          {/* Search */}
          <div style={{ position: 'relative', maxWidth: 520 }}>
            <FiSearch size={18} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
            <input
              ref={searchRef}
              type="text"
              className="select-search-input"
              placeholder='Search all exercises... (Press "/" to focus)'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', width: 28, height: 28, borderRadius: '50%', background: 'rgba(255,255,255,0.08)', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', cursor: 'pointer' }}>
                <FiX size={16} />
              </button>
            )}
          </div>
        </div>
        <div className="select-hero-glow" />
      </div>

      {/* Search Results — always shown when searching */}
      {isSearching ? (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: 16 }}>
            <FiTarget size={16} />
            <span>{filteredExercises.length} result{filteredExercises.length !== 1 ? 's' : ''} for &ldquo;{searchQuery}&rdquo;</span>
          </div>
          {filteredExercises.length === 0 ? (
            <div className="empty-state" style={{ padding: '40px 20px' }}>
              <div className="empty-icon">🔍</div>
              <div className="empty-title">No exercises found</div>
              <div className="empty-description">Try a different search term</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {filteredExercises.map((ex) => (
                <button key={ex.id + ex.muscleGroupId + ex.subcategory} className="search-result-card" onClick={() => selectExercise(ex.name, ex.muscleGroup)}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <img src={ex.muscleGroupImage} alt={ex.muscleGroup} style={{ width: 36, height: 36, objectFit: 'contain', borderRadius: 'var(--radius-sm)' }} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.92rem', marginBottom: 3 }}>{ex.name}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: '0.7rem', fontWeight: 600, padding: '2px 8px', borderRadius: 'var(--radius-full)', border: '1px solid ' + ex.muscleGroupColor + '40', color: ex.muscleGroupColor, textTransform: 'uppercase', letterSpacing: '0.3px' }}>{ex.muscleGroup}</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{ex.subcategory}</span>
                      </div>
                    </div>
                  </div>
                  <FiChevronRight size={18} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                </button>
              ))}
            </div>
          )}
        </div>
      ) : step === 1 ? (
        /* ===== STEP 1: MUSCLE GROUP GRID ===== */
        <div className="muscle-grid">
          {MUSCLE_GROUPS.map((group, i) => {
            const count = group.subcategories.reduce((s, sub) => s + sub.exercises.length, 0);
            return (
              <button
                key={group.id}
                className="muscle-card"
                style={{ '--card-color': group.color }}
                onClick={() => pickGroup(group)}
                onMouseEnter={() => setHoveredCard(group.id)}
                onMouseLeave={() => setHoveredCard(null)}
              >
                <div className="muscle-card-glow" />
                <img src={group.image} alt={group.name} className="muscle-card-img" />
                <div className="muscle-card-name">{group.name}</div>
                <div className="muscle-card-desc">{group.description}</div>
                <div className="muscle-card-count">{count} exercises</div>
                <FiChevronRight size={18} className="muscle-card-arrow" style={{ opacity: hoveredCard === group.id ? 1 : 0.3, transform: hoveredCard === group.id ? 'translateX(4px)' : 'translateX(0)' }} />
              </button>
            );
          })}
        </div>
      ) : (
        /* ===== STEP 2: EXERCISES FOR SELECTED GROUP ===== */
        <div className="exercises-panel">
          {selectedGroup?.subcategories.map((sub, subIdx) => {
            const subKey = `${selectedGroup.id}-${subIdx}`;
            const isExpanded = expandedSubs[subKey] !== false;
            return (
              <div key={subKey} className="sub-section">
                <button className="sub-header" onClick={() => toggleSub(subKey)}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: '1.1rem' }}>{sub.icon}</span>
                    <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{sub.name}</span>
                    <span className="sub-count">{sub.exercises.length}</span>
                  </div>
                  <FiChevronDown size={16} style={{ transition: 'transform 0.2s ease', transform: isExpanded ? 'rotate(0)' : 'rotate(-90deg)', color: 'var(--text-muted)' }} />
                </button>
                {isExpanded && (
                  <div className="ex-grid">
                    {sub.exercises.map((name) => {
                      const exId = getExerciseId(name);
                      return (
                        <button
                          key={exId}
                          className="ex-item"
                          onClick={() => selectExercise(name, selectedGroup.name)}
                          onMouseEnter={() => setHoveredCard(exId)}
                          onMouseLeave={() => setHoveredCard(null)}
                          style={{ '--item-color': selectedGroup.color }}
                        >
                          <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>{name}</span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <span className="ex-start-label">Start</span>
                            <FiChevronRight size={14} style={{ transition: 'all 0.15s ease', opacity: hoveredCard === exId ? 1 : 0, transform: hoveredCard === exId ? 'translateX(2px)' : 'translateX(-4px)' }} />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <style jsx>{`
        .select-hero {
          position: relative; padding: 40px 36px 36px; border-radius: var(--radius-xl); overflow: hidden; margin-bottom: 28px;
          background: linear-gradient(135deg, rgba(230,57,70,0.08), rgba(255,107,107,0.04), rgba(10,10,10,0.6));
          border: 1px solid var(--border-color);
        }
        .select-hero-badge {
          display: inline-flex; align-items: center; gap: 6px; padding: 5px 14px; border-radius: var(--radius-full);
          background: rgba(230,57,70,0.12); color: var(--accent-blue); font-size: 0.78rem; font-weight: 700; margin-bottom: 16px; letter-spacing: 0.5px;
        }
        .select-hero-glow {
          position: absolute; top: -60%; right: -15%; width: 400px; height: 400px;
          background: radial-gradient(circle, rgba(230,57,70,0.12), transparent 70%);
          animation: pulse 4s ease-in-out infinite; pointer-events: none;
        }
        .select-search-input {
          width: 100%; padding: 14px 44px; background: rgba(255,255,255,0.05); border: 1px solid var(--border-color);
          border-radius: var(--radius-lg); color: var(--text-primary); font-size: 0.95rem; font-family: var(--font-sans); transition: all 0.2s ease;
        }
        .select-search-input:focus { border-color: var(--accent-blue); box-shadow: 0 0 0 3px rgba(230,57,70,0.15); background: rgba(255,255,255,0.07); }
        .select-search-input::placeholder { color: var(--text-muted); }

        /* ---- STEP 1: Muscle Group Cards ---- */
        .muscle-grid {
          display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px;
        }
        .muscle-card {
          position: relative; display: flex; flex-direction: column; align-items: flex-start; text-align: left;
          padding: 28px 24px; border-radius: var(--radius-xl); background: var(--bg-card); border: 1px solid var(--border-color);
          cursor: pointer; transition: all 0.25s ease; overflow: hidden; color: var(--text-primary);
        }
        .muscle-card:hover {
          border-color: var(--card-color, var(--border-glow)); transform: translateY(-4px);
          box-shadow: 0 8px 32px rgba(0,0,0,0.4), 0 0 20px color-mix(in srgb, var(--card-color) 15%, transparent);
        }
        .muscle-card-glow {
          position: absolute; top: -40%; right: -30%; width: 200px; height: 200px;
          background: radial-gradient(circle, color-mix(in srgb, var(--card-color) 10%, transparent), transparent 70%);
          pointer-events: none; transition: opacity 0.3s ease; opacity: 0.5;
        }
        .muscle-card:hover .muscle-card-glow { opacity: 1; }
        .muscle-card-img { width: 64px; height: 64px; object-fit: contain; margin-bottom: 14px; position: relative; z-index: 1; border-radius: var(--radius-md); }
        .muscle-card-name {
          font-family: var(--font-display); font-size: 1.1rem; font-weight: 700; margin-bottom: 4px; position: relative; z-index: 1;
        }
        .muscle-card-desc {
          font-size: 0.78rem; color: var(--text-muted); margin-bottom: 12px; line-height: 1.4; position: relative; z-index: 1;
        }
        .muscle-card-count {
          font-family: var(--font-display); font-size: 0.75rem; font-weight: 600; color: var(--card-color);
          letter-spacing: 0.5px; position: relative; z-index: 1;
        }
        .muscle-card-arrow {
          position: absolute; right: 20px; top: 50%; transform: translateY(-50%);
          color: var(--text-muted); transition: all 0.2s ease;
        }

        /* ---- STEP 2: Exercise List ---- */
        .exercises-panel { display: flex; flex-direction: column; gap: 8px; }
        .sub-section {
          background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-lg); overflow: hidden;
        }
        .sub-header {
          display: flex; align-items: center; justify-content: space-between; width: 100%; padding: 14px 20px;
          background: transparent; color: var(--text-primary); cursor: pointer; transition: all 0.15s ease;
        }
        .sub-header:hover { background: rgba(255,255,255,0.03); }
        .sub-count {
          font-size: 0.72rem; color: var(--text-muted); background: var(--bg-glass);
          padding: 2px 8px; border-radius: var(--radius-full);
        }
        .ex-grid {
          display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 4px; padding: 0 12px 12px;
        }
        .ex-item {
          display: flex; align-items: center; justify-content: space-between; padding: 10px 14px;
          border-radius: var(--radius-sm); background: transparent; color: var(--text-secondary);
          cursor: pointer; transition: all 0.15s ease; text-align: left;
        }
        .ex-item:hover { background: rgba(255,255,255,0.05); color: var(--text-primary); }
        .ex-start-label {
          font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;
          opacity: 0; transition: all 0.15s ease;
        }
        .ex-item:hover .ex-start-label { opacity: 1; color: var(--item-color, var(--accent-blue)); }

        /* ---- Search Results ---- */
        .search-result-card {
          display: flex; align-items: center; justify-content: space-between; padding: 14px 18px;
          background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-md);
          cursor: pointer; transition: all 0.2s ease; color: var(--text-primary); text-align: left; width: 100%;
        }
        .search-result-card:hover {
          background: var(--bg-card-hover); border-color: var(--border-glow);
          box-shadow: var(--shadow-glow-blue); transform: translateX(4px);
        }

        @media (max-width: 768px) {
          .select-hero { padding: 28px 20px; }
          .muscle-grid { grid-template-columns: 1fr 1fr; gap: 10px; }
          .ex-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 480px) {
          .select-hero { padding: 20px 16px 24px; }
          .muscle-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
