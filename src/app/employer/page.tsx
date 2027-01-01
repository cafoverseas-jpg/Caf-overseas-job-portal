import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { signOut } from '@/app/auth-actions';

export const dynamic = 'force-dynamic';

export default async function EmployerPortal() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles').select('role,full_name').eq('id', user.id).maybeSingle();
  if (!profile || profile.role !== 'employer') redirect('/dashboard');

  const { data: memberships, error: membershipError } = await supabase
    .from('employer_members')
    .select('employer_id,member_role,employer:employers(company_name,country,verification_status)')
    .eq('user_id', user.id);

  if (membershipError) {
    return <main className="wrap section"><Link href="/">← হোম</Link><h1>Employer Portal</h1><p className="notice">Employer Portal-এর Database Migration 008 এখনো চালু হয়নি।</p></main>;
  }

  const employerIds = (memberships || []).map((m: any) => m.employer_id);
  const [{ data: jobs }, { data: applications }] = employerIds.length
    ? await Promise.all([
        supabase.from('jobs').select('id,title,country,status,created_at').in('employer_id', employerIds).order('created_at', { ascending: false }),
        supabase.from('employer_application_summaries').select('id,application_number,status,created_at,job_title,employer_id').in('employer_id', employerIds).order('created_at', { ascending: false }).limit(100)
      ])
    : [{ data: [] }, { data: [] }];

  const allowedApplications = applications || [];

  return <main className="wrap section">
    <Link href="/">← ওয়েবসাইট</Link>
    <h1 style={{ color: 'var(--navy)' }}>CAF OVERSEAS · Employer Portal</h1>
    <p className="muted">স্বাগতম, {profile.full_name || user.email}</p>
    <form action={signOut}><button className="btn light" type="submit">লগআউট</button></form>
    <h2 style={{ marginTop: 28 }}>আপনার প্রতিষ্ঠানের তথ্য</h2>
    <div className="cards">
      {(memberships || []).map((m: any) => <article className="card" key={m.employer_id}>
        <h3>{m.employer?.company_name || 'প্রতিষ্ঠান'}</h3>
        <p className="meta">{m.employer?.country} · যাচাই: {m.employer?.verification_status}</p>
        <p className="meta">আপনার ভূমিকা: {m.member_role}</p>
      </article>)}
      {!memberships?.length && <p className="notice">আপনার অ্যাকাউন্টে এখনো কোনো প্রতিষ্ঠান যুক্ত করা হয়নি। CAF OVERSEAS Admin-এর সঙ্গে যোগাযোগ করুন।</p>}
    </div>
    <h2 style={{ marginTop: 28 }}>চাকরির বিজ্ঞপ্তি</h2>
    <div className="cards">
      {(jobs || []).map((j: any) => <article className="card" key={j.id}><h3>{j.title}</h3><p className="meta">{j.country} · {j.status}</p></article>)}
      {!jobs?.length && <p className="notice">এখনো কোনো চাকরি যুক্ত নেই।</p>}
    </div>
    <h2 style={{ marginTop: 28 }}>আবেদনসমূহ</h2>
    <div className="cards">
      {allowedApplications.map((a: any) => <article className="card" key={a.id}>
        <h3>{a.application_number}</h3><p className="meta">{a.job_title} · {a.status}</p>
        <small className="muted">{new Date(a.created_at).toLocaleDateString('bn-BD')}</small>
      </article>)}
      {!allowedApplications.length && <p className="notice">এখনো কোনো আবেদন নেই।</p>}
    </div>
    <p className="notice" style={{ marginTop: 24 }}>প্রার্থীর ব্যক্তিগত CV ও পরিচয়পত্রের অ্যাক্সেস Admin-এর নিয়ন্ত্রণে থাকবে। নিয়োগকর্তা কেবল নিজের প্রতিষ্ঠানের চাকরি ও সংশ্লিষ্ট আবেদনের সারসংক্ষেপ দেখতে পারবেন।</p>
  </main>;
}
