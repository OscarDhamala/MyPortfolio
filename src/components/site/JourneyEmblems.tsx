import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { gsap, prefersReducedMotion } from "@/lib/motion";

/*
  One shared WebGL canvas draws a small 3D emblem into every Journey card.
  Each card holds an empty [data-emblem] slot; every frame the renderer scissors a
  viewport to that slot's live rect, so the emblems follow the horizontal pan and the
  3D swing of their cards without a canvas (and GPU context) per card.

  Emblems rest still. They only move when someone drags them: the drag rotates them,
  releasing lets them coast and spring back, and their small details (tassel, cursor,
  orbiting stars) animate in proportion to that interaction energy.
*/

type EmblemKind = "laptop" | "code" | "sparkle" | "trophy" | "cap";

interface Mats {
  dark: THREE.MeshPhysicalMaterial;
  accent: THREE.MeshPhysicalMaterial;
  accentDouble: THREE.MeshPhysicalMaterial;
  light: THREE.MeshPhysicalMaterial;
  screen: THREE.MeshPhysicalMaterial;
  all: THREE.Material[];
}

/** t: interaction clock (only advances while active). e: interaction energy, 0 at rest. */
type Update = (t: number, e: number) => void;

const cssColor = (name: string) => {
  const [h, s, l] = getComputedStyle(document.documentElement).getPropertyValue(name).trim().split(/\s+/);
  return new THREE.Color().setStyle(`hsl(${h}, ${s}, ${l})`, THREE.SRGBColorSpace);
};

const makeMats = (accent: THREE.Color): Mats => {
  const dark = new THREE.MeshPhysicalMaterial({ color: "#16161a", metalness: 0.65, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15, transparent: true });
  const accentMat = new THREE.MeshPhysicalMaterial({ color: accent, metalness: 0.45, roughness: 0.28, clearcoat: 0.8, emissive: accent, emissiveIntensity: 0.12, transparent: true });
  const light = new THREE.MeshPhysicalMaterial({ color: "#e8e8e4", metalness: 0.15, roughness: 0.35, clearcoat: 0.6, transparent: true });
  const screen = new THREE.MeshPhysicalMaterial({ color: "#09090b", metalness: 0.2, roughness: 0.12, clearcoat: 1, transparent: true });
  // The trophy cup is an open lathe surface, so its inner wall needs back faces too.
  const accentDouble = accentMat.clone();
  accentDouble.side = THREE.DoubleSide;
  return { dark, accent: accentMat, accentDouble, light, screen, all: [dark, accentMat, accentDouble, light, screen] };
};

const extrude = (shape: THREE.Shape, depth: number, bevel = 0.06) => {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 24 });
  g.center();
  return g;
};

const polygon = (points: [number, number][]) => new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));

const starShape = (r: number, pinch: number) => {
  const s = new THREE.Shape();
  s.moveTo(0, r);
  s.quadraticCurveTo(pinch, pinch, r, 0);
  s.quadraticCurveTo(pinch, -pinch, 0, -r);
  s.quadraticCurveTo(-pinch, -pinch, -r, 0);
  s.quadraticCurveTo(-pinch, pinch, 0, r);
  return s;
};

/* ---------- Emblems ---------- */

