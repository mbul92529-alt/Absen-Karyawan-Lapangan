// Isi alamat API setelah Worker Cloudflare selesai dipasang.
const API_BASE = "GANTI_DENGAN_URL_CLOUDFLARE_WORKER";
const $ = id => document.getElementById(id);
let stream = null, photoBlob = null, serverOffset = 0;
function msg(text, type=""){ $("message").textContent=text; $("message").className=type; }
function serverNow(){ return new Date(Date.now()+serverOffset); }
function updateClock(){ $("clock").textContent = new Intl.DateTimeFormat("id-ID",{dateStyle:"full",timeStyle:"medium",timeZone:"Asia/Jakarta"}).format(serverNow())+" WIB"; }
async function api(path, options={}) {
  const res=await fetch(API_BASE+path,options); const data=await res.json().catch(()=>({error:"Respons server tidak valid"}));
  if(!res.ok) throw new Error(data.error||"Permintaan gagal"); return data;
}
async function init(){
  try{
    const t0=Date.now(), info=await api("/api/time"), t1=Date.now();
    serverOffset=new Date(info.utc).getTime()-((t0+t1)/2); updateClock(); setInterval(updateClock,1000);
    const list=await api("/api/employees");
    $("employee").innerHTML='<option value="">Pilih nama karyawan</option>'+list.employees.map(e=>`<option value="${e.id}">${escapeHtml(e.name)}${e.employee_code?" — "+escapeHtml(e.employee_code):""}</option>`).join("");
  }catch(e){ $("employee").innerHTML='<option value="">Daftar karyawan belum tersedia</option>'; msg("Koneksi API belum siap: "+e.message,"err"); }
}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
$("startCamera").onclick=async()=>{
  try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"user"},audio:false});$("video").srcObject=stream;$("cameraHint").hidden=true;$("takePhoto").disabled=false;msg("Kamera aktif. Pastikan wajah terlihat jelas.","ok");}
  catch(e){msg("Tidak dapat membuka kamera. Izinkan akses kamera dan gunakan HTTPS.","err");}
};
$("takePhoto").onclick=()=>{
  const v=$("video"),c=$("canvas"); if(!v.videoWidth){msg("Kamera belum siap.","err");return;}
  c.width=v.videoWidth;c.height=v.videoHeight;c.getContext("2d").drawImage(v,0,0);
  c.toBlob(blob=>{photoBlob=blob;$("preview").src=URL.createObjectURL(blob);$("preview").hidden=false;$("submit").disabled=false;msg("Foto siap dikirim.","ok");},"image/jpeg",0.82);
};
$("submit").onclick=async()=>{
  if(!$("employee").value||!$("project").value.trim()||!photoBlob){msg("Lengkapi nama, proyek, dan foto wajah.","err");return;}
  const btn=$("submit");btn.disabled=true;msg("Mengirim absensi…");
  try{
    const form=new FormData();form.append("employee_id",$("employee").value);form.append("project",$("project").value.trim());form.append("notes",$("notes").value.trim());form.append("photo",photoBlob,"attendance.jpg");
    const result=await api("/api/attendance",{method:"POST",body:form});
    msg(`Absensi berhasil. Status: ${result.status}. Waktu server: ${result.time} WIB.`,"ok");
    photoBlob=null;$("preview").hidden=true;$("takePhoto").disabled=true;
    if(stream)stream.getTracks().forEach(t=>t.stop());
    $("video").srcObject=null;$("cameraHint").hidden=false;
  }catch(e){msg(e.message,"err");}
  finally{btn.disabled=!photoBlob;}
};
init();