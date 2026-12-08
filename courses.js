/* موفق — الأساتذة، الدورات، فضاء الأستاذ */
"use strict";
const dtf=x=>new Date(+x).toLocaleString("ar-DZ",{dateStyle:"full",timeStyle:"short"});
const safeImg=(u,cls="cimg")=>/^https:\/\//.test(u||"")?`<img class="${cls}" src="${E(u)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:`<div class="${cls} ph">${ic("cap")}</div>`;
const priceTag=c=>!+c.price?`<span class="tchip">مجانية</span>`:c.now<c.price?`<s class="mu">${E(c.price)} دج</s> <b style="color:var(--rd)">${E(c.now)} دج</b>${c.saleEnd?` <span class="mu">إلى ${new Date(+c.saleEnd).toLocaleDateString("ar-DZ")}</span>`:""}`:`<b>${E(c.price)} دج</b>`;
const STATE={pending:"وصلك قيد المراجعة",coded:"أدخل رمز التفعيل",active:"مفعّلة",rejected:"الوصل مرفوض",revoked:"موقوفة"};
function modal(html){const o=document.createElement("div");o.className="ov";o.innerHTML=`<div class="md">${html}</div>`;document.body.appendChild(o);o.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>o.remove());return o}
const closeBtn=`<button type="button" class="btn w" data-close>إلغاء</button>`;
// يمنع الإرسال المزدوج
function once(btn,fn){btn.onclick=async()=>{btn.disabled=true;try{await fn()}finally{btn.disabled=false}}}
const readURL=f=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(f)});
function shrink(file,max=1200,limit=650000){return new Promise((res,rej)=>{const im=new Image();im.onload=()=>{let q=.8,k=Math.min(1,max/Math.max(im.width,im.height)),d;do{const c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);d=c.toDataURL("image/jpeg",q);k*=.85;q=Math.max(.5,q-.08)}while(d.length>limit);URL.revokeObjectURL(im.src);res(d)};im.onerror=()=>{toast("الملف ليس صورة صالحة");rej()};im.src=URL.createObjectURL(file)})}
const openCourse=id=>{S.cid=id;S.ctab="items";go("course")};

/* ===== قائمة الأساتذة ودوراتهم ===== */
const avatarT=t=>/^https:\/\//.test(t.img||"")?`<img class="ava" src="${E(t.img)}" alt="" referrerpolicy="no-referrer">`:`<div class="ava">${E((t.name||"؟")[0])}</div>`;
const empty=(text,extra="")=>`<div class="empty">${ic("cap")}<p>${text}</p>${extra}</div>`;
const count=n=>n===0?"لا دورات بعد":n===1?"دورة واحدة":n===2?"دورتان":n<=10?n+" دورات":n+" دورة";
function moreButtons(el){el.querySelectorAll(".clamp").forEach(p=>{if(p.scrollHeight<=p.clientHeight+2)return;const b=document.createElement("button");b.className="more";b.textContent="اقرأ المزيد";b.onclick=()=>{b.textContent=p.classList.toggle("open")?"أقل":"اقرأ المزيد"};p.after(b)})}
function teachers(m){if(S.teacher)return teacherPage(m,S.teacher);
 m.innerHTML=`<div class="phead"><h2>أساتذة موفق</h2><p>اختر أستاذك، تصفّح دوراته وسجّل في ما يناسبك.</p><input id="tq" class="search" type="search" placeholder="ابحث باسم الأستاذ أو المادة…" aria-label="بحث"></div><div class="chips" id="tch"></div><div id="tl">جارٍ التحميل…</div>
 <div class="card"><b>${ic("cap")} هل أنت أستاذ؟</b><p class="mu">أرسل طلبك، وبعد قبوله تعطيك الإدارة حسابك الخاص.</p>${S.me?`<input id="ta1" placeholder="الاسم الكامل"><input id="ta2" placeholder="المادة التي تدرّسها"><input id="ta3" placeholder="هاتف أو بريد للتواصل" dir="ltr"><button class="btn" id="tas">${ic("send")} أرسل طلبك</button>`:`<button class="btn" onclick="authModal()">${ic("user")} سجّل دخولك لتتقدّم</button>`}</div>`;
 if(S.me)once($("#tas"),async()=>{const r=await api("tapp.add",{name:$("#ta1").value,subject:$("#ta2").value,contact:$("#ta3").value});toast(r.err||"وصلنا طلبك");if(!r.err)["#ta1","#ta2","#ta3"].forEach(i=>$(i).value="")});
 api("teachers.list").then(r=>{const el=$("#tl");if(!el)return;if(r.err)return el.textContent=r.err;const L=r.d||[];let sub="";
  if(!L.length)return el.innerHTML=empty("قريباً… نجهّز لكم نخبة من أساتذة البكالوريا.");
  const subs=[...new Set(L.map(t=>t.subject).filter(Boolean))];
  const draw=()=>{const q=$("#tq").value.trim().toLowerCase(),F=L.filter(t=>(!sub||t.subject===sub)&&(t.name+" "+t.subject).toLowerCase().includes(q));
   $("#tch").innerHTML=subs.length>1?["",...subs].map(s=>`<button class="chip2 ${s===sub?"on":""}" data-s="${E(s)}">${E(s||"كل المواد")}</button>`).join(""):"";
   $("#tch").querySelectorAll("button").forEach(b=>b.onclick=()=>{sub=b.dataset.s;draw()});
   el.innerHTML=F.length?`<div class="cg">${F.map(t=>`<div class="tcard"><div class="tc-top">${avatarT(t)}<div><h3>${E(t.name)}</h3><span class="badge">${E(t.subject)}</span></div></div><div class="body">${t.bio?`<p class="clamp">${E(t.bio)}</p>`:""}${t.tracks?`<div class="meta"><span>${ic("study")}${E(t.tracks)}</span></div>`:""}<div class="foot">${t.tid?`<span class="meta"><span>${ic("lessons")}${count(t.courses)}</span></span><button class="btn wide" data-i="${L.indexOf(t)}">عرض الدورات</button>`:'<span class="mu">دوراته قريباً</span>'}</div></div></div>`).join("")}</div>`:empty("لا يوجد أستاذ بهذا البحث.");
   el.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{S.teacher=L[+b.dataset.i];route();scrollTo(0,0)});moreButtons(el)};
  $("#tq").oninput=draw;draw()})}
