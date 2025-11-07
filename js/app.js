
(function(){
  const LS='friday_state_v2';
  const today=()=>new Date().toISOString().slice(0,10);
  const month=d=>d.slice(0,7);
  const $=s=>document.querySelector(s);
  const $$=s=>document.querySelectorAll(s);
  const T=(id,v)=>{const e=typeof id==='string'?document.getElementById(id):id;if(e)e.textContent=v;};
  const load=()=>{try{const r=localStorage.getItem(LS);return r?JSON.parse(r):{};}catch{return {};}}
  let st=load();
  st={tasks:[],habits:[],habitLogs:[],tx:[],ideas:[],settings:{theme:'sand',font:'large',showIdea:true,showFin:true,start:'home'},...st,settings:{theme:'sand',font:'large',showIdea:true,showFin:true,start:'home',...(st.settings||{})}};
  const save=()=>localStorage.setItem(LS,JSON.stringify(st));
  function applySettings(){
    const root=document.documentElement;
    ['sand','olive','slate','dark'].forEach(t=>root.classList.remove('theme-'+t));
    ['normal','large','xl'].forEach(f=>root.classList.remove('font-'+f));
    root.classList.add('theme-'+(st.settings.theme||'sand'));
    root.classList.add('font-'+(st.settings.font||'large'));
    const si=$('#setting-show-idea'); if(si) si.checked=!!st.settings.showIdea;
    const sf=$('#setting-show-finance'); if(sf) sf.checked=!!st.settings.showFin;
    const so=$('#setting-start-overview'); if(so) so.checked=st.settings.start==='overview';
    $$('input[name="theme"]').forEach(i=>i.checked=i.value===st.settings.theme);
    $$('input[name="font"]').forEach(i=>i.checked=i.value===st.settings.font);
  }
  document.addEventListener('change',e=>{
    const t=e.target;
    if(t.name==='theme'){st.settings.theme=t.value;save();applySettings();}
    if(t.name==='font'){st.settings.font=t.value;save();applySettings();}
    if(t.id==='setting-show-idea'){st.settings.showIdea=t.checked;save();renderHome();}
    if(t.id==='setting-show-finance'){st.settings.showFin=t.checked;save();renderHome();}
    if(t.id==='setting-start-overview'){st.settings.start=t.checked?'overview':'home';save();}
  });
  $$('.nav-btn').forEach(b=>b.addEventListener('click',()=>{
    const s=b.dataset.screenTarget;
    $$('.nav-btn').forEach(x=>x.classList.remove('nav-active'));
    b.classList.add('nav-active');
    $$('.screen').forEach(sc=>sc.classList.toggle('screen-active',sc.dataset.screen===s));
    renderAll();
  }));
  function topDate(){
    const n=new Date();
    const t=n.toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'});
    T('top-date',t);
    const h=$('#habits-date-label'); if(h) h.textContent='Сегодня · '+t;
    const fm=$('#finance-month-label'); if(fm) fm.textContent=n.toLocaleDateString('ru-RU',{month:'long',year:'numeric'});
  }
  // tasks
  let filter='today';
  $$('.tab[data-tasks-filter]').forEach(t=>t.addEventListener('click',()=>{
    $$('.tab').forEach(x=>x.classList.remove('tab-active'));
    t.classList.add('tab-active'); filter=t.dataset.tasksFilter||'today'; renderTasks();
  }));
  const addTaskBtn=$('#task-add');
  if(addTaskBtn){
    addTaskBtn.onclick=()=>{
      const title=($('#task-title').value||'').trim(); if(!title)return;
      const due=$('#task-due').value||null;
      const pr=$('#task-priority').value==='high'?'high':'normal';
      st.tasks.push({id:crypto.randomUUID(),title,due,pr,status:'active',created:today(),updated:today()});
      $('#task-title').value=''; $('#task-due').value=''; $('#task-priority').value='normal';
      save(); renderTasks(); renderHome(); renderOverview();
    };
  }
  function selTasks(){
    const t=today();
    if(filter==='today') return st.tasks.filter(x=>x.status==='active'&&x.due===t);
    if(filter==='overdue')return st.tasks.filter(x=>x.status==='active'&&x.due&&x.due<t);
    return st.tasks.filter(x=>x.status==='active');
  }
  function toggleTask(id){
    st.tasks=st.tasks.map(x=>x.id===id?{...x,status:x.status==='active'?'done':'active',updated:today()}:x);
    save(); renderTasks(); renderHome(); renderOverview();
  }
  function delTask(id){
    st.tasks=st.tasks.filter(x=>x.id!==id); save(); renderTasks(); renderHome(); renderOverview();
  }
  function renderTasks(){
    const wrap=$('#tasks-list'); if(!wrap)return;
    const list=selTasks(); wrap.innerHTML='';
    if(!list.length){wrap.innerHTML='<div class="card"><div class="muted">Пока пусто.</div></div>';return;}
    list.forEach(t=>{
      const c=document.createElement('div'); c.className='card';
      const r=document.createElement('div'); r.className='task-row';
      const d=document.createElement('div'); d.className='task-dot'; if(t.pr==='high')d.style.backgroundColor='var(--accent)';
      const box=document.createElement('div');
      const ti=document.createElement('div'); ti.className='task-title'; ti.textContent=t.title;
      const m=document.createElement('div'); m.className='task-meta';
      m.textContent=t.due?(t.due<today()?'Просрочено · ':'До ')+t.due:'Без срока';
      box.appendChild(ti); box.appendChild(m);
      const right=document.createElement('div'); right.style.display='flex';right.style.flexDirection='column';right.style.alignItems='flex-end';right.style.gap='3px';
      if(t.pr==='high'){const tag=document.createElement('div');tag.className='tag-pill';tag.textContent='Важно';right.appendChild(tag);}
      const ok=document.createElement('span');ok.className='action-icon';ok.textContent='✓';ok.onclick=()=>toggleTask(t.id);
      const rm=document.createElement('span');rm.className='action-icon';rm.textContent='✕';rm.onclick=()=>delTask(t.id);
      right.appendChild(ok);right.appendChild(rm);
      r.appendChild(d);r.appendChild(box);r.appendChild(right);c.appendChild(r);wrap.appendChild(c);
    });
  }
  // habits
  const habitAdd=$('#habit-add');
  if(habitAdd){
    habitAdd.onclick=()=>{
      const name=($('#habit-name').value||'').trim(); if(!name)return;
      const target=parseInt($('#habit-target').value||'1',10)||1;
      st.habits.push({id:crypto.randomUUID(),name,target});
      $('#habit-name').value='';$('#habit-target').value='1';
      save();renderHabits();renderHome();renderOverview();
    }
  }
  function habitPct(h,d){
    const log=st.habitLogs.find(l=>l.habitId===h.id&&l.date===d);
    return log?Math.min(1,log.value/h.target):0;
  }
  function addHabitStep(id){
    const d=today();
    let log=st.habitLogs.find(l=>l.habitId===id&&l.date===d);
    if(!log){log={habitId:id,date:d,value:0};st.habitLogs.push(log);}
    log.value++;save();renderHabits();renderHome();renderOverview();
  }
  function streak(){
    if(!st.habitLogs.length)return 0;
    let s=0, cur=new Date(today());
    while(true){
      const iso=cur.toISOString().slice(0,10);
      if(!st.habitLogs.some(l=>l.date===iso))break;
      s++;cur.setDate(cur.getDate()-1);
    }return s;
  }
  function renderHabits(){
    const grid=$('#habits-grid'); if(!grid)return;
    const d=today(); grid.innerHTML='';
    if(!st.habits.length){
      grid.innerHTML='<div class="card"><div class="muted">Добавь пару ритуалов: вода, спорт, чтение.</div></div>';
    } else {
      st.habits.forEach(h=>{
        const p=habitPct(h,d);
        const c=document.createElement('div');c.className='habit-card';
        c.innerHTML=`<div class="habit-name">${h.name}</div>
          <div class="habit-progress-label">${Math.round(p*100)}% из ${h.target}</div>
          <div class="progress-bar"><div class="progress-fill" style="width:${p*100}%"></div></div>`;
        const b=document.createElement('button');b.className='habit-add-btn';b.textContent='+ шаг';b.onclick=()=>addHabitStep(h.id);
        c.appendChild(b);grid.appendChild(c);
      });
    }
    const done=st.habits.filter(h=>habitPct(h,d)>=1).length;
    T('habits-completed',`${done}-${st.habits.length||0}`);
    T('habits-total',st.habits.length);
    T('habits-streak',streak());
  }
  // finance
  const fa=$('#finance-add');
  if(fa){
    fa.onclick=()=>{
      const type=$('#finance-type').value==='income'?'income':'expense';
      const amt=parseFloat(($('#finance-amount').value||'0').replace(',','.')); if(!amt||amt<=0)return;
      const dt=$('#finance-date').value||today();
      const cat=($('#finance-category').value||'Общее').trim();
      const note=($('#finance-note').value||'').trim();
      st.tx.push({id:crypto.randomUUID(),type:type,amount:amt,category:cat,note,date:dt});
      $('#finance-amount').value='';$('#finance-note').value='';
      save();renderFinance();renderHome();renderOverview();
    }
  }
  function renderFinance(){
    const list=$('#finance-list'); if(!list)return;
    const m=month(today());
    const mtx=st.tx.filter(t=>month(t.date)===m);
    const inc=mtx.filter(t=>t.type==='income').reduce((s,t)=>s+t.amount,0);
    const exp=mtx.filter(t=>t.type==='expense').reduce((s,t)=>s+t.amount,0);
    T('finance-income',inc+' ₽');T('finance-expense',exp+' ₽');T('finance-balance',inc-exp+' ₽');
    list.innerHTML='';
    st.tx.slice().reverse().forEach(t=>{
      const c=document.createElement('div');c.className='card';
      const color=t.type==='income'?'var(--accent2)':'var(--accent)';
      c.innerHTML=`<div class="task-row">
        <div class="task-dot" style="background:${color}"></div>
        <div>
          <div class="task-title">${t.type==='income'?'+':'-'}${t.amount} · ${t.category}</div>
          <div class="task-meta">${t.date}${t.note?' · '+t.note:''}</div>
        </div>
      </div>`;
      list.appendChild(c);
    });
  }
  // ideas
  const ideaBtn=$('#idea-add');
  if(ideaBtn){
    ideaBtn.onclick=()=>{
      const ti=($('#idea-title').value||'').trim(); if(!ti)return;
      const de=($('#idea-desc').value||'').trim();
      st.ideas.push({id:crypto.randomUUID(),title:ti,description:de||null,created:today()});
      $('#idea-title').value='';$('#idea-desc').value='';
      save();renderIdeas();renderHome();renderOverview();
    }
  }
  function renderIdeas(){
    const wrap=$('#ideas-list'); if(!wrap)return;
    wrap.innerHTML='';
    if(!st.ideas.length){
      wrap.innerHTML='<div class="card"><div class="muted">Фиксируй идеи, ничего не потеряется.</div></div>';return;
    }
    st.ideas.slice().reverse().forEach(i=>{
      const c=document.createElement('div');c.className='card';
      c.innerHTML=`<div class="task-title">${i.title}</div>
        ${i.description?`<div class="task-meta">${i.description}</div>`:''}
        <div class="task-meta">${i.created}</div>`;
      wrap.appendChild(c);
    });
  }
  // overview + home
  function renderOverview(){
    const done=st.tasks.filter(t=>t.status==='done').length;
    const total=st.tasks.length;
    T('ov-tasks',`${done} из ${total}`);
    const days=new Set(st.habitLogs.map(l=>l.date)).size;
    T('ov-habits',`Привычек: ${st.habits.length}, активные дни: ${days}`);
    const inc=st.tx.filter(t=>t.type==='income').reduce((s,t)=>s+t.amount,0);
    const exp=st.tx.filter(t=>t.type==='expense').reduce((s,t)=>s+t.amount,0);
    T('ov-finance',`Баланс: ${inc-exp} ₽`);
    T('ov-ideas',`Идей: ${st.ideas.length}`);
  }
  function renderHome(){
    const d=today();
    const todayTasks=st.tasks.filter(t=>t.status==='active'&&t.due===d).length;
    const overdue=st.tasks.filter(t=>t.status==='active'&&t.due&&t.due<d).length;
    const doneToday=st.tasks.filter(t=>t.status==='done'&&t.updated===d).length;
    const inc=st.tx.filter(t=>t.type==='income'&&t.date===d).reduce((s,t)=>s+t.amount,0);
    const exp=st.tx.filter(t=>t.type==='expense'&&t.date===d).reduce((s,t)=>s+t.amount,0);
    const totalH=st.habits.length;
    const hDone=st.habits.filter(h=>habitPct(h,d)>=1).length;
    const p=totalH?Math.round(hDone/totalH*100):0;
    T('home-tasks-today',`${todayTasks} / ${doneToday} (${overdue} проср.)`);
    T('home-habits-progress',p+'%');
    T('home-balance-day',st.settings.showFin?(inc-exp)+' ₽':'—');
    const hi=$('#home-important');
    if(hi){
      const imp=st.tasks.filter(t=>t.pr==='high'&&t.status==='active');
      if(!imp.length) hi.innerHTML='<div class="muted">Отметьте важное, оно будет тут.</div>';
      else{
        hi.innerHTML='';
        imp.slice(0,3).forEach(t=>{
          const r=document.createElement('div');r.className='task-row';
          r.innerHTML=`<div class="task-dot" style="background:var(--accent)"></div><div class="task-title">${t.title}</div>`;
          hi.appendChild(r);
        });
      }
    }
    const card=$('#home-idea');
    if(card){
      if(!st.settings.showIdea){card.style.display='none';}
      else{
        card.style.display='block';
        if(!st.ideas.length) card.innerHTML='<div class="muted">Запишите идею — самая свежая окажется здесь.</div>';
        else{
          const last=st.ideas[st.ideas.length-1];
          card.innerHTML=`<div class="task-title">${last.title}</div>
            <div class="task-meta">${(last.description||'').slice(0,80)}</div>`;
        }
      }
    }
  }
  function renderAll(){
    applySettings();
    topDate();
    renderTasks();
    renderHabits();
    renderFinance();
    renderIdeas();
    renderOverview();
    renderHome();
  }
  renderAll();
})();
