import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { ShaderId } from '../types/aestatic';
import { prefersReducedMotion } from '../lib/motion';

interface ShaderCanvasProps {
  shader: ShaderId;
  colorA: string;
  colorB: string;
  intensity?: number;
  className?: string;
  interactive?: boolean;
  isDark?: boolean;
}

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  varying vec2 vUv;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uMouse;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uIntensity;
  uniform int uMode;
  uniform float uIsDark;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
    vec2 uv = vUv;
    vec2 p = (uv - 0.5) * aspect;
    vec2 m = (uMouse - 0.5) * aspect;
    float dMouse = length(p - m);
    float ripple = sin(dMouse * 18.0 - uTime * 2.2) * exp(-dMouse * 4.2) * 0.025;

    float alpha = 0.0;
    vec3 col = mix(uColorA, uColorB, uv.x * 0.6 + uv.y * 0.4);

    if (uMode == 1) {
      // Guilloché currency wave interference
      float w1 = sin((uv.y * 28.0 + ripple * 16.0) + sin(uv.x * 11.0 + uTime * 0.35) * 1.45);
      float w2 = sin((uv.y * 28.0 - ripple * 14.0) - sin(uv.x * 11.0 - uTime * 0.28 + 1.57) * 1.45);
      float line1 = smoothstep(0.92, 0.99, abs(w1));
      float line2 = smoothstep(0.92, 0.99, abs(w2));
      float pattern = max(line1, line2 * 0.8);
      col = mix(uColorA, uColorB, smoothstep(0.0, 1.0, uv.y));
      alpha = pattern * (0.28 * uIntensity);
    } else if (uMode == 2) {
      // Topographic drifting isolines
      float n = fbm(p * 3.1 + vec2(uTime * 0.04, -uTime * 0.03) + ripple * 2.0);
      float contour = abs(fract(n * 9.0) - 0.5);
      float line = 1.0 - smoothstep(0.02, 0.065, contour);
      float shade = smoothstep(0.25, 0.78, n) * 0.12;
      col = mix(uColorA, uColorB, n);
      alpha = (line * 0.32 + shade) * uIntensity;
    } else if (uMode == 3) {
      // Lavender / atmospheric horizon glow
      vec2 glowCenter = vec2(0.5 + (uMouse.x - 0.5) * 0.2, 0.12);
      float dist = length((uv - glowCenter) * vec2(0.95, 1.35));
      float halo = smoothstep(0.95, 0.0, dist);
      float horizon = smoothstep(0.0, 0.55, 1.0 - uv.y);
      float shimmer = sin(uv.x * 6.0 + uTime * 0.4) * 0.04 + 0.96;
      col = mix(uColorA, uColorB, clamp(uv.y * 1.15 + 0.15, 0.0, 1.0));
      alpha = (halo * 0.55 + horizon * 0.14) * shimmer * uIntensity;
    } else if (uMode == 4) {
      // Drafting dot matrix with radial breathing mask
      vec2 grid = fract(uv * vec2(28.0 * aspect.x, 28.0)) - 0.5;
      float r = length(grid);
      float wave = sin(p.x * 4.5 + uTime * 0.5) * cos(p.y * 4.5 - uTime * 0.4) * 0.5 + 0.5;
      float dotMask = 1.0 - smoothstep(0.08 + wave * 0.05, 0.14 + wave * 0.05, r);
      float edgeFade = smoothstep(0.95, 0.25, length(p));
      col = mix(uColorA, uColorB, wave);
      alpha = dotMask * (0.28 + edgeFade * 0.18) * uIntensity;
    } else if (uMode == 5) {
      // Warm editorial halftone print-screen grain
      float cell = 22.0;
      vec2 st = uv * vec2(cell * aspect.x, cell);
      vec2 gv = fract(st) - 0.5;
      float grad = smoothstep(0.0, 1.0, uv.y * 0.75 + (1.0 - uv.x) * 0.25 + sin(uTime * 0.25) * 0.04);
      float radius = mix(0.06, 0.26, grad);
      float dotVal = 1.0 - smoothstep(radius - 0.04, radius + 0.04, length(gv));
      float micro = (hash(uv * 320.0 + fract(uTime)) - 0.5) * 0.08;
      col = mix(uColorA, uColorB, grad);
      alpha = clamp(dotVal * 0.22 + micro * 0.15, 0.0, 0.35) * uIntensity;
    }

    // Gentle fade boost on dark surfaces for visual balance
    if (uIsDark > 0.5) {
      alpha *= 1.18;
    }

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.85));
  }
