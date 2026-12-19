import React, {useEffect, useRef} from 'react';
import {
  BufferGeometry,
  CanvasTexture,
  Color,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  LineBasicMaterial,
  LineLoop,
  LineSegments,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Scene,
  SphereGeometry,
  WebGLRenderer,
} from 'three';
import {geoEquirectangular, geoPath} from 'd3-geo';

function mapLinear(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number
): number {
  if (inMax === inMin) return outMin;
  return outMin + ((value - inMin) / (inMax - inMin)) * (outMax - outMin);
}

function latLngToVec(lat: number, lng: number, radius: number): [number, number, number] {
  const latRad = lat * (Math.PI / 180);
  const lngRad = lng * (Math.PI / 180);
  return [
    Math.cos(latRad) * Math.sin(lngRad) * radius,
    Math.sin(latRad) * radius,
    Math.cos(latRad) * Math.cos(lngRad) * radius,
  ];
}

export interface GlobeBackgroundProps {
  background?: string;
  oceanColor?: string;
  dotColor?: string;
  outlineColor?: string;
  graticuleColor?: string;
  fill?: 'dots' | 'solid';
  speed?: number;
  density?: number;
  dotSize?: number;
  scale?: number;
  direction?: 'left' | 'right';
  showGrid?: boolean;
  showOutline?: boolean;
  compact?: boolean;
  className?: string;
}

const NATURAL_EARTH_URL =
  'https://raw.githubusercontent.com/martynafford/natural-earth-geojson/refs/heads/master/50m/physical/ne_50m_land.json';

let cachedLandPromise: Promise<GeoJSON.FeatureCollection | null> | null = null;
function fetchLandGeoJson(): Promise<GeoJSON.FeatureCollection | null> {
  if (!cachedLandPromise) {
    cachedLandPromise = fetch(NATURAL_EARTH_URL)
      .then((res) => (res.ok ? (res.json() as Promise<GeoJSON.FeatureCollection>) : null))
      .catch(() => null);
  }
  return cachedLandPromise;
}

