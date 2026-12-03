import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();
const app=express(); app.use(cors({origin:process.env.CLIENT_ORIGIN?.split(',')||true})); app.use(express.json());
app.get('/api/health',(_,res)=>res.json({status:'ok',name:'Intilaq API'}));
app.get('/api/jobs',async(_,res)=>{
  const {JOBS_API_URL,JOBS_API_KEY,JOBS_API_HOST}=process.env;
  if(!JOBS_API_URL||!JOBS_API_KEY)return res.json({source:'demo',jobs:[]});
  try{
    const headers={'X-RapidAPI-Key':JOBS_API_KEY}; if(JOBS_API_HOST)headers['X-RapidAPI-Host']=JOBS_API_HOST;
    const response=await fetch(JOBS_API_URL,{headers}); if(!response.ok) return res.status(response.status).json({error:'تعذر جلب الوظائف من المصدر'});
    const payload=await response.json();
    // تختلف بنية النتائج بين مزودي الوظائف؛ نعيد البيانات الخام ليتم ضبط المحوّل بعد تحديد API المستخدم.
    const rows=Array.isArray(payload)?payload:(payload.jobs||payload.data||payload.results||[]);
    const jobs=rows.map((j,i)=>({id:j.id||j.job_id||i+1,title:j.title||j.job_title||'وظيفة شاغرة',company:j.company||j.company_name||'جهة توظيف',city:j.city||j.location||'غير محدد',type:j.job_type||j.employment_type||'دوام كامل',level:j.experience||'غير محدد',salary:j.salary||'يحدد لاحقًا',category:j.category||'أخرى',posted:j.posted_at||j.date_posted||'حديثًا',tag:'فرصة وظيفية',color:'mint',description:j.description||j.job_description||'',url:j.url||j.apply_url||j.job_url||''}));
    res.json({source:'api',jobs,rawCount:rows.length});
  }catch(error){console.error(error);res.status(500).json({error:'حدث خطأ أثناء الاتصال بمصدر الوظائف'});}
});
const port=process.env.PORT||4000; app.listen(port,()=>console.log(`Intilaq API listening on ${port}`));
