import * as T from 'three';
import { FILM_GATE } from './emblem';
import { makePackage, ramp } from './package-model';
import * as shader from './optics';

export interface SignatureScene {
  draw: (seconds: number, x?: number, y?: number) => void;
  dispose: () => void;
}

// One continuous dolly. The optical axis starts at the first pillar and
// straightens into the exact design grid used by the navigation artwork.
export function aim(camera: T.PerspectiveCamera, t: number, aspect: number, gate: number, y: number) {
  const pull = ramp(.19,2.36,t);
  const squared = ramp(.02,2.56,t);
  const track = ramp(0,1.82,t);
  const target = new T.Vector3(-3.08*(1-track), (1-track)*(.98-1.64*ramp(0,1.14,t)), .32*(1-pull));
  const angle = (1-squared)*1.19;
  const pan = -.55 + .98*track;
  const span = T.MathUtils.lerp(2.04,gate,pull);
  const range = span/(2*Math.tan(camera.fov*Math.PI/360));
  camera.position.set(Math.sin(pan)*Math.sin(angle),-Math.cos(pan)*Math.sin(angle),Math.cos(angle))
    .multiplyScalar(range).add(target);
  camera.up.set(0,1,0);
  camera.lookAt(target);
  camera.rotateZ(-.34*(1-squared));
  camera.aspect = aspect;
  camera.updateProjectionMatrix();
  camera.projectionMatrix.elements[9] = (2*y-1)*pull;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  camera.updateMatrixWorld();
  return range;
}

export function keyCamera() {
  const key = new T.OrthographicCamera(-8,8,8,-8,.1,40);
  key.position.set(-10,14,16);
  key.lookAt(0,0,0);
  key.updateMatrixWorld();
  return key;
}

export function heroAim(camera:T.PerspectiveCamera, aspect:number, x=0, y=0) {
  const angle = .74 + .086*y;
  const pan = .26 + .14*x;
  const range = 32;
  camera.position.set(Math.sin(pan)*Math.sin(angle),-Math.cos(pan)*Math.sin(angle),Math.cos(angle))
    .multiplyScalar(range);
  camera.position.z -= .55;
  camera.lookAt(0,0,-.55);
  camera.rotateZ(-.23-.038*x);
  camera.aspect = aspect;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  return range-.5;
}

// Without a title anchor we are viewing the fully assembled chip in the hero.
export function createSignatureScene(host: HTMLElement, anchor: HTMLElement | null): SignatureScene {
  const renderer = new T.WebGLRenderer({ alpha: false, antialias: false, powerPreference: 'high-performance' });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(32,1,.12,160);
  const key = keyCamera();
  const shadow = new T.WebGLRenderTarget(1024,1024,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
  const film = new T.WebGLRenderTarget(1,1,{samples: 4, generateMipmaps:true, minFilter:T.LinearMipmapLinearFilter});
  const time = {value:0};
  const focus = {value:0};
  const size = new T.Vector2();
  const center = new T.Vector2(.5,.5);
  const depth = new T.RawShaderMaterial({
    glslVersion:T.GLSL3, vertexShader:shader.shadowVertex,fragmentShader:shader.shadowFragment,
  });
  const metal = new T.RawShaderMaterial({
    glslVersion:T.GLSL3, vertexShader:shader.modelVertex,fragmentShader:shader.modelFragment,
    uniforms:{ time, focus, shadowTex:{value:shadow.texture},
      lightVP:{value:new T.Matrix4().multiplyMatrices(key.projectionMatrix,key.matrixWorldInverse)} },
  });
  const lens = new T.RawShaderMaterial({
    glslVersion:T.GLSL3, vertexShader:shader.quadVertex,fragmentShader:shader.lensFragment,
    uniforms:{time,film:{value:film.texture},size:{value:size},center:{value:center}},
    depthTest:false,depthWrite:false,
  });
  const screen = new T.Scene();
  const quad = new T.Mesh(new T.PlaneGeometry(2,2), lens);
  quad.frustumCulled = false;
  screen.add(quad);
  let gate = FILM_GATE;
  let slow = 0, quality = 1, closed = false;
  let shadowReady = false, lastX = 0, lastY = 0;
  let animate: ReturnType<typeof makePackage>;
  const observer = new ResizeObserver(() => {
    if (!closed) { measure(); draw(time.value,lastX,lastY); }
  });

  function measure() {
    const width = Math.max(host.clientWidth,1), height = Math.max(host.clientHeight,1);
    if (anchor) {
      const box = anchor.getBoundingClientRect();
      center.y = 1-(box.top+box.height*.5)/height;
      gate = FILM_GATE*height/Math.max(1,box.width);
    }
    const ratio = quality*Math.min(2,window.devicePixelRatio || 1,Math.sqrt(2100000/(width*height)));
    size.set(Math.round(width*ratio),Math.round(height*ratio));
    renderer.setSize(size.x,size.y,false);
    film.setSize(size.x,size.y);
  }

  function draw(t: number, x=0, y=0) {
    if (closed) return;
    if (t>.38 && t<1.85 && t>time.value && quality>.7) {
      slow = t-time.value>.032 ? slow+1 : Math.max(0,slow-1);
      if(slow>=5) { quality*=.8; slow=0; measure(); }
    }
    time.value=t;
    lastX=x; lastY=y;
    focus.value=anchor ? aim(camera,t,size.x/size.y,gate,1-center.y) : heroAim(camera,size.x/size.y,x,y);
    if (anchor || !shadowReady) {
      animate(t);
      scene.overrideMaterial=depth;
      renderer.setRenderTarget(shadow);
      renderer.setClearColor(0xffffff,1);
      renderer.render(scene,key);
      scene.overrideMaterial=null;
      shadowReady=true;
    }
    renderer.setRenderTarget(film);
    renderer.setClearColor(0x000000,0);
    renderer.render(scene,camera);
    renderer.setRenderTarget(null);
    renderer.render(screen,camera);
  }

  function dispose(){
    if (closed) return;
    closed=true;
    observer.disconnect();
    scene.traverse(o=>{ if(o instanceof T.Mesh) o.geometry.dispose(); });
    quad.geometry.dispose();
    [shadow,film,depth,metal,lens].forEach(resource=>resource.dispose());
    renderer.dispose();
    renderer.domElement.remove();
  }

  try {
    renderer.debug.onShaderError = () => { throw new Error('Could not compile the intro shaders'); };
    animate=makePackage(scene,metal,!anchor);
    host.appendChild(renderer.domElement);
    measure();
    draw(anchor ? 0 : 8);
    observer.observe(host);
    if (anchor) observer.observe(anchor);
    return {draw,dispose};
  } catch (error) {
    dispose();
    throw error;
  }
}