export const GlobeBackground: React.FC<GlobeBackgroundProps> = ({
  background = '#04070f',
  oceanColor = '#081122',
  dotColor = '#e2f1ff',
  outlineColor = '#38bdf8',
  graticuleColor = '#334155',
  fill = 'dots',
  speed = 2.5,
  density = 7,
  dotSize = 5,
  scale = 9,
  direction = 'right',
  showGrid = true,
  showOutline = true,
  compact = false,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const liveRef = useRef({
    speed,
    direction,
    background,
  });
  liveRef.current = {speed, direction, background};

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let width = container.clientWidth || 800;
    let height = container.clientHeight || 600;
    let disposed = false;

    const scene = new Scene();
    const camera = new PerspectiveCamera(46, width / Math.max(1, height), 0.1, 100);
    const scaleMul = mapLinear(Math.max(1, Math.min(20, scale)), 1, 20, 0.45, 1.35);
    const globeRadius = 1.0 * scaleMul;
    camera.position.set(0, 0, compact ? 2.65 : 2.95);
    camera.lookAt(0, 0, 0);

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({antialias: true, alpha: true});
    } catch {
      return;
    }
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    const canvas = renderer.domElement;
    canvas.className = 'block w-full h-full';
    container.appendChild(canvas);

    const globeGroup = new Group();
    // Initial tilt matching Originkit's 23°, -23°
    globeGroup.rotation.x = 23 * (Math.PI / 180);
    globeGroup.rotation.y = -23 * (Math.PI / 180);
    scene.add(globeGroup);

    const disposables: {dispose: () => void}[] = [];

    // Subtle atmospheric outer ring glow
    const haloGeo = new SphereGeometry(globeRadius * 1.03, 48, 48);
    const haloMat = new MeshBasicMaterial({
      color: new Color(outlineColor),
      transparent: true,
      opacity: 0.08,
      depthWrite: false,
    });
    const haloMesh = new Mesh(haloGeo, haloMat);
    globeGroup.add(haloMesh);
    disposables.push(haloGeo, haloMat);

    // Ocean sphere
    const oceanGeo = new SphereGeometry(globeRadius * 0.996, compact ? 36 : 64, compact ? 36 : 64);
    const oceanMat = new MeshBasicMaterial({
      color: new Color(oceanColor),
      transparent: false,
    });
    const oceanMesh = new Mesh(oceanGeo, oceanMat);
    globeGroup.add(oceanMesh);
    disposables.push(oceanGeo, oceanMat);

    // Graticule grid (crisp LineSegments)
    if (showGrid) {
      const positions: number[] = [];
      const spacing = 15;
      const segs = 64;
      for (let lat = -75; lat <= 75; lat += spacing) {
        for (let i = 0; i < segs; i++) {
          const lng0 = (i / segs) * 360 - 180;
          const lng1 = ((i + 1) / segs) * 360 - 180;
          positions.push(
            ...latLngToVec(lat, lng0, globeRadius * 1.001),
            ...latLngToVec(lat, lng1, globeRadius * 1.001)
          );
        }
      }
      for (let lng = -180; lng < 180; lng += spacing) {
        for (let i = 0; i < segs; i++) {
          const lat0 = (i / segs) * 180 - 90;
          const lat1 = ((i + 1) / segs) * 180 - 90;
          positions.push(
            ...latLngToVec(lat0, lng, globeRadius * 1.001),
            ...latLngToVec(lat1, lng, globeRadius * 1.001)
          );
        }
      }
      const gridGeo = new BufferGeometry();
      gridGeo.setAttribute('position', new Float32BufferAttribute(positions, 3));
      const gridMat = new LineBasicMaterial({
        color: new Color(graticuleColor),
        transparent: true,
        opacity: 0.35,
      });
      globeGroup.add(new LineSegments(gridGeo, gridMat));
      disposables.push(gridGeo, gridMat);
    }

    // Build fallback procedural dot shell while GeoJSON loads (or if offline)
    const fallbackGroup = new Group();
    globeGroup.add(fallbackGroup);
    {
      const dotPos: number[] = [];
      const latStep = compact ? 15 : 10;
      for (let lat = -80; lat <= 80; lat += latStep) {
        const ringCount = Math.max(
          4,
          Math.round((Math.cos((lat * Math.PI) / 180) * 360) / latStep)
        );
        for (let i = 0; i < ringCount; i++) {
          const lng = (i / ringCount) * 360 - 180;
          dotPos.push(...latLngToVec(lat, lng, globeRadius * 1.003));
        }
      }
      const fbGeo = new SphereGeometry(globeRadius * 0.006, 6, 6);
      const fbMat = new MeshBasicMaterial({
        color: new Color(dotColor),
        transparent: true,
        opacity: 0.45,
      });
      const fbCount = dotPos.length / 3;
      const fbMesh = new InstancedMesh(fbGeo, fbMat, fbCount);
      const m = new Matrix4();
      for (let i = 0; i < fbCount; i++) {
        m.makeTranslation(dotPos[i * 3], dotPos[i * 3 + 1], dotPos[i * 3 + 2]);
        fbMesh.setMatrixAt(i, m);
      }
      fbMesh.instanceMatrix.needsUpdate = true;
      fallbackGroup.add(fbMesh);
      disposables.push(fbGeo, fbMat);
    }

    // Load Natural Earth land GeoJSON and build continents (outlines + dots/solid)
    void fetchLandGeoJson().then((land) => {
      if (disposed || !land || !Array.isArray(land.features)) return;
      fallbackGroup.visible = false;

      // Render land mask on an offscreen equirectangular canvas (fast O(1) dot lookup + solid texture)
      const maskW = compact ? 360 : 720;
      const maskH = compact ? 180 : 360;
      const maskCanvas = document.createElement('canvas');
      maskCanvas.width = maskW;
      maskCanvas.height = maskH;
      const ctx = maskCanvas.getContext('2d', {willReadFrequently: true});
      if (!ctx) return;

      const projection = geoEquirectangular().fitSize([maskW, maskH], {type: 'Sphere'});
      const pathGen = geoPath().projection(projection).context(ctx);

      if (fill === 'solid') {
        ctx.fillStyle = oceanColor;
        ctx.fillRect(0, 0, maskW, maskH);
        ctx.fillStyle = dotColor;
        ctx.beginPath();
        for (const feat of land.features) {
          pathGen(feat);
        }
        ctx.fill();

        const tex = new CanvasTexture(maskCanvas);
        const solidGeo = new SphereGeometry(globeRadius * 1.002, 64, 64);
        const solidMat = new MeshBasicMaterial({map: tex});
        const solidMesh = new Mesh(solidGeo, solidMat);
        // Align Three.js SphereGeometry UV with equirectangular lon=0
        solidMesh.rotation.y = -Math.PI / 2;
        globeGroup.add(solidMesh);
        disposables.push(tex, solidGeo, solidMat);
      } else {
        ctx.clearRect(0, 0, maskW, maskH);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        for (const feat of land.features) {
          pathGen(feat);
        }
        ctx.fill();
        const imgData = ctx.getImageData(0, 0, maskW, maskH).data;

        const degStep = compact
          ? mapLinear(Math.max(1, Math.min(10, density)), 1, 10, 9.5, 4.5)
          : mapLinear(Math.max(1, Math.min(10, density)), 1, 10, 6.2, 2.2);

        const coords: number[] = [];
        for (let lat = -84; lat <= 84; lat += degStep) {
          const cosLat = Math.max(0.15, Math.cos((lat * Math.PI) / 180));
          const lngStep = degStep / cosLat;
          for (let lng = -180; lng < 180; lng += lngStep) {
            const px = Math.floor(((lng + 180) / 360) * maskW);
            const py = Math.floor(((90 - lat) / 180) * maskH);
            if (px < 0 || px >= maskW || py < 0 || py >= maskH) continue;
            if (imgData[(py * maskW + px) * 4 + 3] > 90) {
              coords.push(...latLngToVec(lat, lng, globeRadius * 1.004));
            }
          }
        }

        const count = coords.length / 3;
        if (count > 0) {
          const rDot =
            globeRadius * mapLinear(Math.max(1, Math.min(10, dotSize)), 1, 10, 0.004, 0.015);
          const dotGeo = new SphereGeometry(rDot, 5, 5);
          const dotMat = new MeshBasicMaterial({color: new Color(dotColor)});
          const mesh = new InstancedMesh(dotGeo, dotMat, count);
          const m = new Matrix4();
          for (let i = 0; i < count; i++) {
            m.makeTranslation(coords[i * 3], coords[i * 3 + 1], coords[i * 3 + 2]);
            mesh.setMatrixAt(i, m);
          }
          mesh.instanceMatrix.needsUpdate = true;
          globeGroup.add(mesh);
          disposables.push(dotGeo, dotMat);
        }
      }

      // Continent outlines
      if (showOutline) {
        const outlineMat = new LineBasicMaterial({
          color: new Color(outlineColor),
          transparent: true,
          opacity: 0.55,
        });
        disposables.push(outlineMat);
        const step = compact ? 6 : 2;
        const addRing = (ring: number[][]) => {
          if (ring.length < 3) return;
          const pts: number[] = [];
          for (let i = 0; i < ring.length; i += step) {
            const [lng, lat] = ring[i];
            pts.push(...latLngToVec(lat, lng, globeRadius * 1.006));
          }
          if (pts.length < 9) return;
          const geo = new BufferGeometry();
          geo.setAttribute('position', new Float32BufferAttribute(pts, 3));
          globeGroup.add(new LineLoop(geo, outlineMat));
          disposables.push(geo);
        };
        for (const feat of land.features) {
          const geom = feat.geometry;
          if (!geom) continue;
          if (geom.type === 'Polygon') {
            for (const ring of geom.coordinates) addRing(ring);
          } else if (geom.type === 'MultiPolygon') {
            for (const poly of geom.coordinates) {
              for (const ring of poly) addRing(ring);
            }
          }
        }
      }
    });

    const handleResize = () => {
      if (disposed) return;
      width = container.clientWidth || 800;
      height = container.clientHeight || 600;
      camera.aspect = width / Math.max(1, height);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    let last = performance.now();
    let raf = 0;

    const animate = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      const {speed: spd, direction: dir} = liveRef.current;
      const radPerSec = mapLinear(Math.max(0, Math.min(10, spd)), 0, 10, 0, 0.55);
      globeGroup.rotation.y += (dir === 'left' ? -radPerSec : radPerSec) * dt;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      for (const item of disposables) item.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, [oceanColor, dotColor, outlineColor, graticuleColor, fill, density, dotSize, scale, showGrid, showOutline, compact]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden ${className}`}
      style={{
        background: `radial-gradient(circle at 50% 50%, ${oceanColor}66 0%, ${background} 72%)`,
      }}
    />
  );
};