const off=c=>c.now<c.price?Math.round((1-c.now/c.price)*100):0;
const meta=c=>`<div class="meta"><span>${ic("play")}فيديوهات: ${c.videos}</span><span>${ic("file")}ملفات: ${c.files}</span></div>`;
async function teacherPage(m,t){m.innerHTML=`<button class="btn w" id="bk">رجوع إلى الأساتذة</button><div class="prof">${avatarT(t)}<div><h2>${E(t.name)}</h2><span class="badge red">${E(t.subject)}</span>${t.tracks?` <span class="badge">${E(t.tracks)}</span>`:""}${t.bio?`<p>${E(t.bio)}</p>`:""}</div></div><div id="cl">جارٍ التحميل…</div>`;
 $("#bk").onclick=()=>{S.teacher=null;route()};
 const [r,my]=await Promise.all([api("catalog",{tid:t.tid}),S.me?api("my.courses"):{d:[]}]),el=$("#cl");if(!el||S.teacher!==t)return;if(r.err)return el.textContent=r.err;
 const st=Object.fromEntries((my.d||[]).map(c=>[c.id,c.state])),L=r.d||[];
 el.innerHTML=L.length?`<div class="cg">${L.map((c,i)=>{const s=st[c.id];return `<div class="ccard"><div class="cover">${safeImg(c.img)}${off(c)?`<span class="badge red">تخفيض ${off(c)}%</span>`:""}${c.track?`<span class="badge">${E(c.track)}</span>`:""}</div><div class="body"><h3>${E(c.title)}</h3>${c.desc?`<p class="clamp pre">${E(c.desc)}</p>`:""}${meta(c)}<div class="foot"><div class="price">${priceTag(c)}</div>${s?`<span class="mu">${STATE[s]}</span>`:""}<button class="btn w wide" data-p="${i}">عرض محتوى الدورة</button><button class="btn wide" data-i="${i}">${s==="active"?"ادخل الدورة":s==="pending"?"تابع في دوراتي":s==="coded"?"أدخل الرمز":"سجّل في الدورة"}</button></div></div></div>`}).join("")}</div>`:empty("لا توجد دورات منشورة بعد.");
 el.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>previewCourse(L[+b.dataset.p].id));
 el.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{const c=L[+b.dataset.i],s=st[c.id];if(!S.me)return authModal();if(s==="active")return openCourse(c.id);if(s==="pending"||s==="coded")return go("mycourses");enrollForm(c)});moreButtons(el)}

/* ===== التسجيل والدفع ===== */
async function enrollForm(c){if(S.me.role!=="student")return toast("التسجيل مخصص لحسابات الطلبة");
 const p=+c.now>0?((await api("pay.info")).d||{}):null;
 const o=modal(`<h3>التسجيل في: ${E(c.title)}</h3>${p?`<div class="wn" style="border:2px solid var(--ink);border-radius:12px"><b>المبلغ: ${E(c.now)} دج</b>${p.name?`<div>باسم: ${E(p.name)}</div>`:""}${p.ccp?`<div>CCP: <b dir="ltr">${E(p.ccp)}</b></div>`:""}${p.rip?`<div>بريدي موب (RIP): <b dir="ltr">${E(p.rip)}</b></div>`:""}${!p.ccp&&!p.rip?"<div>معلومات الدفع لم تُضف بعد، تواصل مع الإدارة.</div>":""}
  <ol><li>ادفع المبلغ عبر CCP أو بريدي موب.</li><li>صوّر الوصل أو التقط شاشة العملية.</li><li>أرفق الصورة هنا وأرسل.</li><li>انتظر رمز التفعيل على بريدك، ثم أدخله في «دوراتي».</li></ol>${p.help?`<div class="pre">${E(p.help)}</div>`:""}</div>`:"<p>هذه الدورة مجانية.</p>"}
  <input id="e1" placeholder="الاسم" value="${E(S.me.first)}"><input id="e2" placeholder="اللقب" value="${E(S.me.last)}"><input id="e3" type="email" placeholder="البريد الذي يصلك عليه الرمز" dir="ltr" value="${E(S.me.email||"")}"><input id="e4" type="tel" placeholder="رقم الهاتف" dir="ltr">
  ${p?`<label><b>صورة وصل الدفع</b><input id="e5" type="file" accept="image/*"></label>`:""}<button class="btn" id="eg">${ic("send")} تسجيل</button> ${closeBtn}`);
 once($("#eg"),async()=>{const d={cid:c.id,first:$("#e1").value,last:$("#e2").value,email:$("#e3").value,phone:$("#e4").value};
  if(p){const f=$("#e5").files[0];if(!f)return toast("أرفق صورة الوصل");d.receipt=await shrink(f,1400,850000)}
  const r=await api("enroll",d);if(r.err)return toast(r.err);o.remove();if(r.active)return openCourse(c.id);toast("وصلنا طلبك، انتظر رمز التفعيل");go("mycourses")})}
