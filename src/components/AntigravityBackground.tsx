'use client';

import React, { useEffect, useRef, useState } from 'react';

// Fragment Shader source code
const FRAGMENT_SHADER_SOURCE = `
  precision mediump float;
  uniform vec2 u_resolution;
  uniform vec2 u_mouse;
  uniform float u_time;
  uniform vec2 u_ripple_origin;
  uniform float u_ripple_radius;
  uniform float u_ripple_strength;

  void main() {
      vec2 uv = gl_FragCoord.xy / u_resolution.xy;
      
      // Aspect ratio correction
      float aspect = u_resolution.x / u_resolution.y;
      vec2 uvCorrected = vec2(uv.x * aspect, uv.y);
      vec2 mouseCorrected = vec2(u_mouse.x * aspect, u_mouse.y);
      
      // Distance to mouse
      vec2 toMouse = uvCorrected - mouseCorrected;
      float dist = length(toMouse);
      
      // Ripple wave calculation
      vec2 rippleDir = uvCorrected - vec2(u_ripple_origin.x * aspect, u_ripple_origin.y);
      float distToRipple = length(rippleDir);
      float rippleWave = 0.0;
      
      if (u_ripple_radius > 0.0 && distToRipple < u_ripple_radius + 0.15 && distToRipple > u_ripple_radius - 0.15) {
          float distFromWave = abs(distToRipple - u_ripple_radius);
          float waveFade = 1.0 - smoothstep(0.0, 0.15, distFromWave);
          rippleWave = sin(distFromWave * 40.0) * waveFade * u_ripple_strength * 0.04;
      }
      
      // Distorted coordinates for background grid/mesh
      vec2 distortedUv = uv;
      if (dist < 0.35) {
          float force = (1.0 - dist / 0.35) * 0.038;
          distortedUv -= normalize(toMouse) * force;
      }
      // Apply ripple displacement
      if (rippleWave > 0.0) {
          distortedUv -= normalize(rippleDir) * rippleWave;
      }

      // Procedural background colors
      float timeScale = u_time * 0.12;
      float noiseVal = sin(distortedUv.x * 2.3 + timeScale) * cos(distortedUv.y * 2.8 - timeScale * 1.1);
      float noiseVal2 = cos(distortedUv.x * 3.8 - timeScale * 0.9) * sin(distortedUv.y * 1.8 + timeScale * 1.4);
      
      // Grayscale/Black/Platinum base blend
      vec3 bg0 = vec3(0.035, 0.043, 0.063); // #090B10
      vec3 bg1 = vec3(0.063, 0.082, 0.122); // #10151F
      vec3 bg2 = vec3(0.047, 0.059, 0.09);  // #0c0f17
      
      vec3 baseColor = mix(bg0, bg1, distortedUv.y);
      baseColor = mix(baseColor, bg2, (noiseVal * 0.5 + 0.5) * 0.5 + (noiseVal2 * 0.5 + 0.5) * 0.5);
      
      // Accents and interactive lighting (#5AA9FF blue only for highlights)
      float mouseGlow = smoothstep(0.3, 0.0, dist);
      vec3 blueColor = vec3(0.353, 0.663, 1.0); // #5AA9FF
      vec3 color = mix(baseColor, blueColor * 0.1, mouseGlow);
      
      // Ambient flowing glow patches
      float flowGlow = smoothstep(0.75, 0.0, length(distortedUv - vec2(0.5 + sin(timeScale)*0.25, 0.5 + cos(timeScale*1.2)*0.2)));
      color = mix(color, blueColor * 0.02, flowGlow);
      
      // Subtle background grid
      vec2 grid = abs(sin(distortedUv * 48.0));
      float lineForce = step(0.99, max(grid.x, grid.y));
      
      // Bends grid and changes color near the cursor
      float gridGlow = smoothstep(0.18, 0.0, dist);
      vec3 gridColor = mix(vec3(0.1, 0.13, 0.18), vec3(0.353, 0.663, 1.0), gridGlow * 0.35);
      color = mix(color, gridColor, lineForce * 0.15 * (1.0 - gridGlow * 0.3));
      
      gl_FragColor = vec4(color, 1.0);
  }
`;

