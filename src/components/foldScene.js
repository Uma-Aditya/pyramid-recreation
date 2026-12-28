import * as T from 'three';
import { makeWordmark } from './foldType';

const V = (x=0,y=0,z=0) => new T.Vector3(x,y,z);
const mix = T.MathUtils.lerp;
const ease = T.MathUtils.smoothstep;

const colors = new Map();
const color = hex => {
  if (!colors.has(hex)) colors.set(hex, new T.Color(hex));
  return colors.get(hex);
};

// One dynamic buffer per paper stock. Unshared normals keep the creases crisp.
function stock(parent,metalness) {
  const geometry = new T.BufferGeometry();
  const positions = new T.BufferAttribute(new Float32Array(4096*3),3).setUsage(T.DynamicDrawUsage);
  const tints = new T.BufferAttribute(new Float32Array(4096*3),3).setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('position',positions);
  geometry.setAttribute('color',tints);
  const mesh = new T.Mesh(geometry,new T.MeshStandardMaterial({
    vertexColors:true,flatShading:true,metalness,roughness:metalness ? 0.42 : 0.85,side:T.DoubleSide
  }));
  mesh.frustumCulled = false;
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  let index = 0;
  function face(hex,a,b,c,d) {
    const col = hex.isColor ? hex : color(hex);
    for (const p of d ? [a,b,c,a,c,d] : [a,b,c]) {
      positions.setXYZ(index,p.x,p.y,p.z);
      tints.setXYZ(index++,col.r,col.g,col.b);
    }
  }
  face.commit = () => {
    geometry.setDrawRange(0,index);
    positions.needsUpdate = tints.needsUpdate = true;
    index=0;
  };
  return face;
}

function square(x,y,z,r,depth=r) {
  return [V(x-r,y,z+depth),V(x+r,y,z+depth),V(x+r,y,z-depth),V(x-r,y,z-depth)];
}

function buildTier(face,base,top) {
  for(let i=0;i<4;i++) {
    const j=(i+1)%4;
    const a=base[i], b=base[j], c=top[j], d=top[i];
    const crease=a.clone().lerp(b,0.5);
    // A raised ridge catches a narrow highlight along each paper crease.
    crease.addScaledVector(V(crease.x,0,crease.z).normalize(),0.023);
    const fold=d.clone().lerp(c,0.5);
    fold.y+=0.004;
    face('#c5263b',a,crease,d);
    face('#db3040',d,crease,fold);
    face('#ed4550',fold,crease,c);
    face('#951529',crease,b,c);
    face('#490916',crease,crease.clone().lerp(a,0.012),d);
    face('#710e21',crease,crease.clone().lerp(b,0.01),c);
    face('#ff9194',a,b,b.clone().lerp(c,0.016),a.clone().lerp(d,0.016));
  }
  face('#e53743',...top);
}

const tipHeight = 1.02;
const baseRadius = 2;
const radiusAt = (y,summit) => baseRadius*(1-y/(summit+tipHeight));

