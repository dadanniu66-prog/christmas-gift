/* 祺祺跳礼盒。按部位合并彩色几何体，只有关节、围巾与马尾需要单独运动。 */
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
  const red='#cf1639',scarlet='#fa3442',cream='#fff0cf',wool='#fffaf0',gold='#ffbd32';
  const hair='#251523',lock='#442333',skin='#ffd3ad',boots='#8c2840';
  const hero=group(scene),flip=group(hero,0,1),hips=group(flip),body=group(hips),head=group(body,0,.97,.026);
  const tail=group(head,0,.035,-.42),scarf=group(body,0,.545,-.185);
  const legs=[],arms=[];
  model(body,({oval,ring,cyl,tube})=>{
    cyl(red,0,.035,0,.218,.304,.21);
    ring(scarlet,0,-.061,0,.291,.019);
    cyl(cream,0,.278,0,.17,.289,.56);
    ring(wool,0,.014,0,.271,.038);
    for(const s of [-1,1]){
      oval(wool,.119*s,.416,.138,.102,.145,.043,.2,0,-s*.43);
      for(let j=0;j<3;j++)oval('#a5592b',.081*s,.121+.097*j,.251-.021*j,.026);
      // 毛线大衣的袋口
      tube('#edb67e',.014,[.172*s,.154,.193],[.217*s,.185,.14],[.239*s,.19,.097]);
    }
    oval(red,0,.527,0,.32,.15,.32);
    ring(scarlet,0,.523,0,.298,.038);
    oval(gold,0,.458,.294,.04);
  });
  model(scarf,({box})=>{
    box(red,-.06,-.21,-.272,.166,.69,.068,.03,.91,0,-.18);
    box(scarlet,.067,-.142,-.212,.15,.5,.064,.03,.97,0,.23);
    for(const j of [0,1])box(cream,-.093+j*.005,-.38+j*.026,-.49+j*.034,.16,.016,.072,.006,.91,0,-.18);
  });
  for(const sign of [-1,1]){
    const leg=group(hips,sign*.117),knee=group(leg,0,-.2),foot=group(knee,0,-.205);
    model(leg,({cyl})=>cyl('#55354e',0,-.1,0,.091,.084,.22,14));
    model(knee,({cyl,ring})=>{
      cyl(boots,0,-.124,0,.097,.094,.196,18);
      ring(wool,0,-.04,0,.09,.028);
    });
    model(foot,({oval,box})=>{
      oval('#bf283a',0,0,.042,.112,.103,.166);
      box('#542735',0,-.078,.043,.222,.062,.309,.028);
      oval(gold,.097*sign,.031,.033,.018,.035,.034);
    });
    const arm=group(body,sign*.199,.45);
    model(arm,({oval,cyl,ring})=>{
      oval(cream,0,-.135,0,.1,.207,.107);
      cyl(cream,0,-.21,0,.098,.11,.142,16);
      ring(wool,0,-.282,0,.093,.027);
      oval(red,0,-.371,.006,.09,.106,.094);
      oval(scarlet,-sign*.044,-.35,.075,.04,.06,.044);
    });
    legs.push({sign,leg,knee,foot});arms.push({sign,arm});
  }
  // 圆脸、侧分黑发、细圆框眼镜和红色发带。
  model(head,({oval,tube,add,ring})=>{
    oval(skin,0,0,0,.467,.455,.426);
    oval(hair,0,.046,-.123,.502,.507,.403);
    add(new T.SphereGeometry(1,28,12,0,tau,0,1.18).scale(.498,.51,.463),hair,0,.021,-.01);
    for(const s of [-1,1]){
      oval(skin,.449*s,-.066,.026,.076,.096,.055);
      oval(gold,.466*s,-.16,.043,.026);
      oval(hair,.412*s,.083,.144,.075,.242,.089,.21,0,s*.15);
      tube(lock,.025,[s*.4,.16,.226],[s*.438,-.053,.192],[s*.408,-.19,.167]);
      oval('#ff9f91',s*.254,-.127,.341,.077,.039,.012,0,s*.52);
      oval('#341728',s*.168,-.022,.399,.058,.085,.029,0,s*.32);
      oval('#824134',s*.167,-.056,.416,.04,.035,.014,0,s*.32);
      oval('#fff9ed',s*.166-.016,.012,.427,.019);
      oval('#fff5cf',s*.166+.017,-.054,.435,.009);
      tube('#452431',.011,[s*.105,.125,.4],[s*.17,.148,.38],[s*.239,.124,.353]);
      tube('#784533',.012,[s*.34,0,.411],[s*.432,.015,.21],[s*.47,0,.06]);
    }
    oval(skin,0,-.091,.424,.029,.021,.016);
    tube('#9e4347',.012,[-.068,-.174,.394],[0,-.202,.39],[.067,-.174,.394]);
    oval(hair,-.135,.296,.305,.306,.139,.127,.16,.13,.45);
    oval(hair,.288,.247,.237,.124,.195,.129,-.24,.43,.57);
    tube(lock,.024,[-.405,.172,.261],[-.25,.205,.395],[-.037,.3,.417],[.113,.4,.28]);
    tube(lock,.017,[.174,.339,.351],[.285,.228,.351],[.385,.146,.255]);
    // 红色贝雷帽，奶油绒边和小冬青。
    oval('#ad1233',0,.39,-.025,.501,.141,.465,0,0,.11);
    oval(red,-.057,.478,-.066,.539,.187,.48,0,0,.13);
    oval(scarlet,-.138,.646,-.085,.068,.064,.063);
    ring(cream,0,.396,-.016,.461,.024);
    oval('#287557',.326,.443,.365,.102,.041,.038,0,0,.48);
    oval('#155748',.397,.372,.338,.046,.081,.04,0,0,.7);
    oval(gold,.34,.365,.4,.052);oval(wool,.315,.39,.438,.015);
  });
  model(head,({ring,tube})=>{
    for(const s of [-1,1])ring('#78442e',s*.174,-.021,.443,.149,.013,0);
    tube('#a77339',.014,[-.029,-.014,.446],[0,.003,.45],[.029,-.014,.446]);
  },trim);
  model(tail,({oval,tube})=>{
    oval(hair,0,-.196,-.145,.204,.31,.19,.52);
    oval(hair,.046,-.37,-.277,.167,.235,.159,.54,0,-.24);
    tube(lock,.03,[-.085,-.02,-.16],[-.13,-.257,-.369],[.023,-.51,-.425]);
    for(const s of [-1,1])oval(red,.127*s,-.078,-.179,.145,.096,.076,.1,0,s*.32);
    oval(scarlet,0,-.087,-.234,.077);
  });
  function pose(yaw,spin,squat,tuck,reach,walk,breath,look=.13){
    hero.rotation.y=yaw;
    flip.rotation.x=spin;
    const bend=.08+squat*.91+tuck*1.28;
    hips.position.y=.111+.405*Math.cos(bend)-1+.31*tuck;
    body.rotation.x=.035+.39*squat+.48*tuck+breath*.023;
    head.rotation.x=-look-squat*.22+tuck*.32;
    head.rotation.y=-.1*breath;
    tail.rotation.set(-.22*reach+.12*breath,.22*breath,.15+.42*reach);
    scarf.rotation.set(.37*reach+.08*breath,.45+breath*.23,-.37);
    for(const {sign,leg,knee,foot} of legs){
      leg.rotation.x=-bend+sign*(walk*.47+reach*.25);
      knee.rotation.x=2*bend;
      foot.rotation.x=-bend+reach*.23;
    }
    for(const {sign,arm} of arms){
      arm.rotation.x=squat*.98-tuck*.86+sign*walk*.65;
      arm.rotation.z=sign*(.28+.06*breath+reach*1.15+squat*.32);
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
    hero.position.set(-.51,-.255,0);pose(.61,0,0,0,.78,-.65,.55,.23);
    legs[0].leg.rotation.x=.39;legs[0].knee.rotation.x=.61;
    legs[1].leg.rotation.x=-.87;legs[1].knee.rotation.x=.62;
    scarf.rotation.y=.72;
    aim(0,.58,0,3.24,.31,0);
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
    const track=fall?ease(elapsed/.43)*.33:0;
    const follow=track+.36*ease((d-to.length-to.r)/3);
    aim(mix(cx,x,follow),-track*2,mix(cz,z,follow),span,tilt,camera.aspect<.62 ? .045:.012);
    const breath=Math.sin(2.7*t),prep=phase==='charge'?s.power:0;
    const h=air?4*s.height*f*(1-f):fall?-6*elapsed-12*elapsed*elapsed:0;
    hero.scale.setScalar(1.15);
    hero.position.set(x,h+.083-.075*bounce,z);
    const turn=phase==='charge'?ease(elapsed/.22):air?ease((s.power*GiftHop.maxHold+elapsed)/.22):phase==='ready'?0:1;
    const goalYaw=to.yaw>pi?to.yaw-tau:to.yaw;
    const glance=-to.sign*.56;
    const yaw=mix(mix(glance,goalYaw,turn),next?-next.sign*.56:0,walk);
    const spin=air?tau*ease((f-.04)/.92):fall?elapsed*2.6:0;
    const tuck=air?Math.sin(pi*ease((f-.03)/.87)):0;
    const squat=phase==='charge' ? .21*turn+.74*prep:air?(.21+.74*s.power)*(1-ease(f/.18)):bounce*.62;
    const arms=air?(.85-.57*tuck):fall?1.45:0;
    const look=mix(.32,.12,turn*(1-walk));
    pose(yaw,spin,squat,tuck,arms,Math.sin(walk*2*tau)*Math.min(1,Math.abs(s.travel-to.length)),breath,look);
    shadow.visible=!fall&&(d<from.r||Math.abs(d-to.length)<to.r);
    shadow.position.set(x,.098-bounce*.075,z);
    shadow.scale.setScalar(1.05+.23*prep);shadow.material.opacity=.55/(1+Math.max(0,h));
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
    scenery(origin+forward,side,t);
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
