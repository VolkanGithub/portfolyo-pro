import React, { useEffect, useRef } from 'react';

// Tünel Vizyonu Uyarısı: 'any' kullanmak teknik borçtur.
// Veri yapımızı baştan tanımlıyoruz.
interface Particle {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  life: number;
  color: string;
}

const GlitchCursor: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // 'any' yerine 'Particle' tipini kullanıyoruz
  const particles = useRef<Particle[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);
    resize();

    const createParticle = (x: number, y: number) => {
      for (let i = 0; i < 3; i++) {
        particles.current.push({
          x,
          y,
          size: Math.random() * 3 + 1,
          speedX: (Math.random() - 0.5) * 5,
          speedY: (Math.random() - 0.5) * 5,
          life: 1.0, 
          color: '#00ff41' 
        });
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      createParticle(e.clientX, e.clientY);
    };

    window.addEventListener('mousemove', handleMouseMove);

    const animate = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.15)'; 
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // index'i tersten dönmek splice işlemi sırasında kaymayı önler (Best Practice)
      for (let i = particles.current.length - 1; i >= 0; i--) {
        const p = particles.current[i];
        p.x += p.speedX;
        p.y += p.speedY;
        p.life -= 0.02;

        if (p.life <= 0) {
          particles.current.splice(i, 1);
        } else {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size;
          ctx.strokeRect(p.x, p.y, p.size * 2, p.size * 2);
        }
      }

      requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        pointerEvents: 'none', 
        zIndex: 9999, 
        mixBlendMode: 'screen' 
      }}
    />
  );
};

export default GlitchCursor;