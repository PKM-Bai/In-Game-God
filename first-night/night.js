/* Standalone player. No module loader, network access or web server required. */
(() => {
'use strict';
const $ = id=>document.getElementById(id);
const game=$('game'), panel=$('panel'), world=$('world'), view=$('view'), rain=$('rain');
const asset = path=>globalThis.SIREN_FILES?.[path]||path;
const slots={progress:'siren.night.progress.1',options:'siren.night.preferences.1'};
const icon = (name,cls='')=>`<svg aria-hidden="true" class="icon ${cls}"><use href="#${name}"/></svg>`;
const escape = t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const button = (id,label,cls='command')=>`<button class="${cls}" data-do="${id}">${label}</button>`;
const tool = (id,label,pic=id)=>`<button title="${label}" class="tool" data-do="${id}" aria-label="${label}">${icon(pic)}</button>`;
let temporary=false, soundAllowed=false, run=null, current=null, mode='', toastTimer, activeImage='', lastTick=0;
function read(k){
  try{return JSON.parse(localStorage.getItem(slots[k]));}catch{return null;}
}
function write(k,v){
  try {localStorage.setItem(slots[k],JSON.stringify(v));}
  catch {if(!temporary)toast('浏览器未允许本地保存，本次进度只保留到关闭页面。');temporary=true;}
}
const opt={sound:true,guided:false,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,large:false,...read('options')};
let saved=read('progress');
try {
  if(saved?.version!==1 || !Array.isArray(saved.history) || !Array.isArray(saved.seen))saved=null;
  if(saved)Siren.view(saved);
} catch {saved=null;}
function save(){
  if(!run)return;
  saved=run;
  write('progress',saved);
}
function toast(t){
  $('toast').textContent=t;
  $('toast').classList.add('on');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$('toast').classList.remove('on'),2200);
}
const tracks={};
for(const name of ['sea','latch','drag','fall']){
  const sound=new Audio(asset('sound/'+name+'.mp3'));
  sound.preload=name==='sea'?'auto':'metadata';
  sound.loop=name==='sea';
  tracks[name]=sound;
}
function syncSound(){
  const active=opt.sound && soundAllowed && !document.hidden && !panel.open;
  for(const t of Object.values(tracks))if(!active)t.pause();
  if(!active)return;
  const sea=tracks.sea;
  sea.volume=(!current||['hotel','shift'].includes(current.art))?0.64:(['dawn','exit'].includes(current.art)?0.13:0.28);
  if(sea.paused)sea.play().catch(()=>{});
}
function cue(name){
  if(!opt.sound || !soundAllowed || !name || panel.open || document.hidden)return;
  const t=tracks[name];
  t.currentTime=0;
  t.volume=name==='drag'?0.84:0.53;
  t.play().catch(()=>{});
}
function applyPrefs(){
  game.classList.toggle('large',opt.large);
  game.classList.toggle('still',opt.reduced);
  syncSound();
}
const audioButton=()=>tool('audio',opt.sound?'静音':'开启声音',opt.sound?'sound':'silent');
function header(){
  const expand=document.fullscreenEnabled?tool('expand',document.fullscreenElement?'退出全屏':'全屏'):'';
  $('tools').innerHTML=(run?tool('notes','笔记与回顾 (Q)','book')+tool('hint','提示','help'):'')
    +audioButton()+expand+(run?tool('menu','暂停 (Esc)'):tool('options','设置','settings'));
  if(!run){$('place').innerHTML=`<div class="brand">${icon('coin')}我在无限游戏里封神</div>`;return;}
  $('place').innerHTML=`${icon('moon')}<div class="loc"><small>第一夜　 ${current.time}</small><strong>${current.place}</strong></div>`;
}
const primary=(cmd,name)=>button(cmd,`<span>${name}</span>${icon('arrow')}`,'primary');
function title(){
  run=null;
  current=null;
  game.className='title';
  for(const key of ['scene','effect','force'])delete game.dataset[key];
  for(const el of ['feature','targets','script','props'])$(el).replaceChildren();
  $('front').innerHTML=`<section class="mast">
    ${icon('crest','crest')}
    <h1>塞壬小镇</h1>
    <div class="english"><i></i>SIREN TOWN<i></i></div>
    <p>第一夜 ${icon('star')} 门外没有脚步声</p>
    <div class="launch">${saved?primary('continue',saved.node==='end'?'回看首夜':'继续探索'):primary('new','开始探索')}
    ${saved?button('restart','重新开始','plain'):''}</div>
    </section>
    <div class="bottomLinks">${button('help',icon('help')+'游玩说明','plain')}<i></i>${button('credits','制作信息','plain')}</div>`;
  setImage({art:'hotel'});
  header();
  applyPrefs();
}
function start(fromSave){
  if(panel.open)panel.close();
  run=fromSave?saved:Siren.create();
  $('front').replaceChildren();
  game.classList.remove('title');
  render();
}
function setImage(d){
  const key=d.art;
  if(activeImage!==key){
    activeImage=key;
    const next=new Image();
    next.alt='';
    next.src=asset(`art/${key}.webp`);
    next.onerror=()=>{if(activeImage===key)toast('场景图片加载失败，请检查 art 文件夹。');};
    // Keep the old picture until the next one has decoded, even on a slow local drive.
    next.decode().catch(()=>{}).then(()=>{
      if(activeImage!==key)return;
      const old=$('still').firstElementChild;
      $('still').replaceChildren(next);
      if(old && !opt.reduced && run && !['danger','turned','side'].includes(run.node)){
        next.animate([{opacity:.15},{opacity:1}],{duration:360,easing:'ease-out'});
      }
    });
  }
  const [z,x,y]=d.zoom||[1,50,50];
  $('still').style.transformOrigin=x+'% '+y+'%';
  $('still').style.transform='scale('+z+')';
  game.dataset.art=key;
  view.classList.toggle('peep',!!d.lens);
  rain.hidden=!['hotel','shift','room','wake','tied','covered','dusk'].includes(key);
  rain.classList.toggle('window',!['hotel','shift'].includes(key));
}
function journal(d){
  const done=run.tested;
  let result=`<section class="experiment"><div class="expCap">${icon('eye')} 盘底划痕 <span>${[1,2,4,8].filter(n=>n&done).length} / 4</span></div>`;
  Siren.experiments.forEach(([what,where],i)=>{
    const checked=done&(1<<i);
    const path=['M7 13L93 13','M7 13L51 13','M7 13l.1 0','M7 13l16 -6 9 6 13 9'][i];
    const trace=`<svg viewBox="0 0 100 26"><path d="M7 5v16M50 6v14M93 5v16M7 13h86" stroke="#80795e" fill="none" stroke-dasharray="2 2"/>
      ${checked?`<path class="mark" d="${path}" stroke-width="3" stroke-linecap="round" fill="none" stroke="#f7d188"/>`:''}</svg>`;
    result+=`<button class="testRow ${run.experiment===i?'chosen':''}" ${d.feature==='test'?`data-act="${i}"`:'disabled'}><span>${what}</span>${trace}<b>${checked?where:'试一试'}</b></button>`;
  });
  return result+'</section>';
}
function feature(d){
  let html='',pieces='';
  const layer=(name,cls)=>`<div class="prop ${cls}" style="background-image:url(${asset('art/'+name+'.webp')})"></div>`;
  switch(d.feature){
    case 'coin':
      html=`<div class="inscription">${icon('coin','medal')}<small>新人区　·　首次直播</small><h2>玩家　白柳</h2><p>入场欲望　钱<br>本局身份　包下四人食宿的富二代</p></div>`;
      break;
    case 'task':
      html=`<div class="inscription">${icon('crest','crest')}<small>个人任务　·　第一夜</small><h2>在客房内活到天亮</h2><p>避免被孵化　 /　 奖励 20 积分</p></div>`;
      break;
    case 'photo': html='<div class="photo">客房留影　 ·　 SIREN HOTEL</div>';break;
    case 'cloth':
      if(run.small)pieces+=layer('covered','trinket');
      if(run.mirror)pieces+=layer('covered','statue');
      break;
    case 'guard':
      if(run.blocked)pieces+=layer('barred','cabinet');
      if(run.sealed)pieces+=layer('barred','plug');
      break;
    case 'danger':
      if(!d.lens){
        pieces+='<div class="whiteEye"></div>';
        if(d.art==='door' && !run.retreat)pieces+=layer('break','handle');
      }
      html=`<div class="stance">${icon(run.stance==='peek'?'eye':'moon')}${{side:'侧身贴墙',front:'面向房门',peek:'隔着猫眼'}[run.stance]}<span>${opt.guided?'逐拍观察':'实时'}</span></div>`;
      break;
    case 'test':case 'review': html=journal(d); break;
    case 'lost':
      html=`<div class="inscription loss">${icon('eye','medal')}<h2>${run.node==='crushed'?'被孵化':'被发现'}</h2></div>`;
      break;
    case 'end':
      html=`<section class="final">${icon('crest','crest')}<small>塞壬小镇　·　05:46</small><h2>首夜结束</h2><p>${d.text}</p>
        <div class="balance"><span>过夜任务　＋20</span><span>观众充电　＋3</span><b>余额　23 积分</b></div>
        ${primary('notes','首夜手记')}${button('home','回到标题','plain')}</section>`;
      break;
  }
  $('feature').innerHTML=html;
  $('props').innerHTML=pieces;
}
function render(){
  const d=current=Siren.view(run,opt.guided);
  Siren.remember(run,d);
  save();
  game.dataset.scene=run.node;
  game.dataset.effect=d.feature||'';
  game.dataset.force=run.node==='danger'?Siren.stage(run):'';
  setImage(d);
  header();
  feature(d);
  let targets='',choices='',portraitActions='';
  d.actions.forEach(({label,x,y},i)=>{
    if(x){
      portraitActions+=`<button class="choice" data-same="${i}">${icon('star')}<span>${label}</span>${icon('arrow')}</button>`;
      targets+=`<button class="point" data-act="${i}" style="left:${x}%;top:${y}%">
        <i>${icon('star')}</i><span>${label}</span></button>`;
    }else if(d.feature!=='test'||i>=4){
      choices+=`<button class="choice" data-act="${i}">${icon('star')}<span>${label}</span>${icon('arrow')}</button>`;
    }
  });
  $('targets').innerHTML=targets;
  const cueText=d.cue?`<small>${d.cue}</small>`:'';
  const prompt=targets?'点击发光的菱形调查':'';
  $('script').innerHTML=run.node==='end'?'':`<section class="voice">
    <div class="speaker">${icon('star')}<strong>${d.who}</strong><i></i>${cueText}</div>
    <p>${d.text}</p></section>${choices?`<div class="choices">${choices}</div>`:prompt?`<div class="tip">${icon('eye')}${prompt}</div>`:''}`;
  if(portraitActions)$('script').insertAdjacentHTML('beforeend','<div class="choices altActions">'+portraitActions+'</div>');
  $('script').scrollTop=0;
  lastTick=performance.now();
  syncSound();
}
function act(n){
  const choice=current?.actions[n];
  if(!choice||panel.open)return;
  if(choice.next==='assisted'){opt.guided=true;write('options',opt);}
  Siren.step(run,choice);
  render();
  if(choice.fx)cue(choice.fx);
  else if(choice.next==='tick'&&run.node==='crushed')cue('fall');
}
function popup(id){
  mode=id;
  let title='',content='';
  const row=(name,label,desc)=>`<label class="option"><span>${label}<small>${desc}</small></span><input type="checkbox" data-pref="${name}" ${opt[name]?'checked':''}></label>`;
  const back=button('resume',run?'继续探索':'返回标题');
  if(id==='menu'||id==='options'){
    title=run?'暂停':'设置';
    content=`<section class="options">
      ${row('guided','逐拍观察','门外出现危险时，点一次才推进一拍。')}
      ${row('large','放大对白','加大故事正文的字号。')}
      ${row('reduced','减少动态效果','停止飘雨、闪动与镜头过渡。')}
      ${row('sound','环境与音效','雨声、门锁和拖擦声。')}
      </section><div class="panelBtns">${button('help','游玩说明','plain')}${run?button('home','回到标题','plain'):''}${back}</div>`;
  } else if(id==='restart'){
    title='重新开始这场雨？';
    content=`<p>当前首夜的进度和手记会被新记录替换。</p><div class="panelBtns">${button('resume','取消','plain')}${button('new','重新开始')}</div>`;
  } else if(id==='hint'){
    title=Siren.chapters[current.act];
    content=`<p>${Siren.hint(run,current)}</p><div class="panelBtns">${back}</div>`;
  } else if(id==='help'){
    title='游玩说明';
    content=`<p>你是白柳。点击场景中发亮的菱形调查，选择屏幕下方的动作继续。手机建议横屏。</p>
      <p>用方向键或 A / D 切换目标，按 E 或回车确认。单个动作也可按空格。Q 翻手记，Esc 暂停。</p>
      <p>危险来临时，翻开手记、菜单或离开页面会暂停计时。开启「逐拍观察」可自己控制节奏。</p>
      <p>进度只存在当前浏览器中。含人身威胁及近距离惊悚画面，随时可停。</p>
      <div class="panelBtns">${button('menu','设置','plain')}${back}</div>`;
  } else if(id==='credits'){
    title='制作信息';
    content=`<p>《我在无限游戏里封神》同人互动故事<br>原著　壶鱼辣椒</p>
      <p>塞壬小镇 · 第一夜<br>本次以白柳的第一视角改编。对白、调查与场景为本次试作重写，故事止于宾馆第一夜结束。</p>
      <p>场景插画由 ImageGen 辅助绘制，环境与音效由 Sound 生成。仅供项目内部体验。</p><div class="panelBtns">${back}</div>`;
  } else {
    const log=id==='log';
    title='白柳的手记';
    const entries=Siren.notes(run);
    const history=run.history;
    let lines=log?history.map((h,i)=>`<article>${i===0||h.act!==history[i-1].act?`<h3>${escape(Siren.chapters[h.act])}</h3>`:''}<small>${escape(h.time)}　${escape(h.who)}</small><p>${escape(h.text)}</p></article>`).join('')
      :entries.map(h=>`<article><h3>${h.name}</h3><p>${h.text}</p></article>`).reverse().join('');
    const economy=run.node==='end'?'23':run.opened?'3':'0';
    content=`<div class="tabs">${button('notes','线索　'+entries.length,'plain '+(!log?'selected':''))}${button('log','回顾','plain '+(log?'selected':''))}<span>${icon('coin')} ${economy} 积分</span></div>
      <div class="entries" tabindex="0">${lines||'<p>还没有记下线索。</p>'}</div>
      <div class="panelBtns">${button('resume',run.node==='end'?'返回结算':'继续探索')}</div>`;
  }
  panel.innerHTML=`<div class="panelHead">${icon('coin')}<h2 id="panelName">${title}</h2>${tool('resume','关闭','close')}</div>${content}`;
  if(!panel.open)panel.showModal();
  syncSound();
  if(id==='log'&&run.node!=='end'){
    const list=panel.querySelector('.entries');
    list.scrollTop=list.scrollHeight;
  }
  save();
}
function resume(){
  lastTick=performance.now();
  if(panel.open)panel.close();
  mode='';
  syncSound();
}
panel.addEventListener('cancel',e=>{e.preventDefault();resume();});
panel.addEventListener('change',e=>{
  const k=e.target.dataset.pref;
  if(!k)return;
  opt[k]=e.target.checked;
  write('options',opt);
  applyPrefs();
  if(k==='guided'&&run)render();
  else header();
});
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  soundAllowed=true;
  if(b.dataset.same!==undefined){act(+b.dataset.same);return;}
  if(b.dataset.act!==undefined){act(+b.dataset.act);return;}
  const cmd=b.dataset.do;
  switch(cmd){
    case 'home': resume();save();title();break;
    case 'continue':start(true);break;
    case 'new':start(false);break;
    case 'resume':resume();break;
    case 'audio':
      opt.sound=!opt.sound;
      write('options',opt);header();syncSound();
      toast(opt.sound?'声音已开启':'已静音');
      break;
    case 'expand':
      (document.fullscreenElement?document.exitFullscreen():game.requestFullscreen()).catch(()=>toast('当前环境不支持全屏。'));
      break;
    default:if(cmd)popup(cmd);
  }
});
document.addEventListener('fullscreenchange',header);
document.addEventListener('keydown',e=>{
  if(e.repeat||e.isComposing||e.metaKey||e.altKey||e.ctrlKey)return;
  const key=e.key.toLowerCase();
  if(panel.open){
    if(key==='q'&&['notes','log'].includes(mode))resume();
    return;
  }
  if(key==='escape'&&run){popup('menu');return;}
  if(key==='q'&&run){popup('notes');return;}
  const buttons=Array.from(game.querySelectorAll(run?.node==='end'?'#feature button':run?'[data-act]':'#front button'));
  if(!buttons.length)return;
  const index=buttons.indexOf(document.activeElement);
  if(['arrowup','arrowleft','a','arrowdown','arrowright','d'].includes(key)){
    const forward=['arrowdown','arrowright','d'].includes(key);
    const offset=forward?1:-1;
    buttons[index===-1?(forward?0:buttons.length-1):(index+offset+buttons.length)%buttons.length].focus();
    e.preventDefault();
  }else if(['e',' ','enter'].includes(key)){
    if(document.activeElement?.tagName==='BUTTON' && key!=='e')return;
    e.preventDefault();
    if(index!==-1)buttons[index].click();
    else if(buttons.length===1 || !run)buttons[0].click();
    else buttons[0].focus();
  }
});
function pauseIfNeeded(){
  if(run&&run.node==='danger'&&!panel.open)popup('menu');
  save();
  syncSound();
}
window.addEventListener('blur',pauseIfNeeded);
window.addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)pauseIfNeeded();
  else {lastTick=performance.now();syncSound();}
});

