// 运行 node --test tests/chef-run.test.cjs 。无需浏览器或第三方依赖。
const test=require('node:test');
const assert=require('node:assert/strict');
const game=require('../assets/chef-run.js');

// 路线测试只发送方向和跳跃输入。每一步从上一个成功落点搜索可行的起跳时机。
function steer(p,x){
  const distance=x-p.x-p.vx*Math.abs(p.vx)/3500;
  return Math.abs(distance)<2?0:Math.sign(distance);
}
function tryJump(state,from,to,wait,second,lead){
  const s=structuredClone(state),p=s.player,a=s.tiles[from],b=s.tiles[to];
  let jumpAt=-1,bounced=false;
  function event(name){
    if(name==='bounce')bounced=true;
  }
  for(let frame=0;frame<640;frame++){
    let dir=1,jump=false;
    if(from!==to){
      if(a.kind==='puff'&&!bounced){
        dir=steer(p,frame<wait?a.x+35:a.ball);
        jump=frame===wait;
      }else if(jumpAt<0){
        if(frame<wait)dir=steer(p,a.x+a.w*.53);
        else if(p.x>=a.x+a.w-lead||from===17&&frame>0){
          jump=true;jumpAt=frame;
        }
      }else{
        dir=steer(p,b.x+(b.kind==='puff'?35:b.w*.49));
        jump=frame===jumpAt+second;
      }
    }
    game.step(s,dir,jump,event);
    if(s.status==='won'||from===to&&s.section!==state.section)return s;
    if(s.status!=='play'||p.y<-100)return;
    if(from===to)continue;
    if(bounced&&jumpAt<0)jumpAt=frame;
    if(jumpAt>=0&&p.ground>=0)return p.ground===to?s:undefined;
    if(jumpAt<0&&p.ground<0&&p.grace<=0&&a.kind!=='puff')return;
  }
}
function cross(s,from,to){
  const puff=s.tiles[from].kind==='puff';
  const waits=puff?[10,20,30,60,90]:[0,20,55,100,140,180,220,260,300,330,380,420,460];
  for(const wait of waits){
    for(const second of (puff?[50,61,44,68,56,75]:[0,40,47,55,63,30,70,75,80])){
      for(const lead of (puff?[0]:[29,12,5,45,0,-8,-16,58,74,108])){
        const next=tryJump(s,from,to,wait,second,lead);
        if(next)return next;
      }
    }
  }
  assert.fail('无法从平台 '+from+' 到达 '+to);
}
for(const [level,area] of game.levels.entries()){
  for(const [route,map] of area.routes.entries()){
    for(const gold of [false,true]){
      test(area.name+' · '+map.name+(gold?' · 金苹果':' · 普通路线'),()=>{
        let s=game.create(level,route);
        for(const start of [0,8]){
          assert.equal(s.tiles.slice(start,start+8).filter(a=>a.item==='red').length,4);
        }
        const path=Array.from({length:17},(_,i)=>i);
        if(gold)path.splice(map.bonus,0,17);
        // 落在旗帜、终点的台面后再往前走，直到完成交果。
        path.splice(path.indexOf(8),0,8);path.push(16);
        for(let i=1;i<path.length;i++)s=cross(s,path[i-1],path[i]);
        assert.equal(s.status,'won');
        assert.deepEqual(game.medals(s),[true,gold,true]);
        assert.deepEqual(s.fruit,[4,4]);
      });
    }
  }
}

function landOn(s,id){
  const a=s.tiles[id];
  Object.assign(s.player,{x:a.x+a.w/2,y:a.y,ground:id,vx:0,vy:0});
  game.step(s,0,false);
}
function settle(s){
  for(let i=0;i<150&&s.wait>0;i++)game.step(s,0,false);
}
function fall(s){
  Object.assign(s.player,{ground:-1,y:-160,vy:0});
  game.step(s,0,false);settle(s);
}
test('补摘保留果实，掉心恢复旗帜快照，三颗心耗尽后停止游戏',()=>{
  const s=game.create(0,1);
  landOn(s,0);landOn(s,1);landOn(s,8);
  assert.equal(s.status,'refill');settle(s);
  assert.equal(s.hearts,3);assert.equal(s.player.ground,0);
  landOn(s,0);assert.equal(s.fruit[0],2);
  landOn(s,3);landOn(s,17);landOn(s,8);
  assert.equal(s.section,1);
  const flagTime=s.clock;
  landOn(s,9);landOn(s,16);settle(s);
  assert.equal(s.player.ground,8);assert.equal(s.hearts,3);
  assert.deepEqual(s.fruit,[3,1]);
  fall(s);
  assert.equal(s.player.guard,1.5);assert.equal(s.clock,flagTime);
  assert.equal(s.gold,true);assert.deepEqual(s.fruit,[3,0]);
  assert.equal(s.tiles[9].item,'red');assert.equal(s.hearts,2);
  fall(s);fall(s);
  assert.equal(s.hearts,0);assert.equal(s.status,'lost');
  const end=structuredClone(s);game.step(s,1,true);assert.deepEqual(s,end);
});
test('碎饼干 0.75 秒后坍塌，3 秒后复原',()=>{
  const s=game.create(0,0);landOn(s,3);
  for(let i=0;i<89;i++)game.step(s,0,false);
  assert(s.tiles[3].visible);
  for(let i=0;i<2;i++)game.step(s,0,false);
  assert(!s.tiles[3].visible);assert.equal(s.player.ground,-1);
  landOn(s,0);
  for(let i=0;i<360;i++)game.step(s,0,false);
  assert(s.tiles[3].visible);
});
test('移动平台带人，消失平台闪烁预警且消失后不能站立',()=>{
  const s=game.create(1,0);
  for(const id of [1,9]){
    if(id===9){landOn(s,0);landOn(s,4);landOn(s,8);assert.equal(s.section,1);}
    landOn(s,id);const a=s.tiles[id];
    for(let i=0;i<100;i++){
      game.step(s,0,false);
      assert.equal(s.player.ground,id);
      assert(Math.abs(s.player.x-a.x-a.w/2)<1e-6);
      assert.equal(s.player.y,a.y);
    }
  }
  const b=game.create(2,0);landOn(b,1);
  let warning=0;
  while(b.tiles[1].visible&&b.clock<4){
    if(b.tiles[1].flash>0)warning++;
    game.step(b,0,false);
  }
  assert(Math.abs(warning*game.dt-.8)<.01);assert.equal(b.player.ground,-1);
});
test('雪球侧撞掉心，普通二段跳无法直接登上弹跳高台',()=>{
  const s=game.create(1,0),a=s.tiles[3];
  Object.assign(s.player,{x:a.ball,y:a.y,ground:a.id});
  game.step(s,0,false);assert.equal(s.hearts,2);
  for(let level=1;level<=2;level++)for(const route of [0,1]){
    const {tiles}=game.create(level,route);
    for(const b of tiles.filter(t=>t.kind==='puff')){
      assert(tiles[b.id+1].y-b.y>206);
    }
  }
});
test('从起点一直向右按固定节拍连跳不能直接通关',()=>{
  for(let level=0;level<3;level++)for(const route of [0,1]){
    for(const period of [24,30,33,34,35,40,48,60,83]){
      const s=game.create(level,route);
      for(let i=0;i<60/game.dt&&s.status!=='won'&&s.status!=='lost';i++){
        game.step(s,1,i%period===0);
      }
      assert.notEqual(s.status,'won',game.levels[level].routes[route].name+' / '+period);
    }
  }
});
