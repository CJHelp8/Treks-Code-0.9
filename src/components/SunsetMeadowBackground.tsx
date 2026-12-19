import React, {useEffect, useRef} from 'react';
import * as THREE from 'three';

type RGB = [number, number, number];

export interface SunsetMeadowBackgroundProps {
  className?: string;
  style?: React.CSSProperties;
  skyTop?: string;
  skyHorizon?: string;
  skyGlow?: string;
  grass?: number;
  flowers?: number;
  wind?: number;
  speed?: number;
  cloudSpeed?: number;
  dayCycle?: boolean;
  compact?: boolean;
}

const DEG = Math.PI / 180;
const CAM_H = 1;
const REF_H = 0.47;
const VOXEL = 0.036;
const CLOUD_D = 40;
const STRIDE = 14;
const K_GRASS = 0;
const K_FLOWER = 1;
const K_BLOCK = 2;
const K_CLOUD = 3;

function hex(s: string): RGB {
  const n = parseInt(s.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

const C = {
  sun: hex('#FFF7E8'),
  grassDark: hex('#172604'),
  grassMid: hex('#4A700E'),
  grassLight: hex('#8AAA18'),
  grassTip: hex('#CACC34'),
  groundDark: hex('#162404'),
  groundMid: hex('#34500E'),
  groundFar: hex('#647616'),
  dapple: hex('#B09A1C'),
  dirt: hex('#74491E'),
  dirtDark: hex('#4E3212'),
  turf: hex('#6A8216'),
  turf2: hex('#A4A026'),
  stem: hex('#4A8C24'),
  leaf: hex('#2C5A16'),
  hazeGold: hex('#E2A832'),
};

const DAY_SKY = {
  top: hex('#5E9BE6'),
  horizon: hex('#BCD9F2'),
  glow: hex('#FFF4DC'),
};
const NIGHT_SKY = {
  top: hex('#060A20'),
  horizon: hex('#1A2350'),
  glow: hex('#9DB0F0'),
};
const LIGHT_DAY: RGB = [1.1, 1.1, 1.08];
const LIGHT_NIGHT: RGB = [0.22, 0.27, 0.46];
const CLOUD_DAY: RGB = [1.04, 1.04, 1.04];
const CLOUD_NIGHT: RGB = [0.3, 0.34, 0.5];

const FLOWER_COLS = [
  '#E0402C',
  '#F08030',
  '#F08AB0',
  '#D04A9A',
  '#3C6AE0',
  '#7A4AD0',
  '#F6F0EA',
  '#F2C83A',
];

type FlowerRow = [number, number, number, number, string, string];

const HERO_FLOWERS: FlowerRow[] = [
  [0.118, 0.655, 0.04, 0.735, '#D8352A', '#F08030'],
  [0.03, 0.69, 0.036, 0.765, '#F07A30', '#F2C83A'],
  [0.3, 0.728, 0.05, 0.83, '#F6F0EE', '#F2C83A'],
  [0.847, 0.69, 0.022, 0.745, '#E0508A', '#F2C83A'],
  [0.905, 0.655, 0.038, 0.74, '#F0507A', '#F2C83A'],
  [0.935, 0.74, 0.046, 0.85, '#F6B83A', '#E09A2A'],
  [0.69, 0.79, 0.07, 0.975, '#FFF4EC', '#F4C24A'],
];
const FRONT_FLOWERS: FlowerRow[] = [
  [0.45, 1.0, 0.068, 1.16, '#E890B0', '#F2C83A'],
  [0.95, 0.965, 0.068, 1.16, '#F6C040', '#E09A2A'],
];
const MID_FLOWERS: FlowerRow[] = [
  [0.075, 0.603, 0.018, 0.64, '#D88AB8', '#F2C83A'],
  [0.45, 0.598, 0.021, 0.64, '#3A5AE0', '#F2C83A'],
  [0.67, 0.603, 0.018, 0.642, '#D83030', '#F2C83A'],
  [0.63, 0.632, 0.019, 0.672, '#F4F0EA', '#F2C83A'],
  [0.2, 0.62, 0.018, 0.66, '#F08030', '#F2C83A'],
  [0.88, 0.598, 0.016, 0.632, '#F2E6D2', '#F2C83A'],
  [0.94, 0.62, 0.016, 0.655, '#F2C83A', '#E86A2A'],
  [0.61, 0.567, 0.012, 0.592, '#E86A2A', '#F2C83A'],
  [0.4, 0.575, 0.013, 0.6, '#7A4AD0', '#F2C83A'],
];

interface CloudDef {
  ax: number;
  color: string;
  blocks: number[][];
}

const CLOUDS: CloudDef[] = [
  {
    ax: 1,
    color: '#F8D4B8',
    blocks: [
      [0.83, 0.024, 1.04, 0.127],
      [0.74, 0.078, 0.8, 0.098],
      [0.69, 0.098, 0.83, 0.127],
      [0.615, 0.122, 0.82, 0.18],
      [0.82, 0.122, 0.995, 0.17],
      [0.67, 0.17, 0.99, 0.21],
    ],
  },
  {
    ax: 0.3,
    color: '#F4B0BA',
    blocks: [
      [0.19, 0.255, 0.415, 0.288],
      [0.235, 0.243, 0.3, 0.256],
      [0.27, 0.232, 0.37, 0.256],
      [0.36, 0.246, 0.4, 0.256],
    ],
  },
  {
    ax: 0.83,
    color: '#FAF2F2',
    blocks: [
      [0.7, 0.318, 0.965, 0.352],
      [0.72, 0.308, 0.79, 0.319],
      [0.76, 0.296, 0.86, 0.319],
      [0.86, 0.302, 0.93, 0.319],
      [0.93, 0.311, 0.952, 0.319],
    ],
  },
];

const WIDE_CLOUDS = [
  {min: 1, def: 2, ax: 0.5, dy: -0.13, scale: 0.8},
  {min: 1.5, def: 1, ax: 0.66, dy: 0.05, scale: 0.9},
  {min: 2.2, def: 2, ax: 0.18, dy: -0.18, scale: 0.7},
];

const clamp = (v: number, a: number, b: number) =>
  Math.min(b, Math.max(a, Number.isFinite(v) ? v : a));
const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const shade = (a: RGB, k: number): RGB => [a[0] * k, a[1] * k, a[2] * k];

function parseColor(input: string | undefined, fallback: RGB): RGB {
  if (!input) return fallback;
  let s = input.trim();
  if (s[0] === '#') {
    let h = s.slice(1);
    if (h.length === 3 || h.length === 4) {
      h = h
        .split('')
        .map((c) => c + c)
        .join('');
    }
    const n = parseInt(h.slice(0, 6), 16);
    if (h.length >= 6 && !Number.isNaN(n)) {
      return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
    }
  }
  return fallback;
}

function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function vfovFor(aspect: number) {
  const t = clamp((aspect - 0.6) / 1.4, 0, 1);
  return 50 - 14 * t * t * (3 - 2 * t);
}

function put(
  o: number[],
  cx: number,
  cy: number,
  cz: number,
  sx: number,
  sy: number,
  sz: number,
  c: RGB,
  tip: number,
  rx: number,
  rz: number,
  h: number,
  kind: number
) {
  o.push(cx, cy, cz, sx, sy, sz, c[0], c[1], c[2], tip, rx, rz, h, kind);
}

function buildInstancedVoxels(
  data: number[],
  material: THREE.ShaderMaterial
): THREE.InstancedMesh {
  const count = Math.floor(data.length / STRIDE);
  const baseGeo = new THREE.BoxGeometry(1, 1, 1);
  const geo = baseGeo.clone();
  baseGeo.dispose();

  const centers = new Float32Array(count * 3);
  const sizes = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const meta = new Float32Array(count * 4);
  const kinds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const b = i * STRIDE;
    centers[i * 3] = data[b];
    centers[i * 3 + 1] = data[b + 1];
    centers[i * 3 + 2] = data[b + 2];
    sizes[i * 3] = data[b + 3];
    sizes[i * 3 + 1] = data[b + 4];
    sizes[i * 3 + 2] = data[b + 5];
    colors[i * 3] = data[b + 6];
    colors[i * 3 + 1] = data[b + 7];
    colors[i * 3 + 2] = data[b + 8];
    meta[i * 4] = data[b + 9]; // tip
    meta[i * 4 + 1] = data[b + 10]; // root x
    meta[i * 4 + 2] = data[b + 11]; // root z
    meta[i * 4 + 3] = data[b + 12]; // height
    kinds[i] = data[b + 13];
  }

  geo.setAttribute('aCenter', new THREE.InstancedBufferAttribute(centers, 3));
  geo.setAttribute('aSize', new THREE.InstancedBufferAttribute(sizes, 3));
  geo.setAttribute('aColor', new THREE.InstancedBufferAttribute(colors, 3));
  geo.setAttribute('aMeta', new THREE.InstancedBufferAttribute(meta, 4));
  geo.setAttribute('aKind', new THREE.InstancedBufferAttribute(kinds, 1));

  const mesh = new THREE.InstancedMesh(geo, material, count);
  mesh.frustumCulled = false;
  return mesh;
}

const VOXEL_VERT = `
attribute vec3 aCenter;
attribute vec3 aSize;
attribute vec3 aColor;
attribute vec4 aMeta;
attribute float aKind;

uniform float uTime;
uniform float uWind;
uniform float uCloudOffset;
uniform float uCloudWrap;
uniform vec2 uPointerWorld;
uniform float uPointerActive;

varying vec3 vColor;
varying vec3 vNormal;
varying float vTip;
varying float vKind;
varying float vDepth;

void main() {
  vec3 center = aCenter;
  vec3 pos = position * aSize;

  float tip = aMeta.x;
  float rx = aMeta.y;
  float rz = aMeta.z;
  float h = aMeta.w;
  float kind = aKind;

  if (kind < 1.5) {
    // Grass & flowers sway with rolling gusts
    float phase = rx * 0.55 + rz * 0.35;
    float gust = sin(uTime * 1.4 + phase) * 0.65 + sin(uTime * 2.9 + rx * 1.2 - rz * 0.8) * 0.35;
    float bend = (kind < 0.5 ? pow(max(tip, 0.0), 1.3) : 0.45) * h * 0.24 * uWind;
    center.x += gust * bend;
    center.z += cos(uTime * 1.1 + phase * 0.8) * bend * 0.35;

    // Gentle parting around pointer
    if (uPointerActive > 0.01) {
      vec2 diff = vec2(rx, rz) - uPointerWorld;
      float dist = length(diff);
      float push = exp(-dist * dist * 0.45) * uPointerActive;
      vec2 dir = dist > 0.001 ? diff / dist : vec2(1.0, 0.0);
      center.x += dir.x * push * 0.42 * (kind < 0.5 ? (0.35 + tip * 0.65) : 0.3);
      center.z += dir.y * push * 0.42 * (kind < 0.5 ? (0.35 + tip * 0.65) : 0.3);
    }
  } else if (kind > 2.5) {
    // Clouds wrap horizontally
    float wrapSpan = max(uCloudWrap * 2.0, 20.0);
    center.x = mod(center.x + uCloudOffset + uCloudWrap, wrapSpan) - uCloudWrap;
  }

  vec4 worldPos = vec4(center + pos, 1.0);
  vec4 mvPos = viewMatrix * worldPos;
  gl_Position = projectionMatrix * mvPos;

  vColor = aColor;
  vNormal = normal;
  vTip = tip;
  vKind = kind;
  vDepth = -mvPos.z;
}
`;

const VOXEL_FRAG = `
uniform vec3 uLightTint;
uniform vec3 uCloudTint;
uniform vec3 uFogColor;
uniform vec3 uSunGlow;
uniform vec2 uSunDir;
uniform float uHaze;

varying vec3 vColor;
varying vec3 vNormal;
varying float vTip;
varying float vKind;
varying float vDepth;

void main() {
  vec3 col = vColor;
  vec3 n = normalize(vNormal);

  if (vKind > 2.5) {
    // Voxel clouds: peach-lit undersides and soft sun faces
    float bottom = max(-n.y, 0.0);
    float top = max(n.y, 0.0);
    float side = abs(n.x) * 0.08;
    col *= uCloudTint;
    col = mix(col, uSunGlow, bottom * 0.28 + side * 0.5);
    col *= 0.9 + top * 0.14;
    float cloudFog = smoothstep(32.0, 72.0, vDepth) * 0.2;
    col = mix(col, uFogColor, cloudFog);
  } else {
    float topLight = max(n.y, 0.0);
    float sideLight = abs(n.x) * 0.5 + abs(n.z) * 0.35;
    float shadeF = 0.72 + topLight * 0.34 + sideLight * 0.1;
    col *= uLightTint * shadeF;
    if (vKind < 0.5) {
      // Warm rim on grass tips
      col = mix(col, uSunGlow, pow(max(vTip, 0.0), 2.4) * 0.22);
    }
    float fogAmt = smoothstep(4.5, 46.0, vDepth) * (0.28 + uHaze * 0.42);
    col = mix(col, uFogColor, clamp(fogAmt, 0.0, 0.85));
  }

  gl_FragColor = vec4(col, 1.0);
}
`;

export const SunsetMeadowBackground: React.FC<SunsetMeadowBackgroundProps> = ({
  className,
  style,
  skyTop = '#E2A8AE',
  skyHorizon = '#F8A68E',
  skyGlow = '#FFCB8C',
  grass = 5,
  flowers = 3.7,
  wind = 7,
  speed = 6,
  cloudSpeed = 3,
  dayCycle = false,
  compact = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const propsRef = useRef({
    skyTop,
    skyHorizon,
    skyGlow,
    grass,
    flowers,
    wind,
    speed,
    cloudSpeed,
    dayCycle,
  });
  propsRef.current = {
    skyTop,
    skyHorizon,
    skyGlow,
    grass,
    flowers,
    wind,
    speed,
    cloudSpeed,
    dayCycle,
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = Math.max(container.clientWidth || 800, 120);
    const height = Math.max(container.clientHeight || 500, 80);
    const aspect = width / height;
    const hFrac = 0.5;
    const f = 0.5 / Math.tan((vfovFor(aspect) * DEG) / 2);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl && !compact,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(
      isSoftwareGl || compact ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(vfovFor(aspect), aspect, 0.1, 140);
    camera.position.set(0, CAM_H, 0);
    camera.lookAt(0, CAM_H, -10);

    // Sky gradient dome (background quad placed far behind)
    const skyMat = new THREE.ShaderMaterial({
      depthWrite: false,
      depthTest: false,
      uniforms: {
        uTop: {value: new THREE.Color(...parseColor(skyTop, hex('#E2A8AE')))},
        uHorizon: {
          value: new THREE.Color(...parseColor(skyHorizon, hex('#F8A68E'))),
        },
        uGlow: {value: new THREE.Color(...parseColor(skyGlow, hex('#FFCB8C')))},
        uSunPos: {value: new THREE.Vector2(0.24, 0.56)},
        uNight: {value: 0},
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.9999, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uHorizon;
        uniform vec3 uGlow;
        uniform vec2 uSunPos;
        uniform float uNight;
        varying vec2 vUv;
        void main() {
          float up = smoothstep(0.42, 0.98, vUv.y);
          vec3 col = mix(uHorizon, uTop, up);
          // Warm sunset glow halo + square voxel sun
          vec2 d = (vUv - uSunPos);
          d.x *= 1.35;
          float dist = length(d);
          col += uGlow * exp(-dist * 3.8) * (0.42 - uNight * 0.25);
          float sq = max(abs(d.x), abs(d.y));
          float disc = 1.0 - smoothstep(0.036, 0.04, sq);
          vec3 sunCol = mix(vec3(1.0, 0.97, 0.9), vec3(0.84, 0.9, 1.0), uNight);
          col = mix(col, sunCol, disc * 0.96);

          // Soft twinkling stars at night
          if (uNight > 0.05 && vUv.y > 0.5) {
            vec2 gv = floor(vUv * vec2(120.0, 70.0));
            float h = fract(sin(dot(gv, vec2(127.1, 311.7))) * 43758.5453);
            if (h > 0.992) {
              col += vec3(0.85, 0.9, 1.0) * uNight * (h - 0.992) * 110.0;
            }
          }
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const skyGeo = new THREE.PlaneGeometry(2, 2);
    const skyMesh = new THREE.Mesh(skyGeo, skyMat);
    skyMesh.frustumCulled = false;
    skyMesh.renderOrder = -10;
    scene.add(skyMesh);

    // Ground plane with subtle tiled grass + dirt path
    const groundGeo = new THREE.PlaneGeometry(140, 80);
    groundGeo.rotateX(-Math.PI / 2);
    groundGeo.translate(0, 0, -34);
    const groundMat = new THREE.ShaderMaterial({
      uniforms: {
        uLightTint: {value: new THREE.Color(1, 0.94, 0.88)},
        uFogColor: {
          value: new THREE.Color(...parseColor(skyHorizon, hex('#F8A68E'))),
        },
        uHaze: {value: 0.5},
      },
      vertexShader: `
        varying vec3 vWorld;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorld = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uLightTint;
        uniform vec3 uFogColor;
        uniform float uHaze;
        varying vec3 vWorld;
        void main() {
          vec2 tile = floor(vWorld.xz * 4.5);
          float h = fract(sin(dot(tile, vec2(12.9898, 78.233))) * 43758.5453);
          float d = -vWorld.z;
          vec3 col = mix(vec3(${C.groundDark.join(',')}), vec3(${C.groundMid.join(',')}), smoothstep(1.5, 9.0, d));
          col = mix(col, vec3(${C.groundFar.join(',')}), smoothstep(10.0, 38.0, d));
          col = mix(col, vec3(${C.dapple.join(',')}), smoothstep(0.65, 0.98, h) * 0.25);

          // Winding dirt path into the field
          float pathCenter = 0.22 + sin(d * 0.14) * 0.18;
          float pathMask = 1.0 - smoothstep(0.32, 0.56, abs(vWorld.x - pathCenter));
          pathMask *= 1.0 - smoothstep(5.5, 13.5, d);
          vec3 dirtCol = mix(vec3(${C.dirtDark.join(',')}), vec3(${C.dirt.join(',')}), h * 0.65 + 0.35);
          col = mix(col, dirtCol, pathMask * 0.92);

          col *= uLightTint;
          float fogAmt = smoothstep(5.0, 44.0, d) * (0.28 + uHaze * 0.45);
          col = mix(col, uFogColor, clamp(fogAmt, 0.0, 0.88));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    scene.add(groundMesh);

    // Build voxel field
    const rnd = mulberry32(7 * 9973 + 17);
    const toY = (fy: number) =>
      fy <= REF_H
        ? (fy * hFrac) / REF_H
        : hFrac + ((fy - REF_H) * (1 - hFrac)) / (1 - REF_H);
    const depthAt = (y: number) => (f * CAM_H) / Math.max(1e-4, y - hFrac);
    const wx = (x: number, d: number) => ((x - aspect / 2) / f) * d;
    const halfW = (d: number) => (aspect / 2 / f) * d;
    const heightAt = (y: number, d: number) => CAM_H - ((y - hFrac) / f) * d;
    const len = (s: number, d: number) => (s / f) * d;

    const dBottom = depthAt(1);
    const voxels: number[] = [];
    const v = VOXEL * (compact ? 1.25 : 1.05);
    const dens = clamp(grass, 0, 10) / 5;
    const flowerScale = clamp(flowers, 0, 10) / 5;

    const blade = (x: number, d: number, c: number, n: number, bright: boolean) => {
      const tone = bright ? 0.3 + rnd() * 0.7 : rnd();
      const body = mix(C.grassMid, C.grassLight, 0.1 + tone * 0.6);
      const slant = (rnd() - 0.5) * 0.45;
      for (let i = 0; i < n; i++) {
        const t = n > 1 ? i / (n - 1) : 1;
        let col = mix(C.grassDark, body, Math.min(1, 0.3 + t * 1.1));
        if (i === n - 1) col = mix(col, C.grassTip, 0.55);
        else if (i === n - 2) col = mix(col, C.grassTip, 0.2);
        const r = rnd();
        if (r < 0.18) col = shade(col, 0.78);
        else if (r < 0.28) col = mix(col, C.grassTip, 0.35);
        put(
          voxels,
          x + Math.round(i * slant) * c * 0.75,
          (i + 0.5) * c,
          -d,
          c * 0.85,
          c,
          c * 0.35,
          col,
          t,
          x,
          -d,
          (i + 0.5) * c,
          K_GRASS
        );
      }
    };

    // Grass rows
    if (dens > 0) {
      const maxRows = compact ? 14 : 26;
      let d = dBottom * 0.75;
      let rowCount = 0;
      const pathX = 0.08 * dBottom;
      const pathHalf = 0.17 * dBottom;
      while (d < 36 && rowCount < maxRows) {
        rowCount++;
        const c = v * Math.max(1, d / 11);
        const step = (compact ? 0.55 : 0.32) * (1 + d / 7.5);
        const sx = (c * (compact ? 3.2 : 2.1)) / Math.max(0.55, Math.sqrt(dens));
        const hw = halfW(d) + c * 3;
        const maxPerRow = compact ? 30 : 68;
        let colCount = 0;
        for (let x = -hw + rnd() * sx; x < hw && colCount < maxPerRow; x += sx * (0.65 + rnd() * 0.7)) {
          colCount++;
          const bd = d + rnd() * step;
          if (bd < 11.5 && Math.abs(x - pathX) < pathHalf + (rnd() - 0.5) * 0.2) {
            if (rnd() > 0.12) continue;
          }
          const clump =
            0.5 + 0.5 * Math.sin(x * 2.1 + bd * 0.8) * Math.sin(x * 0.6 - bd * 1.5);
          const tall = (0.2 + 0.08 / (bd / dBottom)) * (0.55 + 0.5 * rnd()) * (0.65 + 0.6 * clump);
          const n = Math.max(1, Math.min(compact ? 3 : 5, Math.round(tall / c)));
          blade(x, bd, c, n, bd < dBottom * 1.3);
        }
        d += step;
      }
    }

    // Blocky horizon hills & turf terraces
    const terraceDefs = [
      {x: -0.68, w: 0.42, h: 0.55, d: 34, c: C.turf},
      {x: -0.35, w: 0.52, h: 0.92, d: 36, c: C.turf2},
      {x: 0.18, w: 0.48, h: 0.48, d: 37, c: C.turf},
      {x: 0.58, w: 0.55, h: 0.78, d: 35, c: C.turf2},
      {x: 0.95, w: 0.44, h: 0.62, d: 34, c: C.turf},
    ];
    for (const td of terraceDefs) {
      const cx = td.x * halfW(td.d) * 1.65;
      const bw = td.w * halfW(td.d) * 0.9;
      put(voxels, cx, td.h * 0.5, -td.d, bw, td.h, 4.5, td.c, 0, cx, -td.d, td.h, K_BLOCK);
      put(
        voxels,
        cx,
        td.h + 0.16,
        -td.d + 0.15,
        bw * 1.03,
        0.32,
        4.6,
        mix(td.c, C.hazeGold, 0.25),
        0,
        cx,
        -td.d,
        td.h,
        K_BLOCK
      );
    }

    // Cross-petal voxel flowers
    const flower = (
      x: number,
      d: number,
      stemH: number,
      s: number,
      petal: RGB,
      centre: RGB,
      leafy: boolean
    ) => {
      const z = -d;
      const sw = s * 0.52;
      const n = Math.max(1, Math.min(compact ? 4 : 7, Math.round(stemH / sw)));
      const step = stemH / n;
      const stem = mix(C.stem, C.grassDark, rnd() * 0.25);
      for (let i = 0; i < n; i++) {
        const y = (i + 0.5) * step;
        put(
          voxels,
          x,
          y,
          z,
          sw,
          step,
          sw,
          i % 2 ? shade(stem, 0.9) : stem,
          0,
          x,
          z,
          y,
          K_FLOWER
        );
      }
      if (leafy && n > 2) {
        put(
          voxels,
          x - sw * 1.05,
          step * 1.8,
          z,
          sw * 1.05,
          sw * 0.85,
          sw * 1.05,
          C.leaf,
          0,
          x,
          z,
          step * 1.8,
          K_FLOWER
        );
        put(
          voxels,
          x + sw * 1.05,
          step * 2.5,
          z,
          sw * 1.05,
          sw * 0.85,
          sw * 1.05,
          C.leaf,
          0,
          x,
          z,
          step * 2.5,
          K_FLOWER
        );
      }
      const hc = stemH + s * 0.5;
      const r = s * 0.8;
      const up = r * 0.82;
      const fwd = r * 0.57;
      const petals: Array<[number, number, number]> = [
        [-r, 0, 0],
        [r, 0, 0],
        [0, up, -fwd],
        [0, -up, fwd],
      ];
      for (const [dx, dy, dz] of petals) {
        put(voxels, x + dx, hc + dy, z + dz, s, s, s, petal, 0, x, z, hc, K_FLOWER);
      }
      put(
        voxels,
        x,
        hc + s * 0.05,
        z + s * 0.5,
        s * 0.75,
        s * 0.75,
        s * 0.75,
        centre,
        0,
        x,
        z,
        hc,
        K_FLOWER
      );
    };

    const fromRow = (r: FlowerRow, sizeK: number, leafy: boolean) => {
      const d = depthAt(Math.min(0.98, Math.max(hFrac + 0.06, toY(r[3]))));
      const s = len(r[2] * 0.5 * sizeK, d);
      const top = Math.max(0.28, heightAt(toY(r[1]), d));
      flower(wx(r[0] * aspect, d), d, top, s, hex(r[4]), hex(r[5]), leafy);
    };

    if (flowerScale > 0) {
      for (const r of HERO_FLOWERS) fromRow(r, 1.05, true);
      if (!compact) {
        for (const r of MID_FLOWERS) fromRow(r, 1.0, false);
        for (const r of FRONT_FLOWERS) fromRow(r, 0.9, true);
      }
      const extraCount = Math.round((compact ? 12 : 28) * Math.min(2, flowerScale));
      for (let i = 0; i < extraCount; i++) {
        const d = 4.2 + rnd() * 20;
        const hw = halfW(d) * 0.95;
        const x = (rnd() * 2 - 1) * hw;
        const s = 0.08 + rnd() * 0.07;
        const stemH = 0.35 + rnd() * 0.42;
        const pCol = hex(FLOWER_COLS[Math.floor(rnd() * FLOWER_COLS.length)]);
        flower(x, d, stemH, s, pCol, hex('#F2C83A'), false);
      }
    }

    // Cube clouds from exact still layout tables
    const cloudHalf = halfW(CLOUD_D);
    const cloudWrap = cloudHalf + 18;
    const addCloudDef = (def: CloudDef, ax: number, dy = 0, scale = 1) => {
      const col = hex(def.color);
      for (const [x0, y0, x1, y1] of def.blocks) {
        const sx = len((x1 - x0) * 0.5 * scale, CLOUD_D) * aspect;
        const sy = len((y1 - y0) * scale, CLOUD_D);
        const cx =
          wx((ax + ((x0 + x1) * 0.5 - def.ax) * scale) * aspect, CLOUD_D);
        const cy = heightAt(toY((y0 + y1) * 0.5 + dy), CLOUD_D);
        put(voxels, cx, cy, -CLOUD_D, sx, sy, 3.6, col, 0, cx, -CLOUD_D, cy, K_CLOUD);
      }
    };
    for (const cd of CLOUDS) addCloudDef(cd, cd.ax);
    for (const wc of WIDE_CLOUDS) {
      if (aspect >= wc.min) addCloudDef(CLOUDS[wc.def], wc.ax, wc.dy, wc.scale);
    }

    const voxelMat = new THREE.ShaderMaterial({
      vertexShader: VOXEL_VERT,
      fragmentShader: VOXEL_FRAG,
      uniforms: {
        uTime: {value: 0},
        uWind: {value: clamp(wind, 0, 10) / 5},
        uCloudOffset: {value: 0},
        uCloudWrap: {value: cloudWrap},
        uPointerWorld: {value: new THREE.Vector2(0, -5)},
        uPointerActive: {value: 0},
        uLightTint: {value: new THREE.Color(1, 0.94, 0.88)},
        uCloudTint: {value: new THREE.Color(1, 0.96, 0.94)},
        uFogColor: {
          value: new THREE.Color(...parseColor(skyHorizon, hex('#F8A68E'))),
        },
        uSunGlow: {
          value: new THREE.Color(...parseColor(skyGlow, hex('#FFCB8C'))),
        },
        uSunDir: {value: new THREE.Vector2(-0.5, 0.2)},
        uHaze: {value: 0.5},
      },
    });

    const voxelMesh = buildInstancedVoxels(voxels, voxelMat);
    scene.add(voxelMesh);

    const ptr = {x: 0, y: 0, inside: false, active: 0};
    const onMove = (e: PointerEvent) => {
      const r = renderer.domElement.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      const inside =
        e.clientX >= r.left &&
        e.clientX <= r.right &&
        e.clientY >= r.top &&
        e.clientY <= r.bottom;
      ptr.inside = inside;
      if (inside) {
        const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
        const ny = (e.clientY - r.top) / r.height;
        ptr.x = nx * 4.5;
        ptr.y = -3.2 - ny * 5.2;
      }
    };
    const onLeave = () => {
      ptr.inside = false;
    };
    window.addEventListener('pointermove', onMove, {passive: true});
    document.addEventListener('pointerleave', onLeave);

    let raf = 0;
    let last = performance.now();
    let elapsed = 0;
    let cloudOff = 0;
    let dayHour = 18;
    let disposed = false;

    const resize = () => {
      if (disposed || !container) return;
      const w = Math.max(container.clientWidth || 800, 120);
      const h = Math.max(container.clientHeight || 500, 80);
      camera.aspect = w / h;
      camera.fov = vfovFor(camera.aspect);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(container);

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        raf = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          raf = window.setTimeout(poll, 8);
        } else {
          if (sync) gl.deleteSync(sync);
          raf = window.setTimeout(cb, 80);
        }
      };
      raf = window.setTimeout(poll, 8);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const p = propsRef.current;
      elapsed += dt * (clamp(p.speed, 0, 10) / 5);
      cloudOff += dt * (clamp(p.cloudSpeed, 0, 10) * 0.42);
      if (p.dayCycle) {
        dayHour = (dayHour + (dt * 24) / 70) % 24;
      } else {
        dayHour = 18;
      }

      // Compute sky blend for sunset vs day vs night
      const angle = ((dayHour - 6) / 24) * Math.PI * 2;
      const elev = Math.sin(angle); // +1 noon, 0 sunrise/sunset, -1 midnight
      const dayAmt = clamp(elev * 1.4, 0, 1);
      const nightAmt = clamp(-elev * 1.6, 0, 1);

      const sTop = parseColor(p.skyTop, hex('#E2A8AE'));
      const sHor = parseColor(p.skyHorizon, hex('#F8A68E'));
      const sGlow = parseColor(p.skyGlow, hex('#FFCB8C'));

      let topC = mix(sTop, DAY_SKY.top, dayAmt);
      topC = mix(topC, NIGHT_SKY.top, nightAmt);
      let horC = mix(sHor, DAY_SKY.horizon, dayAmt);
      horC = mix(horC, NIGHT_SKY.horizon, nightAmt);
      let glowC = mix(sGlow, DAY_SKY.glow, dayAmt);
      glowC = mix(glowC, NIGHT_SKY.glow, nightAmt);

      let lightC: RGB = mix([1, 0.92, 0.84], LIGHT_DAY, dayAmt);
      lightC = mix(lightC, LIGHT_NIGHT, nightAmt);
      let cldC: RGB = mix([1, 0.94, 0.9], CLOUD_DAY, dayAmt);
      cldC = mix(cldC, CLOUD_NIGHT, nightAmt);

      skyMat.uniforms.uTop.value.setRGB(topC[0], topC[1], topC[2]);
      skyMat.uniforms.uHorizon.value.setRGB(horC[0], horC[1], horC[2]);
      skyMat.uniforms.uGlow.value.setRGB(glowC[0], glowC[1], glowC[2]);
      skyMat.uniforms.uNight.value = nightAmt;
      const sunX = p.dayCycle ? 0.5 - Math.cos(angle) * 0.34 : 0.24;
      const sunY = p.dayCycle ? 0.52 + Math.abs(elev) * 0.32 : 0.56;
      skyMat.uniforms.uSunPos.value.set(sunX, sunY);

      groundMat.uniforms.uLightTint.value.setRGB(lightC[0], lightC[1], lightC[2]);
      groundMat.uniforms.uFogColor.value.setRGB(horC[0], horC[1], horC[2]);

      ptr.active += ((ptr.inside ? 1 : 0) - ptr.active) * Math.min(1, dt * 6);
      voxelMat.uniforms.uTime.value = elapsed;
      voxelMat.uniforms.uWind.value = clamp(p.wind, 0, 10) / 5;
      voxelMat.uniforms.uCloudOffset.value = cloudOff;
      voxelMat.uniforms.uPointerWorld.value.set(ptr.x, ptr.y);
      voxelMat.uniforms.uPointerActive.value = ptr.active;
      voxelMat.uniforms.uLightTint.value.setRGB(lightC[0], lightC[1], lightC[2]);
      voxelMat.uniforms.uCloudTint.value.setRGB(cldC[0], cldC[1], cldC[2]);
      voxelMat.uniforms.uFogColor.value.setRGB(horC[0], horC[1], horC[2]);
      voxelMat.uniforms.uSunGlow.value.setRGB(glowC[0], glowC[1], glowC[2]);

      renderer.render(scene, camera);
      if (isSoftwareGl || compact) afterDraw(tick);
      else raf = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(raf);
      ro?.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      skyGeo.dispose();
      skyMat.dispose();
      groundGeo.dispose();
      groundMat.dispose();
      voxelMesh.geometry.dispose();
      voxelMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [compact, flowers, grass]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={className}
      style={{
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        backgroundColor: skyHorizon,
        ...style,
      }}
    />
  );
};
