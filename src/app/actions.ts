'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
async function requireStaff(){const s=await createClient();const {data:{user}}=await s.auth.getUser();if(!user)redirect('/login');const {data:p}=await s.from('profiles').select('role').eq('id',user.id).maybeSingle();if(!p||!['admin','staff'].includes(p.role))throw new Error('à¦à¦‡ à¦•à¦¾à¦œà§‡à¦° à¦…à¦¨à§à¦®à¦¤à¦¿ à¦¨à§‡à¦‡');return {s,user,role:p.role};}
async function requireAdmin(){const ctx=await requireStaff();if(ctx.role!=='admin')throw new Error('à¦à¦‡ à¦•à¦¾à¦œà¦Ÿà¦¿ à¦¶à§à¦§à§ Admin à¦•à¦°à¦¤à§‡ à¦ªà¦¾à¦°à¦¬à§‡à¦¨');return ctx;}
export async function createEmployer(form:FormData){const {s}=await requireStaff();const company_name=String(form.get('company_name')||'').trim(),country=String(form.get('country')||'').trim();if(!company_name||!country)throw new Error('à¦ªà§à¦°à¦¤à¦¿à¦·à§à¦ à¦¾à¦¨à§‡à¦° à¦¨à¦¾à¦® à¦“ à¦¦à§‡à¦¶ à¦†à¦¬à¦¶à§à¦¯à¦•');const {error}=await s.from('employers').insert({company_name,country,contact_name:String(form.get('contact_name')||'').trim()||null,contact_email:String(form.get('contact_email')||'').trim()||null,contact_phone:String(form.get('contact_phone')||'').trim()||null});if(error)throw new Error(error.message);revalidatePath('/admin');}
export async function setEmployerVerification(form:FormData){const {s}=await requireAdmin();const id=String(form.get('employer_id')||''),verification_status=String(form.get('verification_status')||''),verification_reference=String(form.get('verification_reference')||'').trim();if(!id||!['verified','rejected','pending'].includes(verification_status))throw new Error('à¦…à¦¬à§ˆà¦§ à¦¤à¦¥à§à¦¯');if(verification_status==='verified'&&!verification_reference){redirect('/admin?error=verification_reference_required');}const {error}=await s.from('employers').update({verification_status,verification_reference:verification_reference||null}).eq('id',id);if(error)throw new Error(error.message);revalidatePath('/admin');}
export async function createJob(form:FormData){const {s,user}=await requireStaff();const title=String(form.get('title')||'').trim(),country=String(form.get('country')||'').trim(),description=String(form.get('description')||'').trim(),employer_id=String(form.get('employer_id')||'');if(!title||!country||!description||!employer_id)throw new Error('à¦ªà¦¦, à¦¦à§‡à¦¶, à¦¨à¦¿à¦¯à¦¼à§‹à¦—à¦•à¦°à§à¦¤à¦¾ à¦“ à¦¬à¦¿à¦¬à¦°à¦£ à¦†à¦¬à¦¶à§à¦¯à¦•');if(title.length>160||country.length>100||description.length>12000)throw new Error('à¦šà¦¾à¦•à¦°à¦¿à¦° à¦¤à¦¥à§à¦¯à§‡à¦° à¦¦à§ˆà¦°à§à¦˜à§à¦¯ à¦¸à§€à¦®à¦¾ à¦…à¦¤à¦¿à¦•à§à¦°à¦® à¦•à¦°à§‡à¦›à§‡');const status=String(form.get('status')||'draft');if(!['draft','published'].includes(status))throw new Error('à¦…à¦¬à§ˆà¦§ à¦ªà§à¦°à¦•à¦¾à¦¶ à¦…à¦¬à¦¸à§à¦¥à¦¾');const {data:employer}=await s.from('employers').select('verification_status').eq('id',employer_id).single();if(!employer||employer.verification_status!=='verified')throw new Error('à¦¯à¦¾à¦šà¦¾à¦‡à¦•à§ƒà¦¤ à¦¨à¦¿à¦¯à¦¼à§‹à¦—à¦•à¦°à§à¦¤à¦¾ à¦›à¦¾à¦¡à¦¼à¦¾ à¦šà¦¾à¦•à¦°à¦¿ à¦ªà§à¦°à¦•à¦¾à¦¶ à¦•à¦°à¦¾ à¦¯à¦¾à¦¬à§‡ à¦¨à¦¾');const min=String(form.get('salary_min')||''),max=String(form.get('salary_max')||'');const salaryMin=min?Number(min):null,salaryMax=max?Number(max):null;if((salaryMin!==null&&(!Number.isFinite(salaryMin)||salaryMin<0))||(salaryMax!==null&&(!Number.isFinite(salaryMax)||salaryMax<0))||(salaryMin!==null&&salaryMax!==null&&salaryMax<salaryMin))throw new Error('à¦¬à§‡à¦¤à¦¨à§‡à¦° à¦ªà¦°à¦¿à¦®à¦¾à¦£ à¦¸à¦ à¦¿à¦• à¦¨à¦¯à¦¼');const deadline=String(form.get('application_deadline')||'')||null;if(deadline&&(Number.isNaN(Date.parse(deadline))||deadline<new Date().toISOString().slice(0,10)))throw new Error('à¦†à¦¬à§‡à¦¦à¦¨à§‡à¦° à¦¶à§‡à¦· à¦¤à¦¾à¦°à¦¿à¦– à¦†à¦œà¦•à§‡à¦° à¦¬à¦¾ à¦­à¦¬à¦¿à¦·à§à¦¯à¦¤à§‡à¦° à¦¹à¦¤à§‡ à¦¹à¦¬à§‡');const currency=String(form.get('salary_currency')||'USD').trim().toUpperCase();if(!/^[A-Z]{3}$/.test(currency))throw new Error('à¦®à§à¦¦à§à¦°à¦¾à¦° à¦•à§‹à¦¡ à§© à¦…à¦•à§à¦·à¦°à§‡à¦° à¦¹à¦¤à§‡ à¦¹à¦¬à§‡');const {error}=await s.from('jobs').insert({title,country,description,employer_id,city:String(form.get('city')||'').trim()||null,category:String(form.get('category')||'').trim()||null,employment_type:String(form.get('employment_type')||'Full-time'),salary_currency:currency,salary_min:salaryMin,salary_max:salaryMax,requirements:String(form.get('requirements')||'').trim()||null,benefits:String(form.get('benefits')||'').trim()||null,application_deadline:deadline,status,created_by:user.id,published_at:status==='published'?new Date().toISOString():null});if(error)throw new Error(error.message);revalidatePath('/');revalidatePath('/jobs');revalidatePath('/admin');}
export async function updateApplicationStatus(form:FormData){const {s,user}=await requireStaff();const id=String(form.get('application_id')||''),status=String(form.get('status')||'');const allowed=['submitted','under_review','shortlisted','interview_scheduled','selected','rejected','completed','withdrawn'];if(!id||!allowed.includes(status))throw new Error('à¦…à¦¬à§ˆà¦§ à¦†à¦¬à§‡à¦¦à¦¨ à¦¬à¦¾ à¦¸à§à¦Ÿà§à¦¯à¦¾à¦Ÿà¦¾à¦¸');const {error}=await s.from('applications').update({status}).eq('id',id);if(error)throw new Error(error.message);
// Status history is captured by the database trigger.
revalidatePath('/admin');revalidatePath('/dashboard');}
export async function scheduleInterview(form:FormData){
 const {s}=await requireStaff();
 const application_id=String(form.get('application_id')||''),scheduled_at=String(form.get('scheduled_at')||''),mode=String(form.get('mode')||'');
 const scheduledDate=new Date(scheduled_at);
 if(!application_id||!scheduled_at||Number.isNaN(scheduledDate.getTime())||scheduledDate.getTime()<=Date.now()||!['in_person','video','phone'].includes(mode))throw new Error('à¦¸à¦¾à¦•à§à¦·à¦¾à§Žà¦•à¦¾à¦°à§‡à¦° à¦­à¦¬à¦¿à¦·à§à¦¯à§Ž à¦¤à¦¾à¦°à¦¿à¦–, à¦¸à¦®à¦¯à¦¼ à¦“ à¦®à¦¾à¦§à§à¦¯à¦® à¦¸à¦ à¦¿à¦•à¦­à¦¾à¦¬à§‡ à¦¦à¦¿à¦¨');
 const {error}=await s.rpc('portal_schedule_interview',{p_application_id:application_id,p_scheduled_at:scheduledDate.toISOString(),p_mode:mode,p_location_or_link:String(form.get('location_or_link')||'').trim()||null,p_notes:String(form.get('notes')||'').trim()||null});
 if(error)throw new Error(error.message);
 revalidatePath('/admin');revalidatePath('/dashboard');
}

