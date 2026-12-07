'use client';

import { useEffect, useRef } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// VERTEX SHADER  (shared by both passes)
// A simple full-screen quad — position comes from the JS side as a_pos
// ─────────────────────────────────────────────────────────────────────────────
const VERT = `
  attribute vec2 a_pos;
  void main() {
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

// ─────────────────────────────────────────────────────────────────────────────
// UPDATE / DISSIPATION SHADER  (renders into the off-screen FBO)
//
// Each frame it:
//  1. Reads the previous trail texture and multiplies by u_dissipation
//     → this causes the trail to fade toward black over time.
//  2. Adds a Gaussian "splat" centred on the LERP'd mouse position.
//     → radius and brightness scale with cursor velocity.
//
// Tweakable uniforms (set from JS constants below):
//   u_dissipation  — per-frame fade multiplier.  Raise → longer trail.
//   u_radius       — Gaussian half-width in UV space.  Raise → fatter brush.
//   u_strength     — peak splat brightness.  Raise → brighter trail.
// ─────────────────────────────────────────────────────────────────────────────
const UPDATE_FRAG = `
  precision highp float;

  uniform sampler2D u_prev;         // previous frame's trail (FBO texture)
  uniform vec2      u_res;          // simulation texture resolution (pixels)
  uniform vec2      u_mouse;        // LERP'd mouse — normalised [0..1], y-up
  uniform float     u_vel;          // smoothed cursor speed scalar

  // ── TWEAKABLE ─────────────────────────────────────────────────────────────
  uniform float u_dissipation;      // per-frame fade: 0.93 = fast, 0.98 = slow
  uniform float u_radius;           // base Gaussian radius in UV space
  uniform float u_strength;         // base splat peak brightness
  // ─────────────────────────────────────────────────────────────────────────

  void main() {
    vec2 uv = gl_FragCoord.xy / u_res;

    // 1. Read previous frame and apply dissipation (fade out over time)
    vec3 trail = texture2D(u_prev, uv).rgb * u_dissipation;

    // 2. Build the new Gaussian splat at the LERP'd mouse position.
    //    Correct for aspect ratio so the splat looks circular, not oval.
    vec2  d  = uv - u_mouse;
    d.x     *= u_res.x / u_res.y;

    //    Velocity widens the brush: fast cursor → bigger, brighter smear.
    float r  = u_radius + u_vel * 0.005;
    float g  = exp(-dot(d, d) / (r * r));       // Gaussian kernel
    float s  = g * (u_strength + u_vel * 0.08); // velocity boosts brightness

    trail   += vec3(s);
    trail    = clamp(trail, 0.0, 1.0);

    gl_FragColor = vec4(trail, 1.0);             // alpha always 1 in sim
  }
`;

// ─────────────────────────────────────────────────────────────────────────────
// DISPLAY SHADER  (renders the FBO texture to the transparent screen canvas)
//
// Converts the accumulated RGB trail energy into a white glowing overlay.
// The non-linear (pow) alpha gives a bright core + soft feathered edges,
// creating the HDR "bloom" look without a separate blur pass.
// ─────────────────────────────────────────────────────────────────────────────
const DISPLAY_FRAG = `
  precision highp float;

  uniform sampler2D u_trail;        // finished simulation texture
  uniform vec2      u_res;          // canvas resolution (physical pixels)

  void main() {
    vec2  uv  = gl_FragCoord.xy / u_res;
    vec3  t   = texture2D(u_trail, uv).rgb;

    // Perceptual luminance of the trail energy
    float lum = dot(t, vec3(0.299, 0.587, 0.114));

    // Slightly cooler (blue-white) halo blending to pure white core
    vec3  col = mix(vec3(0.80, 0.90, 1.0), vec3(1.0, 1.0, 1.0), lum * lum);

    // pow(lum, 0.5) = square-root curve → bright core, long soft tail
    float alpha = pow(clamp(lum, 0.0, 1.0), 0.50) * 0.85;

    gl_FragColor = vec4(col, alpha);
  }
