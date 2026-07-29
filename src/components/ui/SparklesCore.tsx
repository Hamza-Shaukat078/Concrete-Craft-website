"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface SparklesCoreProps {
  className?: string;
  background?: string;
  particleColor?: string;
  particleDensity?: number;
  minSize?: number;
  maxSize?: number;
  speed?: number;
}

interface Particle {
  x: number;
  y: number;
  size: number;
  alpha: number;
  alphaSpeed: number;
  vx: number;
  vy: number;
}

export function SparklesCore({
  className,
  background = "transparent",
  particleColor = "#c9796a",
  particleDensity = 100,
  minSize = 0.6,
  maxSize = 1.8,
  speed = 0.4,
}: SparklesCoreProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let particles: Particle[] = [];

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      spawn();
    };

    const spawn = () => {
      particles = Array.from({ length: particleDensity }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: minSize + Math.random() * (maxSize - minSize),
        alpha: Math.random(),
        alphaSpeed: (Math.random() * 0.6 + 0.2) * (Math.random() > 0.5 ? 1 : -1),
        vx: (Math.random() - 0.5) * speed,
        vy: (Math.random() - 0.5) * speed,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of particles) {
        // Drift
        p.x += p.vx;
        p.y += p.vy;

        // Twinkle
        p.alpha += p.alphaSpeed * 0.02;
        if (p.alpha >= 1) { p.alpha = 1; p.alphaSpeed *= -1; }
        if (p.alpha <= 0) { p.alpha = 0; p.alphaSpeed *= -1; }

        // Wrap edges
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        // Draw soft glow dot
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2.5);
        gradient.addColorStop(0, `${particleColor}${Math.round(p.alpha * 255).toString(16).padStart(2, "0")}`);
        gradient.addColorStop(1, `${particleColor}00`);

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
      }

      animId = requestAnimationFrame(draw);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    draw();

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
    };
  }, [particleDensity, minSize, maxSize, speed, particleColor]);

  return (
    <canvas
      ref={canvasRef}
      className={cn("w-full h-full", className)}
      style={{ background }}
    />
  );
}
