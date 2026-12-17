const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const paths = {
globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.2" ry="9.5"/><path d="M2.5 12h19"/>',
down:'<path d="m6 9 6 6 6-6"/>',
calc:'<rect x="4" y="2" width="16" height="20" rx="3"/><path d="M8 6.5h8M8 11h.1M12 11h.1M16 11h.1M8 14.5h.1M12 14.5h.1M16 14.5V18M8 18h.1M12 18h.1"/>',
play:'<circle cx="12" cy="12" r="9.6"/><path d="M10 8.7v6.6l5.4-3.3z" stroke-width="1.2" fill="currentColor"/>',
cloud:'<path d="M7 18.5a5 5 0 0 1-.6-10 6.6 6.6 0 0 1 12.7 1.6A4.3 4.3 0 0 1 18 18.5H7Z"/><path d="M10 13h5m-2.5-2.5v5"/>',
menu:'<path d="M3 8h18M3 16h18"/>',close:'<path d="m5 5 14 14M5 19 19 5"/>',
calendar:'<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M7.5 2v4m9-4v4M3 9.5h18M7.5 14h.2m4.2 0h.2m4.2 0h.2m-9 3.5h.2m4.2 0h.2"/>',
people:'<circle cx="9" cy="8" r="4"/><path d="M2 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1m0-16a4 4 0 0 1 0 8m2.5 2.5A5 5 0 0 1 22 20"/>',
wallet:'<path d="M20 9V7a1 1 0 0 0-1-1H5a2 2 0 0 1 0-4h12M3 4v14a3 3 0 0 0 3 3h13a1 1 0 0 0 1-1v-3"/><path d="M22 11h-5a2.5 2.5 0 0 0 0 5h5Z"/>',
chart:'<path d="M4 19v-5m5 5V9m5 10V5m5 14V2" stroke-width="2.6"/>',
plus:'<path d="M5 12h14m-7-7v14"/>',minus:'<path d="M5 12h14"/>',check:'<path d="m4 12 5 5L20 6"/>',
call:'<path d="M5 4v4m4-6v10m4-7v4m4-5v7m4-5v2M3 16a6 6 0 0 0 6 6m-6-6v-2h4l1 3 3 1v4H9"/>',
video:'<rect x="2" y="5" width="13" height="14" rx="3"/><path d="m15 10 7-4v12l-7-4Z"/>'
};
const icon = key => `<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${paths[key]}</svg>`;
$$('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));
const query = new URLSearchParams(location.search);
const keys=['schedule','patients','finance','analytics'];
const tabs=['calendar','people','wallet','chart'];
let active=Math.max(0,keys.indexOf(query.get('view'))), lang=Object.hasOwn(copy,query.get('lang'))?query.get('lang'):'ru', t, step=0;
const prices={base:30000,add:[5000,15000],included:[5,1],modules:[20000,10000,5000,15000]};
const counts=[5,1], enabled=[false,false,false,false];
const money=n=>new Intl.NumberFormat(lang+'-KZ').format(n)+' ₸';
function sync() {
  const url=new URL(location.href);
  url.searchParams.set('lang',lang);url.searchParams.set('view',keys[active]);
  history.replaceState(null,'',url);
}
function render(){
  t=copy[lang];document.documentElement.lang=lang;
  languageOptions.forEach(option=>{
    const current=option.lang===lang;
    option.setAttribute('aria-checked',String(current));
    if(current){
      $('#lang-code').textContent=option.dataset.code;
      languageButton.setAttribute('aria-label',languageLabels[lang]+', '+option.textContent);
    }
  });
  $$('[data-t]').forEach(e=>e.textContent=t[e.dataset.t]);
  $('h1').innerHTML=t.title.join('<br>');
  $('#menu').ariaLabel=t.menu;
  $$('.close').forEach(e=>e.ariaLabel=t.close);
  $('#choices').innerHTML=t.tabs.map((name,i)=>`<button data-view="${i}">${icon(tabs[i])}${name}</button>`).join('');
  displayFeature();
  $('#counts').innerHTML=t.counts.map((name,i)=>`<div class="row counter"><label for="count${i}">${name}</label><div class="stepper"><button data-count="${i}" data-delta="-1" aria-label="${t.less} · ${name}">${icon('minus')}</button><input id="count${i}" value="${counts[i]}" type="number" min="1" max="999" inputmode="numeric" name="${i?'branches':'doctors'}"><button data-count="${i}" data-delta="1" aria-label="${t.more} · ${name}">${icon('plus')}</button></div></div>`).join('');
  $('#extras').innerHTML=t.modules.map((name,i)=>`<label class="module">${icon(['call','chart','wallet','video'][i])}<span>${name}</span><b>+ ${money(prices.modules[i])}</b><input type="checkbox" role="switch" name="module${i}" ${enabled[i]?'checked':''}></label>`).join('');
  $('#questions').innerHTML=t.questions.map(([q,a])=>`<details><summary>${q}${icon('plus')}</summary><p>${a}</p></details>`).join('');
  buildForm();calculate();
}
const languageButton=$('#lang'), languageList=$('#languages');
const languageOptions=$$('#languages button');
const languageLabels={ru:'Язык',kk:'Тіл',en:'Language'};
function showLanguages(open, focusTarget){
  languageButton.setAttribute('aria-expanded',String(open));
  languageList.hidden=!open;
  if(open){
    nav(false);
    (focusTarget || languageOptions.find(option=>option.lang===lang)).focus({preventScroll:true});
  }
}
languageButton.onclick=()=>showLanguages(languageList.hidden);
languageButton.onkeydown=e=>{
  if(!['ArrowDown','ArrowUp'].includes(e.key))return;
  e.preventDefault();
  showLanguages(true,e.key==='ArrowDown'?languageOptions[0]:languageOptions.at(-1));
};
languageOptions.forEach(option=>{
  option.onclick=()=>{
    if(lang!==option.lang){lang=option.lang;render();sync()}
    showLanguages(false);
    languageButton.focus({preventScroll:true});
  };
});
languageList.onkeydown=e=>{
  const i=languageOptions.indexOf(e.target), n=languageOptions.length;
  const positions={ArrowDown:(i+1)%n,ArrowUp:(i+n-1)%n,Home:0,End:n-1};
  if(e.key==='Escape'){
    e.preventDefault();
    showLanguages(false);
    languageButton.focus();
  }else if(Object.hasOwn(positions,e.key)){
    e.preventDefault();
    languageOptions[positions[e.key]].focus();
  }
};
function dismissLanguages(e){
  if(!languageList.hidden&&!e.target.closest('.language'))showLanguages(false);
}
document.addEventListener('pointerdown',dismissLanguages);
document.addEventListener('focusin',dismissLanguages);

function nav(open){
  $('#nav').classList.toggle('open',open);
  $('#menu').setAttribute('aria-expanded',open);
  $('#menu').innerHTML=icon(open?'close':'menu');
}
$('#menu').onclick=()=>nav(!$('#nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))nav(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape' && $('#nav.open')){nav(false);$('#menu').focus()}});
function screen(i){
  const [v,w,z]=t.visits;
  const date=n=>new Intl.DateTimeFormat(lang+'-KZ',{day:'numeric',month:'short'}).format(new Date(2026,10,n));
  const rows=(a,b,c)=>`<div class="line"><span>${a}</span><b>${b}</b><em>${c}</em></div>`;
  const table=[
    `<div class="schedule"><span></span><b>${t.doctors[0]}</b><b>${t.doctors[1]}</b>
    <time>09:00</time><span>${v}</span><span>${w}</span>
    <time>09:30</time><span class="free">${z}</span><span>${v}</span>
    <time>10:00</time><span>${w}</span><span class="free">${z}</span></div>`,
    t.history.map((name,j)=>rows(date(19-j*6),name,icon('check'))).join(''),
    [18000,12500,21000].map((fee,j)=>rows('0'+(7+j)+':30',money(fee),j===2?t.waiting:t.paid)).join(''),
    `<div class="bars">${[62,74,85,68,86,54,40].map((n,j)=>`<div><strong>${n}%</strong><i style="height:${n}%"></i>${t.week[j]}</div>`).join('')}</div>`
  ];
  return `<div class="window"><div class="row winhead"><b>${icon(tabs[i])}${[t.tabs[0],t.record,t.payments,t.load][i]}</b><span>${[t.today,t.patient+' 024',money(30500),'86%'][i]}</span></div>${table[i]}<small>${t.example}</small></div>`;
}
function displayFeature(){
  $$('#choices button').forEach((el,i)=>el.setAttribute('aria-pressed',i===active));
  $('#storytitle').textContent=t.stories[active][0]; $('#storytext').textContent=t.stories[active][1];
  $('#preview').innerHTML=screen(active);
}
$('#choices').onclick=e=>{const btn=e.target.closest('button');if(btn){active=+btn.dataset.view;displayFeature();sync()}};
function slide(n){
  step=n;
  $('#tourbody').innerHTML=`<h3>${t.stories[n][0]}</h3><p>${t.stories[n][1]}</p>${screen(n)}`;
  $('#toursteps').innerHTML=`<button class="previous" ${n===0?'disabled':''}>${t.return}</button> ${n+1} / 4`;
  $('.previous').onclick=()=>{slide(step-1);$('#next').focus()};
  $('#next').textContent=n===3?t.demo:t.next;
}
$('#overview').onclick=()=>{slide(0);$('#tour').showModal()};
$('#next').onclick=()=>{if(step<3)slide(step+1);else{$('#tour').close();openRequest()}};
$$('dialog').forEach(d=>{
  d.querySelector('.close').onclick=()=>d.close();
  d.onclick=e=>{if(e.target===d){const rect=d.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)d.close()}};
});
function quote(n=counts[0]){
  const lines=[[t.base,prices.base]];
  [n,counts[1]].forEach((v,i)=>{const extra=v-prices.included[i];if(extra>0)lines.push([t.additional[i]+' × '+extra,extra*prices.add[i]])});
  enabled.forEach((v,i)=>{if(v)lines.push([t.modules[i],prices.modules[i]])});
  return {lines,total:lines.reduce((sum,entry)=>sum+entry[1],0)};
}
function calculate(){
  const {lines,total}=quote();
  $('#breakdown').innerHTML=lines.map(([key,value])=>`<div class="row"><span>${key}</span><b>${money(value)}</b></div>`).join('');
  $('#mobile-price').textContent=money(total);$('#month').textContent=money(total);$('#year').textContent=money(total*12);
  $$('#counts button').forEach(btn=>{const n=counts[btn.dataset.count];btn.disabled=+btn.dataset.delta===1?n>=999:n<=1});
}
const limit=v=>Math.min(999,Math.max(1,Math.floor(Number(v)||1)));
$('#counts').onclick=e=>{
  const btn=e.target.closest('button'); if(!btn)return;
  const i=+btn.dataset.count;counts[i]=limit(counts[i]+Number(btn.dataset.delta));$('#count'+i).value=counts[i];calculate();
};
$('#counts').oninput=e=>{const input=e.target;const i=+input.id.at(-1);if(input.value==='')return;counts[i]=limit(input.value);if(+input.value!==counts[i])input.value=counts[i];calculate()};
$('#counts').addEventListener('focusout',e=>{if(e.target.matches('input'))e.target.value=counts[+e.target.id.at(-1)]});
$('#extras').onchange=e=>{enabled[+e.target.name.at(-1)]=e.target.checked;calculate()};
$('#reset').onclick=()=>{counts.splice(0,2,5,1);enabled.fill(false);$('#count0').value=5;$('#count1').value=1;$$('.module input').forEach(input=>input.checked=false);calculate()};
const names=['name','organization-title','organization','address-level2','tel','doctors','email'];
const form=$('#form'),request=$('#request');
function buildForm(){
  $('.fields').innerHTML=names.map((key,i)=>`<label>${t.fields[i]}<input name="${key}" aria-describedby="${key}-error" type="${['text','text','text','text','tel','number','email'][i]}" autocomplete="${key==='doctors'?'off':key}" ${i===5?'min="1" max="999" inputmode="numeric"':i===4?'placeholder="+7 (7__) ___-__-__"':'maxlength="120"'} ${i===6?'spellcheck="false"':'required'}><small class="error" id="${key}-error"></small></label>`).join('');
  $('#consent').setAttribute('aria-describedby','consent-error');
}
function estimate(){
  const total=quote(limit(form.elements.doctors.value)).total;
  $$('.estimate').forEach(el=>el.textContent=money(total)+' '+t.month+' · '+money(total*12)+' '+t.year);
}
function openRequest(){
  form.hidden=false;$('#success').hidden=true;
  form.reset();form.elements.doctors.value=counts[0];
  $$('.error').forEach(s=>s.textContent='');$$('#form input').forEach(el=>el.removeAttribute('aria-invalid'));
  estimate();request.showModal();request.scrollTop=0;
}
$$('[data-demo]').forEach(btn=>btn.onclick=openRequest);
$('.close-ok').onclick=()=>request.close();
$('#sample').onclick=()=>{
  [...t.samples,'+7 (700) 000-00-00',counts[0],'demo@example.com'].forEach((v,i)=>{const el=form.elements[names[i]];el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))});
};
function mask(raw){
  let d=raw.replace(/\D/g,'');
  if(!d)return '';
  if(d.startsWith('8')||d.startsWith('7')&&(raw.startsWith('+')||d.length>10||d.length===1))d=d.slice(1);
  return '+7'+(d?' ('+d.slice(0,3):'')+(d.length>3?') '+d.slice(3,6):'')+(d.length>6?'-'+d.slice(6,8):'')+(d.length>8?'-'+d.slice(8,10):'');
}
form.oninput=e=>{
  const el=e.target;
  if(el.name==='tel' && el.selectionStart===el.value.length)el.value=mask(el.value);
  if(el.name==='doctors')estimate();
  el.removeAttribute('aria-invalid');$('#'+el.name+'-error').textContent='';
};
form.onsubmit=e=>{
  e.preventDefault();let first=null;
  for(const el of $$('#form input')){
    let message='';
    if(el.type==='checkbox'){if(!el.checked)message=t.agree}
    else if(el.required&&!el.value.trim())message=t.required;
    else if(el.type==='tel'&&!/^77\d{9}$/.test(el.value.replace(/\D/g,'')))message=t.phoneError;
    else if(el.type==='email'&&!el.validity.valid)message=t.mailError;
    else if(el.type==='number'&&!el.validity.valid)message=t.numError;
    $('#'+el.name+'-error').textContent=message;
    el.setAttribute('aria-invalid',String(!!message));
    if(message&&!first)first=el;
  }
  if(first){first.focus();return}
  counts[0]=Number(form.elements.doctors.value);$('#count0').value=counts[0];calculate();estimate();
  form.reset();form.hidden=true;$('#success').hidden=false;$('.close-ok').focus();
};
render();