const BADGE={active:"green",coded:"yellow",pending:"",rejected:"red",revoked:"red"};
const flow=s=>{const n={pending:1,coded:2,active:3}[s];return n?`<div class="flow">${["أُرسل الوصل","مراجعة الإدارة","التفعيل"].map((t,i)=>`<span class="${i<n?"ok":i===n?"now":""}">${t}</span>`).join("")}</div>`:""};
function mycourses(m){m.innerHTML=`<div class="phead"><h2>دوراتي</h2><p>كل دوراتك في مكان واحد.</p></div><div id="mc">جارٍ التحميل…</div>`;
 api("my.courses").then(r=>{const el=$("#mc");if(!el)return;if(r.err)return el.textContent=r.err;const L=r.d||[];let f="all";
  if(!L.length)return el.innerHTML=empty("لم تسجّل في أي دورة بعد.",`<button class="btn" onclick="S.teacher=null;go('teachers')">تصفّح الأساتذة</button>`);
  const G={all:()=>true,active:c=>c.state==="active",wait:c=>c.state==="pending"||c.state==="coded"},n=k=>L.filter(G[k]).length,
  action=c=>c.state==="active"?`<button class="btn wide" data-o="${c.id}">${ic("play")} ادخل الدورة</button>`
   :c.state==="coded"?`<p class="mu">أدخل الرمز الذي وصلك:</p><input class="code" data-in="${c.id}" placeholder="MW-XXXXXXXXXX" aria-label="رمز التفعيل" autocomplete="off"><button class="btn wide" data-a="${c.id}">تفعيل الدورة</button>`
   :c.state==="pending"?`<p class="mu">بعد التحقق من الوصل يصلك رمز التفعيل. إذا وصلك أدخله هنا:</p><input class="code" data-in="${c.id}" placeholder="MW-XXXXXXXXXX" aria-label="رمز التفعيل" autocomplete="off"><button class="btn wide" data-a="${c.id}">تفعيل الدورة</button>`
   :c.state==="rejected"?`<p class="mu">راجع الإشعارات لمعرفة السبب.</p><button class="btn wide" data-re="${c.id}">أعد إرسال الوصل</button>`:`<p class="mu">تواصل مع الإدارة.</p>`;
  const draw=()=>{el.innerHTML=`<div class="stat3"><div><b>${L.length}</b><span>كل الدورات</span></div><div><b>${n("active")}</b><span>مفعّلة</span></div><div><b>${n("wait")}</b><span>في الانتظار</span></div></div>
   <div class="chips">${[["all","الكل"],["active","المفعّلة"],["wait","في الانتظار"]].map(([k,t])=>`<button class="chip2 ${k===f?"on":""}" data-f="${k}">${t}</button>`).join("")}</div>
   ${n(f)?`<div class="cg">${L.filter(G[f]).map(c=>`<div class="ccard"><div class="cover">${safeImg(c.img)}<span class="badge ${BADGE[c.state]}">${STATE[c.state]}</span></div><div class="body"><h3>${E(c.title)}</h3><div class="meta"><span>${ic("user")}${E(c.teacher)}</span></div>${meta(c)}<div class="foot">${flow(c.state)}${action(c)}</div></div></div>`).join("")}</div>`:empty("لا توجد دورات هنا.")}`;
   el.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{f=b.dataset.f;draw()});
   el.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>openCourse(b.dataset.o));
   el.querySelectorAll("[data-re]").forEach(b=>b.onclick=()=>enrollForm(L.find(c=>c.id===b.dataset.re)));
   el.querySelectorAll("[data-a]").forEach(b=>once(b,async()=>{const x=await api("activate",{cid:b.dataset.a,code:el.querySelector(`[data-in="${b.dataset.a}"]`).value.trim()});if(x.err)return toast(x.err);boom();toast("تم تفعيل الدورة");openCourse(b.dataset.a)}))};
  draw()})}