`;

function modeForShader(shader: ShaderId): number {
  switch (shader) {
    case 'guilloche':
      return 1;
    case 'contours':
      return 2;
    case 'lavender-horizon':
      return 3;
    case 'dot-matrix':
      return 4;
    case 'halftone-warm':
      return 5;
    default:
      return 0;
  }
}

export const ShaderCanvas: React.FC<ShaderCanvasProps> = ({
  shader,
  colorA,
  colorB,
  intensity = 0.55,
  className = '',
  interactive = true,
  isDark = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const uniformsRef = useRef<{
    uTime: { value: number };
    uResolution: { value: THREE.Vector2 };
    uMouse: { value: THREE.Vector2 };
    uColorA: { value: THREE.Color };
    uColorB: { value: THREE.Color };
    uIntensity: { value: number };
    uMode: { value: number };
    uIsDark: { value: number };
  } | null>(null);

  const triggerRenderRef = useRef<(() => void) | null>(null);

  // Sync reactive props into shader uniforms without recreating WebGL context
  useEffect(() => {
    const u = uniformsRef.current;
    if (!u) return;
    u.uColorA.value.set(colorA);
    u.uColorB.value.set(colorB);
    u.uIntensity.value = intensity;
    u.uMode.value = modeForShader(shader);
    u.uIsDark.value = isDark ? 1.0 : 0.0;
    triggerRenderRef.current?.();
  }, [shader, colorA, colorB, intensity, isDark]);

  useEffect(() => {
    if (shader === 'none') return;
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let frameId = 0;

    // Detect software WebGL from renderer string
    const isSoftwareGl = (() => {
      try {
        const testCanvas = document.createElement('canvas');
        const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isSoftwareGl,
        preserveDrawingBuffer: true,
        powerPreference: 'default',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setClearColor(0x000000, 0);

    const rect = container.getBoundingClientRect();
    const width = Math.max(1, Math.floor(rect.width));
    const height = Math.max(1, Math.floor(rect.height));
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.pointerEvents = 'none';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const geometry = new THREE.PlaneGeometry(2, 2);

    const uniforms = {
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(width, height) },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uColorA: { value: new THREE.Color(colorA) },
      uColorB: { value: new THREE.Color(colorB) },
      uIntensity: { value: intensity },
      uMode: { value: modeForShader(shader) },
      uIsDark: { value: isDark ? 1.0 : 0.0 },
    };
    uniformsRef.current = uniforms;

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      depthWrite: false,
      depthTest: false,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const renderOnce = () => {
      if (disposed) return;
      renderer.render(scene, camera);
    };
    triggerRenderRef.current = renderOnce;

    const handleResize = () => {
      if (disposed || !container) return;
      const r = container.getBoundingClientRect();
      const w = Math.max(1, Math.floor(r.width));
      const h = Math.max(1, Math.floor(r.height));
      renderer.setSize(w, h, false);
      uniforms.uResolution.value.set(w, h);
      renderOnce();
    };

    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    const targetMouse = new THREE.Vector2(0.5, 0.5);
    const handlePointerMove = (e: PointerEvent) => {
      if (!interactive) return;
      const r = container.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      targetMouse.set(
        THREE.MathUtils.clamp((e.clientX - r.left) / r.width, 0, 1),
        THREE.MathUtils.clamp(1 - (e.clientY - r.top) / r.height, 0, 1)
      );
    };

    if (interactive) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
    }

    const reduced = prefersReducedMotion();
    const startTime = performance.now();

    function afterDraw(cb: () => void) {
      if (disposed) return;
      try {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (typeof gl.fenceSync === 'function') {
          const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          gl.flush();
          const poll = () => {
            if (disposed) {
              if (sync) gl.deleteSync(sync);
              return;
            }
            const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
            if (status === gl.UNSIGNALED) {
              frameId = window.setTimeout(poll, 8);
            } else {
              if (sync) gl.deleteSync(sync);
              frameId = window.setTimeout(cb, 110);
            }
          };
          frameId = window.setTimeout(poll, 8);
          return;
        }
      } catch {
        // fallback delay below
      }
      frameId = window.setTimeout(cb, 160);
    }

    function tick() {
      if (disposed) return;
      const elapsed = (performance.now() - startTime) * 0.001;
      uniforms.uTime.value = elapsed;
      uniforms.uMouse.value.lerp(targetMouse, 0.08);
      renderer.render(scene, camera);
      if (reduced) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      triggerRenderRef.current = null;
      uniformsRef.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      if (interactive) {
        window.removeEventListener('pointermove', handlePointerMove);
      }
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [shader, interactive]);

  if (shader === 'none') return null;

  if (webglFailed) {
    return (
      <div
        className={`pointer-events-none absolute inset-0 ${className}`}
        style={{
          background:
            shader === 'lavender-horizon'
              ? `radial-gradient(at 50% 100%, ${colorB}44, transparent 70%)`
              : `radial-gradient(${colorA}40 1px, transparent 1px)`,
          backgroundSize: shader === 'lavender-horizon' ? '100% 100%' : '14px 14px',
          opacity: intensity,
        }}
      />
    );
  }

  return <div ref={containerRef} className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} />;
};
