/* 祺祺跳礼盒。脸和蛋身一体翻转，手脚和触角随动作摆动。 */
function createGiftHopView(T,canvas,soft,ctx,town){
  'use strict';
  const pi=Math.PI,tau=2*pi;
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setClearColor(0x000000,0);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.1,125);
  const clay=new T.MeshStandardMaterial({vertexColors:true,roughness:.66,metalness:.04});
  const trim=new T.MeshStandardMaterial({vertexColors:true,roughness:.37,metalness:.24});
  const lit=new T.MeshBasicMaterial({vertexColors:true});
  scene.add(new T.HemisphereLight(0xfff6fe,0xb6b6ff,1.78));
  function sun(x,y,z,color,power){
    const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l);
  }
  sun(-4,8,5,0xffe2c0,2.12);sun(4,5,-5,0xffd1a1,2.55);sun(5,2,4,0xbddcff,.66);
  const group=(parent,x=0,y=0,z=0)=>{
    const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
  };
  // 在局部坐标里把同材质的部分烘到一个带顶点颜色的网格。
  function model(parent,build,material=clay){
    const parts=[];
    const add=(geom,color,x,y,z,rx=0,ry=0,rz=0)=>{
      geom.rotateX(rx);geom.rotateY(ry);geom.rotateZ(rz);geom.translate(x,y,z);
      const g=geom.index?geom.toNonIndexed():geom,c=new T.Color(color);
      g.deleteAttribute('uv');
      if(!g.getAttribute('normal'))g.computeVertexNormals();
      const colors=new Float32Array(g.attributes.position.count*3);
      for(let i=0;i<colors.length;i+=3)c.toArray(colors,i);
      g.setAttribute('color',new T.BufferAttribute(colors,3));g.clearGroups();
      parts.push(g);
    };
    const oval=(color,x,y,z,w,h=w,d=w,...rot)=>add(new T.SphereGeometry(1,18,13).scale(w,h,d),color,x,y,z,...rot);
    const tube=(color,r,...p)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(v=>new T.Vector3(...v))),14,r,7,false),color,0,0,0);
    const box=(color,x,y,z,w,h,d,r=.03,...rot)=>add(new T.RoundedBoxGeometry(w,h,d,2,r),color,x,y,z,...rot);
    const cyl=(color,x,y,z,top,bottom,h,n=32,...rot)=>add(new T.CylinderGeometry(top,bottom,h,n),color,x,y,z,...rot);
    const ring=(color,x,y,z,r,bore,tilt=pi/2)=>add(new T.TorusGeometry(r,bore,8,40),color,x,y,z,tilt);
    build({add,oval,tube,box,cyl,ring});
    const mesh=new T.Mesh(T.BufferGeometryUtils.mergeGeometries(parts),material);
    parent.add(mesh);return mesh;
  }
  const cream='#fff0cf',gold='#ffbd32',yellow='#ffcf00',white='#fffaf1';
  const hair='#21161e',lock='#402832',skin='#ffdab7';
  const radius=.69,pivot=.99,hero=group(scene),flip=group(hero,0,pivot),body=group(flip);
  const shell=group(body),face=group(shell),antenna=group(shell,0,radius-.02,0);
  const legs=[],arms=[];
  const profile=points=>new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),28);

  // 脸是蛋壳正面偏上的一块球面，和身体共用球心、缩放及翻转轴。
  const faceRadius=radius+.004,faceWidth=radius*.8,faceTilt=.285;
  const surface=(x,y)=>Math.sqrt(faceRadius**2-x*x-y*y);
  face.rotation.x=-faceTilt;
  model(shell,({add})=>add(new T.SphereGeometry(radius,64,48),yellow,0,0,0));
  model(antenna,({cyl,add})=>{
    cyl(yellow,0,.075,0,.032,.042,.15,20);
    add(new T.SphereGeometry(.099,24,16),yellow,0,.178,0);
  });
  const complexion=clay.clone();
  complexion.emissive.setRGB(.13,.068,.026);
  model(face,({add,ring})=>{
    const angle=Math.asin(faceWidth/faceRadius);
    add(new T.SphereGeometry(faceRadius,80,32,0,tau,0,angle),skin,0,0,0,pi/2);
    ring('#ffb507',0,0,surface(faceWidth,0),faceWidth,.009,0);
  },complexion);

  // 将刘海、五官和眼镜从局部平面沿 Z 轴贴到蛋壳上，保留各自的浮雕厚度。
  function onFace(build,material){
    const mesh=model(face,build,material);
    const {position:p,normal:n}=mesh.geometry.attributes;
    const normal=new T.Vector3();
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=surface(x,y);
      p.setZ(i,p.getZ(i)+z);
      normal.set(n.getX(i)+n.getZ(i)*x/z,n.getY(i)+n.getZ(i)*y/z,n.getZ(i)).normalize();
      n.setXYZ(i,normal.x,normal.y,normal.z);
    }
  }
  onFace(({add,tube,oval})=>{
    // 刘海沿脸的上缘铺成细网格，避免长三角形穿入球面。
    const fringe=new T.PlaneGeometry(1,1,72,10);
    const v=fringe.attributes.position;
    const part=new T.Vector2(.121,.408);
    const left=new T.CubicBezierCurve(new T.Vector2(-.545,.07),new T.Vector2(-.46,.275),new T.Vector2(-.073,.18),part);
    const right=new T.CubicBezierCurve(part,new T.Vector2(.26,.278),new T.Vector2(.432,.33),new T.Vector2(.545,.07));
    for(let i=0;i<v.count;i++){
      const u=(v.getX(i)+.5)*2,t=v.getY(i)+.5;
      const {x,y}=u<1?left.getPoint(u):right.getPoint(u-1);
      const top=Math.sqrt((faceWidth-.002)**2-x*x);
      v.setXYZ(i,x,y+t*(top-y),.006+.014*Math.sin(pi*t));
    }
    fringe.computeVertexNormals();
    add(fringe,hair,0,0,0);
    tube(lock,.008,[-.412,.244,.02],[-.267,.309,.02],[-.049,.38,.02],[.103,.465,.02]);
    tube(lock,.007,[.194,.426,.02],[.29,.377,.02],[.421,.284,.02]);

    for(const s of [-1,1]){
      oval('#ff9784',s*.33,-.185,.005,.094,.051,.014);
      tube('#503038',.013,[s*.123,.18,.015],[s*.205,.214,.015],[s*.292,.192,.015]);
      oval('#fffaf1',s*.215,-.018,.009,.119,.134,.027);
      oval('#361c20',s*.208,-.012,.026,.096,.124,.022);
      oval('#aa5830',s*.208,-.049,.038,.079,.078,.014);
      oval('#28141b',s*.206,.006,.044,.066,.088,.013);
      oval('#fffef6',s*.207-.028,.039,.056,.029,.029,.01);
      oval('#ffe7ae',s*.212+.021,-.063,.054,.014,.014,.006);
      tube('#2d1922',.016,[s*.107,.04,.026],[s*.18,.109,.029],[s*.255,.106,.031],
        [s*.318,.068,.024],[s*.351,.096,.014]);
    }
    oval(skin,0,-.103,.009,.025,.02,.02);
    const smile=new T.Shape();
    smile.moveTo(-.103,.036);
    smile.quadraticCurveTo(0,.009,.103,.036);
    smile.bezierCurveTo(.092,-.135,-.092,-.135,-.103,.036);
    add(new T.ExtrudeGeometry(smile,{depth:.008,bevelThickness:.004,bevelSize:.007,bevelSegments:2}),
      '#8d2c34',0,-.196,.009);
    oval('#ff726d',0,-.243,.019,.064,.033,.009);
  });
  onFace(({ring,tube})=>{
    const frame='#854429';
    for(const s of [-1,1]){
      ring(frame,s*.218,-.018,.048,.188,.014,0);
      tube(frame,.012,[s*.405,0,.048],[s*.476,.009,.031],[s*.544,.005,.002]);
    }
    tube(frame,.014,[-.031,-.009,.048],[0,.009,.05],[.031,-.009,.048]);
  },trim);

  for(const sign of [-1,1]){
    const leg=group(flip),arm=group(body,0,-.04);
    leg.scale.setScalar(1.27);arm.scale.setScalar(1.34);
    model(leg,({add,oval,cyl,ring})=>{
      cyl(yellow,0,.012,0,.113,.105,.154,24);
      add(profile([[0,-.284],[.091,-.284],[.118,-.27],[.127,-.231],[.118,-.182],
        [.109,-.146],[.111,-.058],[.109,-.04],[.099,-.035],[0,-.035]]),white,0,0,0);
      for(const y of [-.069,-.103])cyl('#544752',0,y,0,.113,.113,.022,28);
      ring(white,0,-.044,0,.103,.012);
      oval(white,0,-.209,.062,.135,.095,.174);
    });
    model(arm,({add,oval})=>{
      add(profile([[0,-.466],[.035,-.461],[.066,-.444],[.087,-.418],[.101,-.38],[.105,-.322],
        [.111,-.25],[.123,-.16],[.12,-.084],[.093,-.01],[.063,.032],[0,.05]]),yellow,0,0,0);
      oval(yellow,-sign*.057,-.355,.059,.063,.084,.065,-.26);
    });
    legs.push({sign,leg});arms.push({sign,arm});
  }

  function pose(yaw,spin,squat,tuck,reach,walk,breath,look){
    hero.rotation.y=yaw;
    flip.rotation.x=spin;
    const press=squat+.23*tuck;
    const spread=1+.1*press;
    shell.scale.set(spread,1-.18*press,spread);
    body.position.y=-.2*squat+.05*tuck;
    shell.rotation.set(faceTilt-look+.14*squat+.22*tuck+.014*breath,-.059*breath,0);
    antenna.rotation.x=-.18*reach+.1*breath;
    for(const {sign,leg} of legs){
      const swing=sign*(walk*.83+reach*.32);
      leg.position.set(sign*.201*spread,.383-pivot+.16*tuck,.1*tuck);
      leg.rotation.set(-.93*tuck+swing,sign*.09,sign*(.07+.13*tuck));
    }
    for(const {sign,arm} of arms){
      arm.position.x=sign*.568*spread;
      arm.rotation.x=squat*.95-tuck*.93+sign*walk*.54;
      arm.rotation.z=sign*(.49+.06*breath+reach*1.04+squat*.34);
    }
  }
  const wraps=[
    ['#c62243','#ff5461','#ffbd38'],['#058482','#20cfaf','#ffe68b'],
    ['#6f46ca','#ae7cfd','#ffd9bf'],['#1d63b6','#45bafa','#ffda70'],['#cc4988','#ff83ac','#fff5bf']
  ];
  const boxes=new Map();
  function starGeom(r){
    const path=new T.Shape();
    for(let j=0;j<10;j++){
      const a=j*pi/5,b=j%2?r*.53:r;
      path[j?'lineTo':'moveTo'](Math.sin(a)*b,Math.cos(a)*b);
    }
    path.closePath();
    return new T.ExtrudeGeometry(path,{depth:.024,bevelSize:.022,bevelThickness:.012,bevelSegments:2});
  }
  // 礼盒只按款式建模，重复利用；碰撞用的半径直接驱动整个盒子的缩放。
  function makeBox(key,skin,round){
    const base=group(scene),[paper,lid,bow]=wraps[skin];
    model(base,({box,ring,cyl,oval,add})=>{
      const slab=(c,y,r,h)=>{
        if(round)cyl(c,0,y,0,r,r,h,56);
        else box(c,0,y,0,2*r,h,2*r,Math.min(.1,h*.36));
      };
      slab(paper,-.67,.94,1.08);slab(bow,-1.155,.946,.044);
      slab('#5c2348',-.285,.957,.071);slab(bow,-.236,.997,.059);
      slab(lid,-.12,1,.226);
      for(let j=0;j<4;j++){
        const a=j*pi/2;
        box(bow,Math.sin(a)*.942,-.744,Math.cos(a)*.942,.22,.926,.023,.01,0,a);
        box(bow,Math.sin(a)*.998,-.13,Math.cos(a)*.998,.225,.227,.02,.009,0,a);
        for(const k of [-1,1]){
          const q=a+k*.53,d=round ? .934:1.086;
          add(starGeom(.095),cream,d*Math.sin(q),-.69,d*Math.cos(q),0,round?q:a);
        }
      }
      for(let i=0;i<2;i++)box(bow,0,.002,0,1.96,.024,.221,.01,0,pi/2*i);
      if(round){
        ring(cream,0,-.02,0,.952,.034);
        for(let i=0;i<18;i++)oval(cream,.955*Math.sin(i*tau/18),-.205,.955*Math.cos(i*tau/18),.076);
      }
      cyl(paper,0,.022,0,.408,.408,.033,40);
      ring(cream,0,.038,0,.414,.021);
      add(starGeom(.264),gold,0,.044,0,-pi/2);
    });
    boxes.set(key,base);return base;
  }
  function boxAt(a,raise=0,extra=false){
    const key=a.skin+(a.round?'r':'s')+(extra?'+':'');
    const base=boxes.get(key)||makeBox(key,a.skin,a.round);
    base.visible=true;base.position.set(a.x,raise,a.z);
    base.rotation.y=a.yaw;base.scale.set(a.r,Math.min(1.26,.58+a.r*.34),a.r);
  }
  function discTexture(){
    const c=document.createElement('canvas');c.width=c.height=128;
    const pen=c.getContext('2d'),g=pen.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'white');g.addColorStop(.55,'rgba(255,255,255,.48)');g.addColorStop(1,'rgba(255,255,255,0)');
    pen.fillStyle=g;pen.fillRect(0,0,128,128);
    return new T.CanvasTexture(c);
  }
  const softDisc=discTexture();
  const shadow=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
    map:softDisc,color:0x471130,depthWrite:false,transparent:true,opacity:.52}));
  shadow.rotation.x=-pi/2;scene.add(shadow);
  const marker=group(scene);
  model(marker,({add})=>add(starGeom(.25),gold,0,0,0),lit);
  model(marker,({add})=>add(starGeom(.179),'#fff9bf',0,0,.03),lit);
  const halo=new T.Sprite(new T.SpriteMaterial({map:softDisc,color:0xffc449,opacity:.6,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  halo.scale.setScalar(1.2);marker.add(halo);
  const confetti=group(scene),flecks=[];
  const chip=new T.OctahedronGeometry(.062);
  const confettiColors=[0xffffcc,0xffb32c,0xff3a6d,0x65ffe5].map(color=>new T.MeshBasicMaterial({color}));
  for(let i=0;i<24;i++){
    const shard=new T.Mesh(chip,confettiColors[i%4]);confetti.add(shard);flecks.push(shard);
  }
  const landscape=createHopLandscape(ctx,town);
  scene.add(camera);
  let scenery,round,origin=0;
  const flakes=new T.BufferGeometry(),pos=new Float32Array(3*112);
  const snow=new T.Points(flakes,new T.PointsMaterial({color:0xfff3dd,transparent:true,opacity:.85,size:.29,map:softDisc,depthWrite:false}));
  flakes.setAttribute('position',new T.BufferAttribute(pos,3));snow.frustumCulled=false;scene.add(snow);
  function snowAt(x,z,t){
    for(let i=0;i<112;i++){
      pos[i*3]=x+Math.sin(i*312.121)*14+.24*Math.cos(i+t);
      pos[i*3+1]=10-((i*7.69+t*.52)%20);
      pos[i*3+2]=z+Math.cos(i*8.22)*10-4;
    }
    flakes.attributes.position.needsUpdate=true;
  }
  function resize(w,h,dpr){
    landscape.resize();
    const ratio=Math.min(soft?1:2,dpr,Math.sqrt(2300000/(w*h)));
    renderer.setSize(Math.round(w*ratio),Math.round(h*ratio),false);
    camera.aspect=w/h;camera.clearViewOffset();camera.updateProjectionMatrix();
  }
  function aim(x,y,z,span,tilt,offset){
    const dist=span/(2*Math.tan(camera.fov*pi/360));
    camera.position.set(x,y+dist*Math.sin(tilt),z+dist*Math.cos(tilt));
    camera.lookAt(x,y,z);
    camera.setViewOffset(canvas.width,canvas.height,0,-canvas.height*offset,canvas.width,canvas.height);
  }
  function poster(c){
    resize(c.canvas.width,c.canvas.height,1);
    snow.visible=confetti.visible=shadow.visible=false;
    boxAt({skin:0,r:.97,x:-1.24,z:.14,yaw:-.29,round:false},-.59);
    boxAt({skin:1,r:.85,x:1.67,z:-.46,yaw:0,round:true},-.75);
    marker.visible=true;marker.position.set(1.67,-.12,-.46);
    marker.rotation.set(-.32,0,.12);marker.scale.setScalar(1.45);
    hero.scale.setScalar(1.14);
    hero.position.set(-.5,-.23,0);pose(.43,0,0,0,.76,-.65,.55,.32);
    aim(0,.65,0,3.52,.31,0);
    renderer.render(scene,camera);
    c.drawImage(canvas,0,0);
  }
  const mix=(a,b,t)=>a+(b-a)*t;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
  // 把盒面投影到视野左右两侧的法线上。只横移相机，远近跳共用一个比例。
  function centerX(a,b,width,tilt){
    const middle=(a.x+b.x)/2,depth=(a.z+b.z)/2;
    if(width>11)return middle;
    const half=width*.48,slope=.96*camera.aspect*Math.tan(camera.fov*pi/360)*Math.cos(tilt);
    let low=-Infinity,high=Infinity;
    for(const p of [a,b]){
      const c=Math.cos(p.yaw),s=Math.sin(p.yaw);
      const reach=k=>p.r*(p.round?Math.hypot(1,k):Math.abs(c-k*s)+Math.abs(s+k*c));
      const room=half-slope*(p.z-depth);
      low=Math.max(low,p.x+reach(slope)-room);
      high=Math.min(high,p.x-reach(-slope)+room);
    }
    return low>high?(low+high)/2:Math.max(low,Math.min(high,middle));
  }
  function draw(s,t,reduced){
    const {from,to,next,pan,phase,elapsed,flight:f}=s;
    const air=phase==='air',settling=phase==='settle',fall=phase==='fall'||phase==='lost';
    const bounce=settling?Math.sin(pi*clamp(elapsed/.27)):0;
    for(const base of boxes.values())base.visible=false;
    boxAt(from,-pan*pan*5);
    boxAt(to,-bounce*.075);
    if(next&&pan>0)boxAt(next,-4.2*(1-pan),from.skin===next.skin&&from.round===next.round);
    const span=Math.max(12.3,9.05/camera.aspect),width=span*camera.aspect;
    const tilt=camera.aspect<.9 ? .765:.65;
    const cx=mix(centerX(from,to,width,tilt),next?centerX(to,next,width,tilt):to.x,pan);
    const cz=mix((from.z+to.z)/2,next?(to.z+next.z)/2:to.z,pan);
    const walk=settling?ease((elapsed-.1)/.42):0;
    const d=mix(f*s.travel,to.length,walk)+(fall?(s.short?-.28:.52)*elapsed:0);
    const x=from.x+Math.sin(to.yaw)*d,z=from.z+Math.cos(to.yaw)*d;
    const track=fall?ease(elapsed/.43):0;
    const follow=track*(.33+.36*ease((d-to.length-to.r)/3));
    aim(mix(cx,x,follow),-track*.66,mix(cz,z,follow),span,tilt,camera.aspect<.62 ? .045:.012);
    const breath=Math.sin(2.7*t),prep=phase==='charge'?s.power:0;
    const h=air?4*s.height*f*(1-f):fall?-6*elapsed-12*elapsed*elapsed:0;
    hero.scale.setScalar(1.14);
    hero.position.set(x,h+.083-.075*bounce,z);
    const turn=phase==='charge'?ease(elapsed/.22):air?ease((s.power*GiftHop.maxHold+elapsed)/.22):phase==='ready'?0:1;
    const goalYaw=to.yaw>pi?to.yaw-tau:to.yaw;
    const glance=-to.sign*.42;
    const yaw=mix(mix(glance,goalYaw,turn),next?-next.sign*.42:0,walk);
    const spin=air?tau*ease((f-.04)/.92):fall?elapsed*2.6:0;
    const tuck=air?Math.sin(pi*ease((f-.03)/.87)):0;
    const squat=phase==='charge' ? .21*turn+.74*prep:air?(.21+.74*s.power)*(1-ease(f/.18)):bounce*.62;
    const arms=air?(.85-.57*tuck):fall?1.45:0;
    const look=mix(.57,.12,turn*(1-walk));
    pose(yaw,spin,squat,tuck,arms,Math.sin(walk*2*tau)*Math.min(1,Math.abs(s.travel-to.length)),breath,look);
    shadow.visible=!fall&&(d<from.r||Math.abs(d-to.length)<to.r);
    shadow.position.set(x,.098-bounce*.075,z);
    shadow.scale.setScalar(1.35+.23*prep);shadow.material.opacity=.55/(1+Math.max(0,h));
    const target=next||to;
    marker.visible=phase==='ready'||phase==='charge'||(air&&f<.68)||(settling&&pan>.7);
    marker.position.set(target.x,.63+.075*breath,target.z);
    marker.scale.setScalar(.84+.055*breath);marker.rotation.set(-tilt,0,.17*breath);
    if(s!==round){
      if(round)origin+=23;
      round=s;
    }
    const {forward,side}=GiftHop.journey(s);
    if(!scenery)scenery=createHopScenery(T,camera,model,starGeom);
    landscape.draw(origin+forward,side);
    scenery(origin+forward,side);
    snow.visible=!reduced;if(snow.visible)snowAt(cx,cz,t);
    confetti.visible=settling&&!reduced;
    if(confetti.visible){
      const radius=elapsed*(s.perfect?3:1.85);
      confetti.position.set(to.x,.1,to.z);
      flecks.forEach((dot,i)=>{
        dot.position.set(radius*Math.cos(i*2.4),elapsed*(4+i%6*.55)-8*elapsed**2,radius*Math.sin(i*2.4));
        dot.scale.setScalar((1-pan)*(s.perfect?1.45:.85));
        dot.rotation.x=elapsed*10;
      });
    }
    renderer.render(scene,camera);
  }
  return {resize,poster,draw};
}
