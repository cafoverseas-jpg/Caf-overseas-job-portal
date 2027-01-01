import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function Home() {
  let jobs: any[] = [];
  let databaseAvailable = true;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('jobs')
      .select('id,title,country,city,category,employment_type,salary_min,salary_max,salary_currency')
      .eq('status', 'published')
      .order('created_at', { ascending: false })
      .limit(3);
    if (error) throw error;
    jobs = data || [];
  } catch {
    databaseAvailable = false;
  }

  return (
    <>
      <div className="topbar">
        <div className="wrap topbar-inner">
          <span>CAF OVERSEAS · International Recruitment &amp; Career Services</span>
          <div className="topbar-contact"><a href="tel:01632314828">01632-314828</a><span>·</span><a href="mailto:cafoverseas@gmail.com">cafoverseas@gmail.com</a></div>
        </div>
      </div>

      <header className="site-header">
        <div className="wrap nav">
          <Link className="brand" href="/" aria-label="CAF OVERSEAS Home"><span className="brand-mark">CAF</span><span className="brand-name">OVERSEAS<small>CAREER · OPPORTUNITY · TRUST</small></span></Link>
          <nav className="links" aria-label="প্রধান মেনু">
            <Link href="/">হোম</Link><Link href="/jobs">চাকরি খুঁজুন</Link><Link href="/dashboard">আমার আবেদন</Link><Link href="/login">লগইন</Link><Link className="btn nav-cta" href="/register">অ্যাকাউন্ট খুলুন</Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-shape hero-shape-one" /><div className="hero-shape hero-shape-two" />
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <span className="eyebrow"><span className="eyebrow-dot" /> আপনার বিদেশে কর্মজীবনের বিশ্বস্ত সঙ্গী</span>
              <h1>আপনার দক্ষতা,<br /><em>বিশ্বজুড়ে</em> নতুন সম্ভাবনা</h1>
              <p>বিদেশে চাকরির সুযোগ খুঁজুন, নিজের প্রোফাইল তৈরি করুন এবং আবেদন থেকে পরবর্তী ধাপ পর্যন্ত অগ্রগতি অনুসরণ করুন সহজেই।</p>
              <div className="hero-actions"><Link className="btn btn-primary" href="/jobs">চাকরির বিজ্ঞপ্তি দেখুন <span>→</span></Link><Link className="btn btn-outline" href="/register">প্রার্থী হিসেবে নিবন্ধন</Link></div>
              <div className="hero-note"><span className="note-check">✓</span> আবেদন ও তথ্য ব্যবস্থাপনা এক জায়গায়</div>
            </div>
            <div className="hero-panel">
              <div className="panel-top"><span className="panel-label">আপনার পরবর্তী পদক্ষেপ</span><span className="panel-live"><i /> অনলাইন পোর্টাল</span></div>
              <div className="panel-icon">↗</div>
              <h2>সঠিক সুযোগের খোঁজ শুরু হোক আজই</h2>
              <p>প্রোফাইল তৈরি করুন, উপযুক্ত নিয়োগ বিজ্ঞপ্তি দেখুন এবং অনলাইনে আবেদন করুন।</p>
              <div className="panel-divider" />
              <Link href="/jobs" className="panel-link">সকল চাকরির বিজ্ঞপ্তি <span>→</span></Link>
              <Link href="/dashboard" className="panel-link">আবেদনের অবস্থা দেখুন <span>→</span></Link>
              <div className="panel-footer"><span>CAF</span> OVERSEAS <small>International Recruitment</small></div>
            </div>
          </div>
          <div className="hero-bottom"><div className="wrap hero-bottom-inner"><span>CAREER SERVICES</span><span className="hero-bottom-line" /><span>CONNECTING PEOPLE WITH OPPORTUNITY</span></div></div>
        </section>

        <section className="section services-section">
          <div className="wrap">
            <div className="section-heading"><div><span className="section-kicker">WHAT WE DO</span><h2>আপনার কর্মজীবনের যাত্রায়<br />প্রতিটি ধাপে পাশে</h2></div><p>বিদেশে কাজের সুযোগ খোঁজা থেকে আবেদন ব্যবস্থাপনা—প্রয়োজনীয় সেবাগুলো সহজভাবে এক জায়গায়।</p></div>
            <div className="service-grid">
              <article className="service-card"><div className="service-number">01</div><div className="service-icon">⌕</div><h3>চাকরির সুযোগ</h3><p>বিভিন্ন দেশ ও পেশার প্রকাশিত নিয়োগ বিজ্ঞপ্তি দেখুন।</p><Link href="/jobs">বিজ্ঞপ্তি দেখুন <span>→</span></Link></article>
              <article className="service-card service-featured"><div className="service-number">02</div><div className="service-icon">▤</div><h3>প্রার্থী প্রোফাইল</h3><p>নিজের তথ্য ও প্রয়োজনীয় নথি দিয়ে একটি প্রোফাইল তৈরি করুন।</p><Link href="/register">নিবন্ধন করুন <span>→</span></Link></article>
              <article className="service-card"><div className="service-number">03</div><div className="service-icon">◷</div><h3>আবেদন ট্র্যাকিং</h3><p>নিজের আবেদন, আপডেট ও সাক্ষাৎকারের তথ্য অনুসরণ করুন।</p><Link href="/dashboard">ড্যাশবোর্ডে যান <span>→</span></Link></article>
            </div>
          </div>
        </section>

        <section className="section process-section">
          <div className="wrap process-wrap">
            <div className="process-intro"><span className="section-kicker">HOW IT WORKS</span><h2>শুরু করুন মাত্র<br />তিনটি ধাপে</h2><p>অনলাইন পোর্টাল ব্যবহার করে আপনার আবেদন প্রক্রিয়ার তথ্য গুছিয়ে রাখুন।</p><Link className="text-link" href="/register">এখনই শুরু করুন <span>→</span></Link></div>
            <div className="steps">
              <div className="step"><div className="step-count">১</div><div><h3>অ্যাকাউন্ট তৈরি করুন</h3><p>সঠিক তথ্য দিয়ে নিবন্ধন করে নিজের প্রার্থী প্রোফাইল খুলুন।</p></div></div>
              <div className="step"><div className="step-count">২</div><div><h3>সুযোগ খুঁজে আবেদন করুন</h3><p>আপনার যোগ্যতার সঙ্গে মানানসই বিজ্ঞপ্তি দেখে আবেদন জমা দিন।</p></div></div>
              <div className="step"><div className="step-count">৩</div><div><h3>আবেদনের অগ্রগতি দেখুন</h3><p>ড্যাশবোর্ডে Application ID ও আবেদনের সর্বশেষ অবস্থা দেখুন।</p></div></div>
            </div>
          </div>
        </section>

        <section className="section jobs-section">
          <div className="wrap">
            <div className="jobs-heading"><div><span className="section-kicker">LATEST OPPORTUNITIES</span><h2>সাম্প্রতিক চাকরির বিজ্ঞপ্তি</h2><p>প্রকাশিত নিয়োগের বিস্তারিত দেখে আবেদন করুন।</p></div><Link className="btn btn-outline-dark" href="/jobs">সব বিজ্ঞপ্তি দেখুন <span>→</span></Link></div>
            {!databaseAvailable && <p className="notice">চাকরির তথ্য এই মুহূর্তে লোড করা যাচ্ছে না। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন অথবা সকল বিজ্ঞপ্তি পেজ দেখুন।</p>}
            {databaseAvailable && jobs.length === 0 && <div className="empty-jobs"><span className="empty-icon">▤</span><div><h3>চাকরির বিজ্ঞপ্তি দেখতে প্রস্তুত?</h3><p>বর্তমান প্রকাশিত বিজ্ঞপ্তিগুলো দেখতে চাকরির তালিকায় যান।</p></div><Link href="/jobs" className="btn btn-primary">বিজ্ঞপ্তি দেখুন →</Link></div>}
            {jobs.length > 0 && <div className="job-grid">{jobs.map((job) => <article className="job-card" key={job.id}><span className="job-category">{job.category || 'বিদেশে চাকরি'}</span><h3>{job.title}</h3><p className="job-location">⌖ {job.city ? job.city + ', ' : ''}{job.country}</p><div className="job-meta"><span>{job.employment_type || 'Full-time'}</span><strong>{job.salary_min != null ? `${job.salary_min} ${job.salary_currency || ''}${job.salary_max != null ? ` – ${job.salary_max}` : ''}` : 'বেতন বিজ্ঞপ্তি অনুযায়ী'}</strong></div><Link href={`/jobs/${job.id}`}>বিস্তারিত ও আবেদন <span>→</span></Link></article>)}</div>}
          </div>
        </section>

        <section className="cta-section"><div className="wrap cta-inner"><div><span className="section-kicker">TAKE THE NEXT STEP</span><h2>আপনার নতুন সম্ভাবনার<br />যাত্রা শুরু হোক এখান থেকেই।</h2><p>আজই প্রোফাইল তৈরি করুন এবং প্রকাশিত চাকরির সুযোগগুলো দেখুন।</p></div><div className="cta-actions"><Link href="/register" className="btn btn-white">প্রার্থী হিসেবে নিবন্ধন →</Link><Link href="/jobs" className="cta-secondary">চাকরি খুঁজুন</Link></div></div></section>

        <section className="contact-section"><div className="wrap contact-layout"><div><span className="section-kicker">GET IN TOUCH</span><h2>কথা বলতে চান?</h2><p>নিয়োগ ও পোর্টাল সংক্রান্ত তথ্যের জন্য CAF OVERSEAS-এর সঙ্গে যোগাযোগ করুন।</p></div><div className="contact-grid"><a className="contact-card" href="tel:01632314828"><span>ফোন</span><strong>01632314828</strong></a><a className="contact-card" href="tel:01319399004"><span>ফোন</span><strong>01319399004</strong></a><a className="contact-card" href="mailto:cafoverseas@gmail.com"><span>ইমেইল</span><strong>cafoverseas@gmail.com</strong></a></div></div></section>
      </main>

      <footer className="footer"><div className="wrap footer-main"><div><Link className="footer-brand" href="/">CAF <span>OVERSEAS</span></Link><p>International Recruitment &amp; Career Services</p></div><div className="footer-links"><Link href="/jobs">চাকরির বিজ্ঞপ্তি</Link><Link href="/register">নিবন্ধন</Link><Link href="/login">লগইন</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div></div><div className="wrap footer-bottom"><span>© {new Date().getFullYear()} CAF OVERSEAS. All rights reserved.</span><span>Built for better career connections.</span></div></footer>
    </>
  );
}
