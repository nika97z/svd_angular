import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  input,
  viewChild,
} from '@angular/core';
import * as THREE from 'three';

/** The decorative 3D "atom" behind the service page headline. Drag it to spin it. */
@Component({
  selector: 'app-atom',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<canvas #canvas aria-hidden="true"></canvas>',
  styleUrl: './atom.scss',
})
export class Atom {
  /** Rendering pauses while this is false (e.g. when the hero has scrolled out of view). */
  readonly active = input(true);
  private readonly canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  constructor() {
    const destroyRef = inject(DestroyRef);
    let scene: AtomScene | undefined;

    effect(() => scene?.setActive(this.active()));

    // WebGL only exists in the browser; this never runs during server rendering.
    afterNextRender(() => {
      try {
        scene = createAtomScene(this.canvasRef().nativeElement);
      } catch {
        // WebGL unavailable (old device, disabled GPU): the atom is decorative, so skip it.
        return;
      }
      scene.setActive(this.active());
      destroyRef.onDestroy(() => scene?.dispose());
    });
  }
}

interface AtomScene {
  setActive(active: boolean): void;
  dispose(): void;
}

const ORBIT_RADIUS = 4.3;
const BASE_TILT = Math.PI / 6;

/** One ring with a small moon travelling around it. Speeds are radians per frame. */
const ORBITS = [
  { tilt: BASE_TILT, color: 0xff5544, start: 0, speed: 0.01, spin: 0.04, ringOpacity: 0.6 },
  {
    tilt: BASE_TILT + Math.PI / 4,
    color: 0x00ffff,
    start: Math.PI * 1.2,
    speed: 0.008,
    spin: 0.035,
    ringOpacity: 0.5,
  },
  {
    tilt: BASE_TILT - Math.PI / 3,
    color: 0xffdd00,
    start: Math.PI * 0.5,
    speed: 0.012,
    spin: 0.03,
    ringOpacity: 0.4,
  },
];

function createAtomScene(canvas: HTMLCanvasElement): AtomScene {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
  camera.position.set(0, 3, 8);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  // Rendering above 2x costs a lot of GPU time for no visible gain.
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const blueLight = new THREE.PointLight(0x6699ff, 2, 20);
  blueLight.position.set(3, 4, 3);
  const pinkLight = new THREE.PointLight(0xff4466, 1.5, 20);
  pinkLight.position.set(-4, -2, 2);
  scene.add(blueLight, pinkLight);

  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.25, 64, 64),
    new THREE.MeshStandardMaterial({ color: 0x4477ff, roughness: 0.2, metalness: 0.6 }),
  );
  scene.add(core);

  const moons = ORBITS.map((orbit) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(ORBIT_RADIUS, 0.002, 8, 80),
      new THREE.MeshBasicMaterial({
        color: 0x000000,
        transparent: true,
        opacity: orbit.ringOpacity,
      }),
    );
    ring.rotation.x = Math.PI / 2; // lie flat
    ring.rotation.y = orbit.tilt;
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 32, 32),
      new THREE.MeshStandardMaterial({ color: orbit.color, roughness: 0.3, metalness: 0.4 }),
    );
    scene.add(ring, moon);
    return { moon, orbit, angle: orbit.start };
  });

  const placeMoons = () => {
    for (const { moon, orbit, angle } of moons) {
      moon.position.set(
        Math.cos(angle) * ORBIT_RADIUS * Math.cos(orbit.tilt),
        Math.cos(angle) * ORBIT_RADIUS * Math.sin(orbit.tilt),
        Math.sin(angle) * ORBIT_RADIUS,
      );
    }
  };

  const autoMotion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  /** Rotation added per frame by dragging; it slowly decays so the atom coasts to a stop. */
  const spin = { x: 0, y: 0 };
  let dragging = false;
  let lastPointer = { x: 0, y: 0 };
  let active = false;
  let frame = 0;

  const tick = () => {
    frame = 0;
    // Skip work while paused or hidden (the canvas is display:none on phones).
    if (!active || !canvas.clientWidth) return;

    scene.rotation.y += spin.y;
    scene.rotation.x += spin.x;
    spin.x *= 0.95;
    spin.y *= 0.95;

    if (autoMotion) {
      core.rotation.y += 0.003;
      for (const entry of moons) {
        entry.angle += entry.orbit.speed;
        entry.moon.rotation.y += entry.orbit.spin;
      }
      placeMoons();
    }

    renderer.render(scene, camera);
    const coasting = Math.abs(spin.x) + Math.abs(spin.y) > 1e-4;
    if (autoMotion || dragging || coasting) schedule();
  };

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };

  const resize = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    renderer.render(scene, camera);
    schedule();
  };

  const listeners = new AbortController();
  const { signal } = listeners;
  canvas.addEventListener(
    'pointerdown',
    (event) => {
      dragging = true;
      lastPointer = { x: event.clientX, y: event.clientY };
      canvas.setPointerCapture(event.pointerId);
      schedule();
    },
    { signal },
  );
  canvas.addEventListener(
    'pointermove',
    (event) => {
      if (!dragging) return;
      spin.y = (event.clientX - lastPointer.x) * 0.01;
      spin.x = (event.clientY - lastPointer.y) * 0.01;
      lastPointer = { x: event.clientX, y: event.clientY };
      schedule();
    },
    { signal },
  );
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
    canvas.addEventListener(type, () => (dragging = false), { signal });
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  placeMoons();
  resize();

  return {
    setActive(value: boolean) {
      active = value;
      if (active) schedule();
    },
    dispose() {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      listeners.abort();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          (object.material as THREE.Material).dispose();
        }
      });
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
