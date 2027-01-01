'use client';
import {useRef,useState} from 'react';
import {createClient} from '@/lib/supabase/client';

export default function ApplyForm({jobId}:{jobId:string}){
 const [experience,setExperience]=useState(''),[file,setFile]=useState<File|null>(null),[consent,setConsent]=useState(false),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 const inputRef=useRef<HTMLInputElement>(null);
 async function submit(e:React.FormEvent){
  e.preventDefault();if(!consent)return;setBusy(true);setMessage('');let createdApplicationNumber:string|null=null;
  try{
   const s=createClient();const {data:{user}}=await s.auth.getUser();if(!user){location.href='/login';return;}
   if(file){const allowed=['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','image/jpeg','image/png'];if(!allowed.includes(file.type)||file.size>10*1024*1024)throw new Error('শুধু PDF/DOC/DOCX/JPG/PNG, সর্বোচ্চ ১০ MB');}
   const {data:app,error}=await s.from('applications').insert({job_id:jobId,applicant_id:user.id,experience_summary:experience,consent_at:new Date().toISOString()}).select('id,application_number').single();if(error)throw error;createdApplicationNumber=app.application_number;
   if(file){const ext=file.name.split('.').pop()?.toLowerCase()||'pdf',path=`${user.id}/${crypto.randomUUID()}.${ext}`;const {error:up}=await s.storage.from('candidate-documents').upload(path,file,{upsert:false,contentType:file.type});if(up)throw up;const {error:meta}=await s.from('private_documents').insert({applicant_id:user.id,application_id:app.id,document_type:'cv',storage_path:path,original_filename:file.name,mime_type:file.type,file_size_bytes:file.size});if(meta)throw meta;}
   setMessage(`আবেদন জমা হয়েছে। Application ID: ${app.application_number}`);setExperience('');setFile(null);if(inputRef.current)inputRef.current.value='';
  }catch(err){setMessage(createdApplicationNumber?`আবেদন জমা হয়েছে (ID: ${createdApplicationNumber}), তবে CV সংযুক্ত করতে সমস্যা হয়েছে। CAF OVERSEAS-এর সঙ্গে যোগাযোগ করুন।`:err instanceof Error?err.message:'আবেদন জমা দেওয়া যায়নি');}finally{setBusy(false);}
 }
 return <form className="formbox cv-apply-card" onSubmit={submit}>
  <div className="cv-form-heading"><span className="cv-kicker">YOUR APPLICATION</span><h2>এই চাকরিতে আবেদন করুন</h2><p>আপনার অভিজ্ঞতা ও CV জমা দিয়ে আবেদন সম্পন্ন করুন।</p></div>
  <label htmlFor="experience-summary">অভিজ্ঞতা / সংক্ষিপ্ত পরিচিতি</label>
  <textarea id="experience-summary" rows={5} value={experience} onChange={e=>setExperience(e.target.value)} placeholder="আপনার কাজের অভিজ্ঞতা, দক্ষতা ও সংক্ষিপ্ত পরিচিতি লিখুন"/>
  <label>আপনার CV বা প্রয়োজনীয় ডকুমেন্ট</label>
  <input ref={inputRef} className="cv-file-input" type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" onChange={e=>setFile(e.target.files?.[0]||null)}/>
  <button type="button" className="cv-dropzone" onClick={()=>inputRef.current?.click()} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();inputRef.current?.click();}}}>
   <span className="cv-upload-icon">↑</span><strong>{file?'ফাইল পরিবর্তন করুন':'CV ফাইল নির্বাচন করুন'}</strong><span>{file?file.name:'PDF, DOC, DOCX, JPG অথবা PNG'}</span><small>সর্বোচ্চ ফাইল সাইজ ১০ MB</small>
  </button>
  <label className="cv-consent"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} required/>আমি নিশ্চিত করছি যে দেওয়া তথ্য সঠিক এবং আবেদন প্রক্রিয়ায় ব্যবহারের সম্মতি দিচ্ছি।</label>
  <button className="btn cv-submit" disabled={busy||!consent}>{busy?'জমা হচ্ছে…':'আবেদন জমা দিন'}</button>
  {message&&<p className={message.startsWith('আবেদন জমা')?'success':'error'} role="status">{message}</p>}
  <p className="cv-privacy">আপনার ডকুমেন্ট ব্যক্তিগত candidate-documents storage-এ সংরক্ষিত হয়।</p>
 </form>;
}
