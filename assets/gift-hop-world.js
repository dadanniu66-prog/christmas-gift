/* 跳礼盒沿途的天空、山谷与立体雪岛。所有布局由路线坐标决定，不使用游戏的随机数。 */
function createHopLandscape(screen,town){
  // 山林轮廓含大量重叠路径。独立使用 CPU 画布栅格化，避免和角色争抢图形资源。
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
  const {sin,cos,PI,floor}=Math;
  const mix=(a,b,f)=>a+(b-a)*f;
  const hash=n=>{const a=sin(n*43.378+17.1)*43758.5453;return a-floor(a);};
  const ease=t=>t*t*(3-2*t);
  // 天顶、天空、地平线、背光山坡、雪顶、远林、冰面、近林、极光强度
  const seasons=[
    ['11184c','236caf','67e8ec','344c9c','b8ebff','295888','547db0','12294e',.97],
    ['281351','7f5acd','ffacc9','654b9d','ffe5ec','504386','927ed2','24184c',.39],
    ['582960','e36d91','ffdb8a','a95379','fff6d6','7e496e','e793a2','442749',0],
    ['14346d','4b9fc9','daffef','4678ae','e8ffff','2f708b','6bc6da','173859',.05],
    ['0a2142','116788','73f6c0','2b4884','a6f7f7','1d5a74','388c9d','09273e',.89],
    ['180e49','4842a7','d08bf1','48387e','dccaff','353371','7066b1','161743',.64]
  ];
  const palettes=seasons.map(row=>row.slice(0,8).map(hex=>hex.match(/../g).map(v=>parseInt(v,16))));
  function blend(a,b,t){return a.map((n,i)=>Math.round(mix(n,b[i],t)));}
  function color(a,alpha=1){return 'rgba('+a.join(',')+','+alpha+')';}
  function gradient(y,end,...stops){
    const g=ctx.createLinearGradient(0,y,0,end);
    stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));
    return g;
  }
  function glow(x,y,r,rgb,alpha){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color(rgb,alpha));g.addColorStop(1,color(rgb,0));
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  function hill(x,seed){
    return sin(x*.009+seed)*27+cos(x*.017+seed)*7+sin(x*.0032+seed)*32;
  }
  // 山脊固定在全景坐标中，按种子绘制雪线、侧峰和明暗两面。
  function mountains(w,offset,y,colors,seed){
    const [, ,haze,rock,snow]=colors;
    const back=seed===1;
    const base=blend(rock,haze,back ? .42:.11),light=blend(snow,haze,back ? .54:.1);
    const shade=blend(light,rock,.61);
    const pitch=back?187:265;
    const ridge=i=>[i*pitch+pitch*.36*hash(i+seed)-offset,y-32-134*hash(39*i+seed)];
    for(let i=floor(offset/pitch)-2;i<(offset+w)/pitch+2;i++){
      const [x,top]=ridge(i),bottom=y+76,half=pitch*(.81+.25*hash(i+90));
      const contour=[];
      for(let j=-18;j<=18;j++){
        const a=Math.abs(j)/18;
        contour.push([x+half*j/18,top+(bottom-top)*a+(j?hash(i*35+j)*14:0)]);
      }
      const face=gradient(top,bottom,color(base),color(blend(base,haze,.49)));
      ctx.fillStyle=face;ctx.beginPath();
      for(const [px,py] of contour)ctx.lineTo(px,py);
      ctx.lineTo(x+half,830);ctx.lineTo(x-half,830);ctx.fill();
      ctx.fillStyle=color(rock,.31);
      ctx.beginPath();ctx.moveTo(x,top);
      ctx.lineTo(x-25,bottom-83);ctx.lineTo(x-16,bottom-81);
      ctx.lineTo(x-half*.45,bottom+3);ctx.lineTo(x-14,bottom-34);
      ctx.lineTo(x+8,bottom-65);ctx.fill();
      for(const sign of [-1,1]){
        ctx.fillStyle=color(sign>0?light:shade);
        ctx.beginPath();ctx.moveTo(x,top);
        for(let j=1;j<=10;j++)ctx.lineTo(...contour[18+j*sign]);
        for(let j=9;j>0;j--){
          const [px,py]=contour[18+j*sign],h=hash(j+i*91)*(11-j)*6;
          ctx.lineTo(px+sign*h*.46-11,py+11+h);
        }
        ctx.lineTo(x-19,top+62);ctx.lineTo(x-7,top+45);
        ctx.fill();
      }
    }
  }
  function evergreen(x,y,h){
    for(let j=0;j<3;j++){
      const r=h*(.122+.047*j),low=y-h*(.46-.23*j);
      ctx.moveTo(x,low-h*.54);ctx.lineTo(x+r,low);ctx.lineTo(x-r,low);
    }
  }
  function forest(w,offset,y,seed,near,colors){
    const [,,haze,,,far,,dark]=colors;
    const ground=x=>y+hill(x,seed)*(near?1.2:.72);
    const start=floor(offset/5)*5-50;
    ctx.beginPath();ctx.moveTo(-55,1050);
    for(let x=start;x<offset+w+60;x+=5)ctx.lineTo(x-offset,ground(x));
    ctx.lineTo(w+60,1050);
    const pitch=near?21:9;
    for(let j=floor(offset/pitch)-2;j<=(offset+w)/pitch+2;j++){
      const x=(j+.8*hash(j))*pitch,h=(.22+hash(j*11+seed))*(near?91:46);
      evergreen(x-offset,ground(x)+4,h);
    }
    ctx.fillStyle=gradient(y-65,y+175,color(near?dark:far),color(near?blend(dark,far,.45):blend(far,haze,.6)));
    ctx.fill();
  }
  function cottages(w,offset,y,colors){
    const [,,,rock,snow,, ,dark]=colors;
    const warm=[255,189,90];
    for(let i=floor(offset/172)-1;i<(offset+w)/172+1;i++){
      const cx=i*172+hash(i+61)*48;
      if(hash(i+81)<.24)continue;
      for(let j=0;j<4;j++){
        const a=cx+j*22,x=a-offset,b=y+hill(a,3)*.72+9+hash(i+j)*18;
        const r=5+hash(21*i+j)*9;
        ctx.fillStyle=color(dark);ctx.fillRect(x-r,b-r,2*r,r);
        ctx.beginPath();ctx.moveTo(x-r-3,b-r);ctx.lineTo(x,b-r*1.91);ctx.lineTo(x+r+3,b-r);ctx.fill();
        ctx.lineWidth=2;ctx.strokeStyle=color(blend(rock,snow,.8));ctx.stroke();
        glow(x,b-r*.51,r*1.96,warm,.54);
        ctx.fillStyle='#ffdf95';
        for(const k of [-.6,.15])ctx.fillRect(x+r*k,b-r*.76,r*.38,r*.52);
      }
    }
  }
  // 部分河段有一座串灯拱桥，从前景松林后面露出来。
  function bridge(w,offset,y,colors){
    const [,,,rock,snow,, ,dark]=colors;
    const pitch=118;
    ctx.fillStyle=color(blend(rock,dark,.46));
    ctx.beginPath();
    for(let x=-offset%pitch;x<w;x+=pitch){
      ctx.moveTo(x,y);ctx.lineTo(x+pitch,y);ctx.lineTo(x+pitch,y+78);
      ctx.arc(x+59,y+66,50,0,-PI,true);
      ctx.lineTo(x,y+78);ctx.closePath();
    }
    ctx.fill();
    ctx.fillStyle=color(snow,.83);ctx.fillRect(0,y,w,4);
    for(let x=-offset%59;x<w;x+=59){
      ctx.fillStyle=color(dark);ctx.fillRect(x,y-21,3,21);
      glow(x,y-21,19,[255,177,82],.8);
      ctx.fillStyle='#ffe7ab';ctx.fillRect(x-2,y-24,7,8);
      for(let i=1;i<7;i++)ctx.fillRect(x+8.45*i,y-16+7*sin(PI*i/7),3,3);
    }
  }
  let lastPosition,lastSide;
  function draw(forward,side){
    if(forward===lastPosition&&side===lastSide)return;
    lastPosition=forward;lastSide=side;
    const scale=canvas.height/1000,w=canvas.width/scale;
    ctx.save();ctx.setTransform(scale,0,0,scale,0,0);
    const cycle=forward/23,step=floor(cycle),f=ease(cycle-step);
    const a=step%palettes.length,b=(a+1)%palettes.length;
    const colors=palettes[a].map((rgb,i)=>blend(rgb,palettes[b][i],f));
    const [night,sky,haze,rock,snow,trees,ice,dark]=colors;
    const aurora=mix(seasons[a][8],seasons[b][8],f);
    const horizon=445+sin(forward*.086)*68;
    const scroll=forward*11+side*4,drift=forward*3+side*2;
    ctx.fillStyle=gradient(0,horizon,color(night),color(sky),color(haze));
    ctx.fillRect(0,0,w,1000);
    if(aurora>.01){
      // 只取原画上方的极光，山体和村庄由独立的图层接续。
      const width=Math.max(w*1.37,1910);
      ctx.globalAlpha=aurora*.83;
      ctx.drawImage(town,0,0,1340,340,(w-width)*(.5+.45*sin(drift*.004)),0,width,horizon);
      ctx.globalAlpha=1;
      ctx.fillStyle=gradient(horizon*.61,horizon,color(haze,0),color(haze));
      ctx.fillRect(0,horizon*.61,w,horizon*.39+1);
    }
    const orbX=w*(.5+.386*cos(.029*forward+.24+side*.006)),orbY=191+59*sin(.066*forward+1.12);
    const warmth=blend([255,224,158],[255,249,224],aurora);
    glow(orbX,orbY,224,warmth,.34);
    glow(orbX,orbY,68,warmth,.68);
    ctx.beginPath();ctx.arc(orbX,orbY,28+9*(1-aurora),0,2*PI);
    ctx.fillStyle=color(warmth);ctx.fill();
    for(let i=0;i<w*.19;i++){
      const x=(hash(3*i)*w-drift*.55%w+w)%w,y=hash(9*i+1)*366,r=hash(7*i+1);
      ctx.fillStyle=color([255,248,201],(.18+.82*aurora)*r);
      if(i%11===0){
        ctx.fillRect(x-1,y-6,2,12);ctx.fillRect(x-4,y-.8,8,1.6);
      }else ctx.fillRect(x,y,r*2.7,r*2.7);
    }
    mountains(w,scroll*.55,horizon+25,colors,1);
    mountains(w,scroll*.95,horizon+88,colors,2);
    const village=592+37*sin(.057*forward);
    forest(w,scroll*1.46,village-62,8,false,colors);
    forest(w,scroll*1.94,village,3,false,colors);
    cottages(w,scroll*1.94,village,colors);
    // 冰湖与倒影，岸线随行进升降。
    const water=village+96+23*cos(.073*forward);
    ctx.fillStyle=gradient(water-44,water,color(haze,0),color(haze,.38));
    ctx.fillRect(0,water-44,w,45);
    ctx.fillStyle=gradient(water,1000,color(blend(ice,haze,.48)),color(ice),color(rock));
    ctx.fillRect(0,water,w,1002-water);
    ctx.fillStyle=color(trees,.19);
    ctx.beginPath();
    for(let j=0;j<108;j++){
      const x=(hash(j+37)*w-scroll*1.94%w+w)%w;
      ctx.moveTo(x-11,water);ctx.lineTo(x+11,water);
      ctx.lineTo(x,water+21+hash(4*j)*31);
    }
    ctx.fill();
    for(let i=0;i<244;i++){
      const x=(hash(17*i)*w-scroll*1.4%w+w)%w,y=water+hash(91*i)*230;
      ctx.fillStyle=color(snow,.13+hash(i)*.29);ctx.fillRect(x,y,5+hash(i+33)*43,1+hash(i+8)*2);
      if(i%3===0){
        ctx.fillStyle=color(warmth,.36*hash(i));
        ctx.fillRect(orbX+(hash(i*9)-.55)*(y-water+67),y,6+hash(i)*32,2);
      }
    }
    const bank=890+118*sin(.109*forward+.7);
    const crossing=water+96+186*(1+cos(.106*forward+.24));
    if(crossing<1030)bridge(w,scroll*2.26,crossing,colors);
    forest(w,scroll*2.5,bank,17,true,colors);
    forest(w,scroll*2.97,bank+77,28,true,colors);
    ctx.fillStyle=gradient(260,1000,color(night,0),color(night,.13),color(dark,.45));
    ctx.fillRect(0,260,w,741);
    ctx.restore();
    screen.save();screen.resetTransform();
    screen.drawImage(canvas,0,0,screen.canvas.width,screen.canvas.height);
    screen.restore();
  }
  function resize(){
    const {width,height}=screen.canvas;
    const ratio=Math.min(1,Math.sqrt(1200000/(width*height)));
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
    lastPosition=undefined;
  }
  return {draw,resize};
}