/* ===== قاعة الدرس: المشغل وقائمة الدروس في نفس الصفحة ===== */
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
// روابط المجموعات والحصص لا تقبل العرض داخل إطار: تُفتح بزر
const isExt=u=>/^https:\/\/(t\.me|telegram\.me|chat\.whatsapp\.com|wa\.me|(www\.|m\.)?facebook\.com|meet\.google\.com|([\w-]+\.)?zoom\.us)\//i.test(u||"");
const kindName=i=>isExt(i.url)?"رابط":i.kind==="video"?"فيديو":"ملف";
const fixURL=u=>{u=u.trim().replace(/^http:\/\//i,"https://").replace(/^https:\/\/(?:www\.|m\.)?youtube\.com\/live\/([\w-]{11}).*$/,"https://youtu.be/$1");return /^(t\.me|telegram\.me|chat\.whatsapp\.com|wa\.me)\//i.test(u)?"https://"+u:u};
function classroom(cb,r,c,own,del){
 const secs=[...new Set(r.items.map(i=>i.section||"الدروس"))],L=secs.flatMap(s=>r.items.filter(i=>(i.section||"الدروس")===s));
 const add=own?`<button class="btn" id="add">إضافة فيديو أو ملف</button>`:"";
 if(!L.length){cb.innerHTML=add+empty("لا دروس بعد.");if(own)$("#add").onclick=()=>itemForm(c.id);return}
 const key="mw_"+S.me.id+"_",done=i=>store.get(key+"done_"+i.id)==="1",last="last_"+c.id;
 let cur=L.find(i=>i.id===store.get(key+last))||L.find(i=>!done(i))||L[0];
 cb.innerHTML=`${add}<div class="crs"><div class="crs-main"><div id="crp"></div><div class="crs-info" id="cri"></div></div>
  <div class="crs-side"><div class="crs-head"><b>محتوى الدورة</b><span class="mu" id="crt"></span><div class="crs-bar"><i id="crb"></i></div></div>
  ${secs.map(s=>`<details data-s="${E(s)}"><summary><span>${E(s)}</span><small></small></summary>${L.filter(i=>(i.section||"الدروس")===s).map(i=>`<button class="crs-it" data-w="${i.id}"><span class="k">${ic(isExt(i.url)?"send":i.kind==="video"?"play":"file")}</span><span class="n">${E(i.title)}</span><span class="v"></span></button>`).join("")}</details>`).join("")}</div></div>`;
 const box=cb.querySelector(".crs");
 const marks=()=>{const n=L.filter(done).length;$("#crt").textContent=`أنجزت ${n} من ${L.length}`;$("#crb").style.width=Math.round(n/L.length*100)+"%";
  box.querySelectorAll("[data-w]").forEach(b=>{const i=L.find(x=>x.id===b.dataset.w);b.classList.toggle("on",i===cur);b.classList.toggle("ok",done(i));b.querySelector(".v").textContent=done(i)?"✓":""});
  box.querySelectorAll("details").forEach(d=>{const S2=L.filter(i=>(i.section||"الدروس")===d.dataset.s);d.querySelector("small").textContent=`${S2.filter(done).length}/${S2.length}`})};
 const show=(i,user)=>{cur=i;store.set(key+last,i.id);box.classList.toggle("pdf",i.kind!=="video");
  if(isExt(i.url))$("#crp").innerHTML=`<div class="card" style="text-align:center;padding:36px 16px"><h3>${E(i.title)}</h3><p class="mu">هذا رابط خارجي، اضغط لفتحه.</p><a class="btn" href="${E(i.url)}" target="_blank" rel="noopener noreferrer">${ic("send")} ${/t(elegram)?\.me\//i.test(i.url)?"انضم إلى مجموعة تيليجرام":"فتح الرابط"}</a></div>`;
  else{$("#crp").innerHTML=playerHTML(i.title,false,`<span class="wm">${E(S.me.first+" "+S.me.last+" • "+(S.me.email||""))}</span>`);initPlayer($("#crp"),i.url)}
  const x=L.indexOf(i);
  $("#cri").innerHTML=`<h3>${E(i.title)}</h3><span class="mu">${E(i.section||"الدروس")} • ${kindName(i)} ${x+1} من ${L.length}</span>
   <div class="crs-nav"><button class="btn w" id="crv" ${x?"":"disabled"}>السابق</button><button class="btn ${done(i)?"w":""}" id="crd">${done(i)?"✓ منجز":"أنهيت الدرس"}</button><button class="btn w" id="crn" ${x<L.length-1?"":"disabled"}>التالي</button></div>
   ${own?`<div class="row"><button class="btn w sm" id="cre">تعديل</button><button class="btn w sm del" data-id="${i.id}">${ic("trash")} حذف</button></div>`:""}`;
  $("#crv").onclick=()=>show(L[x-1],true);$("#crn").onclick=()=>show(L[x+1],true);
  $("#crd").onclick=()=>{const was=done(i);store.set(key+"done_"+i.id,was?"0":"1");if(!was&&x<L.length-1&&done(i))show(L[x+1],true);else show(i)};
  if(own){$("#cre").onclick=()=>itemForm(c.id,i);del(".del","t.item.del","حذف هذا العنصر؟")}
  const d=[...box.querySelectorAll("details")].find(d=>d.dataset.s===(i.section||"الدروس"));if(d)d.open=true;marks();
  if(user){api("act.add",{kind:"lesson",title:i.title});if(matchMedia("(max-width:1000px)").matches)$("#crp").scrollIntoView({behavior:"smooth",block:"start"})}};
 box.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>show(L.find(i=>i.id===b.dataset.w),true));
 if(own)$("#add").onclick=()=>itemForm(c.id);
 show(cur)}

/* ===== تسجيل الشاشة (للأستاذ، على الحاسوب) ===== */
document.head.insertAdjacentHTML("beforeend",`<style>.recbar{position:fixed;left:12px;bottom:84px;z-index:60;background:#111;color:#fff;border-radius:40px;padding:8px 14px;display:flex;gap:10px;align-items:center;font-weight:700}</style>`);
let REC=null;
const canRec=()=>!!(navigator.mediaDevices&&navigator.mediaDevices.getDisplayMedia&&window.MediaRecorder);
const recType=()=>["video/mp4;codecs=avc1.640028,mp4a.40.2","video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"].find(t=>MediaRecorder.isTypeSupported(t));
addEventListener("beforeunload",e=>{if(REC){e.preventDefault();e.returnValue=""}});
function recDialog(title){if(REC)return toast("التسجيل يعمل بالفعل");const type=recType(),ext=type.startsWith("video/mp4")?"mp4":"webm",name=(title.replace(/[\\/:*?"<>|]+/g," ").trim()||"حصة")+" "+new Date().toLocaleDateString("en-CA")+"."+ext,pick=!!window.showSaveFilePicker;let file=null;
 const o=modal(`<h3>تسجيل الحصة</h3><p class="mu">افتح Zoom أو Meet أولاً. أعلم الطلبة أن الحصة ستُسجَّل.</p><p><b>عند اختيار الشاشة فعّل «مشاركة الصوت»</b>، وإلا لن يُسجَّل صوت الطلبة.<br><span class="mu">Meet: اختر علامة التبويب. تطبيق Zoom: اختر الشاشة كاملة (صوت النظام على Windows).</span></p>
  ${pick?'<button class="btn w" id="rf">1. اختر مكان حفظ الملف</button> ':""}<button class="btn" id="rs" ${pick?"disabled":""}>${pick?"2. ":""}اختر الشاشة وابدأ</button> ${closeBtn}${pick?"":'<p class="mu">متصفحك يحفظ التسجيل في الذاكرة: للحصص الطويلة استعمل Chrome أو Edge.</p>'}`);
 if(pick)$("#rf").onclick=async()=>{try{file=await showSaveFilePicker({suggestedName:name});$("#rf").textContent="تم اختيار الملف ✓";$("#rs").disabled=false}catch(e){}};
 once($("#rs"),async()=>{try{await recStart(type,name,file);o.remove()}catch(e){toast("لم يبدأ التسجيل: لم تُمنح الإذن أو المتصفح لا يدعمه")}})}
async function recStart(type,name,file){
 const scr=await navigator.mediaDevices.getDisplayMedia({video:{width:{ideal:1920},height:{ideal:1080},frameRate:{ideal:30}},audio:true});
 let mic=null;try{mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}catch(e){}
 const stopAll=()=>[scr,mic].forEach(x=>x&&x.getTracks().forEach(t=>t.stop()));
 try{const ctx=new AudioContext(),dst=ctx.createMediaStreamDestination();ctx.resume();
  [scr,mic].forEach(x=>{if(x&&x.getAudioTracks().length)ctx.createMediaStreamSource(x).connect(dst)});
  const mr=new MediaRecorder(new MediaStream([...scr.getVideoTracks(),...dst.stream.getAudioTracks()]),{mimeType:type,videoBitsPerSecond:5e6,audioBitsPerSecond:128000});
  const w=file?await file.createWritable():null,parts=[];let chain=Promise.resolve(),bad=false;const t0=Date.now();
  const bar=document.createElement("div");bar.className="recbar";bar.innerHTML=`<span style="color:#ff4d4d">●</span><span id="rect">00:00</span><button class="btn sm" id="recx">إيقاف وحفظ</button>`;document.body.appendChild(bar);
  const tm=setInterval(()=>{const t=Math.floor((Date.now()-t0)/1000);bar.querySelector("#rect").textContent=String(Math.floor(t/60)).padStart(2,"0")+":"+String(t%60).padStart(2,"0")},1000);
  const stop=()=>{if(mr.state!=="inactive")mr.stop()};
  mr.ondataavailable=e=>{if(!e.data.size)return;if(w)chain=chain.then(()=>w.write(e.data)).catch(()=>{if(!bad){bad=true;toast("تعذّر الكتابة في الملف: تحقق من مساحة القرص");stop()}});else parts.push(e.data)};
  mr.onstop=async()=>{clearInterval(tm);bar.remove();stopAll();ctx.close();
   try{if(w){await chain;await w.close()}else{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(parts,{type}));a.download=name;a.click()}
    modal(`<h3>حُفظ التسجيل في حاسوبك</h3><p>ارفعه إلى YouTube («غير مدرج») أو Drive، ثم الصق الرابط في «إنهاء البث وحفظ التسجيل».</p>${closeBtn}`)}catch(e){toast("تعذّر حفظ الملف")}REC=null};
  scr.getVideoTracks()[0].onended=stop;bar.querySelector("#recx").onclick=stop;mr.start(3000);REC=mr;
  if(!scr.getAudioTracks().length)toast("تنبيه: لم تشارك صوت الشاشة، يُسجَّل ميكروفونك فقط");
  else if(!mic)toast("تنبيه: الميكروفون غير متاح")}
 catch(e){stopAll();throw e}}

/* ===== قاعة البث داخل المنصة ===== */
document.head.insertAdjacentHTML("beforeend",`<style>.lvr{display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}.lvr>div{min-width:0}.lvv .mwv{width:100%;height:auto;animation:none;border-radius:18px}.lvv .mwb{flex:none;aspect-ratio:16/9}.lvv .mwv:fullscreen{height:100%;border-radius:0}.lvv .mwv:fullscreen .mwb{flex:1;aspect-ratio:auto}
#lvq,#lva textarea,#lva button{scroll-margin-top:calc(var(--hh,64px) + 280px);scroll-margin-bottom:80px}
@media(min-width:900px){.lvr{grid-template-columns:minmax(0,3fr) minmax(300px,2fr);align-items:start}.lvv{position:sticky;top:calc(var(--hh,64px) + 8px)}}
@media(max-width:899px){.lvv{position:sticky;top:var(--hh,64px);z-index:5;background:#fff}.lvr{display:block}.lvv{margin-bottom:12px}.lvv .mwh{padding:4px}.lvv .mwh .lg2 svg{width:26px;height:26px}}
@media(max-height:520px){.lvv{position:static}}
.lq{border:2px solid #111;border-radius:12px;padding:10px;margin-top:8px}.lq.new{border-color:var(--rd)}.lq .rp{background:#f4f4f4;border-radius:8px;padding:8px;margin-top:6px}.lq input{margin:6px 0}</style>`);
const ytFix=u=>String(u||"").replace(/^https:\/\/(?:www\.|m\.)?youtube\.com\/live\/([\w-]{11}).*$/,"https://youtu.be/$1");
const canEmbed=u=>{const e=embed(ytFix(u));return /^https:\/\/(www\.youtube-nocookie\.com|drive\.google\.com\/file\/|docs\.google\.com|player\.vimeo\.com)/.test(e)};
async function liveRoom(cb){const id=S.lid;let sig="",vsig="",flt=null,busy=false,last=null;const draft={};
 cb.innerHTML=`<button class="btn w sm" id="lvb">كل الحصص</button><h3 id="lvt" style="margin:10px 0">جارٍ التحميل…</h3><div class="lvr"><div class="lvv"><div id="lvp"></div></div><div><div id="lva"></div><div class="card" id="lvq"></div></div></div>`;
 $("#lvb").onclick=()=>{S.lid=null;route()};
 const video=(l,own)=>{const ended=!!l.recurl,u=ended?l.recurl:l.url,k=u+ended;if(k===vsig)return;vsig=k;const p=$("#lvp");
  if(canEmbed(u)){p.innerHTML=playerHTML(l.title,false,`<span class="wm">${E(S.me.first+" "+S.me.last+" • "+(S.me.email||""))}</span>`);initPlayer(p,ytFix(u))}
  else p.innerHTML=`<div class="card" style="text-align:center;padding:28px 12px"><b>${ended?"تسجيل الحصة":"البث يجري على تطبيق خارجي"}</b><p class="mu">${ended?"افتح التسجيل من الزر.":"افتح البث، وارجع هنا لطرح أسئلتك."}</p><a class="btn" href="${E(u)}" target="_blank" rel="noopener noreferrer">${ended?"فتح التسجيل":/zoom\.us/.test(u)?"دخول Zoom":/meet\.google/.test(u)?"دخول Meet":"دخول البث"}</a></div>`};
 const draw=r=>{const own=!!r.owner,l=r.live,wait=r.qs.filter(q=>!q.done).length;if(flt===null)flt=own?"new":"all";
  const L=flt==="new"?r.qs.filter(q=>!q.done):flt==="mine"?r.qs.filter(q=>q.me).reverse():r.qs.slice().reverse();
  const k=flt+JSON.stringify(r.qs);if(k===sig)return;sig=k;
  const box=$("#lvq"),f=document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.in;
  const F=own?[["new",`تنتظر الجواب (${wait})`],["all",`الكل (${r.qs.length})`]]:[["all","كل الأسئلة"],["mine","أسئلتي"]];
  box.innerHTML=`<div class="row">${F.map(x=>`<button class="btn sm ${x[0]===flt?"":"w"}" data-f="${x[0]}">${x[1]}</button>`).join("")}</div>`+(L.map(q=>`<div class="lq ${q.done?"":"new"}"><b>${E(q.name)}</b> <span class="mu">${new Date(q.at).toLocaleTimeString("ar-DZ",{hour:"2-digit",minute:"2-digit"})}</span>${q.done?' <span class="tchip">تمت الإجابة</span>':""}<div class="pre">${E(q.text)}</div>${q.reply?`<div class="rp"><b>الأستاذ:</b> <span class="pre">${E(q.reply)}</span></div>`:""}
   ${own?`<input data-in="${q.id}" maxlength="500" placeholder="اكتب الرد…" value="${E(draft[q.id]||"")}"><div class="row"><button class="btn sm" data-r="${q.id}">رد</button><button class="btn w sm" data-ok="${q.id}">${q.done?"إرجاع للانتظار":"أجبت شفوياً"}</button><button class="btn w sm" data-del="${q.id}">${ic("trash")}</button></div>`:q.me?`<button class="btn w sm" data-del="${q.id}">حذف سؤالي</button>`:""}</div>`).join("")||`<p class="mu">${flt==="new"?"لا أسئلة تنتظر الجواب.":"لا أسئلة بعد."}</p>`);
  box.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{flt=b.dataset.f;sig="";draw(last)});
  box.querySelectorAll("[data-in]").forEach(i=>{i.oninput=()=>draft[i.dataset.in]=i.value;i.onkeydown=e=>{if(e.key==="Enter")box.querySelector(`[data-r="${i.dataset.in}"]`).click()}});
  const act=async(a,d)=>{const x=await api(a,d);if(x.err){toast(x.err);return false}await load();return true};
  box.querySelectorAll("[data-r]").forEach(b=>once(b,async()=>{const q=b.dataset.r,t=(draft[q]||"").trim();if(!t)return toast("اكتب الرد أولاً");if(await act("live.reply",{qid:q,text:t}))delete draft[q]}));
  box.querySelectorAll("[data-ok]").forEach(b=>once(b,()=>act("live.reply",{qid:b.dataset.ok,text:""})));
  box.querySelectorAll("[data-del]").forEach(b=>once(b,async()=>{if(confirm("حذف السؤال؟"))await act("live.qdel",{qid:b.dataset.del})}));
  if(f){const i=box.querySelector(`[data-in="${f}"]`);if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}}};
 const actions=r=>{const a=$("#lva");if(a.childElementCount)return;
  if(r.owner){a.innerHTML=`<div class="card">${canRec()?'<button class="btn w" id="lrec">● تسجيل الشاشة</button> ':""}<button class="btn" id="lend">${r.live.recurl?"تعديل التسجيل المحفوظ":"إنهاء البث وحفظ التسجيل"}</button>${canRec()?"":'<p class="mu">تسجيل الشاشة متاح على الحاسوب فقط.</p>'}</div>`;
   if(canRec())$("#lrec").onclick=()=>recDialog(last.live.title);
   $("#lend").onclick=()=>{const l=last.live,yt=/youtu/.test(l.url);const o=modal(`<h3>حفظ التسجيل</h3><p class="mu">${yt?"أنهِ البث في YouTube أولاً. رابط البث نفسه يصبح رابط التسجيل.":"أنهِ التسجيل في التطبيق، ارفع الملف إلى Drive أو YouTube، ثم الصق رابطه."}</p><input id="le1" dir="ltr" placeholder="رابط التسجيل https" value="${E(l.recurl||(yt?l.url:""))}"><label><input id="le2" type="checkbox" style="width:auto" checked> أضفه إلى «الدروس والملفات»</label><button class="btn" id="le3">حفظ</button> ${closeBtn}`);
    once($("#le3"),async()=>{const x=await api("t.live.end",{id,recurl:fixURL($("#le1").value),lesson:$("#le2").checked});if(x.err)return toast(x.err);o.remove();toast("حُفظ التسجيل داخل المنصة");route()})}}
  else{a.innerHTML=`<div class="card"><textarea id="lqt" rows="2" maxlength="300" placeholder="سؤالك للأستاذ…"></textarea><button class="btn" id="lqs">${ic("send")} إرسال السؤال</button></div>`;
   once($("#lqs"),async()=>{const x=await api("live.ask",{id,text:$("#lqt").value});if(x.err)return toast(x.err);$("#lqt").value="";await load()})}};
 async function load(){if(busy)return;busy=true;try{const r=await api("live.get",{id});if(S.lid!==id||!$("#lvq"))return;if(r.err){$("#lvt").textContent=r.err;return}
  last=r;$("#lvt").textContent=r.live.title;video(r.live,r.owner);actions(r);draw(r)}finally{busy=false}}
 poll(()=>{if(!last||!document.hidden)load()},10000)}

/* ===== صفحة الدورة ===== */
function watch(url,title){openPlayer(url,title,`<span class="wm">${E(S.me.first+" "+S.me.last+" • "+(S.me.email||""))}</span>`);api("act.add",{kind:"lesson",title})}
async function coursePage(m){const cid=S.cid;if(!cid)return go("mycourses");m.innerHTML="جارٍ التحميل…";
 const r=await api("course.get",{cid});if(S.tab!=="course"||S.cid!==cid)return;if(r.err)return m.innerHTML=`<div class="card">${E(r.err)}</div>`;
 const c=r.course,own=!!r.owner,tab=S.ctab||"items",T=[["items","الدروس والملفات"],["live","البث المباشر"],["forum","منتدى الدورة"]].concat(own?[["stu","الطلبة"],["edit","إعدادات الدورة"]]:[]);
 m.innerHTML=`<button class="btn w" id="bk">رجوع</button><h2 style="margin-top:14px">${E(c.title)}</h2><p class="mu">${E(c.teacher)}</p><div class="row tabsc ctabs">${T.map(t=>`<button class="btn ${t[0]===tab?"":"w"}" data-t="${t[0]}">${t[1]}</button>`).join("")}</div><div id="cb"></div>`;
 $("#bk").onclick=()=>go(own?"tspace":"mycourses");m.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{S.ctab=b.dataset.t;S.lid=null;route()});
 const cb=$("#cb"),re=()=>route(),del=(sel,action,msg)=>cb.querySelectorAll(sel).forEach(b=>once(b,async()=>{if(!confirm(msg))return;const x=await api(action,{id:b.dataset.id});if(x.err)return toast(x.err);re()}));
 if(tab==="items")classroom(cb,r,c,own,del);
 if(tab==="live"&&S.lid&&r.lives.some(l=>l.id===S.lid))liveRoom(cb);
 else if(tab==="live"){const now=Date.now();
  cb.innerHTML=(own?`<button class="btn" id="add">إضافة بث مباشر</button>`:"")+(r.lives.map(l=>{const end=l.start+l.mins*60000,on=!l.recurl&&now>=l.start-600000&&now<=end,past=!!l.recurl||now>end;return `<div class="card">${on?'<b class="live">● مباشر</b> ':""}<b>${E(l.title)}</b><p>${dtf(l.start)} — ${l.mins} دقيقة</p><span class="tchip">${l.recorded?"سيُسجَّل":"لن يُسجَّل"}</span>
   <div class="row"><button class="btn ${on||l.recurl?"":"w"}" data-room="${l.id}">${l.recurl?"شاهد التسجيل والأسئلة":past?"الأسئلة والأجوبة":"دخول قاعة البث"}</button>${past&&!l.recurl?'<span class="mu">انتهى البث</span>':""}${own?`<button class="btn w sm" data-e="${l.id}">تعديل / إضافة التسجيل</button><button class="btn w sm del" data-id="${l.id}">${ic("trash")}</button>`:""}</div></div>`}).join("")||"<div class='card mu'>لا بث مبرمج.</div>");
  cb.querySelectorAll("[data-room]").forEach(b=>b.onclick=()=>{S.lid=b.dataset.room;route()});
  if(own){$("#add").onclick=()=>liveForm(c.id);cb.querySelectorAll("[data-e]").forEach(b=>b.onclick=()=>liveForm(c.id,r.lives.find(x=>x.id===b.dataset.e)));del(".del","t.live.del","حذف هذا البث؟")}}
 if(tab==="forum"){let img=null;
  cb.innerHTML=`<div class="card"><textarea id="ft" rows="2" maxlength="500" placeholder="${own?"ردّك على الطلبة…":"سؤالك للأستاذ…"}"></textarea><input id="fi" type="file" accept="image/*"><button class="btn" id="fs">${ic("send")} إرسال</button></div><div class="card" id="fl">جارٍ التحميل…</div>`;
  const ld=async()=>{const x=await api("cforum.list",{cid}),l=$("#fl");if(!l||x.err)return;l.innerHTML=(x.d||[]).map(p=>`<div class="m ${p.role!=="student"?"staff":""}"><b>${E(p.name)}</b>${p.role==="teacher"?' <span class="tchip">الأستاذ</span>':""} <span class="mu">${new Date(+p.at).toLocaleString("ar-DZ")}</span> ${own||p.uid===S.me.id?`<button class="btn w sm" data-d="${p.id}">${ic("trash")}</button>`:""}<div class="pre">${E(p.text)}</div>${safeImgPost(p.img)}</div>`).join("")||"لا رسائل بعد";
   l.querySelectorAll("[data-d]").forEach(b=>b.onclick=async()=>{await api("cforum.del",{id:b.dataset.d});ld()})};
  $("#fi").onchange=async e=>{img=e.target.files[0]?await shrink(e.target.files[0],1000,600000):null};
  once($("#fs"),async()=>{const x=await api("cforum.add",{cid,text:$("#ft").value,image:img});if(x.err)return toast(x.err);$("#ft").value="";$("#fi").value="";img=null;await ld()});
  poll(ld,15000)}
 if(tab==="stu"&&own){const x=await api("t.students",{cid});cb.innerHTML=`<div class="card"><b>الطلبة المفعّلون: ${(x.d||[]).length}</b>${(x.d||[]).map(s=>`<div class="m">${E(s.name)}</div>`).join("")}</div>`}
 if(tab==="edit"&&own){cb.innerHTML=`<button class="btn" id="ed">تعديل معلومات الدورة</button> <button class="btn w" id="dl">حذف الدورة</button>`;
  $("#ed").onclick=()=>courseForm(c);once($("#dl"),async()=>{if(!confirm("حذف الدورة نهائياً؟"))return;const x=await api("t.del",{id:cid});if(x.err)return toast(x.err);go("tspace")})}}
