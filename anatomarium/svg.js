import {eyeLineWidth} from './anatomy.js';
const fmt = n => Number(n.toFixed(3));
function fifths(g,y){
 const step=eyeLineWidth(g)/5;
 const x=i=>fmt(50+(i-2.5)*step);
 const ticks=Array.from({length:6},(_,i)=>'M'+x(i)+' -4 V4').join(' ');
 return `<g class="fifths" transform="translate(0 ${fmt(y)})" fill="none" stroke="#255d56" opacity=".8">
   <path d="${ticks}" stroke-width=".34" stroke-dasharray=".8 .65"/>
   <path d="M${x(1)} 4 H${x(2)} M${x(3)} 4 H${x(4)}" stroke-width=".55"/>
 </g>`;
}
export function headPath(g){
  const w=g.width*50,j=g.jaw*w,c=g.chin*w;
  if(g.silhouette==='refined-v2') {
    // Smoothly mirrored cranial dome, temple narrowing, cheek fullness,
    // mandibular angle and convex chin. No permanent facial features.
    const left = [
      ['C', [50-w*.57,0], [50-w*.96,12], [50-w,28]],
      ['C', [50-w*1.025,36], [50-w*.96,43], [50-w*.94,47]],
      ['C', [50-w*.93,51], [50-w*.96,55], [50-w*.93,60]],
      ['C', [50-w*.89,68], [50-j*1.13,77], [50-j,81]],
      ['C', [50-j*.86,86.5], [50-c*1.52,93], [50-c,96.8]],
      ['C', [50-c*.66,99.2], [50-c*.34,100], [50,100]]
    ];
    // Reverse each cubic and reflect it across x=50 for perfectly mirrored continuity.
    const point = p => p.map(fmt).join(' ');
    const right = left.map((seg,i)=>['C',[100-seg[2][0],seg[2][1]],[100-seg[1][0],seg[1][1]],[100-(i?left[i-1][3][0]:50),i?left[i-1][3][1]:0]]).reverse();
    return 'M50 0 '+[...left,...right].map(seg=>seg[0]+' '+seg.slice(1).map(point).join(' ')).join(' ')+' Z';
  }
  return `M50 0 C${50-w*.76} 0 ${50-w} 17 ${50-w} 38 C${50-w} 59 ${50-j*1.12} 76 ${50-j} 82 Q${50-c*1.4} 96 ${50-c} 98 Q50 102 ${50+c} 98 Q${50+c*1.4} 96 ${50+j} 82 C${50+j*1.12} 76 ${50+w} 59 ${50+w} 38 C${50+w} 17 ${50+w*.76} 0 50 0 Z`;
}
export function earMarkup(g,id) {
 const w=g.width*50;
 if(g.silhouette!=='refined-v2') return `<path d="M${50-w+1} 42 C${50-w-12} 33 ${50-w-8} 66 ${50-w+5} 65 M${50+w-1} 42 C${50+w+12} 33 ${50+w+8} 66 ${50+w-5} 65" fill="#c69a83" stroke="#9e7563" stroke-width=".5"/>`;
 const x=50-w*.93;
 const ear=`<path d="M${x+1} 49 C${x-4} 44 ${x-8.6} 46 ${x-8.2} 53 C${x-7.9} 57 ${x-6.1} 65.5 ${x-3.1} 70.5 C${x-.6} 75 ${x+3.1} 73.1 ${x+4.8} 69.2 L${x+5.9} 55 Z" fill="url(#${id}-ear)" stroke="#a27e6d" stroke-width=".45"/><path d="M${x-.9} 50.5 C${x-4.9} 47.5 ${x-6.2} 51.2 ${x-5.3} 56.9 C${x-4.4} 62.4 ${x-2} 67.2 ${x+.4} 68.7 M${x-2.6} 59.4 Q${x+.8} 56.3 ${x+2} 61.2" fill="none" stroke="#a17b6a" stroke-width=".65" stroke-linecap="round" opacity=".8"/>`;
 return `<g>${ear}</g><g transform="translate(100 0) scale(-1 1)">${ear}</g>`;
}
function feature(k,f){
 const c=f.curve;
 const content = {
 brow: '',
 brows:`<path d="M-31 1 Q-21 ${-8-c} -9 -1 M9 -1 Q21 ${-8-c} 31 1" stroke="#573d36" stroke-width="2.3" stroke-linecap="round" fill="none"/>`,
 eyes:`<g stroke="#594641" stroke-width=".8"><path d="M-31 0 Q-21 ${-6-c/2} -11 0 Q-21 5 -31 0 M11 0 Q21 ${-6-c/2} 31 0 Q21 5 11 0" fill="#f2e7dc"/><circle cx="-21" r="2.6" fill="#6c8279"/><circle cx="21" r="2.6" fill="#6c8279"/><circle cx="-21" r="1.2"/><circle cx="21" r="1.2"/></g>`,
 nose:`<path d="M-3 -18 Q-3 -7 -7 -2 Q-6 2 -3 1 Q0 4 3 1 Q6 2 7 -2" stroke="#987166" stroke-width=".8" fill="none" stroke-linecap="round"/>`,
 mouth:`<path d="M-11 0 Q-4 ${-3-c/2} 0 -2 Q4 ${-3-c/2} 11 0 Q0 7 -11 0Z" fill="#aa756e" stroke="#905a55" stroke-width=".4"/><path d="M-11 0 Q0 ${2-c/2} 11 0" fill="none" stroke="#724846" stroke-width=".7"/>`
 }[k];
 return `<g data-feature="${k}" transform="translate(${fmt(f.x)} ${fmt(f.y)}) rotate(${f.rotation}) scale(${f.scale/100})">${content}</g>`;
}
export function renderHead(svg,{geometry,features,reference,guide,mode,showGuides,axis,isReference,selected}){
 const id=svg.id, g=geometry, w=g.width*50, p=headPath(g);
 const range=reference.guides[guide][mode];
 const gr=showGuides ? Object.entries(reference.guides).map(([k,v])=>{
  const [a,b]=v[mode];const active=k===guide;const color=active?'#367b65':'#668ca1';
  return `<g class="guide"><rect x="3" y="${a}" width="94" height="${b-a}" fill="${color}" opacity="${active?.15:.045}"/><path d="M3 ${a} H97 M3 ${b} H97" stroke="${color}" stroke-width="${active?.42:.25}" stroke-dasharray="1.4 1.1" opacity=".8"/><text x="98" y="${(a+b)/2+1}" fill="${color}" font-size="2.6" text-anchor="end">${k==='brows'?'BROW':k==='eyes'?'EYE':k==='nose'?'NOSE':'LIP'}</text></g>`;
 }).join(''):'';
 svg.innerHTML=`<defs><linearGradient id="${id}-clay" x2="1" y2=".9" gradientUnits="objectBoundingBox"><stop stop-color="#f2d9c5"/><stop offset=".52" stop-color="#d7b29b"/><stop offset="1" stop-color="#b88773"/></linearGradient><radialGradient id="${id}-light" cx=".35" cy=".2" r=".8"><stop stop-color="#fff5df" stop-opacity=".55"/><stop offset="1" stop-color="#fff5df" stop-opacity="0"/></radialGradient><linearGradient id="${id}-ear" x1="0" x2="1" y1="0" y2=".6"><stop stop-color="#b98c77"/><stop offset=".65" stop-color="#d8ae96"/><stop offset="1" stop-color="#b78872"/></linearGradient><pattern id="${id}-grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="#8f9b9b" stroke-width=".15" opacity=".23"/></pattern></defs>
 <rect x="-7" y="-7" width="114" height="114" fill="url(#${id}-grid)"/>
 <g transform="translate(0 ${(1-g.height)*50}) scale(1 ${g.height})">
 ${earMarkup(g,id)}
 <path d="${p}" fill="url(#${id}-clay)" stroke="#a7816e" stroke-width=".45"/><path d="${p}" fill="url(#${id}-light)"/>
 ${gr}${showGuides&&["eyes","brows"].includes(guide)?fifths(g,reference.guides.eyes.default):""}${axis?'<path d="M50 -3 V104" stroke="#b37c68" stroke-width=".35" stroke-dasharray="2 1.5" opacity=".8"/>':''}
 ${Object.entries(features).filter(([k,f])=>f.visible).map(([k,f])=>feature(k,f)).join('')}
 </g>`;
}
