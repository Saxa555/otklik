const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let rows=[],tasks={},active='',grouped=[],demo=true,tid,dirty=false;
function toast(message){$('toast').hidden=false;$('toast').textContent=message;clearTimeout(tid);tid=setTimeout(()=>$('toast').hidden=true,3200)}
function init(data,example){rows=classify(data);tasks={};active='';demo=example;dirty=false;group();render()}
function group(){
 grouped=Object.keys(BANK).map(k=>[k,rows.filter(r=>r.type===k)]).filter(x=>x[1].length).sort((a,b)=>b[1].length-a[1].length);
 for(const [k,rs] of grouped)if(!tasks[k]&&BANK[k][1]&&rs.length>=2)tasks[k]=proposal(k,rs);
 if(!grouped.find(x=>x[0]===active))active=grouped[0][0];
}
function meta(r){return '<div class="meta"><span class="stars">'+(r.rating?'★'.repeat(r.rating)+'☆'.repeat(5-r.rating):'Без оценки')+'</span><span>'+r.id+(r.version?' · v'+esc(r.version):'')+'</span><span class="push '+(r.approved?'ok':'')+'">'+(r.approved?'Согласован ✓':'Ответить ↗')+'</span></div>'}
function countLabel(n,a,b,c){return n%100>=11&&n%100<=14?c:n%10===1?a:n%10>=2&&n%10<=4?b:c}
function render(){
 const rs=rows.filter(r=>r.type===active),n=Object.values(tasks).filter(t=>t.stage!==-1).length;
 $('pageTitle').textContent=demo?'Доставка · Версия 4.8':'Мои отзывы';
 $('eyebrow').textContent=demo?'Пример разбора  /  iOS':'Локальный разбор  /  iOS';
 $('stats').innerHTML=[[rows.length,countLabel(rows.length,'отзыв','отзыва','отзывов')],[grouped.length,countLabel(grouped.length,'тема','темы','тем')],[n,countLabel(n,'задача','задачи','задач')],[rows.filter(r=>r.approved).length+'/'+rows.length,'ответов одобрено']].map(([v,s])=>'<div class="metric"><b>'+v+'</b><small>'+s+'</small></div>').join('');
 $('ntop').textContent=grouped.length;
 $('groups').innerHTML=grouped.map(([k,a])=>'<button class="group '+(active===k?'active':'')+'" data-k="'+k+'" aria-pressed="'+(active===k)+'"><span>'+BANK[k][0]+'</span><strong>'+a.length+'</strong></button>').join('');
 $('rtitle').textContent='Отзывы · '+rs.length;
 $('all').textContent=active==='*'?'К темам':'Все отзывы';
 $('feed').innerHTML=rs.map(r=>'<button class="review" data-r="'+r.id+'">'+meta(r)+esc(r.text)+'</button>').join('');
 drawTask();
}
function drawTask(){
 const rs=rows.filter(r=>r.type===active),t=tasks[active],box=$('task');
 if(!t){box.innerHTML='<span class="groupmeta">Обработка отзывов</span><h3>'+(active==='good'?'Поблагодарите пользователей':active==='other'?'Уточните тему вручную':'Один отзыв по теме')+'</h3><p>Откройте текст, проверьте тему и предложенный ответ. Задача появляется с двух сообщений по одной теме. Благодарности и неопределённые темы исключены.</p>'+(BANK[active][1]?'<button id="solo">Создать задачу вручную</button>':'');return}
 const a=t.stage;
 box.innerHTML='<div class="row"><span class="groupmeta">Задача для команды</span><span class="pill '+(a===2?'ok':'')+'">'+({'-1':'Отклонена',0:'Черновик',1:'У проджекта',2:'Согласована'})[a]+'</span></div><h3>'+esc(t.title)+'</h3><p class="subtle">'+rs.length+' из '+rows.length+' '+countLabel(rows.length,'отзыва','отзывов','отзывов')+' · '+Math.round(100*rs.length/rows.length)+'% выборки'+(demo?' · iOS 4.8':'')+'</p><div class="sources">'+rs.map(r=>'<button data-r="'+r.id+'">'+r.id+'</button>').join('')+'</div><b class="tlabel">Как воспроизвести</b><div>'+esc(t.step)+'</div><b class="tlabel">Критерий приёмки</b><div>'+esc(t.accept)+'</div><b class="tlabel">Кому передать</b><div>'+esc(t.owner)+'</div><div class="steps">'+(a<0?'<button id="reopen">Вернуть на проверку</button>':'<button id="product" class="'+(a>=1?'accepted':'primary')+'" '+(a>=1?'disabled':'')+'>'+(a>=1?'Продакт ✓':'Одобрить как продакт')+'</button><button id="project" class="'+(a===2?'accepted':a===1?'primary':'')+'" '+(a!==1?'disabled':'')+'>'+(a===2?'Проджект ✓':'Проверить как проджект')+'</button>')+'</div><div class="actions"><button id="edit" class="link">Изменить задачу</button>'+(a>=0?'<button id="reject" class="link">Отклонить</button>':'')+'</div>'+(a===2?'<p class="ok">Готова к переносу в трекер. Скачайте разбор.</p>':'');
}
function modal(title,html){let d=$('detail');d.innerHTML='<div class="row"><h2>'+title+'</h2><button class="close" aria-label="Закрыть" onclick="this.closest(\'dialog\').close()">×</button></div>'+html;d.showModal()}
function inspect(id){
 const r=rows.find(x=>x.id===id);
 modal('Отзыв '+r.id,'<p class="response">'+esc(r.text)+'</p><label class="tlabel" for="topic">Тема отзыва</label><select id="topic">'+Object.entries(BANK).map(([k,b])=>'<option value="'+k+'" '+(k===r.type?'selected':'')+'>'+b[0]+'</option>').join('')+'</select><label class="tlabel" for="reply">Ответ поддержки</label><textarea rows="5" id="reply" maxlength="1500">'+esc(r.reply)+'</textarea><p class="note">Сверьте факты и тон. Не обещайте дату исправления и не запрашивайте личные данные. Смена темы обновит черновик и затронутые задачи.</p><div id="warning" role="alert"></div><div class="steps"><button id="draft">Сохранить черновик</button><button id="approve" class="primary">Одобрить ответ</button></div>');
 $('topic').onchange=()=>{$('reply').value=suggested({...r,type:$('topic').value})};
 function commit(approved){
  const k=$('topic').value,s=$('reply').value.trim();if(!s){$('warning').textContent='Добавьте текст ответа.';return}
  if(approved&&(k==='other'||/\S+@\S+\.\S+|\+?\d[\d\s()-]{8,}\d|[а-яё]*исправим (завтра|сегодня)/i.test(s))){$('warning').textContent='Проверьте тему, контакты и обещания до согласования.';return}
  if(k!==r.type){delete tasks[k];delete tasks[r.type];r.type=k;active=k;group()}
  r.reply=s;r.approved=approved;dirty=true;$('detail').close();render();toast(approved?'Ответ одобрен локально. Публикации нет.':'Черновик сохранён')
 }
 $('approve').onclick=()=>commit(true);$('draft').onclick=()=>commit(false)
}
function edit(){
 const t=tasks[active],fields={title:'Проблема',step:'Как воспроизвести',accept:'Критерий приёмки',owner:'Ответственный'};
 modal('Редактирование задачи',Object.entries(fields).map(([k,l])=>'<label class="tlabel" for="f'+k+'">'+l+'</label><textarea id="f'+k+'" rows="2" maxlength="600">'+esc(t[k])+'</textarea>').join('')+'<p class="note">После правки потребуется повторное согласование.</p><button class="primary" id="apply">Сохранить изменения</button>');
 $('apply').onclick=()=>{const v={};for(const k of Object.keys(fields)){v[k]=$('f'+k).value.trim();if(!v[k]){$('f'+k).focus();return}}tasks[active]={...v,stage:0};dirty=true;$('detail').close();render()}
}
$('desk').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.k){active=b.dataset.k;render();$('feed').scrollTop=0;return}
 if(b.dataset.r){inspect(b.dataset.r);return}
 const t=tasks[active];
 if(b.id==='edit'){edit();return}
 if(b.id==='solo'){tasks[active]=proposal(active,rows.filter(r=>r.type===active));dirty=true;drawTask();render();return}
 if(['product','project','reject','reopen'].includes(b.id)){t.stage={product:1,project:2,reject:-1,reopen:0}[b.id];dirty=true;render();toast(t.stage===1?'Решение продакта принято. Проверьте критерий приёмки.':t.stage===2?'Оба согласования получены':'Статус изменён')}
};
$('all').onclick=()=>{modal('Все отзывы','<div>'+rows.map(r=>'<button class="review" data-view="'+r.id+'">'+meta(r)+esc(r.text)+'</button>').join('')+'</div>');$('detail').querySelectorAll('[data-view]').forEach(x=>x.onclick=()=>{$('detail').close();inspect(x.dataset.view)})};
$('load').onclick=()=>{$('err').textContent='';$('importer').showModal()};
$('reset').onclick=()=>{if(!dirty||confirm('Заменить текущий разбор примером? Несохранённые изменения пропадут.')){init(DEMO,true);toast('Пример восстановлен')}};
$('go').onclick=()=>{try{const next=parseLines($('raw').value);if(dirty&&!confirm('Заменить текущий разбор?'))return;init(next,false);$('importer').close();$('raw').value='';toast('Готово. Проверьте темы и ответы.')}catch(e){$('err').textContent=e.message}};
function report(){
 const out=['ОТКЛИК  /  '+$('pageTitle').textContent,rows.length+' '+countLabel(rows.length,'отзыв','отзыва','отзывов')+'. '+(demo?'Демонстрационные данные. ':'')+'Согласование локальное. Ничего не опубликовано.'];
 for(const [k,rs] of grouped){
  const t=tasks[k];out.push('\n=== '+BANK[k][0].toUpperCase()+' · '+rs.length+' ===');
  if(t)out.push(t.title,'Статус: '+({'-1':'отклонена',0:'черновик',1:'одобрена продактом',2:'согласована продактом и проджектом'})[t.stage],'Проверка: '+t.step,'Приёмка: '+t.accept,'Кому передать: '+t.owner,'Источники: '+rs.map(r=>r.id).join(', '));
  for(const r of rs)out.push('\n'+r.id+' '+(r.rating?r.rating+'/5 ':'')+r.text,(r.approved?'Одобрено: ':'Черновик: ')+r.reply)
 }
 return out.join('\n')
}
$('save').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+report()],{type:'text/plain;charset=utf-8'}));a.download='Otklik-review.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);toast('Разбор подготовлен для скачивания')};
init(DEMO,true);