const VERTEX_SHADER_SOURCE = `
  attribute vec2 position;
  void main() {
      gl_Position = vec4(position, 0.0, 1.0);
  }
`;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseX: number;
  baseY: number;
  size: number;
  opacity: number;
  depth: number;
  angle: number;
  speed: number;
}

export default function AntigravityBackground() {
  const webglCanvasRef = useRef<HTMLCanvasElement>(null);
  const particlesCanvasRef = useRef<HTMLCanvasElement>(null);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  // Mouse states
  const mouseRef = useRef({ x: -1000, y: -1000 });
  const springMouseRef = useRef({ x: -1000, y: -1000 });
  const lastMouseRef = useRef({ x: -1000, y: -1000 });
  const mouseVelocityRef = useRef(0);

  // Ripple states
  const rippleOriginRef = useRef({ x: 0, y: 0 });
  const rippleRadiusRef = useRef(0);
  const rippleStrengthRef = useRef(0);

  // Particles state
  const particlesRef = useRef<Particle[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const listener = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', listener);
    return () => mediaQuery.removeEventListener('change', listener);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const glCanvas = webglCanvasRef.current;
    const ptCanvas = particlesCanvasRef.current;
    if (!glCanvas || !ptCanvas) return;

    // 1. WebGL Setup
    const gl = glCanvas.getContext('webgl');
    if (!gl) {
      console.warn('WebGL not supported');
      return;
    }

    const compileShader = (source: string, type: number): WebGLShader | null => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error('Shader compilation error:', gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compileShader(VERTEX_SHADER_SOURCE, gl.VERTEX_SHADER);
    const fs = compileShader(FRAGMENT_SHADER_SOURCE, gl.FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(program));
      return;
    }

    gl.useProgram(program);

    // Set quad positions
    const vertices = new Float32Array([
      -1, -1,
       1, -1,
      -1,  1,
      -1,  1,
       1, -1,
       1,  1,
    ]);

    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

    const positionLocation = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    // Uniform locations
    const uResolution = gl.getUniformLocation(program, 'u_resolution');
    const uMouse = gl.getUniformLocation(program, 'u_mouse');
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uRippleOrigin = gl.getUniformLocation(program, 'u_ripple_origin');
    const uRippleRadius = gl.getUniformLocation(program, 'u_ripple_radius');
    const uRippleStrength = gl.getUniformLocation(program, 'u_ripple_strength');

    // 2. Particles 2D Canvas Setup
    const ctx = ptCanvas.getContext('2d');
    if (!ctx) return;

    let width = (glCanvas.width = ptCanvas.width = window.innerWidth);
    let height = (glCanvas.height = ptCanvas.height = window.innerHeight);

    // Initialize particles
    const initParticles = () => {
      const list: Particle[] = [];
      const count = 50; // 40-60 particles range
      for (let i = 0; i < count; i++) {
        const px = Math.random() * width;
        const py = Math.random() * height;
        list.push({
          x: px,
          y: py,
          vx: 0,
          vy: 0,
          baseX: px,
          baseY: py,
          size: Math.random() * 2.2 + 0.8,
          opacity: Math.random() * 0.35 + 0.1,
          depth: Math.random() * 1.0 + 0.5, // 0.5 to 1.5 depth multiplier
          angle: Math.random() * Math.PI * 2,
          speed: Math.random() * 0.15 + 0.05,
        });
      }
      particlesRef.current = list;
    };
    initParticles();

    // Event Listeners
    const handleResize = () => {
      width = glCanvas.width = ptCanvas.width = window.innerWidth;
      height = glCanvas.height = ptCanvas.height = window.innerHeight;
      gl.viewport(0, 0, width, height);
      initParticles(); // Reinitialize coordinates for new screen boundaries
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = height - e.clientY; // Invert Y for WebGL coordinates

      // Calculate speed for ripple generation
      const dx = e.clientX - lastMouseRef.current.x;
      const dy = e.clientY - lastMouseRef.current.y;
      const speed = Math.sqrt(dx * dx + dy * dy);
      
      // Record velocity
      mouseVelocityRef.current += (speed - mouseVelocityRef.current) * 0.1;

      // Fast swipe creates ripples
      if (speed > 48 && rippleStrengthRef.current <= 0.05) {
        rippleOriginRef.current.x = e.clientX / width;
        rippleOriginRef.current.y = (height - e.clientY) / height;
        rippleRadiusRef.current = 0.0;
        rippleStrengthRef.current = Math.min(1.5, speed * 0.02);
      }

      lastMouseRef.current.x = e.clientX;
      lastMouseRef.current.y = e.clientY;
    };

    const handleMouseLeave = () => {
      mouseRef.current.x = -1000;
      mouseRef.current.y = -1000;
    };

    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave, { passive: true });

    // 3. Animation Loop
    let animationId: number;
    const startTime = performance.now();
    let isTabVisible = true;

    const handleVisibility = () => {
      isTabVisible = !document.hidden;
    };
    document.addEventListener('visibilitychange', handleVisibility);

    const animate = (timestamp: number) => {
      if (!isTabVisible) {
        animationId = requestAnimationFrame(animate);
        return;
      }

      const elapsed = (timestamp - startTime) * 0.001;

      // Smooth interpolation for WebGL mouse
      const targetMouse = mouseRef.current;
      if (springMouseRef.current.x === -1000) {
        springMouseRef.current.x = targetMouse.x;
        springMouseRef.current.y = targetMouse.y;
      } else {
        springMouseRef.current.x += (targetMouse.x - springMouseRef.current.x) * 0.08;
        springMouseRef.current.y += (targetMouse.y - springMouseRef.current.y) * 0.08;
      }

      // Update ripple expansion
      if (rippleStrengthRef.current > 0.01) {
        rippleRadiusRef.current += 0.008; // ripple expansion speed
        rippleStrengthRef.current *= 0.97; // decay
      } else {
        rippleRadiusRef.current = 0;
        rippleStrengthRef.current = 0;
      }

      // Decay velocity tracking
      mouseVelocityRef.current *= 0.95;

      // Draw WebGL background
      gl.viewport(0, 0, width, height);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.uniform2f(uResolution, width, height);
      gl.uniform2f(uMouse, springMouseRef.current.x, springMouseRef.current.y);
      gl.uniform1f(uTime, elapsed);
      gl.uniform2f(uRippleOrigin, rippleOriginRef.current.x, rippleOriginRef.current.y);
      gl.uniform1f(uRippleRadius, rippleRadiusRef.current);
      gl.uniform1f(uRippleStrength, rippleStrengthRef.current);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      // Draw Particles on 2D Canvas
      ctx.clearRect(0, 0, width, height);

      const mx = lastMouseRef.current.x;
      const my = lastMouseRef.current.y;

      const particles = particlesRef.current;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // 1. Idle path drifting
        p.angle += p.speed * 0.05;
        p.baseX += Math.cos(p.angle) * 0.15;
        p.baseY += Math.sin(p.angle) * 0.15;

        // Wrap around boundaries
        if (p.baseX < 0) p.baseX = width;
        if (p.baseX > width) p.baseX = 0;
        if (p.baseY < 0) p.baseY = height;
        if (p.baseY > height) p.baseY = 0;

        // 2. Cursor repulsion physics
        let targetX = p.baseX;
        let targetY = p.baseY;

        if (mx !== -1000) {
          const dx = p.x - mx;
          const dy = p.y - my;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const limit = 220; // Proximity threshold

          if (dist < limit) {
            const force = (limit - dist) / limit;
            const angle = Math.atan2(dy, dx);
            // Push particle away proportional to cursor proximity
            targetX += Math.cos(angle) * force * 55 * p.depth;
            targetY += Math.sin(angle) * force * 55 * p.depth;
          }
        }

        // Apply velocities and spring-lerp coordinates
        p.vx += (targetX - p.x) * 0.03;
        p.vy += (targetY - p.y) * 0.03;
        p.vx *= 0.88; // drag
        p.vy *= 0.88;

        p.x += p.vx;
        p.y += p.vy;

        // Parallax depth offset based on global cursor positions
        let drawX = p.x;
        let drawY = p.y;
        if (mx !== -1000) {
          const offsetLimitX = (mx - width / 2) * 0.012 * p.depth;
          const offsetLimitY = (my - height / 2) * 0.012 * p.depth;
          drawX += offsetLimitX;
          drawY += offsetLimitY;
        }

        // 3. Render particle
        ctx.beginPath();
        ctx.arc(drawX, drawY, p.size, 0, Math.PI * 2);
        
        // Glow gradient for particles when cursor is close
        let particleOpacity = p.opacity;
        if (mx !== -1000) {
          const distanceToCursor = Math.sqrt((drawX - mx) ** 2 + (drawY - my) ** 2);
          if (distanceToCursor < 300) {
            // Brighten particle slightly
            particleOpacity += (1.0 - distanceToCursor / 300) * 0.45;
          }
        }
        particleOpacity = Math.min(1.0, particleOpacity);

        // Mix white, platinum, primary blue, and secondary blue particle colors
        let fillStyle = `rgba(255, 255, 255, ${particleOpacity})`;
        if (i % 3 === 0) {
          fillStyle = `rgba(209, 213, 219, ${particleOpacity})`; // Platinum
        } else if (i % 5 === 0) {
          fillStyle = `rgba(90, 169, 255, ${particleOpacity * 1.25})`; // Primary Accent (#5AA9FF)
        } else if (i % 7 === 0) {
          fillStyle = `rgba(138, 184, 255, ${particleOpacity * 1.25})`; // Secondary Accent (#8AB8FF)
        }

        ctx.fillStyle = fillStyle;
        ctx.fill();

        // Soft halo glow around some particles
        if (i % 4 === 0) {
          ctx.beginPath();
          ctx.arc(drawX, drawY, p.size * 3.5, 0, Math.PI * 2);
          ctx.fillStyle = i % 5 === 0 
            ? `rgba(90, 169, 255, ${particleOpacity * 0.12})` 
            : i % 7 === 0
              ? `rgba(138, 184, 255, ${particleOpacity * 0.1})`
              : `rgba(255, 255, 255, ${particleOpacity * 0.06})`;
          ctx.fill();
        }
      }

      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('visibilitychange', handleVisibility);
      
      // Cleanup WebGL resources
      gl.deleteBuffer(positionBuffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [prefersReducedMotion]);

  // Reduced motion alternative background
  if (prefersReducedMotion) {
    return (
      <div className="fixed inset-0 pointer-events-none z-0 bg-[#090b10]">
        <div className="absolute inset-0 bg-gradient-to-b from-[#090b10] via-[#10151f] to-[#0c0f17] opacity-95" />
        <div className="grid-pattern opacity-10" />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 pointer-events-none z-0">
      {/* WebGL fluid mesh & grid distortion */}
      <canvas ref={webglCanvasRef} className="absolute inset-0 z-0" />
      
      {/* Floating interactive particles */}
      <canvas ref={particlesCanvasRef} className="absolute inset-0 z-10 opacity-70" />
      
      {/* Absolute dark mask to keep grid very subtle and premium */}
      <div className="absolute inset-0 z-20 bg-[#000]/15 mix-blend-multiply" />
    </div>
  );
}
