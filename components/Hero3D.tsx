"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Hero scene: real dish photos floating as gold-rimmed plates, with parallax, scroll tumble and sparkles.
export default function Hero3D() {
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return; // WebGL unavailable — the CSS emoji stickers stay as the fallback.
    }
    document.getElementById("top")?.classList.add("has-3d");

    // Phones: cap pixel ratio at 1.5 to keep it smooth and cool.
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, coarse ? 1.5 : 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    el.appendChild(renderer.domElement);
    renderer.domElement.setAttribute("aria-hidden", "true");

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
    camera.position.set(0, 0, 9);

    const key = new THREE.DirectionalLight(0xffe1a8, 2.2);
    key.position.set(3, 4, 5);
    scene.add(key, new THREE.AmbientLight(0xffffff, 0.25));

    const gold = new THREE.MeshStandardMaterial({ color: 0xf2b84b, metalness: 1, roughness: 0.22 });
    // root = layout (position/scale) + intro pop-in; tumble = scroll-driven motion.
    // Kept separate so the intro tween can never contaminate the scroll tween's start values.
    const root = new THREE.Group();
    const tumble = new THREE.Group();
    root.add(tumble);
    scene.add(root);

    // --- floating photo "plates": real dish photos on round discs with a gold rim and soft shadow ---
    const loader = new THREE.TextureLoader();
    const shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = shadowCanvas.height = 128;
    const g = shadowCanvas.getContext("2d")!;
    const grad = g.createRadialGradient(64, 64, 10, 64, 64, 64);
    grad.addColorStop(0, "rgba(0,0,0,0.65)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);

    type Plate = { group: THREE.Group; baseY: number; speed: number; phase: number };
    const plates: Plate[] = [];
    const makePlate = (src: string, r: number, x: number, y: number, z: number, speed: number, phase: number) => {
      const group = new THREE.Group();
      const tex = loader.load(src, () => gsap.from(group.scale, { x: 0, y: 0, z: 0, duration: 1.4, ease: "elastic.out(1, 0.6)", delay: phase * 0.12 }));
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      const disc = new THREE.Mesh(new THREE.CircleGeometry(r, 72), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55, metalness: 0, side: THREE.DoubleSide }));
      const rim = new THREE.Mesh(new THREE.TorusGeometry(r + 0.02, r * 0.045, 16, 96), gold);
      rim.position.z = 0.005;
      const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(r * 3, r * 3),
        new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }),
      );
      shadow.position.set(0.15 * r, -0.25 * r, -0.12);
      group.add(shadow, disc, rim);
      group.position.set(x, y, z);
      tumble.add(group);
      plates.push({ group, baseY: y, speed, phase });
    };
    makePlate("/menu/hero-pizza.jpg", 1.5, 0, 0, 0, 0.9, 0);
    makePlate("/menu/hero-fries.jpg", 0.85, -2.1, 1.5, -0.6, 1.2, 1);
    makePlate("/menu/hero-chai.jpg", 0.8, 2.0, -1.55, 0.3, 1.0, 2);
    makePlate("/menu/hero-noodles.jpg", 0.72, -1.9, -1.6, 0.2, 1.3, 3);
    makePlate("/menu/hero-potato.jpg", 0.62, 2.2, 1.6, -0.8, 1.1, 4);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.025, 12, 160), gold);
    ring.position.z = -1.5;
    tumble.add(ring);

    // --- sparkles ---
    const N = coarse ? 90 : 220;
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      // pseudo-random but stable spread
      pos[i * 3] = Math.sin(i * 12.9898) * 9;
      pos[i * 3 + 1] = Math.sin(i * 78.233) * 5;
      pos[i * 3 + 2] = Math.sin(i * 37.719) * 4 - 1;
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const sparkles = new THREE.Points(
      sg,
      new THREE.PointsMaterial({ color: 0xffd98a, size: 0.05, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    scene.add(sparkles);

    // --- layout: pizza on the right for wide screens, centred & smaller on phones ---
    const layout = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const narrow = w / h < 0.9;
      root.position.set(narrow ? 0.9 : 2.8, narrow ? 1.5 : 0, 0);
      root.scale.setScalar(narrow ? 0.5 : 0.8);
      el.style.opacity = narrow ? "0.3" : "1";
    };
    layout();
    const ro = new ResizeObserver(() => {
      layout();
      if (reduce) renderer.render(scene, camera);
    });
    ro.observe(el);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // --- GSAP: intro pop-in + scroll-linked tumble ---
    const ctx = gsap.context(() => {
      if (!reduce) {
        gsap.from(root.scale, { x: 0, y: 0, z: 0, duration: 1.6, ease: "elastic.out(1, 0.55)", delay: 0.2 });
        gsap.from(root.rotation, { y: -3, duration: 1.8, ease: "power3.out", delay: 0.2 });
        // Explicit start values (fromTo) so scrolling back to the top always restores the exact initial pose.
        const st = { trigger: "#top", start: "top top", end: "bottom top", scrub: 0.6 };
        gsap.fromTo(tumble.rotation, { x: 0, y: 0 }, { x: 1.1, y: 1.6, ease: "none", scrollTrigger: st });
        gsap.fromTo(tumble.position, { y: 0 }, { y: 2.2, ease: "none", scrollTrigger: st });
      }
    });

    // mouse parallax (eased)
    const mouse = { x: 0, y: 0 };
    const look = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    // render loop — paused while the hero is off-screen or the tab is hidden
    let raf = 0;
    let visible = true;
    const clock = new THREE.Clock();
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const t = clock.getElapsedTime();
      look.x += (mouse.x - look.x) * 0.05;
      look.y += (mouse.y - look.y) * 0.05;
      plates.forEach((p, i) => {
        p.group.position.y = p.baseY + Math.sin(t * p.speed + p.phase) * 0.14;
        // each plate tilts toward the cursor, with a slow idle wobble
        p.group.rotation.y = look.x * 0.45 + Math.sin(t * 0.5 + i) * 0.12;
        p.group.rotation.x = -look.y * 0.35 + Math.cos(t * 0.4 + i) * 0.08;
        p.group.rotation.z = Math.sin(t * 0.3 + i) * 0.08;
      });
      ring.rotation.z = t * 0.05;
      sparkles.rotation.y = t * 0.02;
      camera.position.x = look.x * 0.6;
      camera.position.y = -look.y * 0.4;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };
    if (reduce) renderer.render(scene, camera);
    else frame();

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0 });
    io.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      ctx.revert();
      window.removeEventListener("pointermove", onMove);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mt = m.material as THREE.Material | THREE.Material[] | undefined;
        (Array.isArray(mt) ? mt : mt ? [mt] : []).forEach((x) => x.dispose());
      });
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      document.getElementById("top")?.classList.remove("has-3d");
    };
  }, []);

  return <div ref={wrap} className="pointer-events-none absolute inset-0 -z-[5] transition-opacity" aria-hidden />;
}