const safeImgPost=u=>/^https:\/\/drive\.google\.com\//.test(u||"")?`<img class="pi" loading="lazy" src="${E(u)}" alt="">`:"";

/* ===== نماذج الأستاذ ===== */
function itemForm(cid,i={}){const o=modal(`<h3>${i.id?"تعديل":"إضافة"} درس</h3><select id="ik"><option value="video">فيديو</option><option value="file" ${i.kind==="file"?"selected":""}>ملف / مستند</option></select>
 <input id="is" placeholder="الوحدة (مثال: الدوال)" value="${E(i.section||"")}"><input id="it" placeholder="العنوان" value="${E(i.title||"")}"><input id="iu" dir="ltr" placeholder="رابط Drive أو YouTube أو مجموعة تيليجرام" value="${E(i.url||"")}">
 <label class="mu">أو ارفع ملف PDF (5 ميغا كحد أقصى)<input id="if" type="file" accept="application/pdf"></label><input id="io" type="number" placeholder="الترتيب" value="${E(i.ord||"")}">
 <p class="mu">في Drive اجعل المشاركة: «أي شخص لديه الرابط».</p><button class="btn" id="ig">حفظ</button> ${closeBtn}`);
 once($("#ig"),async()=>{const f=$("#if").files[0],d={cid,id:i.id,kind:$("#ik").value,section:$("#is").value,title:$("#it").value,url:fixURL($("#iu").value),ord:$("#io").value};
  if(f){if(f.size>5*1024*1024)return toast("الملف أكبر من 5 ميغا: ضعه في Drive وأرسل رابطه");d.pdf=await readURL(f);d.kind="file"}
  const r=await api("t.item",d);if(r.err)return toast(r.err);o.remove();route()})}
