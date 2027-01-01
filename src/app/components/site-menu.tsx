"use client";

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

export default function SiteMenu() {
  const [open, setOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', escape);
    };
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.dataset.theme = next ? 'dark' : 'light';
  }

  return (
    <div className="site-menu" ref={menuRef}>
      <button className="menu-trigger" type="button" aria-label="মেনু খুলুন" aria-expanded={open} onClick={() => setOpen(v => !v)}>
        <span>⋮</span>
      </button>
      {open && <div className="menu-popover" role="menu">
        <div className="menu-heading"><strong>CAF OVERSEAS</strong><small>Quick navigation</small></div>
        <Link role="menuitem" href="/jobs" onClick={() => setOpen(false)}>চাকরির বিজ্ঞপ্তি <span>↗</span></Link>
        <Link role="menuitem" href="/dashboard" onClick={() => setOpen(false)}>আমার আবেদন <span>↗</span></Link>
        <Link role="menuitem" href="/register" onClick={() => setOpen(false)}>চাকরিপ্রার্থী রেজিস্ট্রেশন <span>↗</span></Link>
        <Link role="menuitem" href="/login" onClick={() => setOpen(false)}>লগইন <span>↗</span></Link>
        <Link role="menuitem" href="/privacy" onClick={() => setOpen(false)}>গোপনীয়তা নীতি <span>↗</span></Link>
        <Link role="menuitem" href="/terms" onClick={() => setOpen(false)}>শর্তাবলি <span>↗</span></Link>
        <Link role="menuitem" href="/#contact" onClick={() => setOpen(false)}>যোগাযোগ <span>↗</span></Link>
        <div className="menu-divider" />
        <button className="menu-settings-toggle" type="button" onClick={() => setSettingsOpen(v => !v)} aria-expanded={settingsOpen}>
          <span>⚙️ সেটিংস</span><span>{settingsOpen ? '−' : '+'}</span>
        </button>
        {settingsOpen && <div className="menu-settings">
          <div className="menu-setting-row"><span>ডিসপ্লে মোড</span><button type="button" className="setting-action" onClick={toggleTheme}>{dark ? 'Light Mode' : 'Dark Mode'}</button></div>
          <div className="menu-setting-row"><span>ভাষা</span><span className="setting-note">বাংলা · English শীঘ্রই</span></div>
          <div className="menu-setting-row"><span>অ্যাকাউন্ট ও নিরাপত্তা</span><Link href="/dashboard" onClick={() => setOpen(false)}>খুলুন</Link></div>
        </div>}
        <div className="menu-foot">সহায়তা প্রয়োজন? <a href="mailto:cafoverseas@gmail.com">যোগাযোগ করুন</a></div>
      </div>}
    </div>
  );
}
