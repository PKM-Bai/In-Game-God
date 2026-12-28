const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const S = require('../story.js');

function read(s, guided = true) {
  const d = S.view(s, guided);
  S.remember(s, d);
  assert.ok(d.place && d.who && d.text && S.chapters[d.act]);
  assert.ok(fs.existsSync(path.join(__dirname, '../art', d.art+'.webp')),d.art);
  return d;
}
function take(s, next, label) {
  const a = read(s).actions.find(item => item.next === next && (!label || item.label === label));
  assert.ok(a, s.node+' -> '+next+' '+(label||''));
  S.step(s, a);
}
function sequence(s, nodes) {
  for (const n of nodes.split(' ')) take(s,n);
}
function prepare({publicAnswer,ask='charm',smallFirst,reverse}){
  const s=S.create();
  sequence(s,'wheel start andre tooth coin lucy pool beacon pool side turned side turned');
  take(s,'answer',publicAnswer?'当众替杰尔夫说话':'等其他人进门再说');
  sequence(s,'desk ledger desk '+ask+' cards hall task room');
  assert.equal(read(s).actions.some(a=>a.next==='sleep'),false);
  sequence(s,'hook room '+(smallFirst?'figurine room mirror room':'mirror room figurine room')+' sleep wake fix test');
  for(const i of (reverse?[3,1,3,0,2]:[0,2,0,3,1])){
    assert.equal(read(s).actions.some(a=>a.next==='store'),false);
    take(s,'test',S.experiments[i][0]);
  }
  assert.equal(s.tested,15);
  take(s,'store');
  sequence(s,smallFirst?'store tie slip tie quiet':'tie slip tie store quiet');
  assert.ok(s.smallLocked && s.bigLocked);
  sequence(s,'hinge quiet left empty trail ready recall ready danger');
  return s;
}

test('64 组选择均可完成，手记只写入白柳掌握的事实',()=>{
  for(let i=0;i<64;i++){
    const s=prepare({publicAnswer:!!(i&1),ask:(i&2)?'charm':'single',smallFirst:!!(i&4),reverse:!!(i&8)});
    assert.ok(!s.opened);
    assert.equal(read(s).actions.some(a=>a.next==='freeze'),false);
    take(s,'danger','转正，面向门');
    sequence(s,'freeze price rope threat rope '+((i&16)?'push':'drag')+' position wrong position');
    take(s,'position','退进墙凹');
    sequence(s,'wrong position position fell money');
    if(i&32)sequence(s,'height check spotted money height check');
    sequence(s,'hide return bait guard');
    assert.equal(s.knows,!!(i&32));
    assert.ok(read(s).actions.every(a=>a.next!=='rest'));
    take(s,'guard',(i&2)?'挪矮柜抵门':'塞住猫眼');
    sequence(s,'rest morning sun morning fingers end');
    assert.ok(s.blocked && s.sealed && s.opened);
    assert.equal(read(s).feature,'end');
    const n=S.notes(s);
    assert.equal(n.find(x=>x.name==='一叠钱').text.includes('司机'),!!(i&32));
    assert.equal(n.some(x=>x.text.includes('藏纸')),false);
    assert.equal(n.filter(x=>x.name==='清晨').length,1);
    assert.deepEqual(S.notes(JSON.parse(JSON.stringify(s))),n);
    assert.equal(new Set(s.history.map(h=>h.act)).size,8);
  }
});

test('门锁在第 8 秒只回弹一次，窥视不延长假撤退',()=>{
  const s=prepare({});
  S.advance(s,4);
  take(s,'danger','贴近猫眼');
  S.advance(s,8);
  assert.equal(s.pressure,8);
  assert.equal(s.retreat,3);
  S.advance(s,2);
  assert.equal(s.retreat,1);
  S.advance(s,1);
  assert.equal(s.retreat,0);
  S.advance(s,16);
  assert.equal(s.pressure,16);
  take(s,'danger','退开');
  S.advance(s,3);
  assert.equal(s.pressure,19);
  S.advance(s,4.99);
  take(s,'danger','转正，面向门');
  take(s,'freeze');
  S.advance(s,1);
  assert.equal(s.node,'freeze');
  assert.equal(s.misses,0);
});
test('逐拍抵达边界，失败就近重试，两种模式可切换',()=>{
  const s=prepare({});
  for(const n of [4,8,8,12,16,19,23,24]){
    take(s,'tick');assert.equal(s.pressure,n);
  }
  assert.equal(s.node,'crushed');
  sequence(s,'ready danger');
  assert.deepEqual([s.pressure,s.misses,s.tested,s.stance],[0,1,15,'side']);
  take(s,'danger','贴近猫眼');
  take(s,'tick');
  assert.equal(s.pressure,2);
  S.advance(s,2);
  assert.equal(s.pressure,3);
  assert.ok(read(s).actions.every(a=>a.next!=='freeze'));
  assert.ok(read(s,false).actions.every(a=>a.next!=='tick'));
});
test('单文件版的图音与目录逐字节一致，不依赖外部文件',()=>{
  const root=path.join(__dirname,'..');
  const html=fs.readFileSync(path.join(root,'dist','塞壬小镇-宾馆首夜.html'),'utf8');
  const bundle=JSON.parse(html.match(/globalThis\.SIREN_FILES=(\{.*?\});<\/script>/)[1]);
  const keys=Object.keys(bundle);
  assert.equal(keys.length,32);
  for(const name of keys){
    assert.match(name,/^(art\/[a-zA-Z]+\.webp|sound\/[a-zA-Z]+\.mp3)$/);
    assert.ok(fs.readFileSync(path.join(root,name)).equals(Buffer.from(bundle[name].split(',')[1],'base64')));
  }
  assert.doesNotMatch(html,/<script [^>]*src=|<link [^>]*href=|local-references|xwechat_files|\.rar\b/i);
});