const localDT=t=>{if(!t)return"";const d=new Date(+t);d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,16)};
function liveForm(cid,l={}){const o=modal(`<h3>بث مباشر</h3><input id="lt" placeholder="عنوان البث" value="${E(l.title||"")}"><input id="lu" dir="ltr" placeholder="رابط البث https (YouTube يظهر داخل المنصة / Zoom / Meet)" value="${E(l.url||"")}">
 <label>اليوم والوقت<input id="ls" type="datetime-local" value="${localDT(l.start)}"></label><input id="lm" type="number" placeholder="المدة بالدقائق" value="${E(l.mins||60)}">
 <label><input id="lr" type="checkbox" style="width:auto" ${l.recorded?"checked":""}> سيكون مسجلاً</label>${l.id?`<input id="lc" dir="ltr" placeholder="رابط التسجيل (بعد البث)" value="${E(l.recurl||"")}">`:""}
 <p class="mu">يصل الطلبة المفعّلين إشعار بالموعد عند الإضافة أو تغييره.</p><button class="btn" id="lg">حفظ</button> ${closeBtn}`);
 once($("#lg"),async()=>{const r=await api("t.live",{cid,id:l.id,title:$("#lt").value,url:$("#lu").value,start:new Date($("#ls").value).getTime(),mins:$("#lm").value,recorded:$("#lr").checked,recurl:l.id?$("#lc").value:""});
  if(r.err)return toast(r.err);o.remove();if(r.total)toast(`أُشعر ${r.total} طالب، ووصل البريد إلى ${r.mailed}`);route()})}
