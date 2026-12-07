'use client';

import { useEffect, useRef } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// VERTEX SHADER
// a_pos    — logical-pixel screen position of the particle
// a_life   — normalised life [1..0], 1 = freshly emitted
// a_size   — base diameter in logical pixels
// a_bright — per-particle brightness scalar
// ─────────────────────────────────────────────────────────────────────────────
const VERT = `
  precision highp float;

  attribute vec2  a_pos;
  attribute float a_life;
  attribute float a_size;
  attribute float a_bright;

  uniform vec2  u_res;   // logical canvas dimensions (width, height)
  uniform float u_dpr;   // devicePixelRatio for physical point-size

  varying float v_life;
  varying float v_bright;

  void main() {
    // Assign varyings BEFORE using them
    v_life   = a_life;
    v_bright = a_bright;

    // Convert logical pixels → clip space (y-up in WebGL)
    vec2 clip = (a_pos / u_res) * 2.0 - 1.0;
    clip.y    = -clip.y;

    gl_Position  = vec4(clip, 0.0, 1.0);

    // Particles start at full size and gently shrink as they die
    gl_PointSize = a_size * (0.25 + a_life * 0.75) * u_dpr;
  }
`;

// ─────────────────────────────────────────────────────────────────────────────
// FRAGMENT SHADER
// Two-layer radial falloff for soft HDR bloom appearance.
// Additive blending is set on the GL state — no alpha-multiply tricks needed.
// ─────────────────────────────────────────────────────────────────────────────
const FRAG = `
  precision highp float;

  varying float v_life;
  varying float v_bright;

  void main() {
    // gl_PointCoord is [0..1] × [0..1] within the point sprite
    vec2  c = gl_PointCoord - 0.5;   // centre at (0,0)
    float d = length(c) * 2.0;       // 0 at centre, 1 at edge

    // Wide soft halo  +  tight bright core  =  feathered glow
    float halo = exp(-d * d * 2.8);
    float core = exp(-d * d * 16.0);

    // Squared life gives a fast bright start → long fading tail
    float lifeAlpha = v_life * v_life;
    float alpha     = (halo * 0.50 + core * 0.50) * lifeAlpha * v_bright;

    // Discard nearly-transparent frags for performance
    if (alpha < 0.004) discard;

    // Slightly cooler halo, pure white core — maintains white-only spec
    vec3 col = mix(vec3(0.85, 0.90, 1.0), vec3(1.0), core);

    gl_FragColor = vec4(col, alpha);
  }
`;

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────
const MAX_PARTICLES = 3000;
const STRIDE        = 5; // floats per particle: x, y, life, size, bright

