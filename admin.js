const API_BASE="GANTI_DENGAN_URL_CLOUDFLARE_WORKER";
const $=id=>document.getElementById(id);
$("date").value=new Date().toLocaleDateString("en-CA",{timeZone:"Asia/Jakarta"});
$("load").onclick=async()=>{
 const token=$("token").value.trim();if(!token){$("message").textContent="Token admin wajib diisi.";return;}
 $("message").textContent="Memuat…";
 try{
  const u=new URL(API_BASE+"/api/admin/attendance");u.searchParams.set("date",$("date").value);if($("project").value.trim())u.searchParams.set("project",$("project").value.trim());
  const r=await fetch(u,{headers:{Authorization:"Bearer "+token}});const d=await r.json();if(!r.ok)throw Error(d.error||"Gagal mengambil data");
  $("rows").innerHTML=d.attendance.map((a,i)=>`<tr><td>${a.date}</td><td>${a.time}</td><td>${esc(a.employee_name)}</td><td>${esc(a.project)}</td><td><b class="${a.status==="TERLAMBAT"?"err":"ok"}">${a.status}</b></td><td><span id="photo-${i}">Memuat foto…</span></td></tr>`).join("")||'<tr><td colspan="6">Belum ada data.</td></tr>';
  $("message").textContent=`${d.attendance.length} data ditemukan.`;
  d.attendance.forEach(async(a,i)=>{
   if(!a.photo_url)return;
   try{
    const pr=await fetch(a.photo_url,{headers:{Authorization:"Bearer "+token}});
    if(!pr.ok)throw Error("Foto tidak dapat dibuka");
    const blob=await pr.blob(),src=URL.createObjectURL(blob),img=document.createElement("img");
    img.src=src;img.alt="Foto "+a.employee_name;img.title="Buka foto ukuran penuh";
    const link=document.createElement("a");link.href=src;link.target="_blank";link.rel="noopener";link.appendChild(img);
    const holder=$("photo-"+i);if(holder)holder.replaceWith(link);
   }catch(e){const holder=$("photo-"+i);if(holder)holder.textContent="Gagal memuat";}
  });
 }catch(e){$("message").textContent=e.message;}
};
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}