// After the last foot lands, replace the solid treads with connected strips.
// Both sides of a crease use the same ring. The outer lips dip and the inner
// edges lift, until every vertex is on the plane from the base to the tip.
function foldSteps(face,t,levels) {
  const summit = levels[3];
  const seal = ease(t,3.35,4.39);
  const rings = [square(0,0,0,baseRadius)];
  const heights = [0,0.32,0.59,0.91,1.18,summit];
  for (let k=1;k<=5;k++) {
    const tier = Math.floor(k/2);
    const lip = k%2;
    const startY = levels[tier+lip];
    const startR = baseRadius-tier*0.52-lip*0.115;
    const delay = (5-k)*0.04;
    const p = ease(t,3.35+delay,4.23+delay);
    const y = mix(startY,heights[k],p);
    const r = mix(startR,radiusAt(heights[k],summit),p);
    rings.push(square(0,y,0,r));
  }

  // The little triangular highlights on the steps merge into one long
  // valley crease per side as the horizontal edges flatten out.
  const blend = (initial,final) => color(initial).clone().lerp(color(final),seal);
  const pleat = (a,b,k) => {
    const end = heights[k]/summit * radiusAt(summit,summit)/radiusAt(heights[k],summit);
    const fraction = mix(k%2 ? 1 : 0,end,seal);
    const left = a.clone().lerp(b,(1-fraction)/2);
    const right = b.clone().lerp(a,(1-fraction)/2);
    const mid = a.clone().lerp(b,0.5);
    const out = V(mid.x,0,mid.z).normalize();
    if(k%2) mid.y+=0.004*(1-seal);
    else mid.addScaledVector(out,0.023*(1-seal));
    if(k%2===0) {
      left.addScaledVector(out,0.023*(1-seal));
      right.addScaledVector(out,0.023*(1-seal));
    }
    return [a,left,mid,right,b];
  };
  for(let i=0;i<4;i++) {
    const j=(i+1)%4;
    const rows=rings.map((ring,k)=>pleat(ring[i],ring[j],k));
    for(let k=0;k<5;k++) {
      const lower=rows[k],upper=rows[k+1];
      const original=k%2 ? ['#e53743','#e53743','#e53743','#e53743']
        : ['#c5263b','#db3040','#ed4550','#951529'];
      const crimson=['#c5263b','#d82b39','#d82b39','#a4182a'];
      for(let n=0;n<4;n++) {
        face(blend(original[n],crimson[n]),lower[n],lower[n+1],upper[n+1],upper[n]);
      }
      // Fine edges give the paper a visible inward fold, without a
      // horizontal band or a second shell over the finished pyramid.
      for (const n of [1,3]) {
        const a=lower[n], b=upper[n];
        const offset=a.clone().lerp(b,0.5);
        const outward=V(offset.x,0,offset.z);
        if (i%2) outward.z=0;
        else outward.x=0;
        outward.normalize().multiplyScalar(0.002);
        const delta=lower[4].clone().sub(lower[0]).normalize().multiplyScalar((n===1?-1:1)*0.012);
        const u=a.clone().add(outward),v=b.clone().add(outward);
        face(blend(k%2?'#e53743':'#741226','#660d20'),u,v,v.clone().add(delta),u.clone().add(delta));
      }
    }
  }
  face('#951529',...rings[5]);
}

// Two equal rigid segments. Project the bend direction onto the joint plane.
function joint(a,b,length,pole) {
  const axis=b.clone().sub(a);
  const half=axis.length()/2;
  axis.normalize();
  const bend=pole.addScaledVector(axis,-pole.dot(axis)).normalize();
  return a.clone().lerp(b,0.5).addScaledVector(bend,Math.sqrt(Math.max(0,length*length-half*half)));
}
function limb(face,a,b,r,s) {
  const axis=b.clone().sub(a).normalize();
  const side=V(0,0,1).cross(axis).normalize();
  const normal=axis.clone().cross(side);
  function ring(p,w) {
    return [side,normal,side.clone().negate(),normal.clone().negate()].map(v=>p.clone().addScaledVector(v,w));
  }
  const start=ring(a,r), end=ring(b,s);
  for(let i=0;i<4;i++) {
    const j=(i+1)%4;
    face(i%2?'#709bff':'#accbff',start[i],start[j],end[j],end[i]);
  }
  face('#315bd4',...end);
  face('#d4e3ff',...start);
}

