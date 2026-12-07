'use client';

import React, { useRef, useState, useEffect } from 'react';

// Global mouse tracker to avoid multiple global pointermove listeners
const globalMouse = { x: -1000, y: -1000 };
let hasGlobalListener = false;

function initGlobalMouseListener() {
  if (typeof window === 'undefined' || hasGlobalListener) return;
  
  const handlePointerMove = (e: PointerEvent) => {
    globalMouse.x = e.clientX;
    globalMouse.y = e.clientY;
  };
  
  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  hasGlobalListener = true;
}

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  maxDistance?: number;
}

export default function GlassCard({
  children,
  className = '',
  maxTilt = 4,
  maxDistance = 350,
  ...props
}: GlassCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number | null>(null);
  const rectRef = useRef<DOMRect | null>(null);
  
  const [isHovered, setIsHovered] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  
  // Interpolated animation values
  const currentX = useRef(0);
  const currentY = useRef(0);
  const currentRotateX = useRef(0);
  const currentRotateY = useRef(0);
  const currentTranslateY = useRef(0);
  const currentIntensity = useRef(0);
  
  // Update cached bounding rectangle
  const updateRect = () => {
    if (cardRef.current) {
      rectRef.current = cardRef.current.getBoundingClientRect();
    }
  };
  
  // Initialize tracker and listeners
  useEffect(() => {
    initGlobalMouseListener();
    updateRect();
    
    // Listen for scroll & resize to update rect positions without thrashing layout
    window.addEventListener('scroll', updateRect, { passive: true });
    window.addEventListener('resize', updateRect, { passive: true });
    
    // Intersection observer to pause loop when card is off-screen
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    
    if (cardRef.current) {
      observer.observe(cardRef.current);
    }
    
    return () => {
      window.removeEventListener('scroll', updateRect);
      window.removeEventListener('resize', updateRect);
      observer.disconnect();
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, []);
  
  // Animation frame loop
  useEffect(() => {
    if (!isVisible) {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
      return;
    }
    
    const loop = () => {
      if (!cardRef.current) {
        frameRef.current = requestAnimationFrame(loop);
        return;
      }
      
      // Fallback if rect wasn't captured
      if (!rectRef.current) {
        updateRect();
      }
      
      const rect = rectRef.current;
      if (!rect) {
        frameRef.current = requestAnimationFrame(loop);
        return;
      }
      
      const mx = globalMouse.x;
      const my = globalMouse.y;
      
      // Calculate shortest distance from pointer to card boundaries
      const dx = Math.max(rect.left - mx, 0, mx - rect.right);
      const dy = Math.max(rect.top - my, 0, my - rect.bottom);
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      let targetIntensity = 0;
      let targetX = currentX.current;
      let targetY = currentY.current;
      let targetRotateX = 0;
      let targetRotateY = 0;
      let targetTranslateY = 0;
      
      if (distance < maxDistance) {
        // Reflection intensity fades out with distance
        targetIntensity = (1 - distance / maxDistance) * 0.65;
        
        // Target reflection coordinates relative to top-left of the card
        targetX = mx - rect.left;
        targetY = my - rect.top;
      }
      
      if (isHovered) {
        targetIntensity = 1.0;
        
        // Calculate tilt based on pointer position relative to center of the card
        const cardCenterX = rect.left + rect.width / 2;
        const cardCenterY = rect.top + rect.height / 2;
        const rx = mx - cardCenterX;
        const ry = my - cardCenterY;
        
        // Map distance to rotation angles (tilt disabled)
        targetRotateX = 0;
        targetRotateY = 0;
        targetTranslateY = -8; // Lift card up
      }
      
      // Smooth interpolation using a spring-like dampening factor (0.08)
      const lerp = 0.08;
      currentX.current += (targetX - currentX.current) * lerp;
      currentY.current += (targetY - currentY.current) * lerp;
      currentRotateX.current += (targetRotateX - currentRotateX.current) * lerp;
      currentRotateY.current += (targetRotateY - currentRotateY.current) * lerp;
      currentTranslateY.current += (targetTranslateY - currentTranslateY.current) * lerp;
      currentIntensity.current += (targetIntensity - currentIntensity.current) * lerp;
      
      // Apply values as CSS custom properties
      const el = cardRef.current;
      el.style.setProperty('--mouse-x', `${currentX.current}px`);
      el.style.setProperty('--mouse-y', `${currentY.current}px`);
      el.style.setProperty('--rotate-x', `${currentRotateX.current}deg`);
      el.style.setProperty('--rotate-y', `${currentRotateY.current}deg`);
      el.style.setProperty('--translate-y', `${currentTranslateY.current}px`);
      el.style.setProperty('--reflection-intensity', `${currentIntensity.current}`);
      
      frameRef.current = requestAnimationFrame(loop);
    };
    
    frameRef.current = requestAnimationFrame(loop);
    
    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, [isVisible, isHovered, maxTilt, maxDistance]);
  
  const handlePointerEnter = () => {
    setIsHovered(true);
    updateRect();
  };
  
  const handlePointerLeave = () => {
    setIsHovered(false);
    updateRect();
  };
  
  return (
    <div
      ref={cardRef}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      className={`premium-glass-card ${className}`}
      {...props}
    >
      {/* Soft animated ambient specular highlight layer */}
      <div className="ambient-specular" />
      
      {/* Cursor-reactive reflection highlight overlay */}
      <div className="reflection-overlay" />
      
      {/* Content wrapper */}
      <div className="relative z-10 w-full h-full">
        {children}
      </div>
    </div>
  );
}
