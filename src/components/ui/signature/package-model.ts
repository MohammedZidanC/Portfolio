import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { emblemParts, type Point } from './emblem';

/** Inset the actual polygon before adding its bevel, preserving the designed outer contour. */
function insetPolygon(points: readonly Point[], distance: number): Point[] {
  const area = points.reduce((sum, p, i) => {
    const q = points[(i + 1) % points.length];
    return sum + p[0] * q[1] - q[0] * p[1];
  }, 0);
  const sign = Math.sign(area);
  const normal = (a: Point, b: Point) => {
    const x = b[0] - a[0], y = b[1] - a[1], length = Math.hypot(x, y);
    return [-y / length * sign, x / length * sign] as const;
  };
  return points.map((p, i) => {
    const a = normal(points[(i + points.length - 1) % points.length], p);
    const b = normal(p, points[(i + 1) % points.length]);
    const factor = distance / Math.max(0.2, 1 + a[0] * b[0] + a[1] * b[1]);
    return [p[0] + (a[0] + b[0]) * factor, p[1] + (a[1] + b[1]) * factor];
  });
}


// Surfaces share one shader. Batching static details keeps the bond wires,
// contact pads and machined grooves down to one draw per moving assembly.
const SILVER = 0, BRASS = 1, CERAMIC = 2, NICKEL = 3, COPPER = 4, GLASS = 5, TRACE = 6;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
export function ramp(start: number, end: number, t: number) {
  const x = clamp((t - start) / (end - start));
  return x * x * (3 - 2 * x);
}

function octagon(r: number): Point[] {
  const c = r * .62;
  return [[-c,r],[c,r],[r,c],[r,-c],[c,-r],[-c,-r],[-r,-c],[-r,c]];
}

class Mill {
  private cuts: T.BufferGeometry[] = [];

  add(source: T.BufferGeometry, face: number, edge = face) {
    const g = source.index ? source.toNonIndexed() : source;
    if (g !== source) source.dispose();
    const metal = new Float32Array(g.attributes.position.count).fill(face);
    for (const group of g.groups) {
      if (group.materialIndex === 1) metal.fill(edge, group.start, group.start + group.count);
    }
    g.clearGroups();
    g.deleteAttribute('uv');
    g.setAttribute('surface', new T.BufferAttribute(metal, 1));
    this.cuts.push(g);
  }

  plate(points: readonly Point[], top: number, depth: number, bevel: number, face: number, edge: number) {
    const shape = new T.Shape(insetPolygon(points, bevel).map(([x,y]) => new T.Vector2(x,y)));
    const g = new T.ExtrudeGeometry(shape, {
      depth: depth - 2 * bevel, bevelSize: bevel, bevelThickness: bevel,
      bevelSegments: 5, curveSegments: 1, steps: 1,
    });
    this.add(g.translate(0, 0, top - depth + bevel), face, edge);
  }

  line(a: Point, b: Point, z: number, width: number, height: number, metal: number) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const box = new T.BoxGeometry(Math.hypot(dx, dy), width, height);
    box.rotateZ(Math.atan2(dy,dx)).translate((a[0]+b[0])/2, (a[1]+b[1])/2, z);
    this.add(box, metal);
  }

  rim(path: readonly Point[], z: number, width: number, metal: number, closed = true) {
    for (let i = 0; i < path.length - (closed ? 0 : 1); i++) {
      this.line(path[i], path[(i+1)%path.length], z, width, .012, metal);
    }
  }

  build(material: T.Material) {
    const geometry = mergeGeometries(this.cuts);
    this.cuts.forEach(g => g.dispose());
    this.cuts.length = 0;
    return new T.Mesh(geometry, material);
  }
}