function courseForm(c={}){const o=modal(`<h3>${c.id?"تعديل الدورة":"دورة جديدة"}</h3><input id="c1" placeholder="عنوان الدورة" value="${E(c.title||"")}"><textarea id="c2" rows="4" placeholder="شرح الدورة">${E(c.desc||"")}</textarea>
 <input id="c3" type="number" min="0" placeholder="السعر بالدينار (0 = مجانية)" value="${E(c.price??"")}"><input id="c4" type="number" min="0" placeholder="سعر التخفيض (اختياري)" value="${E(c.sale||"")}"><label class="mu">نهاية التخفيض<input id="c5" type="datetime-local" value="${localDT(c.saleEnd)}"></label>
 <select id="c6"><option value="">لكل الشعب</option>${Object.keys(FC).map(k=>`<option ${c.track===k?"selected":""}>${E(k)}</option>`).join("")}</select><label class="mu">صورة الدورة<input id="c7" type="file" accept="image/*"></label>
 <select id="c8"><option value="draft">مسودة (لا يراها الطلبة)</option><option value="pub" ${c.status==="pub"?"selected":""}>منشورة</option></select>${c.status==="blocked"?'<p class="mu">أخفت الإدارة هذه الدورة.</p>':""}<button class="btn" id="cg">حفظ</button> ${closeBtn}`);
 once($("#cg"),async()=>{const f=$("#c7").files[0],d={id:c.id,title:$("#c1").value,desc:$("#c2").value,price:$("#c3").value,sale:$("#c4").value,saleEnd:$("#c5").value?new Date($("#c5").value).getTime():0,track:$("#c6").value,status:$("#c8").value};
  if(f)d.image=await shrink(f,900,600000);const r=await api("t.save",d);if(r.err)return toast(r.err);o.remove();toast("تم الحفظ");if(!c.id)openCourse(r.id);else route()})}

