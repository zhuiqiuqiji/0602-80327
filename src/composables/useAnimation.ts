import { ref } from 'vue';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export function useAnimation() {
  const netSwingAngle = ref(0);
  const isNetSwinging = ref(false);
  const particles = ref<Particle[]>([]);

  function triggerNetSwing() {
    isNetSwinging.value = true;
    netSwingAngle.value = 15;

    const swingInterval = setInterval(() => {
      netSwingAngle.value *= -0.7;
      if (Math.abs(netSwingAngle.value) < 0.5) {
        netSwingAngle.value = 0;
        isNetSwinging.value = false;
        clearInterval(swingInterval);
      }
    }, 100);
  }

  function createParticles(x: number, y: number, count: number, color: string = '#FF6B35') {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const speed = 2 + Math.random() * 4;
      particles.value.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        life: 1,
        maxLife: 1,
        color,
        size: 3 + Math.random() * 4,
      });
    }
  }

  function updateParticles() {
    particles.value = particles.value.filter(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.15;
      p.life -= 0.02;
      return p.life > 0;
    });
  }

  function drawParticles(ctx: CanvasRenderingContext2D) {
    particles.value.forEach(p => {
      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function easeOutQuad(t: number): number {
    return t * (2 - t);
  }

  function easeInOutQuad(t: number): number {
    return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
  }

  function lerp(start: number, end: number, t: number): number {
    return start + (end - start) * t;
  }

  return {
    netSwingAngle,
    isNetSwinging,
    particles,
    triggerNetSwing,
    createParticles,
    updateParticles,
    drawParticles,
    easeOutQuad,
    easeInOutQuad,
    lerp,
  };
}