export async function changeJobStatus(form:FormData){
 const {s}=await requireStaff();
 const id=String(form.get('job_id')||''),status=String(form.get('status')||'');
 if(!id||!['draft','published','paused','closed','archived'].includes(status)) throw new Error('à¦…à¦¬à§ˆà¦§ à¦šà¦¾à¦•à¦°à¦¿à¦° à¦…à¦¬à¦¸à§à¦¥à¦¾');
 const {data:job}=await s.from('jobs').select('employer_id').eq('id',id).maybeSingle();
 if(!job) throw new Error('à¦šà¦¾à¦•à¦°à¦¿à¦Ÿà¦¿ à¦ªà¦¾à¦“à¦¯à¦¼à¦¾ à¦¯à¦¾à¦¯à¦¼à¦¨à¦¿');
 if(status==='published'){const {data:e}=await s.from('employers').select('verification_status').eq('id',job.employer_id).maybeSingle();if(!e||e.verification_status!=='verified')throw new Error('à¦¯à¦¾à¦šà¦¾à¦‡à¦•à§ƒà¦¤ à¦¨à¦¿à¦¯à¦¼à§‹à¦—à¦•à¦°à§à¦¤à¦¾ à¦›à¦¾à¦¡à¦¼à¦¾ à¦ªà§à¦°à¦•à¦¾à¦¶ à¦•à¦°à¦¾ à¦¯à¦¾à¦¬à§‡ à¦¨à¦¾');}
 const {error}=await s.from('jobs').update({status,published_at:status==='published'?new Date().toISOString():undefined}).eq('id',id);
 if(error) throw new Error(error.message); revalidatePath('/');revalidatePath('/jobs');revalidatePath('/admin');
}

