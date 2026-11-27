/** موفق — الأساتذة والدورات. ملف ثانٍ في نفس مشروع Apps Script بجانب Code.gs */
const TZ='Africa/Algiers';
const uid_=()=>Utilities.getUuid();
const find_=(n,id)=>rows(n).find(x=>x.id===id);
const https_=s=>{s=clean(s,500);return /^https:\/\/[^\s"'<>]+$/.test(s)?s:'';};
function set_(n,r,o){const s=sh(n);Object.keys(o).forEach(k=>s.getRange(r._r,HEAD[n].indexOf(k)+1).setValue(safe(o[k])));}
function delWhere_(n,f){const s=sh(n);rows(n).filter(f).map(r=>r._r).reverse().forEach(i=>s.deleteRow(i));}
function kick_(id){delWhere_('tokens',t=>t.uid===id);}
function newPass_(){return uid_().replace(/-/g,'').slice(0,10);}
function notify_(id,text,cid){add('notifs',{id:uid_(),uid:id,text,cid:cid||'',at:Date.now(),read:0});}
function mail_(to,subject,body){try{if(MailApp.getRemainingDailyQuota()<1)return false;MailApp.sendEmail(to,subject,body);return true;}catch(e){return false;}}
function telegram_(text){const P=PropertiesService.getScriptProperties(),t=P.getProperty('TG_TOKEN'),c=P.getProperty('TG_CHAT');if(!t||!c)return;
 try{UrlFetchApp.fetch('https://api.telegram.org/bot'+t+'/sendMessage',{method:'post',payload:{chat_id:c,text},muteHttpExceptions:true});}catch(e){}}
function folder_(name){const it=DriveApp.getFoldersByName(name);return it.hasNext()?it.next():DriveApp.createFolder(name);}
// يحفظ dataURL في Drive. share=false يبقي الملف خاصاً (وصولات الدفع)
function save_(data,types,max,folder,share){
 const m=/^data:([\w\/+.-]+);base64,([A-Za-z0-9+\/=]+)$/.exec(String(data||''));
 if(!m||types.indexOf(m[1])<0||m[2].length>max)throw new Error('file');
 const f=folder_(folder).createFile(Utilities.newBlob(Utilities.base64Decode(m[2]),m[1],'mw_'+Date.now()+'.'+m[1].split('/')[1]));
 if(share)f.setSharing(DriveApp.Access.ANYONE_WITH_LINK,DriveApp.Permission.VIEW);
 return f.getId();
}
function image_(q){if(q.image)return 'https://drive.google.com/thumbnail?id='+save_(q.image,['image/jpeg'],700000,'MowafaqPublic',true)+'&sz=w900';
 const u=https_(q.img),m=/drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]+)/.exec(u);return m?'https://drive.google.com/thumbnail?id='+m[1]+'&sz=w900':u;}
function priceNow_(c){const s=Number(c.sale)||0,e=Number(c.saleEnd)||0;return s>0&&s<Number(c.price)&&(!e||e>Date.now())?s:Number(c.price)||0;}
function card_(c,items){const L=items.filter(i=>i.cid===c.id);return {id:c.id,tid:c.tid,title:c.title,desc:c.desc,img:c.img,price:+c.price||0,sale:+c.sale||0,saleEnd:+c.saleEnd||0,now:priceNow_(c),track:c.track,status:c.status,
 videos:L.filter(i=>i.kind==='video').length,files:L.filter(i=>i.kind==='file').length};}
function payInfo_(){const m={};rows('settings').forEach(r=>m[r.key]=String(r.value));return {name:m.pay_name||'',ccp:m.pay_ccp||'',rip:m.pay_rip||'',help:m.pay_help||''};}
function teacherName_(id){const t=rows('teachers').find(x=>x.uid===id);return t?t.name:'';}