function climber(face,t,levels) {
  const stand=ease(t,0,0.62);
  const gather=ease(t,3.23,3.86);
  const seal=ease(t,3.58,4.39);
  const summit=levels[3];
  const crown=V(0,summit+tipHeight,0);
  const feet=[V(-2.19,0,0.11),V(-2.35,0,-0.11)];
  let x=-2.22, swing=0;
  // Each foot remains attached to its landing until that same leg swings again.
  const targets=[-1.755,-1.235,-0.715,-0.16,0.035];
  const starts=[0.43,1.06,1.70,2.34,2.88];
  targets.forEach((target,i)=>{
    const k=i%2, start=starts[i];
    const p=ease(t,start,start+(i===4?0.47:0.61));
    const from=feet[k], landing=levels[Math.min(3,i+1)];
    const lift=ease(p,0,0.45), plant=ease(p,0.68,1);
    from.x=mix(from.x,target,ease(p,0.31,0.94));
    from.y=mix(from.y,landing+0.145,lift)-0.145*plant;
    swing+=(k?-1:1)*Math.sin(Math.PI*p);
    x+=[0.34,0.53,0.52,0.50,0.33][i]*ease(t,start+0.09,start+0.77);
  });
  const ankles=feet.map(f=>f.clone().add(V(0,0.065,0)));
  // Limit hip elevation by the reach of the trailing leg.
  const reach=Math.min(...ankles.map(f=>f.y+Math.sqrt(Math.max(0,0.96**2-(x-f.x)**2))));
  const hipY=mix(0.19,Math.min(reach-0.018,Math.min(...feet.map(f=>f.y))+0.94),stand);
  const hip=V(x,mix(hipY,summit+0.07,gather),0);
  const lean=0.09+0.07*Math.abs(swing)+0.31*(1-stand);
  const neck=hip.clone().add(V(lean,mix(0.05,0.61,stand),0));
  neck.lerp(V(0,summit+0.46,0),gather);
  const turn=ease(t,2.62,3.45)*Math.PI/2;
  const axis=V(Math.sin(turn),0,-Math.cos(turn));
  const forward=V(Math.cos(turn),0,Math.sin(turn));
  const tuck=ease(t,3.18,4.06);
  for (let k=0;k<2;k++) {
    const side=k?1:-1;
    const leg=hip.clone().addScaledVector(axis,side*0.09);
    const knee=joint(leg,ankles[k],0.48,forward.clone());
    const toe=feet[k].clone().addScaledVector(forward,0.158);
    toe.y+=0.024;
    const hidden=V(0,summit+0.09,0);
    [knee,ankles[k],toe,leg].forEach(p=>p.lerp(hidden,tuck));
    if(tuck<1) {
      limb(face,leg,knee,0.141,0.076);
      limb(face,knee,ankles[k],0.09,0.046);
      limb(face,ankles[k],toe,0.065,0.023);
    }
    const shoulder=neck.clone().addScaledVector(axis,side*0.17);
    shoulder.y-=0.05;
    const hand=shoulder.clone().addScaledVector(forward,0.06-side*swing*0.47);
    hand.y-=0.61-0.20*Math.abs(swing);
    hand.y=Math.max(hand.y,0.055);
    hand.addScaledVector(axis,side*(0.06+0.5*gather));
    const elbow=joint(shoulder,hand,0.355,forward.clone().negate());
    if(seal<1) {
      shoulder.lerp(crown,seal);
      elbow.lerp(V(side*0.24,summit+0.29,0),seal);
      hand.lerp(V(side*0.51,summit+0.05,0),seal);
      limb(face,shoulder,elbow,0.092*(1-seal),0.067*(1-seal));
      limb(face,elbow,hand,0.075*(1-seal),0.038*(1-seal));
    }
  }

  // The four jacket panels become the actual four faces of the red apex.
  const hem=square(hip.x,hip.y-0.04,0,0.135,0.17);
  const collar=square(neck.x,neck.y,0,0.098,0.171);
  const rim=square(0,summit,0,radiusAt(summit,summit));
  hem.forEach((p,i)=>p.lerp(rim[i],ease(t,3.44,4.27)));
  collar.forEach(p=>p.lerp(crown,seal));
  for(let i=0;i<4;i++) {
    const j=(i+1)%4;
    const a=hem[i],b=hem[j],c=collar[j],d=collar[i];
    const mid=a.clone().lerp(b,0.51);
    face(color('#86adff').clone().lerp(color('#e32d3c'),seal),a,mid,d);
    face(color('#b7d2ff').clone().lerp(color('#f0444c'),seal),mid,b,c,d);
    const inset=a.clone().lerp(b,0.018);
    inset.y+=0.004;
    face(color('#315bd4').clone().lerp(color('#ad1429'),seal),a,inset,d);
  }
  face(color('#527ce8').clone().lerp(color('#ff6163'),seal),...collar);
  face(color('#2045bd').clone().lerp(color('#c5263b'),seal),...hem);
  if(seal<1) {
    const center=neck.clone().addScaledVector(forward,0.075);
    center.y+=0.187;
    const corners=square(center.x,center.y,center.z,0.131);
    const peak=center.clone().add(V(0.025,0.188,0));
    const chin=neck.clone().addScaledVector(forward,0.048);
    [peak,chin,...corners].forEach(p=>p.lerp(crown,seal));
    corners.forEach((p,i)=>{
      const next=corners[(i+1)%4];
      face('#accbff',p,next,peak);
      face('#729aff',next,p,chin);
    });
  }
}

