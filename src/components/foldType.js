import * as T from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';

// Original serif outlines, drawn on a 100-unit baseline with open counters.
const shapes = [
  'M2 100V97Q15 96 15 88V14Q15 5 2 5V2H43C91 2 90 58 42 58H31V88Q31 96 46 97V100Z M31 8V52H39C67 52 68 8 40 8Z',
  'M0 35H32V38Q21 39 26 49L42 84L56 47Q59 39 49 38V35H72V38Q65 39 61 49L35 115C28 134 13 139 6 129C2 122 10 115 18 121Q27 128 33 108L35 102L9 46Q6 39 0 38Z',
  'M1 100V97Q10 96 10 90V51Q10 45 1 46V43L23 34V48C35 28 53 31 51 44C50 52 42 53 37 48Q31 42 24 56V89Q24 96 37 97V100Z',
  'M42 92C17 115 -5 95 7 76Q12 68 42 58V50C42 32 21 37 22 48C25 64 5 60 9 48C14 30 55 26 55 50V87Q55 98 64 90L66 93Q51 110 42 92Z M42 64C5 74 19 106 42 86Z',
  'M1 100V97Q10 96 10 89V51Q10 44 1 46V43L23 34V44C39 29 53 31 59 45C78 26 98 30 98 55V89Q98 96 107 97V100H76V97Q85 96 85 89V57C85 39 72 38 60 50V89Q60 96 69 97V100H38V97Q47 96 47 89V57C47 39 34 38 23 50V89Q23 96 32 97V100Z',
  'M1 100V97Q11 96 11 89V51Q11 44 2 46V43L24 34V89Q24 96 34 97V100Z M9 12C9 1 26 1 26 12C26 23 9 23 9 12Z',
  'M51 93C26 116 -3 90 6 58Q16 24 50 37V14Q50 8 40 9V6L64 -2V85Q64 93 73 90V94L51 102Z M50 50C39 27 16 40 19 69Q23 103 50 87Z'
];
const widths=[83,73,56,70,111,40,74];
const ease=T.MathUtils.smoothstep;

export function makeWordmark(scene) {
  const root=new T.Group();
  scene.add(root);
  const loader=new SVGLoader();
  const ink=new T.MeshStandardMaterial({color:0xb51636,roughness:0.46,metalness:0.12});
  const letters=shapes.map((d,i)=>{
    const svg=loader.parse('<svg xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="'+d+'"/></svg>');
    const geo=new T.ExtrudeGeometry(SVGLoader.createShapes(svg.paths[0]),{
      depth:3.2,bevelThickness:0.24,bevelSize:0.22,bevelSegments:3,curveSegments:16
    });
    geo.translate(0,-100,0);
    geo.scale(0.0108,-0.0113,-0.0113);
    geo.translate(0,0.43,0);
    const mesh=new T.Mesh(geo,ink);
    mesh.castShadow=true;
    mesh.position.x=widths.slice(0,i).reduce((a,b)=>a+b,0)*0.0108;
    root.add(mesh);
    return mesh;
  });

  const label=document.createElement('canvas');
  label.width=1600;label.height=128;
  const ctx=label.getContext('2d');
  ctx.fillStyle='#c5263b';
  ctx.font='500 82px Arial, sans-serif';
  ctx.textAlign='center';
  Array.from('INNOVATIONS').forEach((ch,i)=>ctx.fillText(ch,61+147*i,104));
  const texture=new T.CanvasTexture(label);
  texture.colorSpace=T.SRGBColorSpace;
  const sub=new T.Mesh(new T.PlaneGeometry(3.95,0.30).translate(0,0.149,0),
    new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}));
  sub.position.set(3.45,0.065,0.36);
  root.add(sub);


  const edge=new T.MeshStandardMaterial({color:0x2045bd});
  const sheet=new T.MeshStandardMaterial({color:0xedf1f9});
  const panels=Array.from({length:12},()=>{
    const panel=new T.Mesh(new T.BoxGeometry(0.506,0.042,1.85).translate(0.253,0,0),edge);
    const surface=new T.Mesh(new T.BoxGeometry(0.508,0.009,1.77).translate(0.253,0.023,0),sheet);
    panel.add(surface);
    surface.receiveShadow=panel.castShadow=true;
    root.add(panel);
    return panel;
  });
  return (time,portrait,pan)=>{
    root.visible=time>4.44;
    if(!root.visible)return;
    root.scale.setScalar(portrait?0.91:1);
    root.position.set(portrait?-2.55:T.MathUtils.lerp(2.14,-1.08,pan),0.024,portrait?4.05:0.51);
    let x=-0.23, y=0;
    panels.forEach((panel,i)=>{
      const p=ease(time,4.44+i*0.114,4.72+i*0.114);
      panel.visible=p>0;
      const angle=(1-p)*Math.PI*0.49;
      panel.rotation.z=angle;
      panel.position.set(x,y,0);
      panel.scale.x=Math.min(1,p*2.5);
      x+=0.505*Math.cos(angle)*panel.scale.x;
      y+=0.505*Math.sin(angle)*panel.scale.x;
    });
    letters.forEach((letter,i)=>{
      const start=4.85+i*0.28;
      const p=T.MathUtils.smootherstep(time,start,start+0.44);
      letter.visible=p>0;
      letter.rotation.x=-(1-p)*Math.PI/2;
      letter.position.y=0.054;
      letter.position.z=0.55;
    });
    const p=T.MathUtils.smootherstep(time,6.80,7.25);
    sub.visible=p>0;
    sub.rotation.x=-(1-p)*1.55;
    sub.material.opacity=p;
  };
}