// 雪岛位于礼盒之后的远景平面，随路线向两侧逐渐展开。复用几何体和固定数量的绘制槽。
function createHopScenery(T,camera,model,starGeom){
  const pi=Math.PI;
  const snow='#eef7ff',pine='#107369',gold='#ffba35',red='#c82950',ice='#8ccaf5';
  const library=[],root=new T.Group();camera.add(root);
  const material=new T.MeshLambertMaterial({vertexColors:true});
  const slots=Array.from({length:6},()=>{
    const mesh=new T.Mesh(undefined,material.clone());root.add(mesh);return mesh;
  });
  function build(kind){
    const template=new T.Group();
    const mesh=model(template,({add,cyl})=>{
      const block=(color,x,y,z,w,h,d,rz=0)=>add(new T.BoxGeometry(w,h,d),color,x,y,z,0,0,rz);
      const ball=(color,x,y,z,r,h=r,d=r)=>add(new T.SphereGeometry(1,14,9).scale(r,h,d),color,x,y,z);
      const star=(x,y,z,r)=>add(starGeom(r),gold,x,y,z);
      function tree(x,z,h,lights=false){
        cyl('#705065',x,.16,z,.07,.08,.44,8);
        for(let j=0;j<3;j++){
          const y=h*(.34+.204*j),r=h*(.29-j*.05);
          cyl(pine,x,y,z,0,r,h*.46,10);
          cyl(lights?'#45ae93':snow,x,y+.05*h,z,0,r*.9,h*.424,10);
          if(lights)for(let k=0;k<7;k++){
            const a=k*2*pi/7+j;
            ball(k%2?gold:red,x+.95*r*Math.sin(a),y-.18*h,z+.95*r*Math.cos(a),.062);
          }
        }
        if(lights)star(x,h+.05,z,.185);
      }
      if(kind!==5){
        ball('#6394c7',0,-.32,0,1.51,.58,1.12);
        ball(ice,0,-.18,0,1.66,.36,1.21);
        ball(snow,0,-.09,0,1.69,.32,1.23);
        for(let i=-2;i<=2;i++){
          cyl(ice,i*.49,-.38,.98-i*i*.087,.121,0,.51+.19*Math.cos(i*4),6);
        }
      }
      if(kind===0){
        // 灯火小木屋
        tree(-.92,-.45,1.9);tree(1.05,.16,1.21);
        block('#a95339',0,.61,.22,1.21,.87,1.06);
        block('#793b49',.37,1.48,.08,.22,.66,.25);
        block(snow,.37,1.79,.08,.29,.1,.3);
        block('#69364e',0,.5,.77,.28,.6,.06);
        for(const k of [-1,1]){
          block('#8e3146',k*.36,1.21,.22,1,.19,1.4,-k*.73);
          block(snow,k*.36,1.31,.22,1.07,.14,1.47,-k*.73);
          block('#ffdb73',k*.37,.61,.77,.25,.29,.05);
          block('#ffdb73',k*.61,.61,.22,.04,.3,.32);
        }
      }else if(kind===1){
        // 雪人
        tree(-.98,-.24,1.35);tree(.86,-.42,1.7);
        ball(snow,0,.71,.21,.59);ball(snow,0,1.48,.21,.46);
        cyl(red,0,1.16,.21,.425,.43,.19,20);
        block(red,.28,.94,.64,.15,.53,.1,.26);
        for(const k of [-1,1]){
          ball('#3a2838',.156*k,1.53,.65,.046);
          block('#854831',k*.67,.96,.23,.064,.81,.068,-k*.94);
          ball('#342948',0,.7+k*.15,.78,.055);
        }
        cyl('#24365c',0,1.86,.21,.53,.53,.09,24);
        cyl('#24365c',0,2.09,.21,.33,.32,.45,24);
        cyl(red,0,1.98,.21,.34,.34,.115,24);
        add(new T.ConeGeometry(.096,.34,10),'#ff7f18',0,1.41,.78,pi/2);
      }else if(kind===2){
        tree(0,-.14,2.54,true);
        for(const k of [-1,1]){
          block(k>0?red:'#834fa9',.77*k,.42,.49,.53,.51,.53);
          block(gold,.77*k,.42,.49,.115,.53,.55);
          block(gold,.77*k,.42,.49,.55,.53,.115);
        }
      }else if(kind===3){
        // 金顶冰宫
        for(const k of [-1,0,1]){
          const x=k*.71,h=k?1.06:1.63,z=k ? .22:-.14;
          cyl('#b2c5fb',x,h/2,z,.39,.47,h,12);
          cyl(snow,x,h,z,.47,.47,.14,12);
          cyl('#7161bb',x,h+.47,z,0,.52,.89,12);
          ball(gold,x,h+.93,z,.081);
          block('#ffd07d',x,h-.31,z+.396,.15,.31,.058);
        }
        block('#5964a6',0,.39,.32,.37,.68,.12);
      }else if(kind===4){
        // 拐杖糖林
        tree(0,-.53,1.87);
        for(const k of [-1,1]){
          const h=k>0?1.08:1.6,x=k*.62;
          for(let i=0;i<9;i++)cyl(i%2?snow:red,x,h*(i+.5)/9,.29,.14,.14,h/9+.003,12);
          for(let i=0;i<8;i++){
            const arc=new T.TorusGeometry(.32,.14,9,5,pi/8+.003);
            add(arc,i%2?red:snow,x+.32*k,h,.29,0,0,i*pi/8);
          }
          ball(red,x,h*.72,.48,.15);
          for(const j of [-1,1])ball('#e75359',x+j*.17,h*.72,.46,.17,.12,.09);
        }
      }else if(kind===5){
        // 热气球
        for(let i=0;i<12;i++){
          const a=i*pi/6;
          ball(i%2?red:'#ffe29d',Math.sin(a)*.63,1.64,Math.cos(a)*.63,.41,1.16,.41);
        }
        cyl(gold,0,.61,0,.61,.51,.16,24);
        cyl('#a05c41',0,-.13,0,.39,.33,.41,12);
        cyl(gold,0,.06,0,.42,.42,.08,12);
        for(const k of [-1,1])block('#844252',k*.35,.33,0,.037,.58,.034,-k*.19);
        star(0,1.48,1.02,.27);
      }else if(kind===6){
        tree(-1,-.2,1.42);tree(.91,.39,.96);
        // 雪原灯塔
        for(let i=0;i<5;i++)cyl(i%2?snow:red,0,.32+.34*i,0,.52-.046*i,.566-.046*i,.344,16);
        cyl('#2e4870',0,1.94,0,.54,.54,.12,16);
        cyl('#ffdb70',0,2.21,0,.32,.32,.48,12);
        cyl(red,0,2.64,0,0,.53,.44,12);ball(gold,0,2.88,0,.085);
      }else{
        // 蓝水晶
        for(let i=0;i<7;i++){
          const x=1.13*Math.sin(i*3.8),z=.48*Math.cos(i*4.1),h=1.75-.14*i;
          cyl(i%2?'#5acede':'#8a97ff',x,h/2,z,.26,.35,h,5);
          cyl(i%2?'#98fff9':'#d2c9ff',x,h+.26,z,0,.26,.52,5);
        }
        star(.51,2.17,.3,.14);
      }
    },material);
    return mesh.geometry;
  }
  const noise=i=>{const a=Math.sin(91.93*i+783)*24843.52;return a-Math.floor(a);};
  return (forward,side,t)=>{
    const depth=55,height=2*depth/camera.projectionMatrix.elements[5],width=height*camera.aspect;
    const position=(forward+16)/6.23;
    slots.forEach((mesh,j)=>{
      const i=Math.floor(position)-j,age=(position-i)/4.4;
      mesh.visible=age<1;
      if(!mesh.visible)return;
      const sign=i%2?1:-1,cycle=Math.floor(i/8);
      const kind=((i*3+cycle)%8+8)%8;
      if(!library[kind])library[kind]=build(kind);
      mesh.geometry=library[kind];
      const tall=camera.aspect<1;
      const drift=.05*Math.sin(side*.35+i)+.076*(noise(i)-.5);
      const x=sign*((tall ? .215:.222)+(tall ? .344:.266)*age+drift);
      const y=.145+.53*age+.72*age*age+.03*noise(i*7);
      const scale=Math.min(width,height*1.08)*(.047+.083*age)*Math.min(1,age*7);
      mesh.position.set(x*width,(.5-y)*height+.1*Math.sin(t+i),-depth);
      mesh.rotation.set(kind===5 ? .12:.31+.16*age,sign*(noise(i*81)*.63-.23),0);
      mesh.scale.setScalar(scale*(.85+.24*noise(i+24)));
      mesh.material.color.setScalar(.46+.22*age);
      mesh.material.emissive.setRGB(.024,.04,.11).multiplyScalar(1.4-age);
    });
  };
}
