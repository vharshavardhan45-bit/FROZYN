'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FiHome, FiActivity, FiList, FiTrendingUp, FiMenu, FiX, FiZap, FiDollarSign, FiUser } from 'react-icons/fi';

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: FiHome },
  { href: '/workout/select', label: 'Workout', icon: FiActivity },
  { href: '/plans', label: 'Plans', icon: FiList },
  { href: '/progress', label: 'Progress', icon: FiTrendingUp },
  { href: '/profile', label: 'Profile', icon: FiUser },
  { href: '/pricing', label: 'Pricing', icon: FiDollarSign },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  if (!mounted) return null;

  return (
    <>
      {/* Mobile top bar */}
      <div className="mobile-topbar">
        <div className="mobile-topbar-brand">
          <FiZap style={{ color: 'var(--accent-blue)' }} />
          <span>FROZYN</span>
        </div>
        <button className="mobile-menu-btn" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <FiX size={22} /> : <FiMenu size={22} />}
        </button>
      </div>

      {/* Sidebar */}
      <nav className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-icon">
            <img src="/icon.jpg" alt="FROZYN" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'var(--radius-md)' }} />
          </div>
          <div className="brand-text">
            <span className="brand-name">FROZYN</span>
            <span className="brand-tagline">Personal Trainer</span>
          </div>
        </div>

        <div className="sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const isActive = item.href === '/'
              ? pathname === '/'
              : pathname.startsWith(item.href.replace('/select', ''));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-item ${isActive ? 'active' : ''}`}
              >
                <div className="nav-icon">
                  <Icon size={20} />
                </div>
                <span className="nav-label">{item.label}</span>
                {isActive && <div className="nav-active-indicator" />}
              </Link>
            );
          })}
        </div>

        <div className="sidebar-footer">
          <Link href="/workout/select" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
            <FiZap size={18} />
            Start Workout
          </Link>
        </div>
      </nav>

      {/* Overlay for mobile */}
      {mobileOpen && (
        <div className="sidebar-overlay" onClick={() => setMobileOpen(false)} />
      )}

      <style jsx>{`
        .mobile-topbar {
          display: none;
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          height: 56px;
          background: rgba(255, 255, 255, 0.97);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border-bottom: 1px solid var(--border-color);
          z-index: 1001;
          padding: 0 16px;
          align-items: center;
          justify-content: space-between;
        }

        .mobile-topbar-brand {
          display: flex;
          align-items: center;
          gap: 8px;
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 1.2rem;
        }

        .mobile-menu-btn {
          background: var(--bg-glass);
          color: var(--text-primary);
          width: 40px;
          height: 40px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid var(--border-color);
        }

        .sidebar {
          position: fixed;
          top: 0;
          left: 0;
          width: var(--sidebar-width);
          height: 100vh;
          background: rgba(255, 255, 255, 0.98);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border-right: 1px solid var(--border-color);
          display: flex;
          flex-direction: column;
          z-index: 1000;
          padding: 24px 16px;
          transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .sidebar-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 8px 12px;
          margin-bottom: 32px;
        }

        .brand-icon {
          width: 44px;
          height: 44px;
          border-radius: var(--radius-md);
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 16px rgba(0, 180, 216, 0.3);
        }

        .brand-name {
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 1.3rem;
          display: block;
          line-height: 1.2;
        }

        .brand-tagline {
          font-size: 0.7rem;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .sidebar-nav {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          border-radius: var(--radius-md);
          color: var(--text-secondary);
          font-weight: 500;
          font-size: 0.9rem;
          transition: all 0.2s ease;
          position: relative;
          text-decoration: none;
        }

        .nav-item:hover {
          color: var(--text-primary);
          background: var(--bg-glass);
        }

        .nav-item.active {
          color: var(--accent-blue);
          background: rgba(0, 180, 216, 0.1);
        }

        .nav-item.active .nav-icon {
          color: var(--accent-blue);
        }

        .nav-active-indicator {
          position: absolute;
          right: 0;
          top: 50%;
          transform: translateY(-50%);
          width: 3px;
          height: 20px;
          background: var(--accent-blue);
          border-radius: 3px 0 0 3px;
          box-shadow: 0 0 10px rgba(0, 180, 216, 0.5);
        }

        .nav-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          transition: color 0.2s ease;
        }

        .sidebar-footer {
          padding-top: 16px;
          border-top: 1px solid var(--border-color);
        }

        .sidebar-overlay {
          display: none;
        }

        @media (max-width: 768px) {
          .mobile-topbar {
            display: flex;
          }

          .sidebar {
            transform: translateX(-100%);
          }

          .sidebar.sidebar-open {
            transform: translateX(0);
          }

          .sidebar-overlay {
            display: block;
            position: fixed;
            inset: 0;
            background: rgba(0, 0, 0, 0.8);
            z-index: 999;
          }
        }
      `}</style>
    </>
  );
}