function carrier(material: T.Material) {
  const base = new Mill();
  base.plate(octagon(4.68), -1.06, .39, .09, CERAMIC, NICKEL);
  base.plate(octagon(4.6), -.96, .105, .023, COPPER, BRASS);
  base.plate(octagon(4.64), -.68, .30, .075, CERAMIC, NICKEL);
  base.plate(octagon(4.5), -.62, .07, .022, GLASS, NICKEL);
  base.plate(octagon(3.94), -.5, .13, .035, CERAMIC, NICKEL);
  base.plate(octagon(3.78), -.47, .035, .012, GLASS, NICKEL);
  for (const r of [4.545, 4.49, 4.025, 3.866, 3.715]) {
    base.rim(octagon(r), r > 4.51 ? -.678 : r > 4 ? -.619 : r > 3.75 ? -.499 : -.468,
      r === 4.025 ? .025 : .011, r === 4.025 ? BRASS : NICKEL);
  }

  // The top and bottom banks fan in to the die. Nested right-angle traces
  // terminate at the gold pads, with actual arched wire bonds across the trench.
  for (let side = 0; side < 2; side++) {
    const s = side === 0 ? 1 : -1;
    for (let i = 0; i < 32; i++) {
      const x = (i - 15.5) * .144;
      const y = (i - 15.5) * .117;
      const lane = 2.15 + .05 * (i % 4);
      const metal = i % 4 === 0 ? COPPER : TRACE;
      base.rim([[x, s*3.52],[x, s*3.18],[y,s*(3.18-Math.abs(x-y))],[y,s*lane]], -.466, .018, metal, false);
      base.line([x, s*3.42],[x, s*3.65], -.45, .084, .038, BRASS);
      base.line([x, s*3.45],[x, s*3.59], -.428, .05, .008, COPPER);
      base.line([x, s*3.0],[x, s*3.08], -.459, .033, .02, NICKEL);
      if (i % 4 !== 3) {
        const wire = new T.CubicBezierCurve3(
          new T.Vector3(x, s*3.57,-.427), new T.Vector3(x,s*3.76,-.22),
          new T.Vector3(x*1.05,s*3.94,-.31), new T.Vector3(x*1.055,s*4.12,-.58));
        base.add(new T.TubeGeometry(wire, 10, .011, 6, false), COPPER);
      }
      base.line([x*1.055,s*4.06],[x*1.055,s*4.22], -.596, .075, .045, BRASS);
    }
    for (let i = 0; i < 24; i++) {
      const y = (i - 11.5) * .165;
      base.line([s*3.54,y],[s*3.68,y],-.451,.075,.035, i%3 ? NICKEL : BRASS);
      base.line([s*3.75,y],[s*4.02,y],-.483,.039,.022,TRACE);
    }
    for (const sign of [-1,1]) {
      const x = 2.96*sign, y = 2.96*s;
      for (const [radius, z, metal] of [[.152,-.47,NICKEL],[.125,-.45,CERAMIC],[.078,-.44,BRASS],[.046,-.43,CERAMIC]]) {
        base.add(new T.CylinderGeometry(radius,radius,.024,metal===CERAMIC? 6:32)
          .rotateX(Math.PI/2).translate(x,y,z),metal);
      }
    }
  }
  return base.build(material);
}

function machineRing(radius: number, material: T.Material, outside: boolean) {
  const mill = new Mill();
  for (const r of [radius, radius+.095, radius+.49, radius+.54]) {
    mill.add(new T.TorusGeometry(r, r===radius ? .035 : .013, 6, 240), r===radius+.095 ? COPPER : NICKEL);
  }
  for (let i=0; i<180; i++) {
    const theta = i * Math.PI / 90;
    const point = (r: number): Point => [Math.cos(theta)*r,Math.sin(theta)*r];
    mill.line(point(radius+.16),point(radius+(i%5 ? .26 : .43)),0,i%5 ? .012 : .035,.019,
      i%15===0 ? BRASS : NICKEL);
  }
  const mesh = mill.build(material);
  mesh.position.z = outside ? -3.3 : -2;
  return mesh;
}

