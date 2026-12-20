'use strict';
const {createCafeScene}=require('./cafe-scene.cjs');
const KEY='siahsang.cafe.demo.v1';
const MAX_BYTES=100000;
const $=id=>document.getElementById(id);
let scene=createCafeScene();

function status(message,failed=false) {
  $('status').textContent=message;
  $('status').dataset.error=failed?'true':'false';
}
function render() {
  const view=scene.view();
  $('line').textContent=view.dialogue;
  $('stage').textContent=view.stage==='intro'?'اولین ملاقات':'بعد از تصمیم';
  $('trust').textContent=String(view.relationship.trust);
  $('hostility').textContent=String(view.relationship.hostility);
  $('memory').textContent=view.memories.length
    ? 'بیژن اتفاق امروز را به خاطر سپرده: '+view.memories.map(x=>({
      peace_offering:'پیشنهاد گفت‌وگو',challenged_bijan:'درگیری',honest_apology:'عذرخواهی'
    }[x.kind]||x.kind)).join('، ')
    : 'بیژن هنوز خاطره جدیدی از رستم ندارد.';
  $('consequence').textContent=view.consequence||'تصمیم تو می‌تواند رابطه این دو نفر را تغییر دهد.';
  const holder=$('choices');
  holder.replaceChildren();
  for(const choice of view.choices) {
    const btn=document.createElement('button');
    btn.type='button';
    btn.className='choice';
    btn.textContent=choice.label;
    btn.addEventListener('click',()=>{
      scene.choose(choice.id);
      render();
      status('تصمیم ثبت شد. برای ادامه بعد از بستن صفحه، بازی را ذخیره کن.');
    });
    holder.append(btn);
  }
  $('continue').hidden=view.stage!=='outcome';
}
$('save').addEventListener('click',()=>{
  try{
    localStorage.setItem(KEY,JSON.stringify(scene.snapshot()));
    status('وضعیت کافه روی همین مرورگر ذخیره شد.');
  }catch{status('ذخیره ممکن نشد. دسترسی به حافظه مرورگر را بررسی کن.',true);}
});
$('load').addEventListener('click',()=>{
  try{
    const raw=localStorage.getItem(KEY);
    if(!raw){status('هنوز فایل ذخیره‌ای در این مرورگر وجود ندارد.',true);return;}
    if(raw.length>MAX_BYTES) throw new Error('Save too large');
    const loaded=createCafeScene(JSON.parse(raw));
    scene=loaded;
    render();
    status('بازیابی انجام شد؛ بیژن تصمیم قبلی را به خاطر دارد.');
  }catch{status('فایل ذخیره معتبر نیست یا قابل خواندن نیست.',true);}
});
$('restart').addEventListener('click',()=>{
  scene=createCafeScene();
  render();
  status('صحنه از ابتدا شروع شد. ذخیره قبلی هنوز باقی است.');
});
$('continue').addEventListener('click',()=>status('ادامه داستان در نسخه بعدی ساخته می‌شود؛ این نسخه یک صحنه مستقل است.'));
render();
