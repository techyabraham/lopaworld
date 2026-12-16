/**
 * A tiny WebGL "liquid colour" field for the Entrance hero: four label colours flowing through
 * domain-warped noise. ~3KB, no library. Returns a controller, or null when WebGL is missing
 * (the CSS mesh gradient underneath is the fallback). It renders at reduced resolution, caps at
 * ~45fps, and stops entirely while the hero is off screen or the tab is hidden.
 */
const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FRAG = `precision mediump float;
uniform vec2 r;uniform float t;uniform vec3 c0;uniform vec3 c1;uniform vec3 c2;uniform vec3 c3;uniform vec2 m;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p*=2.02;a*=.5;}return v;}
void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=uv*vec2(r.x/r.y,1.)*1.6;
p+=(m-.5)*.25;
vec2 q=vec2(fbm(p+t*.05),fbm(p+vec2(5.2,1.3)-t*.04));
vec2 w=vec2(fbm(p+3.*q+vec2(1.7,9.2)+t*.06),fbm(p+3.*q+vec2(8.3,2.8)-t*.05));
float f=fbm(p+2.5*w);
vec3 col=mix(c0,c1,smoothstep(.2,.8,f));
col=mix(col,c2,smoothstep(.45,.95,length(q)));
col=mix(col,c3,smoothstep(.55,1.,w.y)*.85);
col+=.06*sin(t*.3+uv.x*6.);
gl_FragColor=vec4(col,1.);}`;

export type ShaderController = { setColors(colors: string[]): void; pointer(x: number, y: number): void; destroy(): void };

function rgb(hex: string): [number, number, number] {
  const value = hex.trim().replace('#', '');
  const full = value.length === 3 ? value.split('').map((c) => c + c).join('') : value;
  const int = Number.parseInt(full.slice(0, 6), 16);
  if (Number.isNaN(int)) return [0.5, 0.5, 0.5];
  return [((int >> 16) & 255) / 255, ((int >> 8) & 255) / 255, (int & 255) / 255];
}

export function startHeroShader(canvas: HTMLCanvasElement, initial: string[]): ShaderController | null {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power', preserveDrawingBuffer: false });
  if (!gl) return null;
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const program = gl.createProgram()!;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (name: string) => gl.getUniformLocation(program, name);
  const uR = u('r'); const uT = u('t'); const uM = u('m');
  const uC = [u('c0'), u('c1'), u('c2'), u('c3')];

  // Colours ease toward their target so a label change washes across rather than cutting.
  let current = initial.map(rgb);
  let target = current;
  const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
  const scale = 0.5;
  const resize = () => {
    const width = Math.max(1, Math.round(canvas.clientWidth * scale));
    const height = Math.max(1, Math.round(canvas.clientHeight * scale));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width; canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  let frame = 0; let last = 0; let visible = true; let time = Math.random() * 100;
  const draw = (now: number) => {
    frame = requestAnimationFrame(draw);
    if (now - last < 22) return;
    const delta = last ? Math.min(now - last, 64) / 1000 : 0.016;
    last = now; time += delta;
    current = current.map((c, i) => c.map((v, k) => v + (target[i][k] - v) * Math.min(1, delta * 2.2)) as [number, number, number]);
    mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;
    gl.uniform2f(uR, canvas.width, canvas.height);
    gl.uniform1f(uT, time);
    gl.uniform2f(uM, mouse.x, mouse.y);
    current.forEach((c, i) => gl.uniform3f(uC[i], c[0], c[1], c[2]));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const run = () => { if (!frame && visible && !document.hidden) { last = 0; frame = requestAnimationFrame(draw); } };
  const stop = () => { cancelAnimationFrame(frame); frame = 0; };
  const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) run(); else stop(); });
  io.observe(canvas);
  const onVisibility = () => (document.hidden ? stop() : run());
  document.addEventListener('visibilitychange', onVisibility);
  canvas.dataset.ready = 'true';
  run();

  return {
    setColors(colors) { target = colors.map(rgb); },
    pointer(x, y) { mouse.tx = x; mouse.ty = 1 - y; },
    destroy() {
      stop(); io.disconnect(); observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