export async function markNotificationRead(form:FormData){
 const s=await createClient();const {data:{user}}=await s.auth.getUser();if(!user)redirect('/login');
 const id=String(form.get('notification_id')||'');if(!id)throw new Error('à¦¨à§‹à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦¶à¦¨ à¦ªà¦¾à¦“à¦¯à¦¼à¦¾ à¦¯à¦¾à¦¯à¦¼à¦¨à¦¿');
 const {error}=await s.from('notifications').update({read_at:new Date().toISOString()}).eq('id',id).eq('user_id',user.id);
 if(error)throw new Error(error.message);revalidatePath('/dashboard');
}

export async function assignEmployerMember(form:FormData){
 const {s}=await requireAdmin();
 const employer_id=String(form.get('employer_id')||'');
 const email=String(form.get('email')||'').trim().toLowerCase();
 const member_role=String(form.get('member_role')||'manager');
 if(!employer_id||!/^\S+@\S+\.\S+$/.test(email)||!['owner','manager','viewer'].includes(member_role)) throw new Error('à¦ªà§à¦°à¦¤à¦¿à¦·à§à¦ à¦¾à¦¨, à¦¸à¦ à¦¿à¦• à¦‡à¦®à§‡à¦‡à¦² à¦“ à¦­à§‚à¦®à¦¿à¦•à¦¾ à¦¦à¦¿à¦¨');
 const {error}=await s.rpc('portal_admin_add_employer_member',{p_employer_id:employer_id,p_email:email,p_member_role:member_role});
 if(error) throw new Error(error.message);
 revalidatePath('/admin');
}