// Software Engineer: an open laptop with syntax-highlighted code on the screen.
const buildLaptop = (m: Mats) => {
  const g = new THREE.Group();

  const base = new THREE.Mesh(new RoundedBoxGeometry(2.4, 0.1, 1.6, 3, 0.045), m.dark);
  g.add(base);
  const keys = new THREE.InstancedMesh(new RoundedBoxGeometry(0.15, 0.025, 0.13, 2, 0.01), m.light, 40);
  const dummy = new THREE.Object3D();
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 10; c++) {
      dummy.position.set(-0.9 + c * 0.2, 0.055, -0.55 + r * 0.17);
      dummy.updateMatrix();
      keys.setMatrixAt(r * 10 + c, dummy.matrix);
    }
  }
  g.add(keys);
  const pad = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.02, 0.34, 2, 0.01), m.screen);
  pad.position.set(0, 0.055, 0.5);
  g.add(pad);

  // Lid hinges at the back edge.
  const hinge = new THREE.Group();
  hinge.position.set(0, 0.05, -0.8);
  const lid = new THREE.Mesh(new RoundedBoxGeometry(2.4, 1.55, 0.07, 3, 0.03), m.dark);
  lid.position.y = 0.775;
  hinge.add(lid);
  const screen = new THREE.Mesh(new RoundedBoxGeometry(2.2, 1.36, 0.02, 2, 0.008), m.screen);
  screen.position.set(0, 0.775, 0.04);
  hinge.add(screen);

  // Code: [indent, width, accent?] per segment, one row per line.
  const lines: [number, number, boolean][][] = [
    [[0, 0.32, true], [0.38, 0.5, false]],
    [[0.18, 0.26, false], [0.5, 0.62, true]],
    [[0.18, 0.7, false]],
    [[0.36, 0.3, true], [0.72, 0.38, false]],
    [[0.18, 0.46, false]],
    [[0, 0.16, true]],
  ];
  const lineGeo = new RoundedBoxGeometry(1, 0.075, 0.012, 1, 0.006);
  lines.forEach((segments, row) => {
    segments.forEach(([x, w, isAccent]) => {
      const seg = new THREE.Mesh(lineGeo, isAccent ? m.accent : m.light);
      seg.scale.x = w;
      seg.position.set(-0.92 + x + w / 2, 1.3 - row * 0.17, 0.056);
      hinge.add(seg);
    });
  });
  const cursor = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.11, 0.012), m.accent);
  cursor.position.set(-0.92 + 0.22, 1.3 - 5 * 0.17, 0.056);
  hinge.add(cursor);
  hinge.rotation.x = -0.22;
  g.add(hinge);

  g.rotation.x = 0.32;
  g.position.set(0, -0.62, 0);
  return {
    group: g,
    update: ((t, e) => {
      hinge.rotation.x = -0.22 - Math.sin(t * 3) * 0.08 * e;
      cursor.visible = e < 0.02 || Math.sin(t * 12) > 0;
    }) as Update,
  };
};

// Software Developer: a chunky </> code symbol.
const buildCode = (m: Mats) => {
  const g = new THREE.Group();
  const chevron = polygon([[0.42, 0.74], [-0.5, 0], [0.42, -0.74], [0.42, -0.42], [-0.1, 0], [0.42, 0.42]]);
  const left = new THREE.Mesh(extrude(chevron, 0.3, 0.06), m.dark);
  const right = new THREE.Mesh(extrude(chevron, 0.3, 0.06), m.dark);
  right.rotation.y = Math.PI;
  const slash = new THREE.Mesh(extrude(polygon([[0.16, 0.86], [0.42, 0.86], [-0.16, -0.86], [-0.42, -0.86]]), 0.3, 0.06), m.accent);
  left.position.x = -1.05;
  right.position.x = 1.05;
  g.add(left, slash, right);
  return {
    group: g,
    update: ((t, e) => {
      const spread = Math.abs(Math.sin(t * 4)) * 0.22 * e;
      left.position.x = -1.05 - spread;
      right.position.x = 1.05 + spread;
      slash.rotation.z = Math.sin(t * 3) * 0.25 * e;
    }) as Update,
  };
};

// AI content generation: a sparkle with two smaller ones nearby.
const buildSparkle = (m: Mats) => {
  const g = new THREE.Group();
  const main = new THREE.Mesh(extrude(starShape(1.1, 0.14), 0.16, 0.09), m.accent);
  main.rotation.y = 0.35;
  g.add(main);
  const orbit = new THREE.Group();
  const small = [
    { r: 0.36, pos: [1.15, 0.75, 0.2], mat: m.light },
    { r: 0.28, pos: [-1.1, -0.7, -0.1], mat: m.dark },
  ].map(({ r, pos, mat }) => {
    const s = new THREE.Mesh(extrude(starShape(r, 0.05), 0.06, 0.04), mat);
    s.position.set(pos[0], pos[1], pos[2]);
    orbit.add(s);
    return s;
  });
  g.add(orbit);
  return {
    group: g,
    update: ((t, e) => {
      main.scale.setScalar(1 + Math.sin(t * 5) * 0.06 * e);
      orbit.rotation.z = Math.sin(t * 1.5) * 0.9 * e;
      small.forEach((s, i) => (s.rotation.y = Math.sin(t * 3 + i) * 1.2 * e));
    }) as Update,
  };
};

