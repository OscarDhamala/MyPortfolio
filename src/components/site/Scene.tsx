import { useEffect, useRef } from "react";
import * as THREE from "three";
import { ScrollTrigger, gsap, getLenis, onReady, prefersReducedMotion } from "@/lib/motion";

/*
  One fixed WebGL canvas for the whole page.
  The blob is not positioned per section by hand: every section carries an element with
  [data-blob] and the blob flies to whichever anchor belongs to the active section,
  tracking its live bounding box, so it stays glued to the layout at any viewport size.
*/

const NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
`;

const BLOB_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uAmp;
uniform float uFreq;
varying vec3 vNormal;
varying vec3 vView;
varying float vDisp;
${NOISE}
float displace(vec3 p){
  return (snoise(p * uFreq + uTime * 0.2) + 0.2 * snoise(p * uFreq * 1.9 - uTime * 0.14)) * uAmp;
}
void main(){
  vec3 n = normalize(position);
  float d = displace(n);
  vec3 p = n + n * d;
  vec3 helper = abs(n.y) > 0.99 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
  vec3 t = normalize(cross(n, helper));
  vec3 b = normalize(cross(n, t));
  float e = 0.012;
  vec3 n1 = normalize(n + t * e);
  vec3 n2 = normalize(n + b * e);
  vec3 p1 = n1 + n1 * displace(n1);
  vec3 p2 = n2 + n2 * displace(n2);
  vNormal = normalize(normalMatrix * normalize(cross(p1 - p, p2 - p)));
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vView = -mv.xyz;
  vDisp = d;
  gl_Position = projectionMatrix * mv;
}
`;

const BLOB_FRAGMENT = /* glsl */ `
uniform vec3 uAccent;
uniform vec3 uBase;
uniform float uTime;
uniform float uLight;
uniform float uOpacity;
varying vec3 vNormal;
varying vec3 vView;
varying float vDisp;
vec3 palette(float t){
  return 0.5 + 0.5 * cos(6.28318 * (t + vec3(0.0, 0.12, 0.24)));
}
void main(){
  vec3 N = normalize(vNormal);
  vec3 V = normalize(vView);
  float ndv = max(dot(N, V), 0.0);
  float fres = pow(1.0 - ndv, 2.4);

  vec3 L = normalize(vec3(-0.55, 0.75, 0.6));
  float diff = max(dot(N, L), 0.0);
  float spec = pow(max(dot(N, normalize(L + V)), 0.0), 70.0);
  vec3 L2 = normalize(vec3(0.8, -0.3, 0.4));
  float spec2 = pow(max(dot(N, normalize(L2 + V)), 0.0), 24.0);

  vec3 R = reflect(-V, N);
  float horizon = smoothstep(-0.15, 0.6, R.y);
  float stripes = smoothstep(0.86, 1.0, sin(R.y * 7.0 + R.x * 2.5 + uTime * 0.25) * 0.5 + 0.5);

  vec3 col = uBase * (0.45 + 0.55 * diff);
  col += horizon * (0.05 + 0.2 * uLight);
  col += stripes * 0.16;
  col = mix(col, uAccent, fres * 0.9);
  col += palette(fres * 0.55 + vDisp * 1.6 + uTime * 0.025) * fres * 0.22;
  col += uAccent * spec2 * 0.35;
  col += vec3(spec);

  gl_FragColor = vec4(col, uOpacity);
}
`;

const POINTS_VERTEX = /* glsl */ `
attribute float aScale;
attribute float aSeed;
uniform float uTime;
uniform float uScroll;
uniform float uPixelRatio;
uniform float uSize;
varying float vAlpha;
void main(){
  vec3 p = position;
  p.y = mod(p.y + uScroll + 7.0, 14.0) - 7.0;
  p.x += cos(uTime * 0.15 + aSeed * 3.0) * 0.18;
  p.y += sin(uTime * 0.2 + aSeed * 6.28) * 0.18;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * aScale * uPixelRatio * (1.0 / -mv.z);
  vAlpha = 0.3 + 0.7 * abs(sin(uTime * 0.5 + aSeed * 20.0));
}
`;