/* ---------- عام (بدون حساب) ---------- */
function publicApi(A,q){
 if(A==='teachers.list'){const us=rows('users'),cs=rows('courses');
  return out({d:rows('teachers').filter(t=>{const u=us.find(x=>x.id===t.uid);return String(t.active)!=='0'&&(!t.uid||(u&&u.role==='teacher'&&String(u.banned)!=='1'));})
   .map(t=>({id:t.id,tid:t.uid||'',name:t.name,subject:t.subject,bio:t.bio,tracks:t.tracks,img:t.img,courses:t.uid?cs.filter(c=>c.tid===t.uid&&c.status==='pub').length:0}))});}
 if(A==='catalog'){const u=rows('users').find(x=>x.id===q.tid);if(!u||u.role!=='teacher'||String(u.banned)==='1')return out({d:[]});
  const it=rows('items');return out({d:rows('courses').filter(c=>c.tid===q.tid&&c.status==='pub').map(c=>card_(c,it))});}
 return null;
}

/* ---------- يتطلب حساباً ---------- */
function courseApi(A,q,u,now){
 const admin=u.role==='admin';
 const enr=cid=>rows('enroll').find(e=>e.cid===cid&&e.uid===u.id);
 const mine=c=>c&&(admin||(u.role==='teacher'&&c.tid===u.id));
 const access=c=>c&&(mine(c)||(enr(c.id)||{}).status==='active');
 switch(A){
  case 'logout':delWhere_('tokens',t=>t.token===q.t);return out({ok:1});
  case 'password.change':{const p=String(q.pass||''),r=find_('users',u.id);if(p.length<8)return out({err:'8 أحرف على الأقل'});
   throttle('pw'+u.id,5,600);if(r.hash!==hash(String(q.old||''),r.salt))return out({err:'كلمة السر الحالية غير صحيحة'});
   const salt=uid_();set_('users',r,{hash:hash(p,salt),salt});delWhere_('tokens',t=>t.uid===u.id&&t.token!==q.t);return out({ok:1});}
  case 'pay.info':return out({d:payInfo_()});
  case 'notif.list':return out({d:rows('notifs').filter(n=>n.uid===u.id).slice(-30).reverse().map(n=>({id:n.id,text:n.text,cid:n.cid,at:n.at,read:+n.read}))});
  case 'notif.read':rows('notifs').filter(n=>n.uid===u.id&&String(n.read)!=='1').forEach(n=>set_('notifs',n,{read:1}));return out({ok:1});

  /* الطالب: التسجيل والتفعيل */
  case 'enroll':{
   if(u.role!=='student')return out({err:'التسجيل مخصص لحسابات الطلبة'});
   const c=find_('courses',q.cid);if(!c||c.status!=='pub')return out({err:'الدورة غير متاحة'});
   const old=enr(c.id);if(old&&old.status==='active')return out({err:'أنت مسجل في هذه الدورة'});
   const first=name_(q.first),last=name_(q.last),email=clean(q.email,100).toLowerCase(),phone=clean(q.phone,20),price=priceNow_(c);
   if(!first||!last||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return out({err:'أكمل الاسم واللقب والبريد'});
   if(price>0&&!q.receipt)return out({err:'أرفق صورة وصل الدفع'});
   throttle('en'+u.id,6,3600);
   const o={cid:c.id,uid:u.id,first,last,email,phone,price,receipt:price>0?save_(q.receipt,['image/jpeg'],900000,'MowafaqReceipts',false):'',
     status:price>0?'pending':'active',code:'',at:now,activated:price>0?'':now};
   if(old)set_('enroll',old,o);else add('enroll',Object.assign({id:uid_()},o));
   if(price>0)telegram_('وصل جديد: '+first+' '+last+' — '+c.title+' ('+price+' دج)');
   return out({ok:1,active:price?0:1});}
  case 'activate':{
   throttle('ac_'+u.id,6,900);const e=enr(q.cid),code=clean(q.code,30).toUpperCase();
   // الرمز مربوط بهذا الطالب وهذه الدورة، ويُمحى بعد أول استعمال
   if(!e||e.status!=='coded'||!code||String(e.code)!==code)return out({err:'رمز غير صحيح أو مستعمل'});
   set_('enroll',e,{status:'active',code:'',activated:now});return out({ok:1});}
  case 'my.courses':{const it=rows('items'),cs=rows('courses');
   return out({d:rows('enroll').filter(e=>e.uid===u.id).map(e=>{const c=cs.find(x=>x.id===e.cid);return c?Object.assign(card_(c,it),{state:e.status,teacher:teacherName_(c.tid)}):null;}).filter(Boolean)});}
  case 'course.get':{const c=find_('courses',q.cid);if(!access(c))return out({err:'هذه الدورة غير مفعلة في حسابك'});
   return out({course:Object.assign(card_(c,rows('items')),{teacher:teacherName_(c.tid)}),owner:mine(c)?1:0,
    items:rows('items').filter(i=>i.cid===c.id).sort((a,b)=>(+a.ord)-(+b.ord)||a.at-b.at).map(i=>({id:i.id,kind:i.kind,section:i.section,title:i.title,url:i.url,ord:+i.ord})),
    lives:rows('lives').filter(l=>l.cid===c.id).sort((a,b)=>b.start-a.start).map(l=>({id:l.id,title:l.title,url:l.url,start:+l.start,mins:+l.mins,recorded:+l.recorded,recurl:l.recurl}))});}

  /* منتدى الدورة */
  case 'cforum.list':{const c=find_('courses',q.cid);if(!access(c))return out({err:'غير مسموح'});
   if(c.tid===u.id&&!q.quiet)set_('courses',c,{seen:now});
   return out({d:rows('cposts').filter(p=>p.cid===c.id).slice(-100).map(p=>({id:p.id,uid:p.uid,name:p.name,role:p.role,text:p.text,img:p.img,at:p.at}))});}
  case 'cforum.add':{const c=find_('courses',q.cid);if(!access(c))return out({err:'غير مسموح'});
   const t=clean(q.text,500),staff=mine(c);if(!t&&!q.image)return out({err:'الرسالة فارغة'});if(t&&!staff&&!okText(t))return out({err:'رسالة مرفوضة'});
   throttle('cf'+u.id,15,300);
   add('cposts',{id:uid_(),cid:c.id,uid:u.id,name:staff?(u.role==='admin'?'الإدارة':teacherName_(u.id)):u.first+' '+String(u.last).charAt(0)+'.',role:staff?u.role:'student',text:t,img:q.image?image_({image:q.image}):'',at:now});
   return out({ok:1});}
  case 'cforum.del':{const p=find_('cposts',q.id);if(p&&(p.uid===u.id||mine(find_('courses',p.cid))))delWhere_('cposts',x=>x.id===p.id);return out({ok:1});}
 }
 if(A.indexOf('t.')===0)return teacherApi_(A,q,u,now);
 if(A.indexOf('a.')===0)return admin?adminApi_(A,q,u,now):out({err:'forbidden'});
 return null;
}

/* ---------- الأستاذ ---------- */
function teacherApi_(A,q,u,now){
 if(u.role!=='teacher'&&u.role!=='admin')return out({err:'forbidden'});
 const own=id=>{const c=find_('courses',id);return c&&(u.role==='admin'||c.tid===u.id)?c:null;};
 const no=()=>out({err:'غير مسموح'});
 switch(A){
  case 't.courses':{const it=rows('items'),en=rows('enroll'),po=rows('cposts');
   return out({d:rows('courses').filter(c=>c.tid===u.id).map(c=>Object.assign(card_(c,it),{students:en.filter(e=>e.cid===c.id&&e.status==='active').length,
    unread:po.filter(p=>p.cid===c.id&&p.role==='student'&&p.at>(+c.seen||0)).length}))});}
  case 't.save':{
   if(u.role!=='teacher'&&!q.id)return out({err:'الدورات تُنشأ من حساب أستاذ'});
   const title=clean(q.title,100),price=Math.max(0,Math.min(1000000,+q.price||0)),sale=Math.max(0,+q.sale||0);
   if(!title)return out({err:'العنوان مطلوب'});if(sale&&sale>=price)return out({err:'سعر التخفيض يجب أن يكون أقل من السعر'});
   const c=q.id?own(q.id):null;if(q.id&&!c)return no();
   const o={title,desc:clean(q.desc,1500),price,sale,saleEnd:sale?Math.max(0,+q.saleEnd||0):0,track:clean(q.track,40),status:q.status==='pub'?'pub':'draft'};
   if(c&&c.status==='blocked')o.status='blocked';
   if(q.image||q.img!==undefined)o.img=image_(q);
   if(c){set_('courses',c,o);return out({ok:1,id:c.id});}
   const id=uid_();add('courses',Object.assign({id,tid:u.id,at:now,seen:now,img:''},o));return out({ok:1,id});}
  case 't.del':{const c=own(q.id);if(!c)return no();if(rows('enroll').some(e=>e.cid===c.id&&e.status!=='rejected'))return out({err:'فيها طلبة مسجلون: أخفها (مسودة) أو اطلب من الإدارة'});removeCourse_(c.id);return out({ok:1});}
  case 't.item':{const c=own(q.cid);if(!c)return no();
   const it=q.id?find_('items',q.id):null;if(q.id&&(!it||it.cid!==c.id))return no();
   const title=clean(q.title,120);let url=https_(q.url);
   if(q.pdf)url='https://drive.google.com/file/d/'+save_(q.pdf,['application/pdf'],7000000,'MowafaqPublic',true)+'/view';
   if(!title||!url)return out({err:'العنوان ورابط https (أو ملف PDF) مطلوبان'});
   const o={kind:q.kind==='file'?'file':'video',section:clean(q.section,60),title,url,ord:Math.max(0,Math.min(9999,+q.ord||0))};
   if(it)set_('items',it,o);else add('items',Object.assign({id:uid_(),cid:c.id,at:now},o));return out({ok:1});}
  case 't.item.del':{const it=find_('items',q.id);if(!it||!own(it.cid))return no();delWhere_('items',x=>x.id===it.id);return out({ok:1});}
  case 't.live':{const c=own(q.cid);if(!c)return no();
   const l=q.id?find_('lives',q.id):null;if(q.id&&(!l||l.cid!==c.id))return no();
   const title=clean(q.title,100),url=https_(q.url),start=+q.start;
   if(!title||!url||!(start>0))return out({err:'العنوان والرابط والوقت مطلوبة'});
   const o={title,url,start,mins:Math.max(10,Math.min(600,+q.mins||60)),recorded:q.recorded?1:0,recurl:https_(q.recurl)};
   const changed=!l||+l.start!==start||l.url!==url;
   if(l)set_('lives',l,o);else{if(start<now)return out({err:'اختر وقتاً قادماً'});add('lives',Object.assign({id:uid_(),cid:c.id,at:now},o));}
   let mailed=0,total=0;
   if(changed&&start>now){throttle('lv'+u.id,10,3600);
    const when=Utilities.formatDate(new Date(start),TZ,'dd/MM/yyyy')+' على الساعة '+Utilities.formatDate(new Date(start),TZ,'HH:mm');
    const text=(l?'تغيّر موعد البث: ':'بث مباشر جديد: ')+title+' — '+c.title+' — يوم '+when+(o.recorded?' (سيكون مسجلاً)':' (لن يُسجَّل)');
    rows('enroll').filter(e=>e.cid===c.id&&e.status==='active').forEach(e=>{total++;notify_(e.uid,text,c.id);
     if(mail_(e.email,'موفق | بث مباشر',text+'\nادخل إلى المنصة، قسم «دوراتي».'))mailed++;});}
   return out({ok:1,total,mailed});}
  case 't.live.del':{const l=find_('lives',q.id);if(!l||!own(l.cid))return no();delWhere_('lives',x=>x.id===l.id);return out({ok:1});}
  case 't.students':{const c=own(q.cid);if(!c)return no();
   // الأستاذ يرى الأسماء فقط؛ البريد والهاتف والوصل للإدارة
   return out({d:rows('enroll').filter(e=>e.cid===c.id&&e.status==='active').map(e=>({name:e.first+' '+e.last,at:e.activated}))});}
  case 't.profile':{const t=rows('teachers').find(x=>x.uid===u.id);return out({d:t?{name:t.name,subject:t.subject,bio:t.bio,tracks:t.tracks,img:t.img}:null});}
  case 't.profile.save':{const t=rows('teachers').find(x=>x.uid===u.id);if(!t)return no();
   const o={bio:clean(q.bio,400),tracks:clean(q.tracks,100)};if(q.image)o.img=image_(q);set_('teachers',t,o);return out({ok:1});}
 }
 return out({err:'unknown'});
}
function removeCourse_(id){['items','lives','cposts','enroll'].forEach(n=>delWhere_(n,x=>x.cid===id));delWhere_('courses',x=>x.id===id);}

/* ---------- الإدارة ---------- */
function adminApi_(A,q,u,now){
 const enrollRow=()=>find_('enroll',q.id);
 const view=(e,cs)=>{const c=cs.find(x=>x.id===e.cid)||{};return {id:e.id,cid:e.cid,uid:e.uid,first:e.first,last:e.last,email:e.email,phone:e.phone,price:e.price,status:e.status,code:e.code,at:e.at,activated:e.activated,receipt:e.receipt?1:0,course:c.title||'—',teacher:teacherName_(c.tid)};};
 switch(A){
  case 'a.overview':{const us=rows('users'),en=rows('enroll'),cs=rows('courses'),act=en.filter(e=>e.status==='active');
   return out({students:us.filter(x=>x.role==='student').length,teachers:us.filter(x=>x.role==='teacher').length,courses:cs.length,
    pending:en.filter(e=>e.status==='pending').length,active:act.length,revenue:act.reduce((a,e)=>a+(+e.price||0),0),mail:MailApp.getRemainingDailyQuota(),
    top:cs.map(c=>({title:c.title,teacher:teacherName_(c.tid),n:act.filter(e=>e.cid===c.id).length})).sort((a,b)=>b.n-a.n).slice(0,8)});}
  case 'a.enrolls':{const cs=rows('courses');return out({d:rows('enroll').map(e=>view(e,cs)).reverse()});}
  case 'a.receipt':{const e=enrollRow();if(!e||!e.receipt)return out({err:'لا يوجد وصل'});const b=DriveApp.getFileById(e.receipt).getBlob();
   return out({d:'data:image/jpeg;base64,'+Utilities.base64Encode(b.getBytes())});}
  case 'a.code':{const e=enrollRow();if(!e)return out({err:'غير موجود'});if(e.status==='active')return out({err:'مفعّل من قبل'});
   const c=find_('courses',e.cid),code='MW-'+uid_().replace(/-/g,'').slice(0,10).toUpperCase();
   set_('enroll',e,{status:'coded',code});
   const mailed=mail_(e.email,'موفق | رمز تفعيل دورتك','رمز تفعيل دورة «'+(c?c.title:'')+'»:\n\n'+code+'\n\nادخل إلى «دوراتي» وأدخل الرمز. يُستعمل مرة واحدة ومن حسابك فقط.');
   notify_(e.uid,'تم قبول وصلك لدورة «'+(c?c.title:'')+'». أرسلنا رمز التفعيل إلى '+e.email,e.cid);
   return out({ok:1,code,mailed:mailed?1:0});}
  case 'a.reject':{const e=enrollRow();if(!e)return out({err:'غير موجود'});set_('enroll',e,{status:'rejected',code:''});
   notify_(e.uid,'لم يُقبل وصل الدفع'+(q.why?': '+clean(q.why,200):'')+'. يمكنك إعادة إرساله.',e.cid);return out({ok:1});}
  case 'a.revoke':{const e=enrollRow();if(e)set_('enroll',e,{status:'revoked',code:''});return out({ok:1});}
  case 'a.grant':{const e=enrollRow();if(e)set_('enroll',e,{status:'active',code:'',activated:now});return out({ok:1});}
  case 'a.students':{const en=rows('enroll'),tk=rows('tokens').filter(t=>t.exp>now),cs=rows('courses');
   return out({d:rows('users').filter(x=>x.role==='student').map(x=>({id:x.id,first:x.first,last:x.last,email:x.email,age:x.age,track:x.track,at:x.at,banned:String(x.banned)==='1'?1:0,
    devices:tk.filter(t=>t.uid===x.id).map(t=>t.dev||'?'),phone:(en.find(e=>e.uid===x.id&&e.phone)||{}).phone||'',
    courses:en.filter(e=>e.uid===x.id).map(e=>view(e,cs))})).reverse()});}
  case 'a.kick':kick_(q.id);return out({ok:1});
  case 'a.teachers':{const cs=rows('courses'),en=rows('enroll'),ts=rows('teachers');
   return out({d:rows('users').filter(x=>x.role==='teacher').map(x=>{const t=ts.find(y=>y.uid===x.id)||{},ids=cs.filter(c=>c.tid===x.id).map(c=>c.id);
    return {id:x.id,name:t.name,subject:t.subject,email:x.email,banned:String(x.banned)==='1'?1:0,courses:ids.length,students:en.filter(e=>ids.indexOf(e.cid)>=0&&e.status==='active').length};})});}
  case 'a.teacher.create':{const name=name_(q.name,60),subject=clean(q.subject,60),email=clean(q.email,100).toLowerCase();
   if(!name||!subject||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return out({err:'الاسم والمادة وبريد صحيح مطلوبة'});
   if(rows('users').some(x=>x.email===email))return out({err:'البريد مستعمل'});
   const pass=newPass_(),salt=uid_(),id=uid_(),p=name.split(' ');
   add('users',{id,first:p[0],last:p.slice(1).join(' ')||p[0],age:30,track:'—',email,hash:hash(pass,salt),salt,role:'teacher',at:now,banned:0,avatar:'a|#111111'});
   add('teachers',{id:uid_(),name,subject,bio:'',tracks:'',img:'',active:1,at:now,uid:id});
   return out({ok:1,email,pass});}
  case 'a.teacher.pass':{const r=find_('users',q.id);if(!r||r.role!=='teacher')return out({err:'غير موجود'});const pass=newPass_(),salt=uid_();
   set_('users',r,{hash:hash(pass,salt),salt});kick_(r.id);return out({ok:1,email:r.email,pass});}
  case 'a.courses':{const it=rows('items'),en=rows('enroll');return out({d:rows('courses').map(c=>Object.assign(card_(c,it),{teacher:teacherName_(c.tid),
    students:en.filter(e=>e.cid===c.id&&e.status==='active').length,pending:en.filter(e=>e.cid===c.id&&(e.status==='pending'||e.status==='coded')).length}))});}
  case 'a.course.status':{const c=find_('courses',q.id);if(c)set_('courses',c,{status:c.status==='blocked'?'draft':'blocked'});return out({ok:1});}
  case 'a.course.del':if(find_('courses',q.id))removeCourse_(q.id);return out({ok:1});
  case 'a.pay.save':['name','ccp','rip','help'].forEach(k=>{const key='pay_'+k,v=clean(q[k],600),r=rows('settings').find(x=>x.key===key);
    if(r)sh('settings').getRange(r._r,2).setValue(safe(v));else add('settings',{key,value:v});});return out({ok:1});
 }
 return out({err:'unknown'});
}