// Fan the package contacts out in banks of four. Adjacent lanes share
// the same 45-degree bend, with staggered plated vias at the ends.
function motherboard(material: T.Material) {
  const board = new Mill();
  const gold = 7, graphite = 8, mask = 9;
  board.add(new T.PlaneGeometry(44,44).translate(0,0,-1.62), mask);
  for (let side=0; side<4; side++) {
    const project = (x:number, y:number): Point => {
      switch (side) {
        case 0: return [x,y];
        case 1: return [-y,x];
        case 2: return [-x,-y];
        default: return [y,-x];
      }
    };
    for (const sign of [-1,1]) {
      for (let i=0; i<16; i++) {
        const bank = Math.floor(i/4), lane = i%4;
        const x = .105 + i*.184;
        const bend = 6.62-bank*.44-lane*.087;
        const spread = .6 + bank*1.37;
        const end = 8.28 + bank*1.07 + ((side*3+i*7)%5)*.47;
        const trace = (i+side)%4 === 0 ? gold : graphite;
        const path = (u:number,v:number) => project(sign*u,v);
        board.line(path(x,4.3),path(x,5.04),-1.515,.103,.16,trace);
        board.rim([path(x,4.95),path(x,bend),path(x+spread,bend+spread),path(x+spread,end)],
          -1.60,trace===gold ? .031 : .043,trace,false);
        const [u,v] = path(x+spread,end);
        board.add(new T.RingGeometry(.038,.085,16).translate(u,v,-1.59),trace);
      }
    }
  }
  return board.build(material);
}

export function makePackage(scene: T.Scene, material: T.Material, mounted = false) {
  const base = carrier(material);
  const inner = mounted ? null : machineRing(6.55, material, false);
  const outer = mounted ? null : machineRing(8.5, material, true);
  scene.add(base);
  if (inner && outer) scene.add(inner,outer);
  else scene.add(motherboard(material));
  const parts = emblemParts.map(({points,kind,order}, i) => {
    const frame = kind === 'frame';
    const center = new T.Vector3();
    for (const [x,y] of points) center.add(new T.Vector3((x-50)/10,(50-y)/10,0));
    center.divideScalar(points.length);
    const path: Point[] = points.map(([x,y])=>[(x-50)/10-center.x,(50-y)/10-center.y]);
    const mill = new Mill();
    const section = (inset: number, top: number, depth: number, bevel: number, face: number, edge: number) =>
      mill.plate(insetPolygon(path,inset), top, depth, bevel, face, edge);
    if (frame) {
      section(.012, -.29,.29,.035,CERAMIC,NICKEL);
      section(.03,-.233,.06,.012,BRASS,COPPER);
      section(.005,-.085,.15,.033,BRASS,BRASS);
      mill.rim(insetPolygon(path,.111),-.084,.018,NICKEL);
    } else {
      section(.022,-.21,.255,.03,CERAMIC,NICKEL);
      section(.032,-.144,.07,.011,COPPER,BRASS);
      section(.025,.016,.16,.017,NICKEL,NICKEL);
      section(.012,.046,.035,.009,BRASS,BRASS);
      section(.009,.348,.31,.054,SILVER,SILVER);
      // The cut lines on the side walls catch light during the grazing shot.
      mill.rim(insetPolygon(path,.006),.099,.009,NICKEL);
      mill.rim(insetPolygon(path,.006),.135,.009,NICKEL);
    }
    const mesh = mill.build(material);
    scene.add(mesh);
    const vector = center.clone().normalize();
    if (frame) {
      vector.multiplyScalar(2.7);
      vector.z = .54;
    } else {
      // Keep the first pillar in the focal plane for the opening tracking shot.
      vector.multiplyScalar([0,.55,.88,1.08,1.45,1.3,1.56][i]);
      vector.z = [0,.6,1.3,1.7,1.1,2.25,.87][i];
    }
    return {mesh,center,vector,frame,order};
  });
  return (time: number) => {
    const seat = ramp(.12,1.64,time);
    base.position.z = -.85*(1-seat);
    if (inner && outer) {
      inner.rotation.z = .52*seat;
      outer.rotation.z = -.28*seat;
    }
    parts.forEach(({mesh,center,vector,frame,order},i) => {
      const start = .13 + order*.135;
      const end = start + (frame ? .95 : 1.04);
      const a = ramp(start,end,time);
      const b = 1-a;
      const lift = Math.sin(Math.PI*a);
      mesh.position.copy(center).addScaledVector(vector,b);
      mesh.position.z += (frame ? .22 : i===0 ? 0 : .38)*lift;
      mesh.rotation.set((frame ? .17 : .32)*b*vector.y, -.28*b*vector.x,
        (i%2 ? -1 : 1) * b * (frame ? .16 : i===0 ? 0 : .32));
    });
  };
}
