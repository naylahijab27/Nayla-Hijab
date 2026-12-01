"use client";

import { useEffect, useRef } from "react";

interface FloatingItem {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  swingAmplitude: number;
  swingSpeed: number;
  angle: number;
  angleSpeed: number;
  tilt: number;
  tiltSpeed: number;
  opacity: number;
  hue: number;
  type: "petal" | "sparkle" | "crystal" | "glowOrb";
}

/**
 * Efek Animasi Premium Nayla Hijab:
 * - Kelopak bunga sutra berputar 3D (3D flipping golden silk petals)
 * - Kristal berlian & bintang emas berkilau (twinkling starbursts)
 * - Orb cahaya emas berpendar lembut
 * - Efek gravitasi dan hembusan angin alami
 * - Respon interaktif dinamis saat kursor mouse digerakkan (angin magnetik)
 */
export default function Scene3DDecor() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Mouse interaktif
    const mouse = { x: -2000, y: -2000, radius: 180, speedX: 0, speedY: 0, lastX: 0, lastY: 0 };
    const handleMouseMove = (e: MouseEvent) => {
      mouse.speedX = e.clientX - mouse.lastX;
      mouse.speedY = e.clientY - mouse.lastY;
      mouse.lastX = e.clientX;
      mouse.lastY = e.clientY;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    window.addEventListener("mousemove", handleMouseMove);

    // Jumlah partikel dibuat lebih padat & variatif
    const isMobile = width < 768;
    const itemsCount = isMobile ? 35 : 65;
    const items: FloatingItem[] = [];

    const types: FloatingItem["type"][] = ["petal", "petal", "sparkle", "crystal", "glowOrb"];

    for (let i = 0; i < itemsCount; i++) {
      const type = types[i % types.length];
      items.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: type === "petal" ? Math.random() * 12 + 10 : type === "crystal" ? Math.random() * 8 + 6 : Math.random() * 6 + 4,
        speedY: type === "petal" ? Math.random() * 0.7 + 0.4 : Math.random() * 0.4 + 0.2,
        speedX: (Math.random() - 0.5) * 0.5,
        swingAmplitude: Math.random() * 1.5 + 0.8,
        swingSpeed: Math.random() * 0.02 + 0.01,
        angle: Math.random() * Math.PI * 2,
        angleSpeed: (Math.random() - 0.5) * 0.03,
        tilt: Math.random() * Math.PI,
        tiltSpeed: Math.random() * 0.03 + 0.015,
        opacity: Math.random() * 0.35 + 0.65, // Opacity tinggi agar terlihat jelas
        hue: Math.random() * 20 + 35, // Rentang warna Gold / Amber (#F59E0B ke #EAB308)
        type,
      });
    }

    let time = 0;

    const render = () => {
      time += 0.015;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < items.length; i++) {
        const item = items[i];

        // Efek ayunan angin horizontal (waving)
        const wind = Math.sin(time + item.y * 0.005) * item.swingAmplitude;
        item.x += item.speedX + wind;
        item.y += item.speedY;
        item.angle += item.angleSpeed;
        item.tilt += item.tiltSpeed;

        // Interaksi kursor mouse (angin kencang saat kursor lewat)
        const dx = mouse.x - item.x;
        const dy = mouse.y - item.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < mouse.radius) {
          const force = (mouse.radius - dist) / mouse.radius;
          item.x -= (dx / dist) * force * 5;
          item.y -= (dy / dist) * force * 5;
          item.angle += force * 0.1;
        }

        // Loop kembali jika keluar layar
        if (item.y > height + 40) {
          item.y = -30;
          item.x = Math.random() * width;
        }
        if (item.x > width + 40) item.x = -30;
        if (item.x < -40) item.x = width + 40;

        ctx.save();
        ctx.translate(item.x, item.y);
        ctx.rotate(item.angle);

        // Efek flip 3D menggunakan skala vertikal kosinus
        const scaleY = Math.cos(item.tilt);
        ctx.scale(1, scaleY);

        if (item.type === "petal") {
          // ── KELOPAK BUNGA SUTRA EMAS (Luxury Silk Petal) ──
          ctx.beginPath();
          ctx.moveTo(0, -item.size);
          ctx.bezierCurveTo(
            item.size * 0.9,
            -item.size * 0.4,
            item.size * 0.9,
            item.size * 0.7,
            0,
            item.size * 1.1
          );
          ctx.bezierCurveTo(
            -item.size * 0.9,
            item.size * 0.7,
            -item.size * 0.9,
            -item.size * 0.4,
            0,
            -item.size
          );

          // Gradasi Emas Butik Mewah
          const grad = ctx.createLinearGradient(0, -item.size, 0, item.size);
          grad.addColorStop(0, `hsla(${item.hue}, 95%, 65%, ${item.opacity})`);
          grad.addColorStop(0.4, `hsla(${item.hue - 5}, 90%, 50%, ${item.opacity * 0.85})`);
          grad.addColorStop(1, `hsla(${item.hue - 15}, 85%, 35%, ${item.opacity * 0.6})`);

          ctx.fillStyle = grad;
          ctx.shadowColor = "rgba(245, 158, 11, 0.45)";
          ctx.shadowBlur = 12;
          ctx.fill();

          // Garis urat kelopak tengah halus
          ctx.beginPath();
          ctx.moveTo(0, -item.size * 0.7);
          ctx.lineTo(0, item.size * 0.8);
          ctx.strokeStyle = `hsla(${item.hue + 10}, 100%, 80%, ${item.opacity * 0.4})`;
          ctx.lineWidth = 1;
          ctx.stroke();

        } else if (item.type === "sparkle") {
          // ── BINTANG BERKILAU 4 TITIK (Twinkling Starburst) ──
          const s = item.size;
          const pulse = (Math.sin(time * 3 + item.x) + 1) * 0.3 + 0.7;

          ctx.beginPath();
          ctx.moveTo(0, -s * 1.6 * pulse);
          ctx.quadraticCurveTo(0, 0, s * 1.6 * pulse, 0);
          ctx.quadraticCurveTo(0, 0, 0, s * 1.6 * pulse);
          ctx.quadraticCurveTo(0, 0, -s * 1.6 * pulse, 0);
          ctx.quadraticCurveTo(0, 0, 0, -s * 1.6 * pulse);

          ctx.fillStyle = `rgba(254, 240, 138, ${item.opacity * pulse})`;
          ctx.shadowColor = "rgba(250, 204, 21, 0.9)";
          ctx.shadowBlur = 16;
          ctx.fill();

        } else if (item.type === "crystal") {
          // ── KRISTAL BERLIAN BERPUTAR (Floating Diamond) ──
          const cs = item.size;
          ctx.beginPath();
          ctx.moveTo(0, -cs);
          ctx.lineTo(cs * 0.7, 0);
          ctx.lineTo(0, cs);
          ctx.lineTo(-cs * 0.7, 0);
          ctx.closePath();

          const crystalGrad = ctx.createLinearGradient(-cs, -cs, cs, cs);
          crystalGrad.addColorStop(0, `rgba(255, 255, 255, ${item.opacity * 0.9})`);
          crystalGrad.addColorStop(0.5, `rgba(245, 158, 11, ${item.opacity * 0.8})`);
          crystalGrad.addColorStop(1, `rgba(217, 119, 6, ${item.opacity * 0.5})`);

          ctx.fillStyle = crystalGrad;
          ctx.shadowColor = "rgba(245, 158, 11, 0.6)";
          ctx.shadowBlur = 10;
          ctx.fill();

        } else {
          // ── ORB CAHAYA BERPENDAR (Luminous Golden Glow Orb) ──
          const orbPulse = (Math.sin(time * 2 + item.y) + 1) * 0.25 + 0.8;
          const r = item.size * orbPulse;

          const orbGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.8);
          orbGrad.addColorStop(0, `rgba(254, 240, 138, ${item.opacity})`);
          orbGrad.addColorStop(0.5, `rgba(245, 158, 11, ${item.opacity * 0.6})`);
          orbGrad.addColorStop(1, "rgba(245, 158, 11, 0)");

          ctx.beginPath();
          ctx.arc(0, 0, r * 1.8, 0, Math.PI * 2);
          ctx.fillStyle = orbGrad;
          ctx.fill();
        }

        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-10 h-full w-full"
      style={{ opacity: 0.95 }}
      aria-hidden
    />
  );
}
