import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
export const dynamic='force-dynamic';
export async function GET(){
 const s=await createClient();const {data:{user}}=await s.auth.getUser();
 if(!user)return NextResponse.json({error:'Unauthorized'},{status:401});
 const {data:profile}=await s.from('profiles').select('role').eq('id',user.id).maybeSingle();
 if(!profile||!['admin','staff'].includes(profile.role))return NextResponse.json({error:'Forbidden'},{status:403});
 const {data,error}=await s.from('applications').select('application_number,status,created_at,experience_summary,job:jobs(title,country),applicant:profiles(full_name,phone)').order('created_at',{ascending:false}).limit(5000);
 if(error)return NextResponse.json({error:'Export failed'},{status:500});
 const cell=(v:unknown)=>{let x=String(v??'');if(/^[=+\-@\t\r]/.test(x))x="'"+x;return /[",\n\r]/.test(x)?'"'+x.replace(/"/g,'""')+'"':x;};
 const rows=[['Application ID','Status','Applied At','Applicant','Phone','Job','Country','Experience'],...(data||[]).map((a:any)=>[a.application_number,a.status,a.created_at,a.applicant?.full_name,a.applicant?.phone,a.job?.title,a.job?.country,a.experience_summary])];
 const csv='\uFEFF'+rows.map(row=>row.map(cell).join(',')).join('\r\n');
 return new NextResponse(csv,{headers:{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="caf-overseas-applications.csv"','Cache-Control':'no-store'}});
}
