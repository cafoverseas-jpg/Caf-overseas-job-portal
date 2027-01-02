import Image from 'next/image';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import SiteMenu from './components/site-menu';

export const dynamic = 'force-dynamic';

export default async function Home() {
  let jobs: any[] = [];
  let configured = true;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from('jobs').select('id,title,country,city,category,employment_type,salary_min,salary_max,salary_currency').eq('status', 'published').order('created_at', { ascending: false }).limit(6);
    if (error) throw error;
    jobs = data || [];
  } catch { configured = false; }

  return <>
    <div className="topbar"><div className="wrap topbar-inner"><strong>CAF OVERSEAS</strong><span>বিদেশে কর্মসংস্থানের তথ্য ও আবেদন সহায়তা</span></div></div>
    <header className="wrap nav">
      <Link className="brand" href="/" aria-label="CAF OVERSEAS Home"><Image src="/caf-overseas-logo.webp" alt="CAF OVERSEAS" width={190} height={115} priority style={{width:'170px',height:'auto'}} /></Link>
      <nav className="links"><Link href="/jobs">চাকরির বিজ্ঞপ্তি</Link><Link href="/dashboard">আমার আবেদন</Link><Link href="/login">লগইন</Link><Link className="btn nav-cta" href="/register">অ্যাকাউন্ট খুলুন</Link><SiteMenu /></nav>
    </header>
    <main>
      <section className="hero"><div className="wrap hero-grid"><div className="hero-copy">
        <span className="eyebrow">YOUR CAREER · OUR COMMITMENT</span>
        <h1>বিদেশে কর্মজীবনের পথে <em>আত্মবিশ্বাসের</em> সঙ্গে এগিয়ে যান</h1>
        <p>CAF OVERSEAS-এর অনলাইন জব পোর্টালে প্রকাশিত নিয়োগ বিজ্ঞপ্তি দেখুন, আপনার উপযুক্ত সুযোগ খুঁজুন এবং আবেদন-সংক্রান্ত তথ্য এক জায়গায় পান।</p>
        <div className="hero-actions"><Link className="btn blue" href="/jobs">চাকরি খুঁজুন →</Link><Link className="btn outline" href="/register">প্রোফাইল তৈরি করুন</Link></div>
        <div className="hero-note">প্রকাশিত নিয়োগ বিজ্ঞপ্তি ও আবেদন তথ্য অনলাইনে</div>
      </div><div className="hero-panel"><span className="panel-label">CAF OVERSEAS</span><div className="panel-mark">CAF</div><div className="panel-rule"/><h2>আপনার পরবর্তী সুযোগের খোঁজ শুরু হোক এখান থেকেই।</h2><p>চাকরির বিজ্ঞপ্তি • অনলাইন আবেদন • আবেদনের অগ্রগতি</p><Link href="/jobs" className="panel-link">সুযোগগুলো দেখুন ↗</Link></div></div></section>

      <section className="intro-section"><div className="wrap intro-grid"><div><span className="section-kicker">পরিচিতি</span><h2>CAF OVERSEAS সম্পর্কে</h2></div><div className="intro-copy"><p>কাফ ওভারসিজ (CAF OVERSEAS)-এর এই অফিসিয়াল জব পোর্টালটি বাংলাদেশ থেকে বিদেশে কর্মসংস্থানের নিয়োগ বিজ্ঞপ্তি ও আবেদন-সংক্রান্ত তথ্য সহজে খুঁজে পাওয়ার জন্য তৈরি। আগ্রহীরা এখানে প্রকাশিত চাকরির বিস্তারিত দেখতে, নিজের অ্যাকাউন্ট তৈরি করতে এবং অনলাইনে আবেদনের অবস্থা অনুসরণ করতে পারবেন।</p><p className="intro-small">প্রতিটি বিজ্ঞপ্তির শর্ত, যোগ্যতা, বেতন ও সাক্ষাৎকারের তথ্য ভালোভাবে যাচাই করে তারপর আবেদন করুন।</p></div></div></section>

      <section className="section jobs-section"><div className="wrap"><div className="section-heading"><div><span className="section-kicker">সর্বশেষ সুযোগ</span><h2>সাম্প্রতিক চাকরির বিজ্ঞপ্তি</h2><p className="sub">নতুন প্রকাশিত নিয়োগ বিজ্ঞপ্তিগুলো দেখুন।</p></div><Link className="text-link" href="/jobs">সব বিজ্ঞপ্তি দেখুন →</Link></div>
        {!configured && <p className="notice">ডেটাবেস সংযোগে সমস্যা হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।</p>}
        {configured && jobs.length === 0 && <p className="notice">বর্তমানে হোমপেজে দেখানোর মতো নতুন বিজ্ঞপ্তি নেই। সব বিজ্ঞপ্তি দেখতে <Link href="/jobs">চাকরির পেজে যান</Link>।</p>}
        <div className="cards">{jobs.map(j => <article className="card job-card" key={j.id}><span className="tag">{j.category || 'বিদেশে চাকরি'}</span><h3>{j.title}</h3><p className="meta">{j.city ? j.city + ', ' : ''}{j.country}<br/>{j.employment_type || 'চাকরির ধরন বিজ্ঞপ্তি অনুযায়ী'}<br/>বেতন: {j.salary_min ?? 'বিজ্ঞপ্তি অনুযায়ী'} {j.salary_currency || ''}{j.salary_max != null ? ` – ${j.salary_max}` : ''}</p><Link className="btn light" href={`/jobs/${j.id}`}>বিস্তারিত দেখুন →</Link></article>)}</div>
        <div className="jobs-bottom"><Link className="btn blue" href="/jobs">সব চাকরির বিজ্ঞপ্তি দেখুন</Link></div>
      </div></section>

      <section className="steps-section"><div className="wrap"><div className="center-heading"><span className="section-kicker">কীভাবে শুরু করবেন</span><h2>আবেদনের সহজ তিন ধাপ</h2><p className="sub">পোর্টাল ব্যবহার করে আপনার আবেদন-সংক্রান্ত কাজ গুছিয়ে নিন।</p></div><div className="steps-grid"><article className="step"><span className="step-no">01</span><h3>অ্যাকাউন্ট তৈরি করুন</h3><p>নিজের তথ্য দিয়ে রেজিস্ট্রেশন করে প্রোফাইল তৈরি করুন।</p></article><article className="step"><span className="step-no">02</span><h3>বিজ্ঞপ্তি ও শর্ত দেখুন</h3><p>পছন্দের চাকরির যোগ্যতা, বেতন ও প্রয়োজনীয় তথ্য পড়ুন।</p></article><article className="step"><span className="step-no">03</span><h3>আবেদন অনুসরণ করুন</h3><p>আবেদন জমা দেওয়ার পর ড্যাশবোর্ডে অগ্রগতি দেখুন।</p></article></div></div></section>

      <section className="contact-section" id="contact"><div className="wrap contact-wrap"><div className="contact-heading"><span className="section-kicker">সরাসরি যোগাযোগ</span><h2>আপনার প্রয়োজনে CAF OVERSEAS-এর সঙ্গে যোগাযোগ করুন</h2><p>চাকরির বিজ্ঞপ্তি ও পোর্টাল-সংক্রান্ত সাধারণ তথ্যের জন্য আমাদের নির্ধারিত যোগাযোগের মাধ্যম ব্যবহার করুন।</p></div><div className="contact-grid">
        <a className="contact-card" href="tel:01632314828"><span className="contact-icon">☎</span><span className="contact-label">ফোন নম্বর</span><strong>01632314828</strong><small>কল করতে ট্যাপ করুন</small></a>
        <a className="contact-card" href="tel:01319399004"><span className="contact-icon">☎</span><span className="contact-label">ফোন নম্বর</span><strong>01319399004</strong><small>কল করতে ট্যাপ করুন</small></a>
        <a className="contact-card" href="mailto:cafoverseas@gmail.com"><span className="contact-icon">✉</span><span className="contact-label">ইমেইল ঠিকানা</span><strong>cafoverseas@gmail.com</strong><small>ইমেইল পাঠাতে ট্যাপ করুন</small></a>
      </div></div></section>
    </main>
    <footer className="footer"><div className="wrap footer-inner"><div><b>CAF OVERSEAS</b><p>বিদেশে কর্মসংস্থানের তথ্য ও অনলাইন আবেদন পোর্টাল।</p></div><div className="footer-links"><Link href="/jobs">চাকরির বিজ্ঞপ্তি</Link><Link href="/login">লগইন</Link><Link href="/register">রেজিস্ট্রেশন</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div><small className="copyright">© {new Date().getFullYear()} CAF OVERSEAS. সর্বস্বত্ব সংরক্ষিত।</small></div></footer>
  </>;
}