export function createFoldScene(canvas) {
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  const scene=new T.Scene();
  const camera=new T.OrthographicCamera(-4,4,3,-3,0.1,70);
  const pyramid=new T.Group();
  scene.add(pyramid);
  const paper=stock(pyramid,0);
  const gold=stock(pyramid,0.27);
  const key=new T.DirectionalLight(0xedf4ff,2.48);
  key.position.set(-4,7,3);
  key.castShadow=true;
  Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:0.1,far:22});
  key.shadow.mapSize.set(1024,1024);
  key.shadow.bias=-0.0003;
  key.shadow.normalBias=0.009;
  key.shadow.radius=3;
  scene.add(key,new T.HemisphereLight(0xf4f7ff,0x819bd6,1.48));
  const rim=new T.DirectionalLight(0xb7d2ff,1.6);
  rim.position.set(2,3,-5);
  scene.add(rim);
  const floor=new T.Mesh(new T.PlaneGeometry(50,50),new T.ShadowMaterial({opacity:0.23,color:0x0b193c}));
  floor.rotation.x=-Math.PI/2;
  floor.position.y=-0.006;
  floor.receiveShadow=true;
  scene.add(floor);
  const contact=new T.Mesh(new T.PlaneGeometry(5.7,5.7),new T.ShaderMaterial({
    transparent:true, depthWrite:false,
    vertexShader: 'varying vec2 st; void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 st; void main(){vec2 d=abs(st-.5)*2.;float edge=max(d.x,d.y);gl_FragColor=vec4(.035,.07,.20,.44*(1.-smoothstep(.66,.79,edge)));}'
  }));
  contact.rotation.x=-Math.PI/2;
  contact.position.y=-0.002;
  pyramid.add(contact);
  const lettering=makeWordmark(scene);
  let oldW,oldH;
  function draw(w,h,t) {
    if(w!==oldW || h!==oldH) {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.75));
      renderer.setSize(w,h,false);
      oldW=w;oldH=h;
    }
    const portrait=w/h<0.97;
    const pan=ease(t,4.08,5.48);
    const span=Math.max(mix(6.45,portrait?6.55:11.1,pan),w/h*mix(4.94,portrait?5.6:4.65,pan));
    camera.left=-span/2;camera.right=span/2;
    camera.top=span*h/w/2;camera.bottom=-camera.top;
    const aim=mix(1.49,portrait?0.81:0.84,pan);
    camera.position.set(0,aim+mix(5.3,portrait?5.6:3.65,pan),17);
    camera.lookAt(0,aim,0);
    camera.updateProjectionMatrix();
    pyramid.rotation.y=mix(0.22,0.72,ease(t,1.5,4.49));
    pyramid.scale.setScalar(mix(1,portrait?0.72:0.66,pan));
    pyramid.position.set(portrait?0:-3.04*pan,0,portrait?-4.25*pan:0);
    const levels=[0];
    const folding=t>=3.35;
    for(let i=0;i<3;i++) {
      const start=0.41+i*0.63;
      const angle=ease(t,start,start+0.53)*Math.PI/2;
      const half=2-i*0.52;
      const y=levels[i]+0.018+0.482*Math.sin(angle);
      levels.push(y);
      const spread=0.24*Math.sin(angle*2);
      if(folding) continue;
      const base=square(0,levels[i],0,half,half+spread);
      const top=square(0,y,0,half-0.115);
      buildTier(paper,base,top);
    }
    if(folding) foldSteps(paper,t,levels);
    climber(gold,t,levels);
    paper.commit();gold.commit();
    lettering(t,portrait,pan);
    renderer.render(scene,camera);
  }
  return {draw, dispose() {
    const resources=new Set();
    scene.traverse(o=>{
      if(o.geometry) resources.add(o.geometry);
      if(o.material) {
        resources.add(o.material);
        if(o.material.map) resources.add(o.material.map);
      }
    });
    resources.forEach(r=>r.dispose());
    key.shadow.dispose();
    renderer.dispose();
  }};
}
