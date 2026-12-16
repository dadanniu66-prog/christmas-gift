/* 祺祺的平安夜。坐标以脚底为准，向上为正。渲染与输入都使用同一个定步长模拟。 */
const ChefRun=(()=>{
  'use strict';
  const dt=1/120,need=3,crackTime=.75,repairTime=3,warning=.8;
  // 每项为 [与前一块的间距，宽，高，机关]。0 起点，8 旗帜，16 姜饼屋。
  // bonus 指定低路上方的隐藏饼干。必须从前一处高台起跳，才能落上去。
  const levels=[
    {name:'姜饼小径',tip:'裂纹饼干会碎，踩上后赶快再跳',routes:[
      {name:'焦糖坡',red:[0,2,4,6,9,11,13,15],bonus:12,path:[
        [0,248,0],[70,158,38],[68,145,98],[115,115,62,'crack'],
        [141,136,118],[97,148,45],[145,118,128,'crack'],[152,126,104],
        [122,246,32,'flag'],
        [116,145,92],[148,109,148,'crack'],[135,134,123],[65,145,32],
        [151,108,90,'crack'],[138,80,158,'crack'],[147,136,106],[133,318,46,'home']
      ]},
      {name:'糖霜梯',red:[0,1,3,5,9,10,13,15],bonus:5,path:[
        [0,235,0],[92,162,62],[106,113,115,'crack'],[130,152,81],
        [122,138,161],[131,132,54],[126,102,94,'crack'],[151,115,137,'crack'],
        [138,246,50,'flag'],
        [132,130,142],[145,110,77,'crack'],[156,125,130],[120,91,68,'crack'],
        [119,140,40],[166,102,138,'crack'],[144,105,93],[164,318,52,'home']
      ]}
    ]},
    {name:'薄荷雪谷',tip:'踩雪球弹起，接近最高处再跳一次',routes:[
      {name:'铃铛谷',red:[0,1,4,6,9,11,13,15],bonus:6,path:[
        [0,232,0],[124,136,64,'slide'],[133,126,90],[105,192,20,'puff'],
        [112,136,259],[116,135,190],[130,142,77],[130,107,126,'crack'],
        [149,246,30,'flag'],
        [133,118,90,'lift'],[122,104,126,'slide'],[147,150,64],[118,202,0,'puff'],
        [127,118,237],[139,116,172,'lift'],[154,109,103,'crack'],[140,318,43,'home']
      ]},
      {name:'拐杖糖湾',red:[0,2,4,7,9,11,14,15],bonus:14,path:[
        [0,238,0],[117,185,12,'puff'],[105,146,244],[119,122,176,'slide'],
        [132,146,110],[142,116,67,'lift'],[135,89,141,'crack'],[139,132,104],
        [140,246,36,'flag'],
        [148,108,108,'slide'],[144,124,133],[136,197,38,'puff'],[119,119,280],
        [132,127,191],[112,128,69],[150,108,113,'slide'],[165,318,34,'home']
      ]}
    ]},
    {name:'星光小镇',tip:'紫色饼干闪烁后会消失',routes:[
      {name:'极光钟楼',red:[0,2,4,7,9,11,13,15],bonus:6,path:[
        [0,226,0],[135,118,82,'blink'],[143,119,148],[142,105,89,'lift'],
        [147,195,7,'puff'],[121,139,250],[118,114,139],[138,112,91,'blink'],
        [157,246,36,'flag'],
        [141,101,111,'lift'],[153,100,129,'blink'],[141,122,84],
        [143,188,18,'puff'],[127,127,262],[138,103,189,'slide'],
        [155,102,106,'crack'],[166,318,46,'home']
      ]},
      {name:'雪夜屋顶',red:[0,2,4,6,9,10,13,15],bonus:11,path:[
        [0,235,0],[140,108,79,'slide'],[148,119,134],[148,105,69,'blink'],
        [153,192,12,'puff'],[130,117,253],[134,109,161,'lift'],[161,104,104,'crack'],
        [156,246,26,'flag'],
        [132,114,89,'blink'],[151,132,166],[124,104,51],[135,112,117,'lift'],
        [148,188,13,'puff'],[132,106,259],[154,113,152,'blink'],[177,318,47,'home']
      ]}
    ]}
  ];
  const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
  function spawn(a){
    return {x:a.x+(a.kind==='flag'?a.w*.5:76),y:a.y,vx:0,vy:0,dir:1,ground:a.id,
      jumps:0,grace:.11,walk:0,guard:0,buffer:0};
  }
  function tile(id,x,w,y,kind,item){
    return {id,x,y,w,kind,item,itemOffset:kind==='puff'?40:w/2,
      x0:x,y0:y,visible:true,crack:0,flash:0,ball:0,cool:0};
  }
  function create(level,route){
    const map=levels[level].routes[route];
    let end=0;
    const tiles=map.path.map(([gap,w,y,kind],i)=>{
      const x=end+gap;end=x+w;
      return tile(i,x,w,y,kind,map.red.includes(i)?'red':'');
    });
    const low=tiles[map.bonus];
    tiles.push(tile(tiles.length,low.x,76,low.y+237,'crack','gold'));
    const s={level,route,tiles,width:end,clock:0,player:spawn(tiles[0]),section:0,
      hearts:3,fruit:[0,0],gold:false,status:'play',wait:0,save:null};
    for(const a of tiles)move(a,0,0);
    checkpoint(s);
    return s;
  }
  // 存下机关的相位、碎裂进度和未摘的果实。生命和已受伤记录不随旗帜回滚。
  function checkpoint(s){
    s.save={clock:s.clock,tiles:s.tiles.map(a=>({...a})),fruit:s.fruit.slice(),gold:s.gold};
  }
  function restore(s,emit){
    const refill=s.status==='refill';
    s.clock=s.save.clock;
    s.tiles=s.save.tiles.map((a,i)=>({...a,item:refill?s.tiles[i].item:a.item}));
    if(!refill){s.fruit=s.save.fruit.slice();s.gold=s.save.gold;}
    s.player=spawn(s.tiles[s.section*8]);s.player.guard=1.5;s.status='play';s.wait=0;
    emit('respawn',refill);
  }
  function hurt(s,emit){
    s.hearts--;s.wait=.48;s.status='hurt';
    emit('hurt');
  }
  function move(a,clock,delta){
    const phase=clock*1.8+a.id*1.37;
    if(a.kind==='lift')a.y=a.y0+44*Math.sin(phase);
    if(a.kind==='slide')a.x=a.x0+47*Math.sin(phase);
    if(a.kind==='blink'){
      const cycle=(clock+a.id*.83)%3.9;
      a.visible=cycle<2.65;
      a.flash=a.visible?Math.max(0,1-(2.65-cycle)/warning):0;
    }
    if(a.kind==='crack'&&a.crack>0){
      a.crack-=delta;
      if(a.crack<=0){a.visible=true;a.crack=0;}
      else if(a.crack<=repairTime)a.visible=false;
    }
    if(a.kind==='puff'){
      a.ball=a.x+a.w-60+28*Math.sin(phase*1.6);
      a.cool=Math.max(0,a.cool-delta);
    }
  }
  function updateTiles(s,emit){
    const p=s.player;
    for(const a of s.tiles){
      const oldX=a.x;
      a.prevY=a.y;
      const solid=a.visible;
      move(a,s.clock,dt);
      if(solid&&!a.visible&&a.kind==='crack')emit('break',a);
      if(p.ground===a.id){
        if(!a.visible)p.ground=-1;
        else{p.x+=a.x-oldX;p.y=a.y;}
      }
    }
  }
  function collect(s,emit){
    const p=s.player;
    for(const a of s.tiles){
      if(!a.item||!a.visible)continue;
      if(a.item==='gold'){
        if(p.ground!==a.id)continue;
        s.gold=true;
      }else{
        if((a.id<8?0:1)!==s.section||Math.abs(p.x-a.x-a.itemOffset)>33||Math.abs(p.y-a.y-16)>54)continue;
        s.fruit[s.section]++;
      }
      const prize=a.item;a.item='';emit(prize,a);
    }
  }
  function gate(s,emit){
    const p=s.player,exit=s.tiles[s.section?16:8];
    if(p.ground!==exit.id||p.x<exit.x+exit.w*.5-12)return;
    if(s.fruit[s.section]<need){
      s.status='refill';s.wait=1.05;emit('refill');return;
    }
    if(s.section===0){
      s.section=1;checkpoint(s);emit('flag',exit);
    }else{
      s.status='won';emit('won');
    }
  }
  // 一个 tick 消耗一次按下事件，连按和持续按住移动键独立处理。
  function step(s,dir,jump,emit=()=>{}){
    if(s.status==='lost'||s.status==='won')return;
    if(s.wait>0){
      s.wait-=dt;
      if(s.wait<=0){
        if(!s.hearts){s.status='lost';emit('lost');}
        else restore(s,emit);
      }
      return;
    }
    s.clock+=dt;updateTiles(s,emit);
    const p=s.player;
    if(jump)p.buffer=.14;
    if(dir)p.dir=dir;
    const accel=(p.ground>=0?2250:1650)*dt;
    p.vx+=clamp(dir*242-p.vx,-accel,accel);
    if(p.ground>=0){p.grace=.11;p.jumps=0;p.walk+=Math.abs(p.vx)*dt;}
    else p.grace-=dt;
    if(p.buffer>0&&(p.grace>0||p.jumps<2)){
      p.jumps=p.grace>0?1:2;p.grace=0;p.ground=-1;
      p.vy=p.jumps===1?625:597;p.buffer=0;emit('jump');
    }
    p.buffer=Math.max(0,p.buffer-dt);p.guard=Math.max(0,p.guard-dt);
    const prev=p.y,from=p.ground,flag=s.tiles[8];
    // 姜饼屋和存档旗都要落地交果，不能飞过旗帜跳过前半程。
    p.x=clamp(p.x+p.vx*dt,s.section?flag.x+12:20,s.section?s.width-16:flag.x+flag.w*.5);
    p.vy-=1775*dt;p.y+=p.vy*dt;p.ground=-1;
    for(const a of s.tiles){
      if(!a.visible||p.x<a.x-10||p.x>a.x+a.w+10)continue;
      if(a.kind==='puff'&&!a.cool&&Math.abs(p.x-a.ball)<35&&p.y<=a.y+42&&p.y+56>a.y){
        if(p.vy<0&&prev>=a.y+40){
          p.y=a.y+42;p.vy=790;p.jumps=1;p.grace=0;p.buffer=0;
          a.cool=.55;emit('bounce',a);break;
        }
        if(!p.guard){hurt(s,emit);return;}
      }
      if(p.vy>0||prev<a.prevY-1.6||p.y>a.y)continue;
      p.y=a.y;p.vy=0;p.ground=a.id;p.jumps=0;p.grace=.11;
      if(a.kind==='crack'&&!a.crack)a.crack=crackTime+repairTime;
      if(from<0)emit('land',a);
      break;
    }
    if(p.y < -145){hurt(s,emit);return;}
    collect(s,emit);gate(s,emit);
  }
  function medals(s){return [s.status==='won',s.gold,s.hearts===3];}
  return {levels,need,dt,create,step,medals,crackTime,repairTime};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=ChefRun;
