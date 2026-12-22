// GLSL ES 3.0. The scene stores compressed linear radiance in RGB and signed
// distance from the focal plane in A. This works with standard RGBA8 MSAA.
export const modelVertex = `
precision highp float;
in vec3 position, normal;
in float surface;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix, lightVP;
out vec3 world, n, local, shadowUV;
out float distanceToEye;
flat out int metal;
void main(){
  vec4 p = modelMatrix * vec4(position,1.);
  world = p.xyz;
  local = position;
  n = mat3(modelMatrix)*normal;
  metal = int(surface+.5);
  shadowUV = (lightVP*p).xyz*.5+.5;
  vec4 eye = viewMatrix*p;
  distanceToEye = -eye.z;
  gl_Position = projectionMatrix*eye;
}`;

export const shadowVertex = `
precision highp float;
in vec3 position;
uniform mat4 modelViewMatrix,projectionMatrix;
void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;

export const shadowFragment = `
precision highp float;
out vec4 result;
void main(){
  float z = gl_FragCoord.z * 255.;
  result=vec4(floor(z)/255.,fract(z),0.,1.);
}`;

const noise = `
float hash(vec2 p){
  vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
float sq(float x){return x*x;}
`;

export const modelFragment = `
precision highp float;
precision highp int;
in vec3 world, n, local, shadowUV;
in float distanceToEye;
flat in int metal;
uniform vec3 cameraPosition;
uniform float time, focus;
uniform sampler2D shadowTex;
out vec4 result;
${noise}

float visibleLight(){
  if(any(greaterThan(abs(shadowUV.xy-.5),vec2(.499)))) return 1.;
  float lit=0.;
  for(int x=-2;x<=2;x++) for(int y=-2;y<=2;y++){
    vec2 texel=texture(shadowTex,shadowUV.xy+vec2(x,y)*.00145).rg;
    lit+=step(shadowUV.z-.00165,texel.x+texel.y/255.);
  }
  return lit/25.;
}

// Reflections of long diffusers, black flags and the traveling strip in a
// studio rig. Project onto the light planes to preserve parallax in close-up.
float panel(float d,float width,float blur){
  return 1.-smoothstep(width-blur,width+blur,abs(d));
}
vec3 studio(vec3 r,float rough){
  float s = smoothstep(.1,2.55,time);
  float blur = .065+rough*rough*7.;
  vec3 env=vec3(.022,.027,.035)+vec3(.12,.15,.20)*max(0.,r.y);
  vec3 cold=vec3(.70,.85,1.);
  vec3 warm=vec3(1.,.70,.42);
  vec2 p = world.xy + r.xy * (9.-world.z)/max(.12,r.z);
  float v = p.x-.48*p.y;
  float w = v-mix(-10.,10.,s);
  float lens = smoothstep(.05,.65,r.z);
  float silver = panel(v+3.4,2.15,blur*2.6)*1.18 + panel(v-3.,1.7,blur*2.)*.65;
  float moving = panel(w,.68,blur*1.65)*3.5+panel(w+1.28,.08,blur*.58)*4.;
  env += lens*(silver*vec3(.93,.97,1.)+moving*vec3(1.,.89,.75)+.19);
  env += cold * (panel(r.x+.84,.065,blur*.15)*2.3 + panel(r.y-.89,.035,blur*.13)*3.);
  env += warm * (panel(r.y+.76,.056,blur*.17)*2.45+panel(r.x-.95,.02,blur*.1)*4.);
  env += vec3(.92,.95,1.) * panel(r.z+.41,.035,blur*.18)*2.4;
  return env;
}

vec3 specular(vec3 N,vec3 V,vec3 L,vec3 F0,float rough){
  vec3 H=normalize(L+V);
  float NoL=max(0.,dot(N,L)),NoV=max(.001,dot(N,V));
  float a2=pow(rough,4.);
  float k=sq(rough+1.)*.125;
  float D=a2/(3.14159*sq(sq(max(dot(N,H),0.))*(a2-1.)+1.));
  float G=.25/(mix(NoL,1.,k)*mix(NoV,1.,k));
  vec3 F=mix(F0,vec3(1.),pow(1.-max(0.,dot(V,H)),5.));
  return F*D*G*NoL;
}

void main(){
  vec3 N=normalize(n), V=normalize(cameraPosition-world);
  vec3 tint=vec3(.76,.735,.69);
  float rough=.25;
  if(metal==1){ tint=vec3(.81,.49,.205); rough=.21; }
  if(metal==2){ tint=vec3(.026,.032,.043); rough=.47; }
  if(metal==3){ tint=vec3(.155,.174,.2); rough=.28; }
  if(metal==4){ tint=vec3(.88,.35,.125); rough=.24; }
  if(metal==5){ tint=vec3(.013,.019,.027); rough=.22; }
  if(metal==6){ tint=vec3(.14,.082,.04); rough=.34; }

  // Anisotropic machining marks. Filter them away once smaller than a pixel.
  vec2 uv=vec2(local.x+local.z*.38,local.y+local.z*1.82);
  float freq=155.;
  float resolution=1.-smoothstep(.6,3.8,fwidth(uv.y)*freq);
  vec2 grain=uv*vec2(3.,freq);
  float brush=(hash(floor(grain))-.5)*resolution*.55;
  float grain2=hash(floor(uv*310.))-.5;
  float cut=1.-smoothstep(.025,.06,abs(fract(uv.y*9.+uv.x*.015)-.5));
  float scratch=cut*step(.88,hash(vec2(floor(uv.y*9.+uv.x*.015),2.)))*resolution;
  if(metal==0 || metal==1 || metal==3){
    rough=clamp(rough+brush*.14+grain2*.022,.125,.42);
    tint*=1.+brush*.23+grain2*.035-scratch*.16;
    N=normalize(N+vec3(.003*grain2,brush*.038,.004*grain2));
  }
  float fres=pow(1.-max(0.,dot(N,V)),5.);
  vec3 R=reflect(-V,N);
  float visibility=visibleLight();

  vec3 reflected=studio(R,rough);
  vec3 radiance=reflected*mix(tint,vec3(.9),fres)*(.39+.61*visibility);
  vec3 L=normalize(vec3(-5.,7.,8.));
  vec3 spot=vec3(mix(-6.,6.,smoothstep(1.48,2.67,time)),1.65,4.5)-world;
  radiance += visibility*vec3(.9,.96,1.)*specular(N,V,L,tint,rough)*1.8;
  radiance += vec3(1.,.78,.5)*specular(N,V,normalize(spot),tint,rough)*32./dot(spot,spot);
  float radial=length(world.xy);
  // A black flag breaks up the wide softbox on the mounted emblem.
  if(time>=8. && metal==0 && N.z>.86){
    float band=world.x-.68*world.y + (cameraPosition.x-5.55)*.65;
    radiance *= .12+.88*smoothstep(.12,3.5,abs(band+.52));
    radiance += vec3(.15,.12,.08)*panel(band-1.35,.18,.32);
  }
  if(metal>=7){
    float reach=1.-smoothstep(5.,12.,radial);
    float pool=exp(-sq((world.x+world.y*.48+3.)*.27));
    vec3 contact=vec3(.82,.4,.115)*(.085+.68*pool);
    vec3 graphite=vec3(.045,.047,.058)*(.42+pool);
    radiance=(metal==7 ? contact : graphite) * (.20+.8*visibility)*reach;
    if(metal==9) radiance=vec3(.009,.011,.014)*(.23+.85*pool)*reach*visibility;
    radiance+=vec3(.021,.011,.004)*exp(-sq((radial-5.3)*.74))*pool;
  }
  float seating=smoothstep(1.32,2.17,time);
  float wave=exp(-sq((radial-8.5*smoothstep(1.55,2.66,time))/.59));
  if(metal==4 || metal==6 || metal==1) radiance+=vec3(1.,.48,.135)*wave*(metal==1?.68:1.55);
  if(metal==2 || metal==5){
    radiance*=.59;
    radiance+=tint*.24*visibility;
    if(metal==5){
      float etch=abs(fract((local.x+local.y*.075)*23.)-.5);
      radiance+=vec3(.009,.014,.022)*(1.-smoothstep(.015,.07,etch))*resolution;
    }
  }
  // The concentric fixture disappears into black as the lens pulls away.
  if(world.z < -1.84){
    radiance*=.22*(1.-seating)*(.48+.52*max(0.,N.z));
    if(seating>.999) discard;
  }
  float exposure=mix(.22,.98,smoothstep(.02,1.55,time));
  float coc=clamp((distanceToEye-focus)*.128,-.48,.485);
  result=vec4(sqrt(clamp(radiance*exposure/8.,0.,1.)),.5+coc);
}`;

export const quadVertex = `
precision highp float;
in vec3 position;
out vec2 uv;
void main(){uv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;

export const lensFragment = `
precision highp float;
in vec2 uv;
uniform vec2 size, center;
uniform float time;
uniform sampler2D film;
out vec4 result;
${noise}
vec3 sampleFilm(vec2 p,float level){
  vec3 v=textureLod(film,p,level).rgb;
  return 8.*v*v;
}
vec3 tone(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){
  vec2 p=(uv-center)*size/size.y;
  float t=smoothstep(.0,2.18,time);
  vec4 plate=texture(film,uv);
  vec3 light=plate.rgb*plate.rgb*8.;
  float blur=abs(plate.a-.5)*(.026-.024*t)*size.y;
  vec2 px=1./size;
  vec3 halo=vec3(0.);
  vec2 dir=vec2(.87,.49);
  // Use a prefiltered image pyramid to integrate the aperture without
  // discrete copies of the bright edges at larger radii.
  if(blur>.55 && plate.a>.01){
    float level=max(0.,log2(blur*.78));
    vec3 lens=sampleFilm(uv,level)*2.;
    for(int i=0;i<8;i++){
      dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
      lens+=sampleFilm(uv+dir*sqrt((float(i)+.5)/8.)*px*blur,level);
    }
    light=mix(light,lens*.1,smoothstep(.55,1.7,blur));
  }
  float lod=clamp(log2(size.y/110.),1.,5.);
  for(int i=0;i<6;i++){
    dir=mat2(.5,.8660254,-.8660254,.5)*dir;
    vec3 b=sampleFilm(uv+dir*.008*px*size.y,lod);
    halo+=max(vec3(0.),b-.53);
  }
  light+=halo*.06;
  // Long axis of the anamorphic diffusion filter.
  for(int i=1;i<=4;i++){
    vec2 ray=vec2(.009*float(i)*size.y/size.x,0.);
    vec3 pair=sampleFilm(uv+ray,lod+1.)+sampleFilm(uv-ray,lod+1.);
    light+=.034*max(vec3(0.),pair-1.1)/float(i);
  }
  float haze=exp(-dot(p,p)*6.);
  float drift=exp(-sq((p.x+p.y*.6+.52-time*.32)*3.));
  vec3 air=vec3(.0013,.00155,.0021)+haze*vec3(.009,.013,.02)
    +drift*(1.-t)*vec3(.008,.005,.003);
  float rim=exp(-sq((length(p*vec2(1.,1.07))-.245)/.125));
  air+=vec3(.012,.008,.004)*rim*smoothstep(1.2,2.23,time)*(.55+.45*sin(atan(p.y,p.x)*2.+time));
  float vignette=1.-smoothstep(.22,1.05,length(p)*.91);
  float empty=1.-smoothstep(.001,.065,plate.a);
  vec3 col=light*(.51+.49*vignette)+air*(.12+.88*empty)*(.3+.7*vignette);
  vec3 encoded=pow(tone(col),vec3(1./2.2));
  encoded+=(hash(gl_FragCoord.xy+floor(time*24.))-.5)*.012;
  result=vec4(encoded,1.);
}`;
