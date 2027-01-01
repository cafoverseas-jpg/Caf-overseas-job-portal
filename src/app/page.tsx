import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function Home() {
  let jobs: any[] = [];
  let configured = true;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from('jobs')
      .select('id,title,country,city,category,employment_type,salary_min,salary_max,salary_currency')
      .eq('status', 'published').order('created_at', { ascending: false }).limit(6);
    if (error) throw error;
    jobs = data || [];
  } catch {
    configured = false;
  }

  return (
    <>
      <div className="topbar"><div className="wrap">CAF OVERSEAS · International Recruitment &amp; Career Services</div></div>
      <header className="wrap nav">
        <Link className="brand" href="/">CAF <span>OVERSEAS</span></Link>
        <nav className="links">
          <Link href="/jobs">চাকরি খুঁজুন</Link><Link href="/dashboard">আমার আবেদন</Link>
          <Link href="/login">লগইন</Link><Link className="btn" href="/register">রেজিস্ট্রেশন</Link>
        </nav>
      </header>
      <main>
        <section className="hero"><div className="wrap">
          <span className="tag">YOUR CAREER · OUR COMMITMENT</span>
          <h1>বিশ্বজুড়ে আপনার ক্যারিয়ারের নতুন সম্ভাবনা</h1>
          <p>বিদেশে কাজের সুযোগ খুঁজুন, নিজের প্রোফাইল তৈরি করুন এবং অনলাইনে আবেদনের অগ্রগতি অনুসরণ করুন—একটি প্ল্যাটফর্মে।</p>
          <form className="search" action="/jobs"><input name="q" placeholder="পদ, দেশ বা কাজের ধরন লিখুন" /><button className="btn blue">চাকরি খুঁজুন</button></form>
        </div></section>
        <section className="section wrap">
          <h2>সাম্প্রতিক চাকরির বিজ্ঞপ্তি</h2><p className="sub">প্রকাশিত সুযোগগুলো দেখুন এবং বিস্তারিত জেনে আবেদন করুন।</p>
          {!configured && <p className="notice">ডেটাবেস সংযোগ এখনো কনফিগার করা হয়নি।</p>}
          {configured && !jobs.length && <p className="notice">CAF OVERSEAS-এর প্রকাশিত ৩টি নিয়োগ বিজ্ঞপ্তি দেখতে <Link href="/jobs">চাকরির বিজ্ঞপ্তি</Link> পেজে যান। এগুলো সরবরাহকৃত সার্কুলারের তথ্য; নিয়োগকর্তার স্বাধীন যাচাই সম্পন্ন হয়েছে—এমন দাবি করা হচ্ছে না।</p>}
          <div className="cards">{jobs.map(j => <article className="card" key={j.id}>
            <span className="tag">{j.category || 'Overseas Opportunity'}</span><h3>{j.title}</h3>
            <p className="meta">{j.city ? j.city + ', ' : ''}{j.country}<br />{j.employment_type || 'Full-time'}<br />
              {j.salary_min ?? 'বেতন বিজ্ঞপ্তি অনুযায়ী'} {j.salary_currency}{j.salary_max != null ? ` – ${j.salary_max}` : ''}</p>
            <Link className="btn light" href={`/jobs/${j.id}`}>বিস্তারিত দেখুন</Link>
          </article>)}</div>
          <p style={{ marginTop: 24 }}><Link className="btn blue" href="/jobs">সব চাকরি দেখুন</Link></p>
        </section>
        <section className="section" style={{ background: 'var(--pale)' }}><div className="wrap">
          <h2>আবেদনের সহজ ধাপ</h2><div className="cards">
            <div className="card"><h3>১. অ্যাকাউন্ট তৈরি</h3><p className="meta">নিজের তথ্য দিয়ে নিরাপদ প্রোফাইল খুলুন।</p></div>
            <div className="card"><h3>২. চাকরি নির্বাচন</h3><p className="meta">দেশ ও কাজের ধরন অনুযায়ী সুযোগ খুঁজুন।</p></div>
            <div className="card"><h3>৩. আবেদন ট্র্যাক</h3><p className="meta">আবেদন জমা দিয়ে Application ID ও অবস্থা দেখুন।</p></div>
          </div>
        </div></section>
        <section className="section wrap"><p className="notice"><b>সতর্কতা:</b> নিয়োগকর্তা, চাকরির চাহিদাপত্র, বেতন, ভিসা ও নিয়োগ-অনুমতির তথ্য যাচাই না করে কোনো অর্থ প্রদান করবেন না।</p></section>
        <section className="contact-section"><div className="wrap">
          <h2>যোগাযোগ করুন</h2><p>CAF OVERSEAS-এর সঙ্গে যোগাযোগের জন্য নিচের নম্বর বা ইমেইল ব্যবহার করুন।</p>
          <div className="contact-grid">
            <a className="contact-card" href="tel:01632314828"><span>ফোন</span><strong>01632314828</strong></a>
            <a className="contact-card" href="tel:01319399004"><span>ফোন</span><strong>01319399004</strong></a>
            <a className="contact-card" href="mailto:cafoverseas@gmail.com"><span>ইমেইল</span><strong>cafoverseas@gmail.com</strong></a>
          </div>
        </div></section>
      </main>
      <footer className="footer"><div className="wrap"><b>CAF OVERSEAS</b><p>International recruitment information and applicant services.</p>
        <small>© {new Date().getFullYear()} CAF OVERSEAS. All rights reserved. · <Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link></small>
      </div></footer>
    </>
  );
}