// Startup festival: a trophy on a plinth.
const buildTrophy = (m: Mats) => {
  const g = new THREE.Group();
  const profile = [
    [0, -0.78], [0.52, -0.78], [0.52, -0.68], [0.36, -0.62], [0.3, -0.5], [0.12, -0.38], [0.1, -0.12],
    [0.2, -0.02], [0.45, 0.12], [0.66, 0.45], [0.74, 0.86], [0.78, 0.92], [0.7, 0.92], [0.64, 0.6], [0.4, 0.26], [0, 0.18],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  g.add(new THREE.Mesh(new THREE.LatheGeometry(profile, 72), m.accentDouble));
  // Half-ring handles whose open side faces the cup wall.
  [-1, 1].forEach((side) => {
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 16, 40, Math.PI), m.accent);
    handle.position.set(side * 0.66, 0.52, 0);
    handle.rotation.z = side > 0 ? -Math.PI / 2 : Math.PI / 2;
    g.add(handle);
  });
  const plinth = new THREE.Mesh(new RoundedBoxGeometry(1.25, 0.34, 1.25, 4, 0.06), m.dark);
  plinth.position.y = -0.96;
  g.add(plinth);
  const plate = new THREE.Mesh(new RoundedBoxGeometry(0.6, 0.12, 0.04, 2, 0.02), m.light);
  plate.position.set(0, -0.96, 0.64);
  g.add(plate);
  g.rotation.y = 0.5;
  return {
    group: g,
    update: ((t, e) => {
      g.position.y = 0.05 + Math.abs(Math.sin(t * 5)) * 0.1 * e;
    }) as Update,
  };
};

// Education: a graduation cap with a tassel that swings when handled.
const buildCap = (m: Mats) => {
  const g = new THREE.Group();
  const top = new THREE.Group();
  top.add(new THREE.Mesh(new RoundedBoxGeometry(2.1, 0.1, 2.1, 3, 0.03), m.dark));
  const button = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 24), m.accent);
  button.position.y = 0.08;
  top.add(button);
  top.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.08, 0), new THREE.Vector3(0.6, 0.08, 0.6), new THREE.Vector3(1.02, 0.07, 1.02)]), 32, 0.025, 8),
      m.accent
    )
  );
  const tassel = new THREE.Group();
  tassel.position.set(1.02, 0.06, 1.02);
  const string = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.55, 8), m.accent);
  string.position.y = -0.27;
  const tuft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.13, 0.36, 20), m.accent);
  tuft.position.y = -0.7;
  tassel.add(string, tuft);
  top.add(tassel);
  top.rotation.y = Math.PI / 4;
  const skull = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.8, 0.55, 48), m.dark);
  skull.position.y = -0.3;
  g.add(top, skull);
  g.rotation.x = 0.42;
  g.position.y = 0.2;
  return {
    group: g,
    update: ((t, e) => {
      tassel.rotation.z = Math.sin(t * 4) * 0.45 * e;
      tassel.rotation.x = Math.cos(t * 3.2) * 0.25 * e;
    }) as Update,
  };
};

const BUILDERS: Record<EmblemKind, (m: Mats) => { group: THREE.Group; update: Update }> = {
  laptop: buildLaptop,
  code: buildCode,
  sparkle: buildSparkle,
  trophy: buildTrophy,
  cap: buildCap,
};

interface Emblem {
  scene: THREE.Scene;
  holder: THREE.Group;
  mats: Mats;
  update: Update;
  slot: HTMLElement;
  panel: HTMLElement | null;
  // Drag physics
  rotY: number;
  rotX: number;
  velY: number;
  velX: number;
  dragging: boolean;
  lastX: number;
  lastY: number;
  energy: number;
  clock: number;
}