// ─────────────────────────────────────────────────────────────────────────────
// CPU particle state (private to the effect)
// ─────────────────────────────────────────────────────────────────────────────
interface Pt {
  x: number; y: number;
  vx: number; vy: number;
  life: number; maxLife: number;
  size: number; bright: number;
  alive: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────
export default function CursorParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    // Respect accessibility preference
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio ?? 1, 3);

    // ── WebGL context ──────────────────────────────────────────────────────
    const gl = canvas.getContext('webgl', {
      alpha:              true,
      premultipliedAlpha: false,
      antialias:          false,
      depth:              false,
      stencil:            false,
    });
    if (!gl) { console.warn('CursorParticles: WebGL unavailable'); return; }

    // ── Shader compilation ─────────────────────────────────────────────────
    const compileShader = (src: string, type: number): WebGLShader | null => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.error('[CursorParticles] shader:', gl.getShaderInfoLog(sh));
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compileShader(VERT, gl.VERTEX_SHADER);
    const fs = compileShader(FRAG, gl.FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error('[CursorParticles] link:', gl.getProgramInfoLog(prog));
      return;
    }
    gl.useProgram(prog);

    // ── Blending — SRC_ALPHA + ONE = additive / HDR bloom ─────────────────
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    gl.clearColor(0, 0, 0, 0);

    // ── Attribute / uniform locations ──────────────────────────────────────
    const aPos    = gl.getAttribLocation(prog, 'a_pos');
    const aLife   = gl.getAttribLocation(prog, 'a_life');
    const aSize   = gl.getAttribLocation(prog, 'a_size');
    const aBright = gl.getAttribLocation(prog, 'a_bright');
    const uRes    = gl.getUniformLocation(prog, 'u_res');
    const uDpr    = gl.getUniformLocation(prog, 'u_dpr');

    // ── VBO — interleaved: [x, y, life, size, bright] ─────────────────────
    const gpuBuf  = new Float32Array(MAX_PARTICLES * STRIDE);
    const vbo     = gl.createBuffer();
    if (!vbo) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, gpuBuf, gl.DYNAMIC_DRAW);

    const bpe    = Float32Array.BYTES_PER_ELEMENT;
    const stride = STRIDE * bpe;

    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos,    2, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(aLife);
    gl.vertexAttribPointer(aLife,   1, gl.FLOAT, false, stride, 2 * bpe);
    gl.enableVertexAttribArray(aSize);
    gl.vertexAttribPointer(aSize,   1, gl.FLOAT, false, stride, 3 * bpe);
    gl.enableVertexAttribArray(aBright);
    gl.vertexAttribPointer(aBright, 1, gl.FLOAT, false, stride, 4 * bpe);

    // ── Resize ─────────────────────────────────────────────────────────────
    let W = 0, H = 0;
    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.style.width  = W + 'px';
      canvas.style.height = H + 'px';
      canvas.width        = Math.round(W * dpr);
      canvas.height       = Math.round(H * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    // ── Particle pool (ring buffer) ────────────────────────────────────────
    const pool: Pt[] = Array.from({ length: MAX_PARTICLES }, () => ({
      x: 0, y: 0, vx: 0, vy: 0,
      life: 0, maxLife: 60,
      size: 4, bright: 1,
      alive: false,
    }));
    let head = 0; // next slot to overwrite

    const emit = (
      x: number, y: number,
      cvx: number, cvy: number,
      count: number,
    ) => {
      for (let i = 0; i < count; i++) {
        const p       = pool[head % MAX_PARTICLES];
        head++;

        const angle   = Math.random() * Math.PI * 2;
        const scatter = Math.random() * 4.5;
        const life    = 38 + Math.random() * 52; // 38–90 frames ≈ 0.6–1.5s

        p.x       = x + Math.cos(angle) * scatter;
        p.y       = y + Math.sin(angle) * scatter;
        // Inherit cursor velocity with randomised kick
        p.vx      = cvx * 0.40 + (Math.random() - 0.5) * 2.4;
        p.vy      = cvy * 0.40 + (Math.random() - 0.5) * 2.4;
        p.life    = life;
        p.maxLife = life;
        p.size    = 2.0 + Math.random() * 6.5;   // 2–8.5 px (spec: 2–8)
        p.bright  = 0.55 + Math.random() * 0.45;
        p.alive   = true;
      }
    };

    // ── Mouse tracking ─────────────────────────────────────────────────────
    // Smooth exponential moving average on velocity for organic feel
    let curX = -9999, curY = -9999;
    let cvx  = 0, cvy = 0;
    let prevX = -9999, prevY = -9999;

    const onMove = (e: MouseEvent) => {
      const nx = e.clientX, ny = e.clientY;
      if (prevX > -9000) {
        const rawVX = nx - prevX;
        const rawVY = ny - prevY;
        cvx = cvx * 0.28 + rawVX * 0.72; // fast-responding EMA
        cvy = cvy * 0.28 + rawVY * 0.72;
      }
      curX  = nx; curY = ny;
      prevX = nx; prevY = ny;
    };
    window.addEventListener('mousemove', onMove, { passive: true });

    // ── Visibility / tab pause ─────────────────────────────────────────────
    let raf: number;
    let tabVisible = true;
    const onVis = () => { tabVisible = !document.hidden; };
    document.addEventListener('visibilitychange', onVis);

    // ── Main animation loop ────────────────────────────────────────────────
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!tabVisible) return;

      // Emit particles proportional to speed
      if (curX > -9000) {
        const speed = Math.sqrt(cvx * cvx + cvy * cvy);
        // 2 particles when idle/slow → 24 at peak velocity
        const count = Math.round(2 + Math.min(22, speed * 0.82));
        emit(curX, curY, cvx, cvy, count);
      }

      // Gradually drain cursor velocity between move events
      cvx *= 0.78;
      cvy *= 0.78;

      // Update pool → pack active particles into GPU buffer
      let n = 0;
      for (let i = 0; i < MAX_PARTICLES; i++) {
        const p = pool[i];
        if (!p.alive) continue;

        p.life -= 1;
        if (p.life <= 0) { p.alive = false; continue; }

        // Air drag
        p.vx *= 0.960;
        p.vy *= 0.960;

        // Brownian turbulence — creates the natural swirling
        p.vx += (Math.random() - 0.5) * 0.20;
        p.vy += (Math.random() - 0.5) * 0.20;

        p.x += p.vx;
        p.y += p.vy;

        // Write to interleaved GPU buffer
        const off   = n * STRIDE;
        const lifeR = p.life / p.maxLife; // 1 → 0
        gpuBuf[off]     = p.x;
        gpuBuf[off + 1] = p.y;
        gpuBuf[off + 2] = lifeR * lifeR; // squared: bright start, long tail
        gpuBuf[off + 3] = p.size;
        gpuBuf[off + 4] = p.bright;
        n++;
      }

      // Draw
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (n === 0) return;

      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, gpuBuf.subarray(0, n * STRIDE));

      gl.uniform2f(uRes, W, H);
      gl.uniform1f(uDpr, dpr);
      gl.drawArrays(gl.POINTS, 0, n);
    };

    raf = requestAnimationFrame(tick);

    // ── Cleanup ────────────────────────────────────────────────────────────
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize',    resize);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('visibilitychange', onVis);
      gl.deleteBuffer(vbo);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(prog);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position:      'fixed',
        inset:         0,
        zIndex:        9999,
        pointerEvents: 'none',
        background:    'transparent',
        display:       'block',
      }}
    />
  );
}