// The rain is rendered on glass or in the courtyard, never over the controls.
const ctx=rain.getContext('2d');
let drops=[],ripples=[],prev=0;
function sizeRain(){
  rain.width=Math.min(1800,view.clientWidth);
  rain.height=Math.max(1,Math.round(rain.width*view.clientHeight/view.clientWidth));
  drops=Array.from({length:Math.ceil(rain.width/4)},()=>({
    x:Math.random(),y:Math.random(),v:.47+Math.random()*1.1,alpha:.04+Math.random()*.23
  }));
  ripples=Array.from({length:22},()=>({x:Math.random(),y:.79+Math.random()*.2,r:Math.random()}));
}
function weather(elapsed){
  const w=rain.width,h=rain.height;
  ctx.clearRect(0,0,w,h);
  ctx.strokeStyle='#c1ecf9';
  for(const r of drops){
    r.y+=elapsed*r.v;
    r.x-=elapsed*r.v*.043;
    if(r.y>1.05){r.y=-.04;r.x=Math.random()*1.06;}
    ctx.lineWidth=r.v*.72;
    ctx.globalAlpha=r.alpha;
    ctx.beginPath();ctx.moveTo(r.x*w,r.y*h);ctx.lineTo((r.x-.001*r.v)*w,(r.y+.023*r.v)*h);ctx.stroke();
  }
  if(!rain.classList.contains('window'))for(const r of ripples){
    r.r+=elapsed*1.8;
    if(r.r>1){r.r=0;r.x=Math.random();}
    ctx.globalAlpha=.3*(1-r.r);
    ctx.beginPath();ctx.ellipse(r.x*w,r.y*h,18*r.r,3*r.r,0,0,Math.PI*2);ctx.stroke();
  }
}
function loop(now){
  const elapsed=Math.max(0,Math.min(.1,(now-lastTick)/1000));
  lastTick=now;
  if(!document.hidden&&!panel.open){
    if(run?.node==='danger'&&!opt.guided && Siren.advance(run,elapsed)){
      render();
      cue(run.retreat?'latch':run.node==='crushed'?'fall':'drag');
    }
    if(!opt.reduced && !rain.hidden && now-prev>30){
      weather(Math.min(.05,(now-prev)/1000));
      prev=now;
    }
  }
  requestAnimationFrame(loop);
}
new ResizeObserver(sizeRain).observe(view);
title();
requestAnimationFrame(loop);
})();
