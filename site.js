import {$,el,rest,rpc,login,logout,show,money,option,formValues} from './shared.js';
let plans=[],firms=[],user=null,statusData=null,selectedPlan='',lang='en',messages={};
const t=(en,ru)=>lang==='ru'?ru:en;
try{lang=localStorage.getItem('cm-language')==='ru'?'ru':'en'}catch{}
const translations=[...document.querySelectorAll('[data-ru]')].map(e=>[e,e.textContent,e.dataset.ru]);
function notify(id,en,ru,error=false){messages[id]={en,ru,error};show(id,t(en,ru),error)}
function setLanguage(next){lang=next;document.documentElement.lang=lang;document.title=t('CableMap | Structured Cabling & Network Documentation App','CableMap — Каждое подключение на своём месте');try{localStorage.setItem('cm-language',lang)}catch{}for(const [e,en,ru] of translations)e.textContent=t(en,ru);document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));renderPlans();renderStatus();for(const [id,m] of Object.entries(messages))show(id,t(m.en,m.ru),m.error)}
document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>setLanguage(b.dataset.lang)));
for(const img of document.querySelectorAll('img[data-img]')){const url=window.CM_IMAGES?.[img.dataset.img];if(url)img.src=url}
for(const b of document.querySelectorAll('[data-view]'))b.addEventListener('click',()=>{const img=b.querySelector('img');$('largeScreen').src=img.src;$('largeScreen').alt=img.alt;$('lightbox').showModal()});
$('closeLightbox').onclick=()=>$('lightbox').close();
$('lightbox').onclick=e=>{if(e.target===$('lightbox'))$('lightbox').close()};
function renderPlans(){
 const chosen=$('plan').value||selectedPlan;
 $('plans').replaceChildren();$('plan').replaceChildren();
 for(const p of plans){
  const free=p.code==='free',c=el('article',undefined,free?'card free-plan':'card');
  c.append(el('h3',p.label),el('div',money(p.monthly_cents)+(free?t(' forever',' навсегда'):t(' / mo',' / мес.')),'price'),
   el('p',free?t('2 team members · 1 active project','2 участника · 1 активный проект'):t(p.max_members+' team members · '+p.max_projects+' active projects',p.max_members+' участников · '+p.max_projects+' активных проектов')),
   el('p',t('Unlimited cable points, floors and racks','Без ограничений на точки, этажи и шкафы')),
   el('p',t('Offline access & synchronization','Офлайн-доступ и синхронизация')));
  if(free){const a=el('a',t('Download and start','Скачать и начать'),'button');a.href='#download';c.append(a)}
  else {const b=el('button',t('Request subscription','Запросить подписку'));b.type='button';b.onclick=()=>{selectedPlan=p.code;$('plan').value=p.code;$('account').scrollIntoView({behavior:'smooth'});if(!user)$('loginForm').elements.email.focus({preventScroll:true})};c.append(b);$('plan').append(option(p.code,p.label+' — '+money(p.monthly_cents)+t('/month','/мес.')))}
  $('plans').append(c);
 }
 if(chosen&&plans.some(p=>p.code===chosen&&p.code!=='free'))$('plan').value=chosen;
}
async function loadPlans(){plans=await rest('cm_plans?select=*&order=monthly_cents.asc');renderPlans()}
function prettyDate(s){return s?new Date(s).toLocaleDateString(lang==='ru'?'ru-RU':'en-US'):'—'}
function renderFreeControls(){
 const root=$('freeControls');root.replaceChildren();root.hidden=true;
 if(statusData?.sub?.plan_code!=='free')return;
 root.hidden=false;root.append(el('h3',t('Your Free workspace','Ваше рабочее пространство Free')));
 if(!statusData.choices){root.append(el('p',t('Workspace choices are temporarily unavailable.','Выбор проекта временно недоступен.')));return}
 const f=$('firm').value,c=statusData.choices;
 root.append(el('p',t('Choose your active project. Other projects stay archived; no project data is deleted.','Выберите активный проект. Остальные проекты остаются в архиве; данные не удаляются.')));
 const apply=async(button,fn)=>{button.disabled=true;try{await fn();if($('firm').value===f){await loadStatus();notify('notice','Free workspace updated.','Рабочее пространство Free обновлено.')}}catch(e){notify('notice',e.message,'Не удалось изменить рабочее пространство: '+e.message,true)}finally{button.disabled=false}};
 if(c.projects?.length){const label=el('label',t('Active project','Активный проект')),select=el('select');for(const p of c.projects)select.append(option(p.id,p.name+(p.active?t(' (active)',' (активный)'):t(' (archived)',' (архив)'))));select.value=c.projects.find(p=>p.active)?.id||c.projects[0].id;label.append(select);const b=el('button',t('Save active project','Сохранить активный проект'));b.type='button';b.onclick=()=>apply(b,()=>rpc('cm_choose_free_project',{p_firm:f,p_company:select.value}));root.append(label,b)}
 else root.append(el('p',t('Create your first project in the mobile app.','Создайте первый проект в мобильном приложении.')));
 if(c.can_manage_members){const label=el('label',t('Second team member','Второй участник')),select=el('select');select.append(option('',t('No second member','Без второго участника')));for(const m of c.members||[])select.append(option(m.id,m.name+(m.active?t(' (active)',' (активный)'):'')));select.value=c.members?.find(m=>m.active)?.id||'';label.append(select);const b=el('button',t('Save team member','Сохранить участника'));b.type='button';b.onclick=()=>apply(b,()=>rpc('cm_choose_free_member',{p_firm:f,p_user:select.value||null}));root.append(label,b)}
}
function renderStatus(){
 if(!statusData)return;
 const {sub,usage,request}=statusData,p=plans.find(x=>x.code===sub?.plan_code),free=sub?.plan_code==='free';
 $('status').textContent=sub?(p?.label||sub.plan_code)+' · '+(free?t('Free forever','Бесплатно навсегда'):new Date(sub.ends_at)<=new Date()?(sub.access_kind==='trial'?t('Moving to Free','Переход на Free'):t('Expired','Истёк')):sub.access_kind==='trial'?t('Free trial','Пробный период'):t('Active','Активен'))+(free?'':' · '+t('Ends ','До ')+prettyDate(sub.ends_at))+' · '+t('Members ','Участники ')+usage.members+' / '+(p?.max_members??'—')+' · '+t('Projects ','Проекты ')+usage.projects+' / '+(p?.max_projects??'—'):t('No subscription found','Подписка не найдена');
 const open=request&&['pending','contacted'].includes(request.status);$('requestForm').hidden=!!open;
 if(open)$('status').textContent+=' · '+t('Subscription request: ','Заявка: ')+request.plan_code+' ('+(request.status==='pending'?t('pending','ожидает'):t('contacted','в обработке'))+')';
 renderFreeControls();
}
async function loadStatus(){
 const f=$('firm').value;if(!f)return;
 const [s,u,q]=await Promise.all([rest('cm_subscriptions?select=*&firm_id=eq.'+encodeURIComponent(f)),rpc('cm_billing_usage',{p_firm:f}),rest('cm_subscription_requests?select=plan_code,status,created_at&firm_id=eq.'+encodeURIComponent(f)+'&order=created_at.desc&limit=1')]);
 const choices=s[0]?.plan_code==='free'?await rpc('cm_free_choices',{p_firm:f}).catch(()=>null):null;
 if($('firm').value!==f||!user)return;statusData={sub:s[0],usage:u,request:q[0],choices};renderStatus();
}
$('loginForm').onsubmit=async e=>{e.preventDefault();const b=e.currentTarget.querySelector('button');const v=formValues(e.currentTarget);b.disabled=true;try{user=await login(v.email,v.password);const memberships=await rest('firm_members?select=firm_id&user_id=eq.'+encodeURIComponent(user.id)+'&role=eq.admin&is_active=eq.true');const all=await rest('firms?select=id,name&order=name');firms=all.filter(f=>memberships.some(m=>m.firm_id===f.id));if(!firms.length)throw new Error(t('An active company administrator account is required.','Нужна учётная запись действующего администратора компании.'));$('firm').replaceChildren(...firms.map(f=>option(f.id,f.name)));$('signedIn').textContent=user.email;$('requestForm').elements.billing_email.value=user.email;$('loginForm').hidden=true;$('accountDetails').hidden=false;await loadStatus();notify('notice','Signed in.','Вход выполнен.')}catch(err){logout();user=null;statusData=null;$('loginForm').hidden=false;$('accountDetails').hidden=true;notify('notice',err.message,'Не удалось войти: '+err.message,true)}finally{e.target.reset();b.disabled=false}};
$('logout').onclick=()=>{logout();user=null;firms=[];statusData=null;$('accountDetails').hidden=true;$('loginForm').hidden=false;$('requestForm').reset();$('status').textContent='';$('freeControls').hidden=true;$('freeControls').replaceChildren();$('signedIn').textContent='';notify('notice','Signed out.','Вы вышли из аккаунта.')};
$('firm').onchange=()=>loadStatus().catch(e=>notify('notice',e.message,'Не удалось загрузить данные: '+e.message,true));
$('requestForm').onsubmit=async e=>{e.preventDefault();const b=e.currentTarget.querySelector('button');b.disabled=true;try{const v=formValues(e.currentTarget);await rest('cm_subscription_requests',{method:'POST',body:{...v,firm_id:$('firm').value,business_use:v.business_use==='on'}});notify('notice','Your request has been recorded. No payment was taken.','Заявка зарегистрирована. Деньги не списаны.');await loadStatus()}catch(err){notify('notice',err.message,'Не удалось отправить заявку: '+err.message,true)}finally{b.disabled=false}};
setLanguage(lang);
loadPlans().catch(()=>notify('pricingNotice','Unable to load pricing. Please try again later.','Не удалось загрузить тарифы. Попробуйте позже.',true));