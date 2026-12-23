const TZ = "Asia/Jakarta";
function localParts(date) {
  const p = new Intl.DateTimeFormat("en-CA",{timeZone:TZ,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}).formatToParts(date);
  return Object.fromEntries(p.map(x=>[x.type,x.value]));
}
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"Content-Type, Authorization","Access-Control-Allow-Methods":"GET, POST, OPTIONS"}});}
function cors(){return new Response(null,{status:204,headers:{"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"Content-Type, Authorization","Access-Control-Allow-Methods":"GET, POST, OPTIONS"}});}
async function admin(req,env){return req.headers.get("Authorization")==="Bearer "+env.ADMIN_TOKEN;}
export default {
 async fetch(req,env){
  if(req.method==="OPTIONS")return cors();
  const url=new URL(req.url), now=new Date(), p=localParts(now);
  try{
   if(url.pathname==="/api/time"&&req.method==="GET")return json({utc:now.toISOString(),timezone:TZ});
   if(url.pathname==="/api/employees"&&req.method==="GET"){
    const {results}=await env.DB.prepare("SELECT id,name,employee_code FROM employees WHERE active=1 ORDER BY name").all();
    return json({employees:results});
   }
   if(url.pathname==="/api/attendance"&&req.method==="POST"){
    const form=await req.formData(), employeeId=String(form.get("employee_id")||""), project=String(form.get("project")||"").trim(), notes=String(form.get("notes")||"").trim(), photo=form.get("photo");
    if(!employeeId||!project||!(photo instanceof File))return json({error:"Nama, proyek, dan foto wajib diisi."},400);
    if(photo.size>5*1024*1024)return json({error:"Ukuran foto maksimal 5 MB."},400);
    if(!["image/jpeg","image/png","image/webp"].includes(photo.type))return json({error:"Format foto harus JPG, PNG, atau WEBP."},400);
    const emp=await env.DB.prepare("SELECT id,name FROM employees WHERE id=? AND active=1").bind(employeeId).first();
    if(!emp)return json({error:"Karyawan tidak ditemukan atau tidak aktif."},404);
    const status=p.hour<"09"?"HADIR":"TERLAMBAT", date=`${p.year}-${p.month}-${p.day}`, time=`${p.hour}:${p.minute}:${p.second}`;
    const id=crypto.randomUUID(), key=`attendance/${date}/${id}.jpg`;
    await env.PHOTOS.put(key,photo.stream(),{httpMetadata:{contentType:photo.type}});
    try{
      await env.DB.prepare("INSERT INTO attendance(id,employee_id,project,notes,date,time,status,photo_key,created_at) VALUES(?,?,?,?,?,?,?,?,?)")
       .bind(id,employeeId,project,notes,date,time,status,key,now.toISOString()).run();
    }catch(e){await env.PHOTOS.delete(key);if(String(e).includes("UNIQUE"))return json({error:"Karyawan ini sudah melakukan absensi hari ini."},409);throw e;}
    return json({success:true,status,time,date});
   }
   if(url.pathname==="/api/admin/attendance"&&req.method==="GET"){
    if(!await admin(req,env))return json({error:"Token admin tidak valid."},401);
    const date=url.searchParams.get("date")||`${p.year}-${p.month}-${p.day}`, project=url.searchParams.get("project")||"";
    let q=env.DB.prepare(`SELECT a.date,a.time,e.name AS employee_name,a.project,a.status,a.photo_key
      FROM attendance a JOIN employees e ON e.id=a.employee_id
      WHERE a.date=? AND (?='' OR a.project LIKE '%'||?||'%') ORDER BY a.time DESC`).bind(date,project,project);
    const {results}=await q.all();
    return json({attendance:results.map(a=>({...a,photo_url:`${url.origin}/api/photo/${encodeURIComponent(a.photo_key)}`}))});
   }
   if(url.pathname.startsWith("/api/photo/")&&req.method==="GET"){
    if(!await admin(req,env))return json({error:"Akses ditolak."},401);
    const key=decodeURIComponent(url.pathname.slice("/api/photo/".length)), obj=await env.PHOTOS.get(key);
    if(!obj)return json({error:"Foto tidak ditemukan."},404);
    return new Response(obj.body,{headers:{"Content-Type":obj.httpMetadata?.contentType||"image/jpeg","Cache-Control":"private, no-store","Access-Control-Allow-Origin":"*"}});
   }
   return json({error:"Endpoint tidak ditemukan."},404);
  }catch(e){return json({error:"Kesalahan server: "+e.message},500);}
 }
};