`;

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────
interface FBO {
  fbo: WebGLFramebuffer;
  tex: WebGLTexture;
}

// ─────────────────────────────────────────────────────────────────────────────
// ── TWEAKABLE JS CONSTANTS ───────────────────────────────────────────────────
//
//   LERP_SPEED    controls the "buttery drag" of the trail.
//                 0.05 = very heavy / slow,   0.15 = snappy
//
//   DISSIPATION   per-frame fade multiplier applied in the sim shader.
//                 0.93 = trail vanishes fast,  0.975 = long lingering trail
//
//   RADIUS        Gaussian half-width in normalised UV space.
//                 0.008 = hairline,  0.030 = thick smear
//
//   STRENGTH      Peak brightness injected each frame at the cursor.
//                 0.4 = subtle,  1.2 = intense
//
//   SIM_SCALE     Simulation texture resolution relative to screen.
//                 0.5 = half-res (fast),  1.0 = full-res (sharp)
// ─────────────────────────────────────────────────────────────────────────────
const LERP_SPEED  = 0.080;
const DISSIPATION = 0.955;
const RADIUS      = 0.016;
const STRENGTH    = 0.70;
const SIM_SCALE   = 0.5;

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────
export default function CursorFluidTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const DPR = Math.min(window.devicePixelRatio ?? 1, 2);

    // ── WebGL context (alpha:true → transparent overlay on the page) ─────────
    const gl = canvas.getContext('webgl', {
      alpha:              true,
      premultipliedAlpha: false,
      antialias:          false,
      depth:              false,
      stencil:            false,
    });
    if (!gl) { console.warn('[CursorFluidTrail] WebGL unavailable'); return; }

    gl.clearColor(0, 0, 0, 0); // transparent clear

    // ── Shader compilation helpers ───────────────────────────────────────────
    const compile = (src: string, type: number): WebGLShader | null => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.error('[CursorFluidTrail] shader compile:', gl.getShaderInfoLog(sh));
        return null;
      }
      return sh;
    };

    const buildProgram = (vertSrc: string, fragSrc: string): WebGLProgram | null => {
      const vs = compile(vertSrc, gl.VERTEX_SHADER);
      const fs = compile(fragSrc, gl.FRAGMENT_SHADER);
      if (!vs || !fs) return null;
      const p = gl.createProgram();
      if (!p) return null;
      gl.attachShader(p, vs);
      gl.attachShader(p, fs);
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        console.error('[CursorFluidTrail] link:', gl.getProgramInfoLog(p));
        return null;
      }
      return p;
    };

    const updateProg  = buildProgram(VERT, UPDATE_FRAG);
    const displayProg = buildProgram(VERT, DISPLAY_FRAG);
    if (!updateProg || !displayProg) return;

    // ── Full-screen quad buffer  (-1,-1) → (1,1) ────────────────────────────
    const quadBuf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1,  1, -1,  -1,  1,  1,  1]),
      gl.STATIC_DRAW,
    );

    const bindQuad = (prog: WebGLProgram) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      const loc = gl.getAttribLocation(prog, 'a_pos');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    };

    // ── FBO / texture factory ────────────────────────────────────────────────
    const makeFBO = (w: number, h: number): FBO => {
      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);

      const fbo = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);

      // Clear to opaque black so the initial dissipation pass starts clean
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.clearColor(0, 0, 0, 0); // restore transparent clear for screen

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return { fbo, tex };
    };

    // ── Ping-pong FBO pair ───────────────────────────────────────────────────
    // fboRead  → shader reads the previous trail from here
    // fboWrite → shader writes the updated trail here
    // They are swapped every frame.
    let simW = 0, simH = 0;
    let fboRead: FBO, fboWrite: FBO;

    // ── Canvas / FBO resize ──────────────────────────────────────────────────
    let screenW = 0, screenH = 0;

    const resize = () => {
      screenW = window.innerWidth;
      screenH = window.innerHeight;
      canvas.style.width  = screenW + 'px';
      canvas.style.height = screenH + 'px';
      canvas.width        = Math.round(screenW * DPR);
      canvas.height       = Math.round(screenH * DPR);

      // Simulation runs at SIM_SCALE × screen resolution for performance
      simW = Math.round(screenW * SIM_SCALE);
      simH = Math.round(screenH * SIM_SCALE);
      fboRead  = makeFBO(simW, simH);
      fboWrite = makeFBO(simW, simH);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    // ── Mouse tracking ───────────────────────────────────────────────────────
    let rawX = 0.5, rawY = 0.5;   // raw normalised [0..1], y-up
    let lX   = 0.5, lY   = 0.5;  // LERP'd (interpolated) position
    let plX  = 0.5, plY  = 0.5;  // previous LERP position (for velocity)
    let vel  = 0;                 // smoothed cursor speed

    const onMove = (e: MouseEvent) => {
      rawX = e.clientX / screenW;
      rawY = 1.0 - e.clientY / screenH; // flip Y: WebGL y-up, DOM y-down
    };
    window.addEventListener('mousemove', onMove, { passive: true });

    // ── Uniform location cache ───────────────────────────────────────────────
    const ul = (p: WebGLProgram, n: string) => gl.getUniformLocation(p, n);

    // Update pass uniforms
    const upPrev  = ul(updateProg,  'u_prev');
    const upRes   = ul(updateProg,  'u_res');
    const upMouse = ul(updateProg,  'u_mouse');
    const upVel   = ul(updateProg,  'u_vel');
    const upDiss  = ul(updateProg,  'u_dissipation');
    const upRad   = ul(updateProg,  'u_radius');
    const upStr   = ul(updateProg,  'u_strength');

    // Display pass uniforms
    const dpTrail = ul(displayProg, 'u_trail');
    const dpRes   = ul(displayProg, 'u_res');

    // ── Animation loop ───────────────────────────────────────────────────────
    let raf: number;
    let tabVis = true;
    const onVis = () => { tabVis = !document.hidden; };
    document.addEventListener('visibilitychange', onVis);

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!tabVis) return;

      // ── LERP: interpolate toward raw mouse with buttery lag ────────────────
      plX = lX; plY = lY;
      lX += (rawX - lX) * LERP_SPEED;  // ← LERP_SPEED = "viscosity" dial
      lY += (rawY - lY) * LERP_SPEED;

      // ── Velocity: distance moved this frame, smoothed via EMA ─────────────
      const dx = lX - plX, dy = lY - plY;
      const spd = Math.sqrt(dx * dx + dy * dy) * 1200; // scale to usable range
      vel += (spd - vel) * 0.18;                        // EMA smoothing

      // ════════════════════════════════════════════════════════════════════════
      //  PASS 1 — SIMULATION (off-screen, no blending)
      //   Read from fboRead.tex → dissipate + add splat → write to fboWrite
      // ════════════════════════════════════════════════════════════════════════
      gl.disable(gl.BLEND);                         // ← critical: no blending in sim
      gl.bindFramebuffer(gl.FRAMEBUFFER, fboWrite.fbo);
      gl.viewport(0, 0, simW, simH);

      gl.useProgram(updateProg);
      bindQuad(updateProg);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, fboRead.tex);
      gl.uniform1i(upPrev, 0);
      gl.uniform2f(upRes,   simW, simH);
      gl.uniform2f(upMouse, lX,   lY);
      gl.uniform1f(upVel,   vel);
      gl.uniform1f(upDiss,  DISSIPATION);  // ← dial 1: trail length
      gl.uniform1f(upRad,   RADIUS);       // ← dial 2: brush thickness
      gl.uniform1f(upStr,   STRENGTH);     // ← dial 3: brightness

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      // Swap read ↔ write for next frame
      const tmp = fboRead;
      fboRead   = fboWrite;
      fboWrite  = tmp;

      // ════════════════════════════════════════════════════════════════════════
      //  PASS 2 — DISPLAY (to transparent screen canvas, additive blending)
      //   Read from fboRead.tex (the freshly-updated simulation)
      //   Render white glow on transparent background
      // ════════════════════════════════════════════════════════════════════════
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);           // additive → natural glow/bloom
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(displayProg);
      bindQuad(displayProg);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, fboRead.tex);
      gl.uniform1i(dpTrail, 0);
      gl.uniform2f(dpRes, canvas.width, canvas.height);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    raf = requestAnimationFrame(tick);

    // ── Cleanup ──────────────────────────────────────────────────────────────
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize',    resize);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('visibilitychange', onVis);
      gl.deleteBuffer(quadBuf);
      gl.deleteProgram(updateProg);
      gl.deleteProgram(displayProg);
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
