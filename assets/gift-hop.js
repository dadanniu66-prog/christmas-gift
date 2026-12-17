/* 祺祺跳礼盒 · XZ 平面上的跳跃。场景和碰撞都从同一对礼盒读取尺寸。 */
const GiftHop=(()=>{
  'use strict';
  // 最轻的一跳也能越过起点的盒角，蓄满则一定会跳过目标。
  const maxHold=1.8,minDistance=2.28,maxDistance=11.1;
  const clamp=t=>Math.max(0,Math.min(1,t));
  const ease=t=>t*t*(3-2*t);
  const distance=seconds=>minDistance+(maxDistance-minDistance)*clamp(seconds/maxHold);
  const pick=(list,random)=>list[Math.floor(random()*list.length)];
  const area=(round,r)=>(round?Math.PI:4)*r*r;
  // 方盒正对来路，抵达时的落点都在中心线上。下一跳转向后按实际边缘算净间隔。
  function edge(a,yaw){
    const d=a.yaw-yaw;
    return a.round?a.r:a.r/Math.max(Math.abs(Math.sin(d)),Math.abs(Math.cos(d)));
  }
  function target(from,count,random,previous){
    const difficulty=Math.min(1,count/16);
    const sign=from.repeat>=2?-from.sign:random()<.5?-1:1;
    const yaw=Math.PI+sign*(.46+.14*random());
    const start=edge(from,yaw);
    const choices=[];
    for(const round of [false,true]){
      for(let i=0;i<=9;i++){
        const r=1.04-.46*difficulty+i*.056;
        const size=area(round,r);
        if(size<from.area*1.43&&from.area<size*1.43)continue;
        for(let n=0;n<=23;n++){
          const length=4.1+n*.2,gap=length-start-r;
          if(gap<1.32||length+r>maxDistance-.55)continue;
          if(count===0&&r<1.12)continue;
          if(previous&&(Math.abs(length-previous.length)<1.38||Math.abs(gap-previous.gap)<.92))continue;
          choices.push({length,gap,r,area:size,round});
        }
      }
    }
    // 重开时优先保留第一站的可达性，避免上一局的间距限制排除所有候选。
    if(!choices.length&&!count&&previous)return target(from,0,random,null);
    // 防止远近两种布局反复交替。
    const fresh=choices.filter(c=>count?from.priorLength===undefined||Math.abs(c.length-from.priorLength)>.62:c.length<=7.4);
    const chosen=pick(fresh.length?fresh:choices,random);
    const skin=pick([0,1,2,3,4].filter(k=>k!==from.skin),random);
    return {...chosen,sign,repeat:sign===from.sign?from.repeat+1:1,yaw,skin,priorLength:from.length,
      x:from.x+Math.sin(yaw)*chosen.length,z:from.z+Math.cos(yaw)*chosen.length};
  }
  function create(random=Math.random,previous=null){
    const from={x:0,z:0,yaw:0,r:1.62,area:area(false,1.62),round:false,skin:0,repeat:0,sign:0};
    const to=target(from,0,random,previous);
    return {random,from,to,phase:'ready',elapsed:0,count:0,perfects:0,chain:0,bestChain:0,
      power:0,flight:0,travel:0,pan:0,perfect:false};
  }
  function begin(s,source,now){
    if(s.phase!=='ready')return false;
    s.phase='charge';s.source=source;s.pressed=now;s.elapsed=0;
    return true;
  }
  function cancel(s,source){
    if(s.phase!=='charge'||(source!==undefined&&s.source!==source))return;
    s.phase='ready';s.source=null;s.power=0;s.elapsed=0;
  }
  function release(s,source,now){
    if(s.phase!=='charge'||source!==s.source)return false;
    const seconds=Math.max(0,(now-s.pressed)*.001);
    s.power=clamp(seconds/maxHold);s.travel=distance(seconds);
    s.height=1.45+.137*s.travel;
    s.duration=Math.sqrt(8*s.height/27);
    s.phase='air';s.source=null;s.elapsed=0;
    return true;
  }
  function step(s,dt,now){
    s.elapsed+=dt;
    if(s.phase==='charge')s.power=clamp((now-s.pressed)/(maxHold*1000));
    if(s.phase==='air'){
      s.flight=clamp(s.elapsed/s.duration);
      if(s.flight===1){
        const error=s.travel-s.to.length;
        s.elapsed=0;
        if(Math.abs(error)>s.to.r+1e-8){
          s.phase='fall';s.short=error<0;return 'fall';
        }
        s.perfect=Math.abs(error)<=s.to.r*.24;
        s.count++;s.chain=s.perfect?s.chain+1:0;
        if(s.perfect)s.perfects++;
        s.bestChain=Math.max(s.bestChain,s.chain);
        s.next=target(s.to,s.count,s.random,s.to);
        s.phase='settle';return s.perfect?'perfect':'land';
      }
    }else if(s.phase==='settle'){
      s.pan=ease(clamp((s.elapsed-.16)/.54));
      if(s.pan===1){
        s.from=s.to;s.to=s.next;s.next=null;
        s.elapsed=s.pan=s.power=s.flight=s.travel=0;
        s.phase='ready';s.perfect=false;return 'ready';
      }
    }else if(s.phase==='fall'&&s.elapsed>=.56){
      s.phase='lost';return 'lost';
    }
  }
  // 起跳先带动远景，落地后的镜头平移走完余程。换到下一对礼盒时坐标连续。
  function journey(s){
    const {from,to,flight,pan}=s;
    const lead=.44*Math.min(1,s.travel/to.length);
    const u=lead*ease(flight)+(1-lead)*pan;
    return {forward:-from.z+(from.z-to.z)*u,side:from.x+(to.x-from.x)*u};
  }
  return {create,begin,cancel,release,step,distance,maxHold,journey};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=GiftHop;
