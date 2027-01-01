'use client';
import Link from 'next/link';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
export default function ResetPassword(){
 const [password,setPassword]=useState(''),[confirm,setConfirm]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 async function submit(e:React.FormEvent){e.preventDefault();if(password!==confirm){setMessage('দুটি পাসওয়ার্ড মিলছে না।');return;}setBusy(true);setMessage('');try{const supabase=createClient();const {error}=await supabase.auth.updateUser({password});if(error)throw error;setMessage('পাসওয়ার্ড পরিবর্তন হয়েছে। এখন লগইন করতে পারবেন।');}catch(err){setMessage(err instanceof Error?err.message:'পাসওয়ার্ড পরিবর্তন করা যায়নি। ইমেইলের রিসেট লিংক থেকে আবার প্রবেশ করুন।')}finally{setBusy(false)}}
 return <main className="wrap"><form className="formbox" onSubmit={submit}><Link href="/login">← লগইন</Link><h1>নতুন পাসওয়ার্ড</h1><label>নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)</label><input type="password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)}/><label>আবার লিখুন</label><input type="password" minLength={8} required value={confirm} onChange={e=>setConfirm(e.target.value)}/><button className="btn" disabled={busy} style={{width:'100%',marginTop:18}}>{busy?'সংরক্ষণ হচ্ছে…':'পাসওয়ার্ড পরিবর্তন করুন'}</button>{message&&<p>{message}</p>}</form></main>
}
