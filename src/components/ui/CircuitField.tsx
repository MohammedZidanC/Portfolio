'use client';
import { useEffect, useRef } from 'react';

const wrap = (n: number, length: number) => ((n % length) + length) % length;
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const tau = Math.PI * 2;

// A single transparent optical layer, shared by every section. Routes stay
// razor-tight along the outer margins while preserving the full lane count.
function startField(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  let w = 0, h = 0, gutter = 0, bankWidth = 0, lanes = 0;
  let scroll = window.scrollY, travel = scroll, clock = 0;
  let mx = -500, my = -500, px = mx, py = my, inside = false;
  let last = 0, frame = 0, timer = 0;
  const flecks = Array.from({ length: 124 }, (_, i) => ({
    x: (i * .61803399) % 1, y: (i * .377438 + .2) % 1,
    depth: .12 + (i * .754877 % 1) * .88, phase: i * 4.97,
  }));

  function resize() {
    w = document.documentElement.clientWidth;
    h = window.innerHeight;
    const ratio = Math.min(devicePixelRatio, 1.75, Math.sqrt(2100000 / (w*h)));
    canvas.width = Math.round(w*ratio);
    canvas.height = Math.round(h*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    // Keep the exact original lane count calculation, then compress the physical
    // footprint so the traces read like precision micro-lithography along the edges.
    gutter = Math.min(134, w <= 740 ? w*.049 : w < 1024 ? w*.04 : Math.max(50,(w-1328)/2));
    lanes = Math.min(7,Math.max(2,Math.floor(gutter/11)));
    bankWidth = Math.min(54, Math.max(20, gutter * 0.41));
    request();
  }

  function glow(x:number,y:number,size:number,alpha:number) {
    const falloff = ctx.createRadialGradient(x,y,0,x,y,size);
    falloff.addColorStop(0,'#fff3d4');
    falloff.addColorStop(.18,'#ffbd6899');
    falloff.addColorStop(1,'#ed842000');
    ctx.fillStyle = falloff;
    ctx.globalAlpha = alpha;
    ctx.fillRect(x-size,y-size,2*size,2*size);
  }

  function bank(right: boolean) {
    ctx.save();
    if (right) { ctx.translate(w,0); ctx.scale(-1,1); }
    const pointer = right ? w-px : px;
    const pitch = Math.min(3.8, (bankWidth * 0.56) / lanes);
    const bend = bankWidth * 0.25;
    const period = 445;
    const offset = wrap(travel*.36 + (right ? 170 : 0),period);
    for (let y=-offset; y<h; y+=period) {
      for (let i=0; i<lanes; i++) {
        const x = bankWidth * 0.14 + pitch*i;
        const top = y + i*pitch*.9;
        const start = top + 55 - i*pitch*1.7;
        const end = top + 270 + i*pitch*.08;
        const bottom = top + 386 - (i%3)*24;
        const lit = inside ? clamp(1-Math.hypot(pointer-x,my-(y+210))/280) : 0;
        const path = new Path2D();
        path.moveTo(x,top);
        path.lineTo(x,start);
        path.lineTo(x+bend,start+bend);
        path.lineTo(x+bend,end);
        path.lineTo(x,end+bend);
        path.lineTo(x,bottom);
        ctx.lineWidth = i%3 === 0 ? 0.68 : 0.45;
        ctx.strokeStyle = i%3 === 1 ? '#bfcde0' : '#e9ae6b';
        ctx.globalAlpha = (i%3 === 0 ? .22 : .115) + .22*lit;
        ctx.stroke(path);
        ctx.beginPath();
        ctx.arc(x,top,1.05,0,tau);
        ctx.moveTo(x+1.45,bottom);
        ctx.arc(x,bottom,1.45,0,tau);
        ctx.stroke();

        // A crisp micro-pulse follows the bends exactly, even when scrolling backwards.
        const direction = (i + Number(right))%2 ? 1 : -1;
        const pos = wrap(clock*(46+i*6) + travel*.62 + i*161 + (right ? 103 : 0),620);
        const head = direction === 1 ? top+pos : bottom-pos;
        const fade = clamp(Math.min(head-top,bottom-head)/29);
        if (fade>0) {
          const tail = head - direction*(34+Math.min(38,Math.abs(scroll-travel)*.24));
          const light = ctx.createLinearGradient(0,tail,0,head);
          light.addColorStop(0,'#d98a3800');
          light.addColorStop(.92,'#ed9f4a');
          light.addColorStop(1,'#fff2cf');
          ctx.save();
          ctx.beginPath();
          ctx.rect(0,Math.min(tail,head),bankWidth+10,Math.abs(tail-head));
          ctx.clip();
          ctx.strokeStyle = light;
          ctx.globalAlpha = fade*(.76+.24*lit);
          ctx.lineWidth = 0.92;
          ctx.stroke(path);
          ctx.restore();
          glow(x + Math.max(0,Math.min(bend,head-start,end+bend-head)),head,4.4,fade*.82);
        }
      }
    }
    ctx.restore();
  }

  function dust() {
    const count = Math.min(flecks.length, Math.ceil(w*h/9400));
    for (let i=0; i<count; i++) {
      const {x,y,depth,phase} = flecks[i];
      const angle = clock*(.2+depth*.29) + phase + travel*.0015;
      let u = x*w + Math.sin(angle)*17;
      let v = wrap(y*(h+80) - travel*(.08+depth*.45) - clock*depth*9,h+80)-40;
      const dx = px-u, dy = py-v;
      const force = inside ? clamp(1 - Math.hypot(dx,dy)/215)**2 : 0;
      u += (dx*.66-dy*.46)*force;
      v += (dy*.66+dx*.46)*force;
      const edge = clamp((Math.abs(x-.5)-.23)*4);
      const alpha = (.075+edge*.3+force*.66)*(.6+.4*Math.cos(angle*2));
      if (alpha < .035) continue;
      const size = .55 + depth*1.1 + force*2.0;
      if (depth>.8 && alpha>.32) glow(u,v,size*2.8,.32*alpha);
      ctx.globalAlpha = Math.min(1,alpha);
      ctx.fillStyle = i%4 ? '#ffd59f' : '#d3e2ff';
      ctx.fillRect(u,v,size,size + Math.min(6,Math.abs(scroll-travel)*.02)*depth);
    }
  }

  function request() {
    clearTimeout(timer);
    if (!frame && !document.hidden) frame=requestAnimationFrame(paint);
  }

  function paint(now:number) {
    frame = 0;
    const dt = Math.min(.065,(now-last)/1000);
    last=now;
    clock+=dt;
    travel += (scroll-travel)*(1-Math.exp(-dt*8));
    px += (mx-px)*(1-Math.exp(-dt*16));
    py += (my-py)*(1-Math.exp(-dt*16));
    ctx.clearRect(0,0,w,h);
    bank(false);
    bank(true);
    dust();
    if (Math.abs(travel-scroll)>.5 || Math.abs(px-mx)+Math.abs(py-my)>1) request();
    else timer = window.setTimeout(request, 33);
  }

  function move(e:PointerEvent) {
    if (e.pointerType === 'touch') return;
    mx=e.clientX; my=e.clientY;
    if (!inside) { px=mx; py=my; }
    inside=true;
    request();
  }
  function leave() { inside=false; request(); }
  function update() { scroll=window.scrollY; request(); }
  const events = new AbortController();
  const options = {passive:true, signal:events.signal};
  window.addEventListener('pointermove',move,options);
  window.addEventListener('scroll',update,options);
  window.addEventListener('resize',resize,options);
  window.addEventListener('blur',leave,options);
  document.documentElement.addEventListener('pointerleave',leave,options);
  document.addEventListener('visibilitychange',request,options);
  resize();
  return () => {
    events.abort();
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    ctx.clearRect(0,0,w,h);
  };
}

export default function CircuitField() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let dispose: (() => void) | undefined;
    const sync = () => {
      dispose?.();
      dispose = motion.matches ? undefined : startField(canvas, ctx);
    };
    sync();
    motion.addEventListener('change',sync);
    return () => {
      motion.removeEventListener('change',sync);
      dispose?.();
    };
  },[]);
  return <canvas ref={ref} className="circuit-field" aria-hidden="true" />;
}
