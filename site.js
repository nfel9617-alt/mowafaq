/* موفق: إعدادات مشتركة بين كل الصفحات. عدّل القيم هنا مرة واحدة فقط */
window.SITE={
 name:"موفق",
 phone:"0549458915",
 tg:"https://t.me/mowafaq_bac27",
 ig:"https://www.instagram.com/mowa.faq25?dmpr=bjFqNHBydzUyZXJj",   // مثال: https://www.instagram.com/اسم_الحساب
 tt:"https://www.tiktok.com/@mowa.faq?_r=1&_t=ZS-9C3IwPnHs9d",   // مثال: https://www.tiktok.com/@اسم_الحساب
 url:"https://mowafaq.vercel.app/"  // رابط منصتك (يُستعمل في خريطة الموقع لقوقل)
};
(function(){
 const I={tg:'<path d="M21 4L3 11l6 2 2 6 3-4 5 4z"/><path d="M9 13l8-6"/>',ig:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/>',tt:'<path d="M14 3v11.5a3.5 3.5 0 11-3.5-3.5"/><path d="M14 3c.4 2.6 2 4.2 5 4.4"/>',ph:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/>'};
 const ic=k=>`<svg class="fi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${I[k]}</svg>`;
 window.siteFooter=function(){const S=window.SITE,L=[];
  if(S.tg)L.push(`<a href="${S.tg}" target="_blank" rel="noopener" aria-label="تيليجرام">${ic("tg")}<span>تيليجرام</span></a>`);
  if(S.ig)L.push(`<a href="${S.ig}" target="_blank" rel="noopener" aria-label="انستغرام">${ic("ig")}<span>انستغرام</span></a>`);
  if(S.tt)L.push(`<a href="${S.tt}" target="_blank" rel="noopener" aria-label="تيك توك">${ic("tt")}<span>تيك توك</span></a>`);
  return `<footer class="sf"><div class="sf-in"><div><b class="sf-n">${S.name}</b><p>منصة لجميع طلبة الجزائر، تساعدك على التفوق في البكالوريا مع طاقم مميز من الأساتذة.</p></div>
  <nav aria-label="روابط"><a href="index.html">الرئيسية</a><a href="about.html">عن المنصة</a><a href="login.html">تسجيل الدخول</a><a href="signup.html">إنشاء حساب</a></nav>
  <div class="sf-c"><b>للاستفسار</b><a href="tel:${S.phone}" dir="ltr">${ic("ph")}<span>${S.phone}</span></a><div class="sf-s">${L.join("")}</div></div></div>
  <div class="sf-b">جميع الحقوق محفوظة © ${new Date().getFullYear()} موفق</div></footer>`};
 const st=document.createElement("style");st.textContent=`.sf{background:#111;color:#fff;margin-top:40px;font-family:Cairo,sans-serif;border-top:4px solid #c8102e}.sf-in{max-width:1100px;margin:auto;padding:28px 20px;display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:24px}.sf-n{font:900 26px Cairo;color:#ff4d68}.sf p{margin:6px 0;color:#ccc;line-height:1.8;font-size:14px}.sf a{color:#fff;text-decoration:none;display:flex;align-items:center;gap:8px;padding:4px 0;font-weight:700}.sf a:hover{color:#ff4d68}.sf nav,.sf-c{display:flex;flex-direction:column}.sf-c b{margin-bottom:4px}.sf-s{display:flex;gap:14px;flex-wrap:wrap;margin-top:6px}.fi{width:20px;height:20px;flex:none}.sf-b{border-top:1px solid #333;text-align:center;padding:12px;color:#aaa;font-size:13px}@media(max-width:700px){.sf-in{grid-template-columns:1fr;gap:16px}}`;
 document.head.appendChild(st);
 document.addEventListener("DOMContentLoaded",()=>{const f=document.getElementById("sitefooter");if(f)f.outerHTML=window.siteFooter()});
 if(document.readyState!=="loading"){const f=document.getElementById("sitefooter");if(f)f.outerHTML=window.siteFooter()}
})();
