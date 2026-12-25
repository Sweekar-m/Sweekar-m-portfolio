'use strict';

(() => {
  const stage = document.querySelector('#universe');
  const canvas = stage.querySelector('canvas');
  const controls = document.querySelector('.controls');
  const drag = document.querySelector('.drag');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width:740px),(max-aspect-ratio:9/10)');
  const palettes = [
    { hot: [1, 0.39, 0.125], cold: [0.29, 0.38, 0.58], slope: 0.39, tilt: 0.247, accent: '#ff7139' },
    { hot: [0.22, 0.71, 1], cold: [0.43, 0.36, 0.85], slope: -0.53, tilt: 0.25, accent: '#68caff' },
    { hot: [0.83, 0.41, 1], cold: [0.28, 0.51, 0.9], slope: 0.68, tilt: 0.21, accent: '#dd91ff' },
  ];
  let index = 0,
    refresh = () => {};
  function select(i) {
    index = (i + palettes.length) % palettes.length;
    stage.style.setProperty('--scene', 'url("assets/world' + (index + 1) + '.webp")');
    document.querySelector('#home').style.setProperty('--accent', palettes[index].accent);
    controls.querySelector('b').textContent = '0' + (index + 1);
    controls.style.setProperty('--progress', (100 * (index + 1)) / 3 + '%');
    flight.manual = index;
    if (!stage.classList.contains('live')) flight.update();
    refresh(true);
  }
  controls.hidden = false;
  controls.querySelector('.prev').onclick = () => select(index - 1);
  controls.querySelector('.forward').onclick = () => select(index + 1);
  function fallback() {
    stage.classList.remove('live');
    drag.hidden = true;
    canvas.hidden = true;
    flight.update();
    refresh = () => {};
  }
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    depth: false,
    powerPreference: 'low-power',
  });
  if (!gl) return fallback();
  canvas.addEventListener('webglcontextlost', fallback);

  // A tileable, seeded noise field. Build it once, then sample at different
  // frequencies on the surface, in the disc and in the background nebula.
  function noiseMap() {
    const N = 512,
      data = new Uint8Array(N * N * 4),
      sum = new Float32Array(N * N);
    let seed = 87431;
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    const mix = (a, b, t) => a + (b - a) * t;
    const smooth = (t) => t * t * (3 - 2 * t);
    for (let k = 0; k < 2; k++) {
      sum.fill(0);
      for (let n = 8, amp = 0.54; n <= N; n *= 2, amp *= 0.6) {
        const values = new Float32Array(n * n);
        for (let i = 0; i < values.length; i++) values[i] = random() - 0.5;
        for (let y = 0; y < N; y++) {
          const v = (y * n) / N,
            a = (v | 0) * n,
            b = (a + n) % (n * n),
            fy = smooth(v % 1);
          for (let x = 0; x < N; x++) {
            const u = (x * n) / N,
              l = u | 0,
              r = (l + 1) % n,
              fx = smooth(u % 1);
            sum[y * N + x] +=
              amp *
              mix(mix(values[a + l], values[a + r], fx), mix(values[b + l], values[b + r], fx), fy);
          }
        }
      }
      for (let i = 0; i < sum.length; i++)
        data[4 * i + k] = Math.max(0, Math.min(255, (0.5 + sum[i]) * 255));
    }
    for (let i = 0; i < N * N; i++) {
      data[i * 4 + 2] = random() * 256;
      data[i * 4 + 3] = random() * 256;
    }
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);

    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  }

  const vertex = `#version 300 es
  void main(){
    vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
    gl_Position=vec4(p*2.-1.,0.,1.);
  }`;
  const fragment = `#version 300 es
  precision highp float;
  uniform sampler2D field;
  uniform vec2 center,turn;
  uniform float distanceFlown, framing, roll;
  uniform float radius,angle,incline,phase,variant;
  uniform vec3 hot,cold;
  out vec4 outputColor;
  mat2 rot(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
  float sat(float x){return clamp(x,0.,1.);}
  vec4 tex(vec2 p){return textureLod(field,p,0.);}
  float grain(vec2 p){return tex(p/512.).b;}
  // Orthographic ray/sphere hit and spherical coordinates in the rotating frame.
  vec3 surface(vec3 n,vec3 light,float seed,float moon){
    vec3 local=n;
    local.xy=rot(-angle)*local.xy;
    local.yz=rot(turn.y+incline)*local.yz;
    local.xz=rot(turn.x+seed)*local.xz;
    vec2 uv=vec2(atan(local.z,local.x),asin(clamp(local.y,-1.,1.)))*.15915494+vec2(.5,seed);
    vec2 warp=tex(uv*2.).rg-.5;
    vec2 st=uv*3.+warp*.118;
    st.y+=.04*variant*sin(st.x*6.28318);
    float ice=1.-smoothstep(0.,.98,abs(variant-1.));
    float storm=smoothstep(1.,2.,variant);
    st=mix(st,vec2(uv.x,uv.y*6.+.9*warp.x),ice);
    vec4 rock=tex(st);
    vec4 grit=tex(st*5.+rock.rg*.07);
    float height=.72*rock.g+.25*grit.r+.03*grit.a;
    float land=smoothstep(.29,.69,height);
    float ridge=abs(rock.r-.45+.17*(grit.g-.5));
    float facing=dot(n,light);
    float relief=clamp((dFdy(height)-dFdx(height))*radius*.031,-.55,.55)*(1.-.8*ice);
    float sun=pow(sat(facing+.14+relief*.48),1.65);
    float edge=pow(1.-n.z,2.5);
    vec3 stone=mix(vec3(.095,.09,.108),vec3(.76,.68,.61),land);
    stone=mix(stone,hot*(.3+1.25*rock.g),ice);
    vec3 col=stone*(.1+sun*(.43+hot*1.8))*(.48+grit.g);
    col+=cold*(.09+.46*edge)*(.32+.85*land)*sat(-facing);
    float lava=(1.-ice)*pow(sat(.6+(rock.g-.54)*3.),2.)*(.18+grit.b);
    col+=hot*(exp(-ridge*94.)*2.3+exp(-ridge*15.)*.48)*lava*(1.-moon);
    col+=(1.-ice)*hot*pow(sat(grit.g*1.48),9.)*pow(sat(rock.r*1.4),4.)*.65*(1.-moon);
    col+=(hot+.13)*ice*(.18+rock.g)*(.14+.52*sun);
    col+=hot*pow(sat(facing+.24),3.)*(.25+1.7*edge);
    col+=mix(cold*.4,hot*2.4,sat(facing+.2))*edge;
    return col;
  }
  vec3 satellite(vec3 col,vec2 p,float size,vec3 light){
    vec2 q=p/size;
    float d=length(q);
    if(d>1.02)return col;
    vec3 n=vec3(q,sqrt(max(0.,1.-d*d)));
    return mix(col,surface(n,light,.41,1.)*.78,1.-smoothstep(.965,1.015,d));
  }
  // Intersect each camera ray with the tilted orbital plane. The intersection's
  // depth decides which arcs are behind the planet and which obscure its face.
  vec3 disc(vec3 col,vec2 p,float depth,vec3 light){
    vec2 q=rot(-angle)*p;
    float z=-q.y*sqrt(1.-incline*incline)/incline;
    float d=length(vec3(p,z));
    if(d<1.12||d>2.93||z<depth)return col;
    float arc=atan(q.y/incline,q.x);
    float broad=tex(vec2(d*.14,.12)).r;
    float line=tex(vec2(d*.71,.57)).a;
    float fine=tex(vec2(d*1.17,.13)).b;
    float dust=grain(vec2(d*354.,arc*236.-phase*13./d));
    float ring=smoothstep(1.14,1.59,d)*(1.-smoothstep(1.79,2.24,d));
    ring*=.36+1.6*abs(broad-.25);
    ring*=1.-.87*smoothstep(1.73,1.75,d)*(1.-smoothstep(1.79,1.8,d));
    ring+=.4*exp(-abs(d-1.27)*48.)+.21*exp(-abs(d-2.29)*65.);
    ring+=.68*exp(-abs(d-1.56)*220.)+.45*exp(-abs(d-1.89)*106.);
    ring+=.15*exp(-abs(d-1.98)*5.);
    vec3 hit=vec3(p,z);
    float shadow=mix(1.,smoothstep(.86,1.1,length(cross(hit,light))),step(dot(hit,light),0.));
    float shine=.22+.78*shadow;
    float ice=1.-smoothstep(0.,.98,abs(variant-1.));
    ring=mix(ring,ring*.19+.18*exp(-abs(d-1.52)*75.)+.85*exp(-abs(d-1.85)*245.),ice);
    ring=mix(ring,ring*.42+exp(-abs(d-1.36)*110.)+.66*exp(-abs(d-2.26)*170.),smoothstep(1.,2.,variant));
    float thickness=ring*(.12+.92*line+.44*fine)*(.42+1.05*dust);
    vec3 lit=mix(hot,vec3(1.,.94,.86),.19+.52*line*line);
    float fade=1.-smoothstep(2.48,2.93,d);
    vec3 reflected=(lit*thickness*1.24+hot*ring*.32)*shine;
    reflected+=lit*pow(dust,15.)*1.6*smoothstep(1.18,1.52,d)*shine;
    return col*(1.-sat(thickness*.82)*fade)+reflected*fade;
  }
  void main(){
    vec2 uv=(gl_FragCoord.xy-center)/radius;
    vec2 p=rot(roll)*uv;
    float opacity=0.;
    vec3 light=normalize(vec3(-.72,.7,-.26));
    vec2 dawn=normalize(light.xy);
    float r=length(p),height=sqrt(max(0.,1.-r*r));
    float side=sat(dot(p,dawn)/max(.0001,r));
    vec3 col;
    if(r<1.){
      col=surface(vec3(p,height),light,0.,0.);opacity=1.;
    }else{
      col=vec3(0.);
      col+=hot*(.022+pow(side,4.))*(.39*exp(-3.8*(r-1.))+1.8*exp(-65.*(r-1.)));
      col+=cold*.17*exp(-12.*(r-1.));
    }
    float flare=length(p-dawn);
    col+=(hot+.06)*(.34*exp(-3.*flare)+2.4*exp(-16.*flare));
    col+=hot*.32*exp(-abs(p.y-dawn.y)*170.-abs(p.x-dawn.x)*4.);
    vec2 moon=rot(distanceFlown*1.6)*vec2(.94,1.);
    col=satellite(col,p-moon,.098,light);
    col=disc(col,p,r<1.?height:-8.,light);
    col=satellite(col,p-rot(-distanceFlown*2.3)*vec2(-1.16,-.91),.145,light);
    // Feather only the very outer dust. Premultiplied alpha keeps
    // the luminous ring over the separate, cached star layer.
    float fade=1.-smoothstep(.89,1.,max(abs(uv.x)/2.65,abs(uv.y)/1.82));
    opacity=max(opacity,sat(max(max(col.r,col.g),col.b)*1.35));
    col+=.014*(grain(gl_FragCoord.xy)-.5)*opacity;
    // Dim only the far edge of the rings where they move under the type.
    float curtain=smoothstep(.97,1.44,abs(p.x));
    col*=1.-.8*curtain*framing;
    outputColor=vec4(col,opacity)*fade;
  }`;

  function shader(type, code) {
    const s = gl.createShader(type);
    gl.shaderSource(s, code);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
    return s;
  }
  const program = gl.createProgram();
  try {
    gl.attachShader(program, shader(gl.VERTEX_SHADER, vertex));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    noiseMap();
  } catch (error) {
    console.warn(error);
    return fallback();
  }
  const u = {};
  for (const name of [
    'center',
    'roll',
    'distanceFlown',

    'framing',
    'radius',
    'turn',
    'phase',
    'angle',
    'incline',
    'variant',
    'hot',
    'cold',
  ]) {
    u[name] = gl.getUniformLocation(program, name);
  }
  let yaw = 0.4,
    pitch = 0,
    time = 0,
    active = true,
    frame = 0,
    last = 0,
    grab = null,
    transition = 1;
  let spin = !reduce.matches,
    variant = 0,
    remainingTurn = 0;
  function setSpin(value) {
    spin = value;
    canvas.setAttribute(
      'aria-label',
      (spin ? 'Pause' : 'Start') + ' planet rotation. Use arrow keys to rotate.',
    );
    canvas.title = (spin ? 'Pause' : 'Start') + ' rotation';
    refresh();
  }
  let slope = palettes[0].slope,
    tilt = palettes[0].tilt;
  const hot = palettes[0].hot.slice(),
    cold = palettes[0].cold.slice();
  // Keep WebGL confined to the planet. The compositor moves its layer
  // independently of how often the GPU can shade a new surface.
  const sky = document.createElement('div');
  sky.className = 'sky-cache';
  const dust = document.createElement('div');
  dust.className = 'dust-cache';
  stage.prepend(sky, dust);
  let w = 0,
    h = 0,
    r = 0,
    small = false,
    paintedRoll = 0,
    paintedTravel = 0;
  let budget = compact.matches ? 360000 : 890000;
  const minPixels = compact.matches ? 155000 : 245000;
  let busy = false,
    settle = 0,
    slowFrames = 0;
  function resolution() {
    const scale = Math.min(devicePixelRatio, 1.5, Math.sqrt(budget / (r * r * 5.3 * 3.64)));
    const width = Math.round(5.3 * r * scale),
      height = Math.round(3.64 * r * scale);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
  }
  function resize() {
    w = stage.clientWidth;
    h = stage.clientHeight;
    if (!w || !h) return;
    small = compact.matches;
    busy = false;
    r = small
      ? Math.min(w * 0.32, h * (flight.enabled ? 0.195 : 0.336))
      : Math.min(w * 0.197, h * 0.327);
    canvas.style.width = r * 5.3 + 'px';
    canvas.style.height = r * 3.64 + 'px';
    resolution();
    position();
    refresh();
  }
  function roll() {
    return routeValue(slope, 'slope') + 0.11 * pitch + 0.025 * Math.sin(time * 0.28);
  }
  function position() {
    const moving = flight.enabled;
    const x = moving ? flight.x : small ? 0.5 : 0.749;
    const y = moving ? flight.y : small ? 0.49 : 0.48;
    const zoom = moving ? flight.zoom : 1;
    const travel = flight.travel || 0;
    const turn = roll() + 0.78 * flight.fly;
    canvas.style.transform =
      'translate3d(' +
      w * x +
      'px,' +
      h * y +
      'px,0) translate(-50%,-50%) rotate(' +
      -turn +
      'rad) scale(' +
      zoom +
      ')';
    sky.style.transform =
      'translate3d(' +
      (x - 0.5) * 10 +
      '%,' +
      (travel * 2 - 3) +
      '%,0) scale(' +
      (1 + 0.1 * flight.fly) +
      ')';
    dust.style.opacity = flight.fly * flight.fly;
    dust.style.transform =
      'translate3d(' +
      (x - 0.5) * 60 +
      '%,' +
      (y - 0.5) * 65 +
      '%,0) scale(' +
      (0.84 + 0.22 * travel) +
      ')';
  }
  function camera() {
    const { width, height } = canvas;
    paintedTravel = flight.travel || 0;
    paintedRoll = roll();
    gl.uniform2f(u.center, width / 2, height / 2);
    gl.uniform1f(u.radius, width / 5.3);
    gl.uniform1f(u.roll, paintedRoll);
    gl.uniform1f(u.distanceFlown, paintedTravel);
    gl.uniform1f(u.framing, small ? 0 : flight.mix * (1 - flight.fly));
    position();
  }
  function routeValue(start, prop, i) {
    const w = flight.world,
      from = Math.floor(w),
      to = Math.min(2, from + 1);
    const lo = palettes[from][prop],
      hi = palettes[to][prop];
    const a = i == null ? lo : lo[i],
      b = i == null ? hi : hi[i];
    return start + (a + (b - a) * (w - from) - start) * flight.mix;
  }
  const heat = new Float32Array(3),
    shade = new Float32Array(3);
  function draw(now) {
    if (!active || document.hidden || gl.isContextLost() || (flight.enabled && flight.exit >= 1)) return;
    const elapsed = now - last;
    // Ignore long gaps caused by a paused tab. On constrained GPUs, cut
    // pixel count before dropping animation frames.
    if (last && elapsed < 600 && elapsed > 36 && !grab && (spin || busy) && !(busy && economical)) {
      slowFrames++;
      if (slowFrames >= 4) {
        if (elapsed > 65) economical = true;
        if (budget > minPixels) {
          budget = Math.max(minPixels, Math.round(budget * 0.57));
          resolution();
        } else {
          economical = true;
        }
        slowFrames = 0;
      }
    } else if (elapsed < 24) slowFrames = Math.max(0, slowFrames - 1);
    const dt = last ? Math.max(0, Math.min(0.12, elapsed * 0.001)) : 0;
    if (spin && !grab) {
      time += dt;
      yaw += dt * 0.115;
    }
    last = now;
    const goal = palettes[index];
    const a = reduce.matches ? 1 : 1 - Math.exp(-dt * 14);
    transition += (1 - transition) * a;
    yaw += remainingTurn * a;
    remainingTurn *= 1 - a;
    slope += (goal.slope - slope) * a;
    tilt += (goal.tilt - tilt) * a;
    for (let i = 0; i < 3; i++) {
      hot[i] += (goal.hot[i] - hot[i]) * a;
      cold[i] += (goal.cold[i] - cold[i]) * a;
    }
    camera();
    for (let i = 0; i < 3; i++) {
      heat[i] = routeValue(hot[i], 'hot', i);
      shade[i] = routeValue(cold[i], 'cold', i);
    }
    gl.uniform3fv(u.hot, heat);
    gl.uniform3fv(u.cold, shade);
    gl.uniform1f(u.angle, paintedRoll);
    gl.uniform1f(u.incline, routeValue(tilt, 'tilt') + 0.11 * pitch + 0.18 * flight.fly);
    variant += (index - variant) * a;
    gl.uniform1f(u.phase, time);
    gl.uniform1f(u.variant, variant + (flight.world - variant) * flight.mix);
    gl.uniform2f(u.turn, yaw + (flight.travel || 0) * 2.1, pitch + 0.32 * flight.fly);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!gl.isContextLost()) {
      if (drag.hidden) {
        stage.classList.add('live');
        drag.hidden = false;
      }
      if ((spin && !grab) || transition < 0.999) frame = requestAnimationFrame(loop);
    }
  }
  let economical = false,
    dirty = true;
  const story = document.querySelector('#story');
  function loop(t) {
    flight.flush();
    frame = 0;
    if (!active || document.hidden || story.open || gl.isContextLost() || !r) return;
    // During a swipe on a slow device, move the cached layer every frame,
    // shading only at intermediate waypoints and again when scrolling stops.
    if (
      busy &&
      economical &&
      !grab &&
      !drag.hidden &&
      transition >= 0.999 &&
      Math.abs((flight.travel || 0) - paintedTravel) < 0.33
    )
      return;
    if (!dirty && !grab && transition >= 0.999 && t - last < 30) {
      frame = requestAnimationFrame(loop);
      return;
    }
    dirty = false;
    draw(t);
  }
  refresh = (change = false) => {
    if (change) {
      busy = false;
      transition = 0;
      remainingTurn = 1.3;
    }
    dirty = true;
    if (!frame) frame = requestAnimationFrame(loop);
  };
  story.addEventListener('close', () => {
    last = 0;
    refresh();
  });
  canvas.addEventListener('pointerdown', (e) => {
    busy = false;
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    grab = { x: e.clientX, y: e.clientY, yaw, pitch };
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!grab || !e.isPrimary) return;
    yaw = grab.yaw + (e.clientX - grab.x) * 0.008;
    pitch = Math.max(-0.9, Math.min(0.9, grab.pitch + (e.clientY - grab.y) * 0.005));
    refresh();
  });
  canvas.addEventListener('pointerup', (e) => {
    if (grab && Math.hypot(e.clientX - grab.x, e.clientY - grab.y) < 5) setSpin(!spin);
  });
  canvas.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      yaw += e.key === 'ArrowRight' ? 0.18 : -0.18;
      refresh();
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      setSpin(!spin);
    }
  });
  canvas.addEventListener('lostpointercapture', () => {
    grab = null;
    refresh();
  });
  document.addEventListener('visibilitychange', () => refresh());
  flight.refresh = (scrolling = false) => {
    if (!r) return;
    position();
    if (scrolling) {
      busy = true;
      clearTimeout(settle);
      settle = setTimeout(() => {
        busy = false;
        last = performance.now() - 16;
        refresh();
      }, 100);
    }
    refresh();
  };
  setSpin(spin);
  reduce.addEventListener('change', () => setSpin(!reduce.matches));
  new IntersectionObserver(([e]) => {
    active = e.isIntersecting;
    refresh();
  }).observe(stage);
  new ResizeObserver(resize).observe(stage);
  resize();
})();
