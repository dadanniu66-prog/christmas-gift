const test=require('node:test');
const assert=require('node:assert/strict');
const game=require('../assets/gift-hop.js');

function seeded(seed){
  return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
}
function hold(distance){
  return 1000*game.maxHold*(distance-game.distance(0))/(game.distance(game.maxHold)-game.distance(0));
}
function jump(s,error=0){
  assert.ok(game.begin(s,1,1200));
  assert.ok(game.release(s,1,1200+hold(s.to.length+error)));
  assert.equal(s.phase,'air');
  assert.ok(Math.abs(s.travel-s.to.length-error)<1e-8);
  return game.step(s,s.duration);
}

test('每跳间隔、面积和所需蓄力都有明显变化，目标始终可达',()=>{
  for(const [index,random] of [seeded(20261224),seeded(123),()=>0,()=>.999999].entries()){
    const s=game.create(random);
    const lengths=new Set(),shapes=new Set();
    for(let i=0;i<1000;i++){
      const {from,to}=s;
      lengths.add(to.length);shapes.add(to.round);
      assert.ok(Math.abs(Math.hypot(to.x-from.x,to.z-from.z)-to.length)<1e-8);
      const d=to.yaw-from.yaw;
      const edge=from.round?from.r:from.r/Math.max(Math.abs(Math.sin(d)),Math.abs(Math.cos(d)));
      assert.ok(Math.abs(to.length-edge-to.r-to.gap)<1e-8);
      assert.ok(to.gap>=1.32);
      assert.ok(Math.max(from.area,to.area)>=1.43*Math.min(from.area,to.area));
      assert.ok(game.distance(0)>edge&&game.distance(0)<to.length-to.r);
      assert.ok(game.distance(game.maxHold)>to.length+to.r);
      assert.ok(to.repeat<=2&&to.z<from.z);
      assert.notEqual(to.skin,from.skin);
      if(i){
        assert.ok(Math.abs(to.gap-from.gap)>=.92);
        assert.ok(Math.abs(hold(to.length)-hold(from.length))>275);
      }
      if(i>=16)assert.ok(to.r<1.09);
      assert.equal(jump(s),'perfect');
      assert.equal(s.count,i+1);
      assert.equal(game.step(s,.71),'ready');
      assert.equal(s.from,to);
    }
    assert.ok(lengths.size>=3);
    if(index<2)assert.equal(shapes.size,2);
  }
});

test('真实按压时长决定跳距，触点互不干扰，取消后不误跳',()=>{
  const s=game.create(seeded(5));
  assert.equal(game.release(s,1,80),false);
  assert.ok(game.begin(s,1,100));
  assert.equal(game.begin(s,2,150),false);
  game.step(s,.016,100+game.maxHold*500);
  assert.equal(s.power,.5);
  game.cancel(s,2);
  assert.equal(game.release(s,'space',1400),false);
  assert.equal(s.phase,'charge');
  game.cancel(s);
  assert.equal(s.phase,'ready');
  assert.equal(s.power,0);
  assert.equal(game.release(s,1,1900),false);
  game.begin(s,'space',2000);
  game.step(s,.001,2010);
  game.release(s,'space',2731);
  assert.ok(Math.abs(s.travel-game.distance(.731))<1e-8);
  assert.equal(game.begin(s,1,3000),false);
  game.step(s,s.duration/2);
  assert.equal(s.flight,.5);
  assert.equal(s.count,0);
});

test('踩到前后边缘都成功，越界落下区分跳短和跳过头',()=>{
  for(const sign of [-1,1]){
    const s=game.create(seeded(9));
    assert.equal(jump(s,sign*s.to.r),'land');
    assert.equal(game.begin(s,1,0),false);
    assert.equal(game.step(s,.35),undefined);assert.ok(s.pan>0&&s.pan<1);
    assert.equal(game.step(s,.36),'ready');
    assert.equal(jump(s,sign*(s.to.r+.001)),'fall');
    assert.equal(s.short,sign<0);
    assert.equal(game.step(s,.57),'lost');
    assert.equal(game.step(s,1),undefined);
    assert.equal(s.count,1);
    assert.equal(game.begin(s,1,0),false);
  }
});

test('连中、普通落地和重开分别更新记录',()=>{
  const random=seeded(21);
  let s=game.create(random);
  for(let i=0;i<3;i++){
    assert.equal(jump(s),'perfect');
    assert.equal(s.chain,i+1);
    game.step(s,.8);
  }
  assert.equal(jump(s,s.to.r*.48),'land');
  assert.equal(s.chain,0);
  assert.equal(s.bestChain,3);
  assert.equal(s.perfects,3);
  assert.equal(s.count,4);
  for(let i=0;i<100;i++){
    const old=s.to;
    s=game.create(random,old);
    assert.equal(s.count,0);
    assert.equal(s.bestChain,0);
    assert.ok(Math.abs(old.length-s.to.length)>=1.38);
    assert.ok(Math.abs(old.gap-s.to.gap)>=.92);
  }
});

test('极短按压和长时间按住不会自动纠正到目标',()=>{
  for(const seconds of [0,100]){
    const s=game.create(seeded(24));
    game.begin(s,'space',0);
    game.step(s,.016,seconds*1000);
    assert.equal(s.phase,'charge');
    game.release(s,'space',seconds*1000);
    assert.equal(s.power,seconds?1:0);
    assert.equal(game.step(s,1),'fall');
    assert.equal(s.short,seconds===0);
  }
});

test('蓄力、空翻及落地缓冲时景色固定，只随回正镜头向前移动',()=>{
  const s=game.create(seeded(101));
  for(let i=0;i<60;i++){
    const {from,to}=s;
    const origin=game.journey(s);
    game.begin(s,1,0);
    game.step(s,.1,100);
    assert.deepEqual(game.journey(s),origin);
    game.release(s,1,hold(to.length+((i%3)-1)*to.r*.95));
    assert.deepEqual(game.journey(s),origin);
    while(s.phase==='air'){
      game.step(s,1/60);
      assert.deepEqual(game.journey(s),origin);
    }
    assert.equal(s.phase,'settle');
    game.step(s,.16);
    assert.equal(s.pan,0);
    assert.deepEqual(game.journey(s),origin);
    let previous=origin.forward;
    for(let frame=0;frame<40;frame++){
      game.step(s,1/60);
      const {forward,side}=game.journey(s);
      const progress=(forward+from.z)/(from.z-to.z);
      assert.ok(forward>previous);
      assert.ok(Math.abs(progress-(s.phase==='ready'?1:s.pan))<1e-8);
      assert.ok(Math.abs(side-(from.x+(to.x-from.x)*progress))<1e-8);
      previous=forward;
      if(s.phase==='ready')break;
    }
    assert.equal(s.phase,'ready');
    assert.deepEqual(game.journey(s),{forward:-to.z,side:to.x});
  }
});

test('跳短或跳过头时，空翻和坠落都不会推进景色',()=>{
  for(const seconds of [0,game.maxHold]){
    const s=game.create(seeded(42));
    jump(s);
    game.step(s,.71);
    const origin=game.journey(s);
    game.begin(s,1,0);
    game.release(s,1,seconds*1000);
    for(let frame=0;frame<100;frame++){
      game.step(s,1/60);
      assert.deepEqual(game.journey(s),origin);
    }
    assert.equal(s.phase,'lost');
    assert.equal(s.count,1);
  }
});