const POINTS_FRAGMENT = /* glsl */ `
uniform vec3 uColor;
uniform float uOpacity;
varying float vAlpha;
void main(){
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  gl_FragColor = vec4(uColor, smoothstep(0.5, 0.0, d) * vAlpha * uOpacity);
}
`;

const cssColor = (name: string) => {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const [h, s, l] = raw.split(/\s+/);
  return new THREE.Color().setStyle(`hsl(${h}, ${s}, ${l})`, THREE.SRGBColorSpace);
};

const Scene = () => {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reduce = prefersReducedMotion();
    const small = window.matchMedia("(max-width: 767px)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return; // No WebGL: the page still works, it just has no 3D layer.
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 8;

    /* ---- Blob ---- */
    const blobUniforms = {
      uTime: { value: 0 },
      uAmp: { value: 0.26 },
      uFreq: { value: 0.95 },
      uAccent: { value: cssColor("--accent") },
      uBase: { value: new THREE.Color("#101013") },
      uLight: { value: document.documentElement.classList.contains("light") ? 1 : 0 },
      uOpacity: { value: 1 },
    };
    const blobGeometry = new THREE.IcosahedronGeometry(1, small ? 28 : 56);
    const blobMaterial = new THREE.ShaderMaterial({
      vertexShader: BLOB_VERTEX,
      fragmentShader: BLOB_FRAGMENT,
      uniforms: blobUniforms,
      transparent: true,
    });
    const blob = new THREE.Mesh(blobGeometry, blobMaterial);

    /* ---- Orbit rings ---- */
    const ringMaterial = new THREE.MeshBasicMaterial({ color: cssColor("--foreground"), transparent: true, opacity: 0.3 });
    const ringGeometryA = new THREE.TorusGeometry(1.55, 0.0045, 8, 220);
    const ringGeometryB = new THREE.TorusGeometry(1.85, 0.003, 8, 220);
    const ringA = new THREE.Mesh(ringGeometryA, ringMaterial);
    const ringB = new THREE.Mesh(ringGeometryB, ringMaterial);
    ringA.rotation.set(1.2, 0.3, 0);
    ringB.rotation.set(1.0, -0.5, 0.4);

    const group = new THREE.Group();
    group.add(blob, ringA, ringB);
    scene.add(group);

    /* ---- Particle field ---- */
    const count = small ? 700 : 1600;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 16;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1;
      scales[i] = 0.4 + Math.random() * 1.2;
      seeds[i] = Math.random();
    }
    const pointsGeometry = new THREE.BufferGeometry();
    pointsGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    pointsGeometry.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    pointsGeometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    const pointsUniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uSize: { value: 26 },
      uColor: { value: cssColor("--foreground") },
      uOpacity: { value: 0 },
    };
    const points = new THREE.Points(
      pointsGeometry,
      new THREE.ShaderMaterial({
        vertexShader: POINTS_VERTEX,
        fragmentShader: POINTS_FRAGMENT,
        uniforms: pointsUniforms,
        transparent: true,
        depthWrite: false,
      })
    );
    scene.add(points);

    /* ---- Live state ---- */
    const intro = { value: reduce ? 1 : 0 };
    const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
    const current = { x: 0, y: 0, r: 0, ring: 1, amp: 0.26 };
    let activeAnchor: HTMLElement | null = document.querySelector<HTMLElement>('[data-blob="home"]');
    let first = true;
    let velocityBoost = 0;
    let elapsed = reduce ? 2 : 0;

    const view = { w: 0, h: 0 };
    const measureView = () => {
      view.h = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
      view.w = view.h * camera.aspect;
    };
    measureView();

    const onPointer = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      measureView();
    };
    window.addEventListener("resize", onResize);

    const onTheme = () => {
      blobUniforms.uAccent.value = cssColor("--accent");
      blobUniforms.uLight.value = document.documentElement.classList.contains("light") ? 1 : 0;
      ringMaterial.color = cssColor("--foreground");
      pointsUniforms.uColor.value = cssColor("--foreground");
    };
    window.addEventListener("themechange", onTheme);

    /* ---- Anchor switching, wired once the page (and its pins) exist ---- */
    const triggers: ScrollTrigger[] = [];
    const offReady = onReady(() => {
      requestAnimationFrame(() => {
        document.querySelectorAll<HTMLElement>("[data-blob]").forEach((anchor) => {
          const section = anchor.closest("section") ?? anchor;
          const spacer = section.parentElement?.classList.contains("pin-spacer") ? section.parentElement : section;
          triggers.push(
            ScrollTrigger.create({
              trigger: spacer,
              start: "top 55%",
              end: "bottom 55%",
              onToggle: (self) => {
                // Anchors hidden at this breakpoint (display: none) never take the blob.
                if (self.isActive && anchor.getClientRects().length > 0) activeAnchor = anchor;
              },
            })
          );
        });
        ScrollTrigger.refresh();
      });
      gsap.to(intro, { value: 1, duration: reduce ? 0 : 2.2, ease: "expo.out", delay: 0.15 });
      gsap.to(pointsUniforms.uOpacity, { value: 0.55, duration: reduce ? 0 : 2.5, ease: "power2.out" });
    });

    /* ---- Frame loop ---- */
    const tick = (_time: number, deltaMs: number) => {
      if (document.hidden) return;
      const dt = Math.min(deltaMs / 1000, 0.05);
      if (!reduce) elapsed += dt;

      // Target from the active anchor's live rect.
      let tx = current.x, ty = current.y, tr = current.r, tRing = current.ring, tAmp = current.amp;
      if (activeAnchor) {
        const rect = activeAnchor.getBoundingClientRect();
        const ds = activeAnchor.dataset;
        const scale = Number(ds.blobScale ?? 1);
        tx = ((rect.left + rect.width / 2) / window.innerWidth - 0.5) * view.w;
        ty = -((rect.top + rect.height / 2) / window.innerHeight - 0.5) * view.h;
        tr = (Math.min(rect.width, rect.height) / 2 / window.innerWidth) * view.w * scale;
        tRing = Number(ds.blobRing ?? 1);
        tAmp = Number(ds.blobAmp ?? 0.26);
      }

      const follow = reduce || first ? 1 : 1 - Math.pow(0.0009, dt);
      first = false;
      current.x += (tx - current.x) * follow;
      current.y += (ty - current.y) * follow;
      current.r += (tr - current.r) * follow;
      current.ring += (tRing - current.ring) * follow * 0.6;
      current.amp += (tAmp - current.amp) * follow;

      // Scroll velocity agitates the surface and stretches the blob.
      const lenis = getLenis();
      const v = reduce ? 0 : Math.min(Math.abs(lenis?.velocity ?? 0) * 0.006, 0.3);
      velocityBoost += (v - velocityBoost) * 0.08;

      pointer.sx += (pointer.x - pointer.sx) * 0.05;
      pointer.sy += (pointer.y - pointer.sy) * 0.05;

      const r = Math.max(current.r, 0.0001) * intro.value;
      group.position.set(current.x + pointer.sx * r * 0.08, current.y + pointer.sy * r * 0.08, 0);
      group.scale.set(r, r * (1 + velocityBoost * 0.35), r);

      blob.rotation.y = elapsed * 0.12 + pointer.sx * 0.6;
      blob.rotation.x = pointer.sy * -0.4;
      ringA.rotation.z = elapsed * 0.25;
      ringB.rotation.z = -elapsed * 0.18;
      ringA.rotation.x = 1.2 + pointer.sy * 0.25;
      ringB.rotation.y = -0.5 + pointer.sx * 0.25;
      ringMaterial.opacity = 0.32 * current.ring * intro.value;

      blobUniforms.uTime.value = elapsed;
      blobUniforms.uAmp.value = current.amp + velocityBoost;

      pointsUniforms.uTime.value = elapsed;
      pointsUniforms.uScroll.value = window.scrollY * 0.0016;
      points.position.x = pointer.sx * -0.25;
      points.position.y = pointer.sy * -0.18;

      renderer.render(scene, camera);
    };
    gsap.ticker.add(tick);

    return () => {
      offReady();
      gsap.ticker.remove(tick);
      triggers.forEach((t) => t.kill());
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("themechange", onTheme);
      blobGeometry.dispose();
      blobMaterial.dispose();
      ringGeometryA.dispose();
      ringGeometryB.dispose();
      ringMaterial.dispose();
      pointsGeometry.dispose();
      (points.material as THREE.Material).dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={hostRef} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10" />;
};

export default Scene;
