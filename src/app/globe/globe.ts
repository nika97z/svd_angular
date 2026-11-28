import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import { geoEquirectangular, geoGraticule, geoOrthographic, geoPath } from 'd3';
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';

/**
 * World land outlines (Natural Earth 1:110m via the world-atlas package), served from public/.
 * Relative to <base href>, so it also works when the site lives in a sub-folder (GitHub Pages).
 */
const LAND_URL = 'data/land-110m.json';
/** Points spread evenly over the sphere; only the ones on land are drawn. */
const DOT_COUNT = 35_000;
/** Size of the off-screen map used to test whether a point is on land. */
const RASTER_SIZE = 800;

/** The rotating dotted globe on the home page. Drag to spin it. */
@Component({
  selector: 'app-globe',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<canvas #canvas aria-hidden="true"></canvas>',
  styleUrl: './globe.scss',
})
export class Globe {
  private readonly canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly destroyRef = inject(DestroyRef);
  private destroyed = false;

  constructor() {
    this.destroyRef.onDestroy(() => (this.destroyed = true));
    afterNextRender(() => void this.start());
  }

  private async start(): Promise<void> {
    const canvas = this.canvasRef().nativeElement;
    const context = canvas.getContext('2d');
    if (!context) return;

    let topology: Topology;
    try {
      const response = await fetch(LAND_URL);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      topology = await response.json();
    } catch (error) {
      console.warn('Globe: could not load the map data.', error);
      return;
    }
    // The visitor may have left the page while the map was downloading.
    if (this.destroyed) return;

    const dots = landDots(topology);
    const projection = geoOrthographic().clipAngle(90);
    const path = geoPath(projection, context);
    const graticule = geoGraticule().step([15, 15])();
    const sphere = { type: 'Sphere' } as const;
    const autoRotate = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    let size = 0;
    let lambda = 0;
    let phi = 10;
    let dragging = false;
    let previousX = 0;
    let previousY = 0;
    let visible = true;
    let frame = 0;
    let lastTime: number | null = null;

    const draw = () => {
      if (!size) return;
      projection.rotate([lambda, -phi]);
      context.clearRect(0, 0, size, size);

      context.beginPath();
      path(graticule);
      context.strokeStyle = 'rgba(255,255,255,0.35)';
      context.lineWidth = 0.7;
      context.stroke();

      context.beginPath();
      path(sphere);
      context.strokeStyle = 'rgba(255,255,255,0.25)';
      context.lineWidth = 1;
      context.stroke();

      context.beginPath();
      path.pointRadius(0.9)(dots);
      context.fillStyle = '#fff';
      context.fill();
    };

    const tick = (time: number) => {
      frame = 0;
      if (this.destroyed || !visible) {
        lastTime = null;
        return;
      }
      const elapsed = lastTime === null ? 0 : time - lastTime;
      lastTime = time;
      if (autoRotate && !dragging) lambda += elapsed * 0.013;
      draw();
      if (autoRotate || dragging) schedule();
    };

    const schedule = () => {
      if (!frame && visible && !this.destroyed) frame = requestAnimationFrame(tick);
    };

    const resize = () => {
      size = canvas.clientWidth;
      canvas.width = Math.round(size * pixelRatio);
      canvas.height = Math.round(size * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      projection.scale(size / 2).translate([size / 2, size / 2]);
      draw();
    };

    // Only animate while the globe is on screen.
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
    });
    visibilityObserver.observe(canvas);

    const listeners = new AbortController();
    const { signal } = listeners;
    canvas.addEventListener(
      'pointerdown',
      (event) => {
        dragging = true;
        previousX = event.clientX;
        previousY = event.clientY;
        canvas.setPointerCapture(event.pointerId);
        if (event.pointerType === 'mouse') event.preventDefault();
        schedule();
      },
      { signal },
    );
    canvas.addEventListener(
      'pointermove',
      (event) => {
        if (!dragging) return;
        lambda += (event.clientX - previousX) * 0.3;
        phi = Math.max(-85, Math.min(85, phi + (event.clientY - previousY) * 0.3));
        previousX = event.clientX;
        previousY = event.clientY;
        schedule();
      },
      { signal },
    );
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
      canvas.addEventListener(type, () => (dragging = false), { signal });
    }

    this.destroyRef.onDestroy(() => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      listeners.abort();
    });

    resize();
    schedule();
    canvas.classList.add('on');
  }
}

/** Spreads points evenly over the sphere (golden-angle spiral) and keeps those that fall on land. */
function landDots(topology: Topology): GeoJSON.MultiPoint {
  const land = feature(topology, topology.objects['land'] as GeometryCollection);

  const raster = document.createElement('canvas');
  raster.width = raster.height = RASTER_SIZE;
  const rasterContext = raster.getContext('2d', { willReadFrequently: true })!;
  const equirectangular = geoEquirectangular()
    .scale(RASTER_SIZE / Math.PI / 2)
    .translate([RASTER_SIZE / 2, RASTER_SIZE / 2]);
  rasterContext.fillStyle = '#fff';
  rasterContext.beginPath();
  geoPath(equirectangular, rasterContext)(land);
  rasterContext.fill();
  const pixels = rasterContext.getImageData(0, 0, RASTER_SIZE, RASTER_SIZE).data;

  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const coordinates: [number, number][] = [];
  for (let i = 0; i < DOT_COUNT; i++) {
    const y = 1 - (i / (DOT_COUNT - 1)) * 2;
    const radius = Math.sqrt(1 - y * y);
    const theta = goldenAngle * i;
    const longitude =
      (Math.atan2(Math.sin(theta) * radius, Math.cos(theta) * radius) * 180) / Math.PI;
    const latitude = (Math.asin(y) * 180) / Math.PI;

    const point = equirectangular([longitude, latitude]);
    if (!point) continue;
    const x = Math.round(point[0]);
    const row = Math.round(point[1]);
    const onMap = x >= 0 && x < RASTER_SIZE && row >= 0 && row < RASTER_SIZE;
    if (onMap && pixels[(row * RASTER_SIZE + x) * 4 + 3] > 128)
      coordinates.push([longitude, latitude]);
  }
  return { type: 'MultiPoint', coordinates };
}
