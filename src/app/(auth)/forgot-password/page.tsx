'use client';
import Link from 'next/link';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
export default function ForgotPassword(){
 const [email,setEmail]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setMessage('');try{const supabase=createClient();const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:`${window.location.origin}/auth/callback?next=/reset-password`});if(error)throw error;setMessage('পাসওয়ার্ড রিসেটের লিংক পাঠানো হয়েছে। ইমেইল ইনবক্স ও স্প্যাম ফোল্ডার দেখুন।');}catch(err){setMessage(err instanceof Error?err.message:'অনুরোধ পাঠানো যায়নি।')}finally{setBusy(false)}}
 return <main className="wrap"><form className="formbox" onSubmit={submit}><Link href="/login">← লগইন</Link><h1>পাসওয়ার্ড পুনরুদ্ধার</h1><p className="muted">অ্যাকাউন্টের ইমেইল লিখুন। রিসেট লিংক পাঠানো হবে।</p><label>ইমেইল</label><input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/><button className="btn" disabled={busy} style={{width:'100%',marginTop:18}}>{busy?'পাঠানো হচ্ছে…':'রিসেট লিংক পাঠান'}</button>{message&&<p>{message}</p>}</form></main>
}
