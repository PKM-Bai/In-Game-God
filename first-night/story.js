/* SR-N01. The story only knows what the player saw through Bai Liu's eyes.
   Coordinates are percentages of the illustrated scene, independent of screen size. */
const Siren = (() => {
  'use strict';
  const chapters = [
    '', '雨中的喷泉', '四张房卡', '镜子与床', '左邻', '门外没有脚步声', '请它自己走', '楼下的人', '破晓'
  ];
  const locations = {
    palm:'车厢后座', exit:'二楼走廊', grip:'客房玄关', line:'楼梯平台', trayCover:'床头托盘', trayGlass:'床头托盘',
    turn:'门后 · 猫眼', foot:'楼梯平台', break:'客房玄关', tied:'床脚', hotel:'宾馆前院', shift:'宾馆前院', car:'车厢后座', reception:'宾馆前台', hall:'二楼走廊',
    room:'我的客房', dusk:'房卡纸套', tray:'床头托盘', covered:'我的客房', wake:'床脚',
    left:'门后 · 猫眼', door:'客房玄关', close:'门口', stairs:'楼梯平台', pay:'楼梯转角',
    bait:'门后 · 猫眼', barred:'客房玄关', dawn:'我的客房'
  };
  const experiments = [
    ['背过身去', '盘沿', '我转过身，刻意避开镜子。几乎同时，盘沿从下往上撞了我的手背一下。'],
    ['看镜中倒影', '中线', '镜子里的鱼尾也缺了一角。我一直盯着它。数到三，刮痕刚过中线。它还在动。'],
    ['迎面直视', '起点', '我盯着它，数过三次呼吸。它还在原处。视线移开一瞬，盘底就多了一道细痕。'],
    ['蒙住它的眼睛', '侧沿', '我没挪开视线，只拿布蒙住它。小东西一头撞向侧沿。它找不到我了。']
  ];
  const create = () => ({version:1, node:'start', experiment:-1, tested:0, pressure:0, retreat:0,
    stance:'side', misses:0, seen:[], history:[]});
  const a = (label, next, change, fx) => ({label,next,change,fx});
  const spot = (x,y,label,next,change,fx) => ({...a(label,next,change,fx),x,y});
  function view(s, guided=false) {
    let act=1, time='20:43';
    function show(art, text, actions, more={}) {
      return {act, time, art, place:locations[art], who:'白柳', text, actions:actions.filter(Boolean), ...more};
    }
    const next = (node, label='继续', change, fx) => [a(label,node,change,fx)];
    const safe = s.public ? '他在我的房门前停了一下。抬起手，像要敲门。' : '到我门前时，他偏过脸，避开了猫眼。';
    const person = s.knows ? '司机' : '楼下的人';

    switch (s.node) {
      case 'start': return show('car','车一拐弯，一颗带血的牙就滚到了我的鞋边。',[
        spot(73,49,'杰尔夫','tooth'),spot(29,38,'安德烈','andre'),spot(9,33,'前排','wheel')
      ], {cue:'雨刷刮过挡风玻璃'});
      case 'wheel': return show('car','司机扶着方向盘，没回头。他抬手把后视镜掰向一边。藏青外套的袖口，用白线粗粗缝了几针。',next('start','回头看后座',{cuff:true}),{zoom:[1.5,0,27]});
      case 'andre': return show('car','“白柳，到镇上再比比。看看谁才有本事保护露西。”',next('tooth','看向他身边的人'),{who:'安德烈',zoom:[1.38,18,34]});
      case 'tooth': return show('car','刚才安德烈连扇了杰尔夫几巴掌。我把脚挪开，让杰尔夫捡回那颗牙。他飞快地看了我一眼。',next('coin','摸到衣领下的硬币',{tooth:true}),{zoom:[1.28,96,44]});
      case 'coin': return show('palm','我刚失业。现在有份新工作了。小电视那头的人看我拿命挣钱，游戏倒先给我安排了个有钱的身份。',next('lucy','收起硬币'),{feature:'coin'});
      case 'lucy': return show('car','“白柳，房间从里面锁着，住客却能消失。你们两个非得拿这种事打赌吗？”',next('pool','推门下车',{cuff:true},'latch'),{who:'露西',cue:'司机伸手推门，深蓝袖口露出一排白色补线'});
      case 'pool': return show('hotel','“白先生……池子里的那条人鱼，刚才一直在看我。”',[
        spot(65,34,'看人鱼的肩线','side'), !s.lighthouse && spot(26,53,'海边灯塔','beacon'),
        spot(86,48,'宾馆门廊','porch')
      ],{who:'杰尔夫'});
      case 'beacon': return show('hotel','灯塔转了一圈。沿岸的旅馆，除了这一家，没一扇窗亮着。',next('pool','看向喷泉',{lighthouse:true}),{zoom:[1.9,8,55]});
      case 'porch': return show('hotel','露西撑开伞，说雨夜里谁都会看走眼。杰尔夫攥着那颗牙，脚下没动。',next('side','站回车边看一眼'));
      case 'side': return show('hotel','车轮旁的黑砖上，我能看见人鱼的侧脸。它左肩的衣褶，正好挨着后面那扇亮窗。',[
        spot(49,63,'走到池边的白砖','turned',{},'drag')
      ],{zoom:[1.26,80,24]});
      case 'turned': return show('shift','底座没动。亮窗也没动。现在我能同时看清它的两只眼睛了。',[
        a('再回车边对照','side'),a('当众替杰尔夫说话','answer',{public:true}),a('等其他人进门再说','answer',{public:false})
      ],{zoom:[1.26,80,24]});
      case 'answer': return show('shift',s.public?'“我也看见了。它跟着我们转了半圈。”安德烈扭头朝我看过来。杰尔夫终于把头抬起来了。':'我放慢脚步，等伞走远。“我也看见了。”杰尔夫捂着嘴点点头，把那颗牙收进了口袋。',[
        spot(87,48,'走进宾馆','desk',{},'latch')
      ]);
    }

    act=2; time='21:06';
    switch (s.node) {
      case 'desk': return show('reception','“白先生，四间客房，住一周。您已经全额付过了。”',[
        spot(77,33,'身后的蜡像','charm',{asked:'charm'}),
        spot(59,47,'问问房间','single',{asked:'single'}),
        !s.ledger && spot(27,64,'登记簿','ledger',{ledger:true})
      ],{who:'前台'});
      case 'ledger': return show('reception','本周的四个名字，全是我们车上的人。再往前翻，连着三页的退房栏都空着。',next('desk','合上登记簿'),{zoom:[1.6,20,90]});
      case 'charm': return show('reception','“护身符。镇上人家家都有。身边多一尊人鱼，就能替您挡一次灾。”他笑的时候，背后的脸纹丝不动。',next('cards','接过房卡'),{who:'前台',zoom:[1.25,91,29]});
      case 'single': return show('reception','“一人一间。您要是听见敲门，先看看，千万别认错人。”他把最后一张卡推到了我手边。',next('cards','接过房卡'),{who:'前台',zoom:[1.18,62,51]});
      case 'cards': return show('dusk','纸套上印着一张夕照下的客房照。一间海景房，附赠两尊人鱼。难怪这地方生意不好。',next('hall','把其余三张卡分出去'),{feature:'photo'});
      case 'hall': return show('hall','我婉拒了露西同住的邀请。杰尔夫在我左边，右边是安德烈，再过去是露西。走到这儿，我已经得扶着箱子喘气了。',[
        spot(72,51,'刷开我的房门','task',{},'latch')
      ]);
      case 'task': return show('room','重订一家要多付一周房费。再说，我可能还没走出这家宾馆，就得先躺在门口。',next('room','再看一眼“孵化”'),{feature:'task'});
    }

    act=3; time='21:18';
    if(s.node==='room') {
      const ready=s.mirror && s.small;
      const msg=ready?'两块白布都垂稳了。床就在手边。我已经困得连那二十积分都懒得算了。':
        s.small?'小像盖好了。现在，谁还看得见我的床？':s.mirror?'我压住布角。床头传来很轻的一声响。':
        '闪电亮起的那一瞬，窗上晃过三张脸。可走进这间房的，分明只有我一个。';
      return show('room',msg,[
        !s.mirror && spot(76,44,'捧镜人鱼','mirror'),
        !s.small && spot(14,43,'床头小像','figurine'),
        !s.sea && spot(49,35,'雨窗','sea',{sea:true}),
        !s.spare && spot(91,53,'玄关','hook'),
        ready && a('熄掉顶灯，休息','sleep')
      ],{feature:'cloth'});
    }
    switch(s.node) {
      case 'mirror': return show('room','从床脚走到镜子前，正好三步。我试着对镜子笑了一下。它比我快。',next('room','用床单盖住镜子和人鱼',{mirror:true}),{zoom:[1.64,92,38]});
      case 'figurine': return show('tray','尾鳍缺了一角，碎片还在铜盘里。灯下有块叠好的白布，旁边绕着一小截麻绳。',next('room','蒙上小像，收好短绳',{small:true}));
      case 'sea': return show(s.mirror?'covered':'room',s.mirror||s.small?'海面一片漆黑。我数了三次，始终没数齐窗玻璃上的那三张脸。':'我等了一会儿，海上再没亮过。刚才那两张脸，一张在我左肩上方，另一张挨着我的右耳。',next('room','离开窗边'),{zoom:[2.12,47,36]});
      case 'hook': return show('door','玄关的挂钩上搭着备用床单，还有根长绳。要是这家店对安全的理解跟我一样，这两样东西应该放在床头。',next('room','把它们放到顺手的位置',{spare:true}));
      case 'sleep': return show('covered','我把手伸到枕头底下，指尖碰着那截短绳。隔着眼皮，床头灯的光渐渐暗了。', next('wake','闭上眼睛',{},'drag'),{cue:'雨声渐远'});
    }
    time='00:47';
    const testDone=s.tested===15;
    switch(s.node) {
      case 'wake': return show('wake',s.asked==='charm'?'我睁开眼。那尊“护身符”走完了这三步，镜框抵在床脚。看来我就是它要挡的灾。':'睡前我数过，床脚到镜子有三步。现在，镜框压住了我的被角。',[
        spot(53,41,'拉下镜边的布','fix')
      ],{cue:'笃。床架又轻轻震了一下。'});
      case 'fix': return show('tied','我盯住它，拉下白布，绕上短绳，用门挡卡死底座。镜子底下留了一角，恰好照着床头。',[
        spot(15,43,'查看刮响的铜盘','test')
      ],{zoom:s.smallLocked?[1.25,100,50]:null});
      case 'test': return show(s.experiment===1?'trayGlass':s.experiment===3?'trayCover':'tray',s.experiment===-1?'我垫高靠床的盘沿，把断鳍小像拨回刻线。每回等三次呼吸，只换一种看法。':experiments[s.experiment][2],
        [...experiments.map(([label],i)=>a(label,'test',{tested:s.tested|(1<<i),experiment:i},i===2?null:'drag')),testDone && a('收起铜盘','store')],{feature:'test'});
      case 'store': return show(s.bigLocked?'tray':'tied',s.smallLocked?'衣柜里有东西在撞门。只蒙住眼睛，它还是会动。':s.bigLocked?'我反锁了浴室。轮到这条小的了。':'遮住眼睛会乱撞。两个会动的东西，最好别关在一起。',[
        !s.smallLocked && a('把小像裹好，锁进衣柜',s.bigLocked?'quiet':'store',{smallLocked:true},'latch'),
        !s.bigLocked && a('处理捧镜的大像','tie')
      ],{zoom:s.smallLocked?[1.25,100,50]:null});
      case 'tie': return show('tied','眼睛蒙好了，可这条尾巴的力气比我大。浴室的门刚好够宽。',[
        a('直接往浴室推','slip',{},'drag'),a('扎紧下摆，再推入浴室',s.smallLocked?'quiet':'store',{bigLocked:true},'latch')
      ],{zoom:s.smallLocked?[1.25,100,50]:null});
      case 'slip': return show('wake','布从下摆滑开了。门又被顶开一掌宽。我立刻回头，盯住那双眼睛。',next('tie','退一步，重新固定'));
    }

    act=4; time='01:12';
    switch(s.node){
      case 'quiet': return show('door','终于安静了。然后，左边传来开锁的声音。杰尔夫这么晚还要出去？',[
        spot(50,32,'贴近猫眼','left'),
        !s.spare && spot(18,38,'备用布绳','quiet',{spare:true}),
        !s.hinge && spot(63,56,'看门轴','hinge',{hinge:true})
      ], {cue:s.spare?'床单和长绳就在左手边':'左邻的房门开了'});
      case 'hinge': return show('door','门往里开。右手边有半步空位，刚好能避开门扇。铰链上的螺丝已经松了两颗。',next('quiet','回到门前'),{zoom:[1.45,70,46]});
      case 'left': return show('left',s.public?'杰尔夫往我门前看了一眼。他像是想说什么，最后只扶住栏杆，慢慢走下楼。':'杰尔夫在我门外站了几秒，握紧的手又松开了。他转身下楼，没有敲门。',next('empty','再等一会儿',{},'latch'),{lens:true});
      case 'empty': return show('hall',s.asked==='single'?'前台说过，一人一间。那杰尔夫走后，是谁在里面转动门把手？':'我亲手分的四张房卡。仔细想想，杰尔夫的房间里，还能有谁？',next('trail','顺着地毯往下看',{},'drag'),{lens:true,cue:'咔哒。左邻的门又响了一次。'});
      case 'trail': return show('turn','一截雪白的鱼尾从他房间滑出来。蜡痕朝楼梯去了。它到了楼梯口，身子没动，头却转了回来。',next('ready','离开猫眼'),{lens:true,zoom:[1.22,51,100]});
    }

    act=5; time='01:14';
    switch (s.node) {
      case 'ready': return show('door','拖声折回来了。门向里开，右边能让出半步。猫眼只剩很小的一点光。',[
        a('守在把手旁','danger',resetDoor(),'latch'),
        a('想想铜盘上的划痕','recall')
      ],{cue:guided?'逐拍观察已开启，等我行动才会推进':'下一步门会开始受力，可在菜单切换逐拍观察'});
      case 'recall': return show('tray','同一尊小像，同样三次呼吸。我记得哪一回，一点刮声都没有。',next('ready','回到把手旁'),{feature:'review'});
      case 'danger': {
        const p=s.pressure, peek=s.stance==='peek', front=s.stance==='front';
        const text=s.retreat>0?'门把弹回去了。雨还在响。奇怪，走的时候怎么没有拖声？':
          p>=19?'最后一颗螺钉翘起来了。再这样下去，门会先砸到我身上。':
          p>=16?'门角在地上刮出一道弧。门缝里的尾巴离我的脚只剩几寸。':
          p>=8?'猫眼又白了。上面的铰链，已经从门框里歪了出来。':
          peek?'一只没有瞳孔的白眼睛，在玻璃的另一边转。刮擦变慢了。锁舌还在往里退。':
          front?'我往右让了半步，手心贴上黄铜把手。门板的另一侧，正对着我的眼睛。':
          '锁舌旁落下细细的木粉。我背靠墙站着，和门外的东西之间只隔一层木板。';
        const cue=s.retreat>0?'门把不动了，毯毛依然倒向屋内':p>=23&&guided?'再观察一拍，门就会倒下':
          p>=19?'螺钉脱出　·　门板即将倾倒':p>=16?'下缘擦地':p>=8?'上轴歪斜':'锁舌松动';
        return show(peek?(s.retreat?'hall':'close'):(p>=16?'break':front&&!s.retreat?'grip':'door'),text,[
          peek ? a('退开','danger',{stance:'side'}) :
            front ? a('控住把手，拉开门','freeze',{opened:true},'latch') : a('转正，面向门','danger',{stance:'front'}),
          !peek && a('贴近猫眼','danger',{stance:'peek'}),
          front && a('侧身贴墙','danger',{stance:'side'}),
          guided && a(s.retreat?'继续观察':'观察一拍','tick')
        ],{cue,feature:'danger',lens:peek,zoom:peek&&!s.retreat?[4.8,45,21]:null});
      }
      case 'crushed': return show('break','门轴断了。门板兜头砸下来，挡住了我的眼睛。一根冰凉的手指搭上我的手腕，皮肤底下浮出了白色的蜡纹。',[
        a('从拖声折返前重试','ready',resetDoor()),!guided && a('改用逐拍观察重试','assisted')
      ],{feature:'lost',cue:'小电视的画面熄灭了'});
      case 'freeze':return show('close','门板从我眼前移开。我没眨眼。它的手指停在我鼻尖前，指腹上的蜡一层一层，连指纹都做了出来。',next('price','保持直视'),{cue:'拖声戛然而止'});
      case 'price': return show('close','硬币烫了一下。有人给我充了三积分。很好，连商店里最便宜的道具都买不起。',next('rope','伸手去够床单'),{cue:'怪物书记入「人眼直视」　·　观众充电 ＋3'});
    }

    act=6; time='01:17';
    switch(s.node) {
      case 'rope': return show('close',s.spare?'我左手一伸就摸到了床单。打它一下，万一它记仇呢？要是它自己摔下去……':'我摸到玄关的挂钩，勾下长绳和床单。我的体力撑不到早晨。可如果让它自己走呢？',[
        a('盯住它，先推过去','push',{method:'push'}),
        a('就地蒙头，先绑牢','drag',{method:'drag'}),
        a('转头找楼梯','threat')
      ]);
      case 'threat':return show('close','我一偏头，鱼尾就贴上了鞋底。',next('rope','立刻看回去'),{zoom:[1.45,50,30]});
      case 'push':return show('close','我推着它沿红毯向左挪过杰尔夫的门。黄铜压条硌到了后脚跟。到楼梯口了。',next('position','兜住下摆，蒙头扎牢'));
      case 'drag':return show('hall','绳子猛地一紧。它在布底下左右乱撞。我沿墙倒退，没让它碰到我的腿。',[
        spot(21,52,'牵向左侧楼梯','position',{},'drag')
      ]);
      case 'position':return show(s.adjusted?'line':'stairs',s.adjusted?(s.aside?'绳子在我手里，脚下是平地。鱼尾抵着铜条，正前方一路通到楼下。':'底座贴住了铜条。可我还站在它的尾巴前面。'):s.aside?'我退到墙凹里。它还差一点就能碰到台阶。':'下面空无一人。它往哪儿撞，得看最后一次摆尾的方向。我可没打算陪它下去。',[
        !s.aside && spot(15,45,'退进墙凹','position',{aside:true}),
        !s.adjusted && spot(43,60,'对齐铜条','position',{adjusted:true}),
        a('放手',s.aside&&s.adjusted?'fell':'wrong',{},s.aside&&s.adjusted?'fall':'drag')
      ],{cue:[s.aside?'已让到侧面':'站在尾巴前方',s.adjusted?'底座已对正':'底座偏左'].join('　·　')});
      case 'wrong': return show('stairs',!s.aside?'鱼尾扫过脚尖。我抓回绳尾。还好，旁边的墙凹够我躲进去。':'咚。它一头撞到了墙上，绳尾甩到我脚边。我弯腰把它捡了回来。',next('position','收紧绳尾'));
      case 'fell': return show('foot','它挣了一下，底座越过铜条。一下，两下，三下……灰尘散开时，那张脸完好无损。倒是楼梯缺了个角。',next('money','屏住呼吸'),{feature:'fell',cue:'楼下有人压低了嗓音'});
    }

    act=7; time='01:26';
    switch(s.node) {
      case 'money':return show('pay','杰尔夫递出一叠钱。栏杆另一侧，有只手接了过去。我听不清他们在谈什么。',[
        spot(59,39,'探身辨认','height'),a('先藏好','hide',{knows:false})
      ]);
      case 'height':return show('pay','个头差不多。深蓝外套，领子竖着。我还缺一点把握。',[
        spot(51,60,'衣袖的白线','check'),a('到此为止','hide',{knows:false})
      ],{zoom:[1.28,64,47]});
      case 'check':return show('pay','袖口，歪歪斜斜的几针白线。和来时推开车门的那只手一样。我把硬币对准背影。杰尔夫突然抬起了头。',[
        a('立刻收肩，贴回墙后','hide',{knows:true}),a('再看一眼正脸','spotted')
      ],{zoom:[1.55,50,84],cue:'栏杆的阴影正从脸上滑开'});
      case 'spotted':return show('pay','镜片突然亮了一下。他看见我了。',next('money','回到递钱的那一刻'),{feature:'lost',cue:'我暴露了行踪'});
      case 'hide':return show('hall','杰尔夫把钱给了'+person+'。至于买的是什么，我没听清。我在这儿只值三分，没必要给他们省灭口的钱。',next('return','带上左邻房门，抢先回屋',{},'latch'));
      case 'return':return show('door',safe+'这回我等他走过，才凑上去。',[spot(50,32,'看向安德烈的门','bait')]);
      case 'bait':return show('bait','他把一包东西放在了安德烈门前。纸底洇湿了，露出两只鱼头。走廊另一头，一尊人鱼已经朝他转过脸。',next('guard','悄悄退开',{},'drag'),{lens:true});
    }

    act=8;time='01:37';
    switch(s.node){
      case 'guard':return show('door',s.sealed?'它现在看不见我了。可我睡着以后，怎么知道门动了？':s.blocked?'门一动，抽屉就会响。我抬起头。还剩一个能往里看的小孔。':'我需要睡觉。得让外面看不进来，还得让门一动就能叫醒我。',[
        !s.sealed && spot(50,32,'塞住猫眼',s.blocked?'rest':'guard',{sealed:true}),
        !s.blocked && spot(84,54,'挪矮柜抵门',s.sealed?'rest':'guard',{blocked:true},'drag')
      ],{feature:'guard'});
      case 'rest':return show('barred','抽屉里那几枚硬币是我故意放的。要是有谁进来，我保证能听见。',next('morning','睡到天亮'));
      default:time='05:46';
    }
    switch(s.node){
      case 'morning':return show('dawn','一整夜，硬币没响。天亮了。倒是浴室那边，多了一条缝。',[
        spot(91,47,'检查浴室','fingers'),!s.sun && spot(49,44,'望向窗外','sun',{sun:true})]);
      case 'sun':return show('dawn','海面亮得晃眼。我把手背翻过来，掌心里全是绳子勒出的红印。',next('morning','转过身来'),{zoom:[1.5,48,47]});
      case 'fingers':return show('dawn','几根雪白的手指就停在把手旁。只差一点。我用两根手指，替它们把门扣了回去。',next('end','移开矮柜，走出房间',{},'latch'),{zoom:[2.8,100,49]});
      case 'end':return show('exit','这一次，红毯上响起的是我自己的脚步声。',[],{feature:'end'});
      default:throw new Error('Unknown scene '+s.node);
    }
  }


  function resetDoor() {return {pressure:0,retreat:0,stance:'side'};}
  function stage(s){
    if(s.retreat>0) return 'rest';
    return [0,8,16,19,24].filter(x=>s.pressure>=x).length;
  }
  // Only time under load advances the damage. The false retreat is real time.
  function advance(s,seconds,beat=false){
    if(s.node!=='danger') return false;
    const before=stage(s);
    if(s.retreat>0){
      s.retreat=beat?0:Math.max(0,s.retreat-seconds);
    } else {
      const edge=[8,16,19,24].find(x=>x>s.pressure);
      s.pressure=Math.min(edge,s.pressure+(beat?4:seconds)*(s.stance==='peek'?0.5:1));
      if(s.pressure===8 && before===1) s.retreat=3;
      if(s.pressure===24){s.node='crushed';s.misses++;}
    }
    return before!==stage(s);
  }
  function remember(s,d) {
    if(!s.seen.includes(s.node))s.seen.push(s.node);
    if(s.history.at(-1)?.text!==d.text){
      s.history.push({act:d.act,time:d.time,who:d.who,text:d.text,art:d.art});
      if(s.history.length>240)s.history.shift();
    }
  }
  function step(s,action){
    if(action.next==='tick'){advance(s,0,true);return;}
    Object.assign(s,action.change);
    s.node=action.next==='assisted'?'ready':action.next;
  }
  function notes(s){
    const rows=[];
    const add=(name,text)=>rows.push({name,text});
    if(s.tooth)add('断牙','车上，是安德烈打掉了杰尔夫的牙。我就坐在旁边。');
    if(s.cuff)add('前排的背影','深蓝外套，袖口有几针显眼的白色补线。');
    if(s.seen.includes('turned'))add('池边的肩线','底座没动，人鱼却转向了我。'+(s.public===undefined?'':s.public?'我当众替杰尔夫作了证。':'我私下告诉了杰尔夫。'));
    if(s.asked)add('前台的说法',s.asked==='charm'?'镇民相信人鱼蜡像能替人挡灾。':'四间房，一人一间。');
    if(s.seen.includes('hall'))add('房间次序','从楼梯向里依次是杰尔夫、我、安德烈、露西。');
    if(s.mirror)add('镜子','入睡前，从床脚到镜子有三步。'+(s.seen.includes('wake')?'醒来时它贴着床脚。':''));
    if(s.tested)add('断鳍小像',experiments.map(([label,result],i)=>s.tested&(1<<i)?label+' → '+result:'').filter(Boolean).join('　/　'));
    if(s.smallLocked&&s.bigLocked)add('分开收容','小像锁进衣柜，捧镜大像反锁在浴室。');
    if(s.seen.includes('empty'))add('左邻','杰尔夫独自下楼后，房间里又有东西开了门。');
    if(s.opened)add('怪物书 · 人鱼蜡像','人眼直视能让它停下。镜面或猫眼只能拖慢它。不能让它碰到我。');
    if(s.seen.includes('fell'))add('楼梯实验','蒙头后它自己越过了铜条。落到楼下，蜡面完好。');
    if(s.knows!==undefined)add('一叠钱','杰尔夫付钱给'+(s.knows?'司机':'楼下的人')+'。交易的内容我没有听清。');
    if(s.seen.includes('bait'))add('鱼包','杰尔夫在安德烈门前放下鱼包。随后，蜡像转向了他。');
    if(s.node==='end')add('清晨','浴室里的手指已经快碰到门把。我活过了这一夜。');
    return rows;
  }
  function hint(s,d) {
    if(d.feature==='test')return '点右边四行，换一换你看它的方法。看鱼尾留下的刮痕，哪次一动也没动？';
    if(s.node==='danger'||s.node==='crushed'||s.node==='ready')
      return s.misses>1?'退出猫眼，转正面对门。主动控制门把，把遮挡从你们之间移走。':'把猫眼想成那一角镜子。你能看见它，它看得见你的眼睛吗？门还连在轴上时，你可以决定它往哪边走。';
    if(s.node==='position'||s.node==='wrong')return '先侧退进墙凹，再把底座对准铜条。牵引绳留在手里，等自己站稳再放。';
    if(s.node==='start')return '看向捂着嘴的杰尔夫。你可以先调查车上的其他人。';
    return ['','记住人鱼的肩线和后面的窗，换一处落脚点再看。','队伍在催，选一个想问前台的问题。','床头和镜子各有一双眼睛。固定好白布，还要把它们分开锁住。','从猫眼看看左邻离开以后发生了什么。','保持视线。','把备用床单和长绳带到左侧楼梯口。','可以只记住付款这件事。想确认身份，就核对袖口，再及时收身。','一处遮挡目光，一处制造响动。天亮记得检查浴室。'][d.act];
  }
  return {create,view,advance,stage,remember,step,notes,chapters,experiments,hint};
})();
if(typeof module!=='undefined')module.exports=Siren;