const JourneyEmblems = () => {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const section = document.getElementById("journey");
    const slots = Array.from(document.querySelectorAll<HTMLElement>("[data-emblem]"));
    if (!host || !section || slots.length === 0) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }
    const reduce = prefersReducedMotion();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.setScissorTest(true);
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const accent = cssColor("--accent");
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
    camera.position.set(0, 0, 6.6);

    const emblems: Emblem[] = slots.map((slot) => {
      const kind = (slot.dataset.emblem as EmblemKind) ?? "sparkle";
      const mats = makeMats(accent);
      const scene = new THREE.Scene();
      scene.environment = envTexture;
      const key = new THREE.DirectionalLight("#ffffff", 1.6);
      key.position.set(-3, 4, 5);
      const rim = new THREE.PointLight(accent, 18, 12);
      rim.position.set(3, -1, -2.5);
      scene.add(key, rim, new THREE.AmbientLight("#ffffff", 0.25));
      const built = BUILDERS[kind](mats);
      const holder = new THREE.Group();
      holder.add(built.group);
      scene.add(holder);
      built.update(0, 0);
      return {
        scene, holder, mats, update: built.update, slot, panel: slot.closest<HTMLElement>(".j-panel"),
        rotY: 0, rotX: 0, velY: 0, velX: 0, dragging: false, lastX: 0, lastY: 0, energy: 0, clock: 0,
      };
    });

    // Drag to spin. Horizontal drags rotate; vertical page scrolling on touch stays native (touch-action: pan-y).
    const cleanups: (() => void)[] = [];
    emblems.forEach((em) => {
      const down = (ev: PointerEvent) => {
        em.dragging = true;
        em.lastX = ev.clientX;
        em.lastY = ev.clientY;
        em.slot.setPointerCapture(ev.pointerId);
      };
      const move = (ev: PointerEvent) => {
        if (!em.dragging) return;
        const dx = ev.clientX - em.lastX;
        const dy = ev.clientY - em.lastY;
        em.lastX = ev.clientX;
        em.lastY = ev.clientY;
        em.velY = dx * 0.012;
        em.velX = dy * 0.008;
        em.rotY += em.velY;
        em.rotX = Math.max(-0.7, Math.min(0.7, em.rotX + em.velX));
      };
      const up = () => (em.dragging = false);
      em.slot.addEventListener("pointerdown", down);
      em.slot.addEventListener("pointermove", move);
      em.slot.addEventListener("pointerup", up);
      em.slot.addEventListener("pointercancel", up);
      cleanups.push(() => {
        em.slot.removeEventListener("pointerdown", down);
        em.slot.removeEventListener("pointermove", move);
        em.slot.removeEventListener("pointerup", up);
        em.slot.removeEventListener("pointercancel", up);
      });
    });

    const onResize = () => renderer.setSize(window.innerWidth, window.innerHeight);
    const onTheme = () => {
      const c = cssColor("--accent");
      emblems.forEach((e) => {
        [e.mats.accent, e.mats.accentDouble].forEach((mat) => {
          mat.color.copy(c);
          mat.emissive.copy(c);
        });
        e.scene.traverse((o) => o instanceof THREE.PointLight && o.color.copy(c));
      });
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("themechange", onTheme);

    let visible = false;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) {
        renderer.setScissor(0, 0, window.innerWidth, window.innerHeight);
        renderer.clear();
      }
    });
    io.observe(section);

    const tick = (_time: number, deltaMs: number) => {
      if (!visible || document.hidden) return;
      const dt = Math.min(deltaMs / 1000, 0.05);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      renderer.setScissor(0, 0, vw, vh);
      renderer.clear();

      emblems.forEach((em) => {
        // Release: coast, then spring back to the resting pose.
        if (!em.dragging) {
          if (reduce) {
            em.rotY = 0;
            em.rotX = 0;
            em.velY = em.velX = 0;
          } else {
            // Frame-rate independent damped spring (constants tuned at 60fps).
            const f = dt * 60;
            em.velY = em.velY * Math.pow(0.86, f) - em.rotY * 0.02 * f;
            em.velX = em.velX * Math.pow(0.84, f) - em.rotX * 0.03 * f;
            em.rotY += em.velY * f;
            em.rotX += em.velX * f;
            // Snap to an exact rest so a settled emblem stops redrawing differences.
            if (Math.abs(em.rotY) + Math.abs(em.rotX) + Math.abs(em.velY) + Math.abs(em.velX) < 0.0005) {
              em.rotY = em.rotX = em.velY = em.velX = 0;
            }
          }
        }
        const target = em.dragging ? 1 : Math.min(1, Math.abs(em.velY) * 25 + Math.abs(em.rotY) * 0.5 + Math.abs(em.rotX));
        em.energy += (target - em.energy) * (1 - Math.pow(0.9, dt * 60));
        if (em.energy < 0.002) em.energy = 0;
        if (em.energy > 0) em.clock += dt;

        const rect = em.slot.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > vh || rect.right < 0 || rect.left > vw || rect.width < 2 || rect.height < 2) return;

        em.update(em.clock, em.energy);

        // Follow the card: its scroll-driven swing (rotateY) and fade (opacity).
        const swing = em.panel ? Number(gsap.getProperty(em.panel, "rotateY")) || 0 : 0;
        const opacity = em.panel ? Number(gsap.getProperty(em.panel, "opacity")) : 1;
        em.mats.all.forEach((mat) => (mat.opacity = opacity));
        em.holder.rotation.y = THREE.MathUtils.degToRad(swing) + em.rotY;
        em.holder.rotation.x = em.rotX;
        em.holder.scale.setScalar(Math.min(1, rect.width / rect.height / 1.1));

        camera.aspect = rect.width / rect.height;
        camera.updateProjectionMatrix();
        const bottom = vh - rect.bottom;
        renderer.setViewport(rect.left, bottom, rect.width, rect.height);
        renderer.setScissor(rect.left, bottom, rect.width, rect.height);
        renderer.render(em.scene, camera);
      });
    };
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
      cleanups.forEach((fn) => fn());
      window.removeEventListener("resize", onResize);
      window.removeEventListener("themechange", onTheme);
      emblems.forEach((e) => {
        e.scene.traverse((o) => {
          if (o instanceof THREE.Mesh) o.geometry.dispose();
        });
        e.mats.all.forEach((mat) => mat.dispose());
      });
      envTexture.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={hostRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[5]" />;
};

export default JourneyEmblems;
