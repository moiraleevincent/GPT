const fmt = n => Number(n.toFixed(3));
export function headPath(g){
  const w=g.width*50,j=g.jaw*w,c=g.chin*w;
  return `M50 0 C${50-w*.76} 0 ${50-w} 17 ${50-w} 38 C${50-w} 59 ${50-j*1.12} 76 ${50-j} 82 Q${50-c*1.4} 96 ${50-c} 98 Q50 102 ${50+c} 98 Q${50+c*1.4} 96 ${50+j} 82 C${50+j*1.12} 76 ${50+w} 59 ${50+w} 38 C${50+w} 17 ${50+w*.76} 0 50 0 Z`;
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
 svg.innerHTML=`<defs><linearGradient id="${id}-clay" x2="1" y2=".9" gradientUnits="objectBoundingBox"><stop stop-color="#f2d9c5"/><stop offset=".52" stop-color="#d7b29b"/><stop offset="1" stop-color="#b88773"/></linearGradient><radialGradient id="${id}-light" cx=".35" cy=".2" r=".8"><stop stop-color="#fff5df" stop-opacity=".55"/><stop offset="1" stop-color="#fff5df" stop-opacity="0"/></radialGradient><pattern id="${id}-grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="#8f9b9b" stroke-width=".15" opacity=".23"/></pattern></defs>
 <rect x="-7" y="-7" width="114" height="114" fill="url(#${id}-grid)"/>
 <g transform="translate(0 ${(1-g.height)*50}) scale(1 ${g.height})">
 <path d="M${50-w+1} 42 C${50-w-12} 33 ${50-w-8} 66 ${50-w+5} 65 M${50+w-1} 42 C${50+w+12} 33 ${50+w+8} 66 ${50+w-5} 65" fill="#c69a83" stroke="#9e7563" stroke-width=".5"/>
 <path d="${p}" fill="url(#${id}-clay)" stroke="#a7816e" stroke-width=".45"/><path d="${p}" fill="url(#${id}-light)"/>
 ${gr}${axis?'<path d="M50 -3 V104" stroke="#b37c68" stroke-width=".35" stroke-dasharray="2 1.5" opacity=".8"/>':''}
 ${Object.entries(features).filter(([k,f])=>f.visible).map(([k,f])=>feature(k,f)).join('')}
 </g>`;
}