/* ===== فضاء الأستاذ ===== */
function tspace(m){m.innerHTML=`<h2>فضاء الأستاذ</h2><div class="row"><button class="btn" id="nc">دورة جديدة</button><button class="btn w" id="pf">ملفي الظاهر للطلبة</button><button class="btn w" id="cp">تغيير كلمة السر</button></div><div id="tc">جارٍ التحميل…</div>`;
 $("#nc").onclick=()=>courseForm();$("#cp").onclick=passForm;
 $("#pf").onclick=async()=>{const p=(await api("t.profile")).d;if(!p)return toast("لا يوجد ملف أستاذ");const o=modal(`<h3>${E(p.name)} — ${E(p.subject)}</h3><textarea id="p1" rows="3" placeholder="نبذة">${E(p.bio)}</textarea><input id="p2" placeholder="الشعب" value="${E(p.tracks)}"><label class="mu">صورتك<input id="p3" type="file" accept="image/*"></label><button class="btn" id="pg2">حفظ</button> ${closeBtn}`);
  once($("#pg2"),async()=>{const f=$("#p3").files[0],r=await api("t.profile.save",{bio:$("#p1").value,tracks:$("#p2").value,image:f?await shrink(f,500,300000):null});if(r.err)return toast(r.err);o.remove();toast("تم الحفظ")})};
 api("t.courses").then(r=>{const el=$("#tc"),L=r.d||[];if(!el)return;if(r.err)return el.textContent=r.err;
  el.innerHTML=L.length?`<div class="g">${L.map(c=>`<div class="card">${safeImg(c.img)}<h3>${E(c.title)}</h3><p>${priceTag(c)}</p><span class="tchip">${c.status==="pub"?"منشورة":c.status==="blocked"?"أخفتها الإدارة":"مسودة"}</span> <span class="tchip">${c.students} طالب</span>${c.unread?` <span class="tchip" style="background:var(--rd);color:#fff">${c.unread} رسالة جديدة</span>`:""}<div class="row"><button class="btn" data-o="${c.id}">إدارة</button>${c.unread?`<button class="btn w" data-f="${c.id}">المنتدى</button>`:""}</div></div>`).join("")}</div>`:`<div class="card">ابدأ بإنشاء أول دورة.</div>`;
  el.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>openCourse(b.dataset.o));el.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{S.cid=b.dataset.f;S.ctab="forum";go("course")})})}
function passForm(){const o=modal(`<h3>تغيير كلمة السر</h3><input id="o1" type="password" placeholder="الحالية" dir="ltr"><input id="o2" type="password" placeholder="الجديدة (8 أحرف على الأقل)" dir="ltr"><button class="btn" id="og">حفظ</button> ${closeBtn}`);
 once($("#og"),async()=>{const r=await api("password.change",{old:$("#o1").value,pass:$("#o2").value});if(r.err)return toast(r.err);o.remove();toast("تم تغيير كلمة السر")})}
function notifs(m){m.innerHTML=`<h2>الإشعارات</h2><div class="card" id="nl">جارٍ التحميل…</div>`;
 api("notif.list").then(r=>{const el=$("#nl"),L=r.d||[];if(!el)return;if(r.err)return el.textContent=r.err;el.innerHTML=L.map((n,i)=>`<div class="m">${n.read?"":'<b class="live">●</b> '}${E(n.text)}<br><span class="mu">${new Date(+n.at).toLocaleString("ar-DZ")}</span> ${n.cid?`<button class="btn w sm" data-i="${i}">فتح</button>`:""}</div>`).join("")||"لا إشعارات";
  el.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>go("mycourses"));api("notif.read").then(()=>{S.unread=0;badge()})})}
function badge(){const b=$("#nbell");if(b)b.innerHTML=ic("bell")+(S.unread?` <b>${S.unread}</b>`:"")}
function loadBadge(){if(S.me)api("notif.list").then(r=>{S.unread=(r.d||[]).filter(n=>!n.read).length;badge()})}
