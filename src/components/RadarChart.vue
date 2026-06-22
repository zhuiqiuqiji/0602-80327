<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';

interface SkillData {
  label: string;
  value: number;
  maxValue?: number;
}

interface Props {
  data: SkillData[];
  title: string;
  size?: number;
}

const props = withDefaults(defineProps<Props>(), {
  size: 250,
});

const canvasRef = ref<HTMLCanvasElement | null>(null);

function drawChart() {
  const canvas = canvasRef.value;
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = window.devicePixelRatio || 1;
  canvas.width = props.size * dpr;
  canvas.height = props.size * dpr;
  ctx.scale(dpr, dpr);

  const centerX = props.size / 2;
  const centerY = props.size / 2;
  const radius = props.size / 2 - 40;
  const sides = props.data.length;
  const angleStep = (Math.PI * 2) / sides;
  const startAngle = -Math.PI / 2;

  ctx.clearRect(0, 0, props.size, props.size);

  for (let level = 5; level >= 1; level--) {
    const levelRadius = (radius * level) / 5;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= sides; i++) {
      const angle = startAngle + angleStep * i;
      const x = centerX + Math.cos(angle) * levelRadius;
      const y = centerY + Math.sin(angle) * levelRadius;
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.closePath();
    ctx.stroke();

    if (level % 2 === 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.font = '10px Arial';
      ctx.textAlign = 'right';
      ctx.fillText(`${level * 20}`, centerX + levelRadius + 5, centerY + 3);
    }
  }

  props.data.forEach((_, i) => {
    const angle = startAngle + angleStep * i;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(centerX + Math.cos(angle) * radius, centerY + Math.sin(angle) * radius);
    ctx.stroke();
  });

  const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
  gradient.addColorStop(0, 'rgba(255, 107, 53, 0.4)');
  gradient.addColorStop(1, 'rgba(255, 107, 53, 0.1)');
  ctx.fillStyle = gradient;
  ctx.strokeStyle = '#FF6B35';
  ctx.lineWidth = 2;
  ctx.beginPath();
  props.data.forEach((d, i) => {
    const angle = startAngle + angleStep * i;
    const value = d.value / (d.maxValue || 100);
    const pointRadius = radius * value;
    const x = centerX + Math.cos(angle) * pointRadius;
    const y = centerY + Math.sin(angle) * pointRadius;
    if (i === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  });
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  props.data.forEach((d, i) => {
    const angle = startAngle + angleStep * i;
    const value = d.value / (d.maxValue || 100);
    const pointRadius = radius * value;
    const x = centerX + Math.cos(angle) * pointRadius;
    const y = centerY + Math.sin(angle) * pointRadius;

    ctx.fillStyle = '#FF6B35';
    ctx.strokeStyle = '#1a1a2e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const labelRadius = radius + 20;
    const labelX = centerX + Math.cos(angle) * labelRadius;
    const labelY = centerY + Math.sin(angle) * labelRadius;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.font = 'bold 11px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(d.label, labelX, labelY);

    ctx.fillStyle = '#FF6B35';
    ctx.font = 'bold 10px Arial';
    ctx.fillText(`${Math.round(d.value)}`, labelX, labelY + 14);
  });
}

watch(
  () => props.data,
  () => {
    drawChart();
  },
  { deep: true }
);

onMounted(() => {
  drawChart();
});
</script>

<template>
  <div class="bg-dark-card/90 backdrop-blur rounded-2xl p-6 border border-white/10">
    <h3 class="text-xl font-bold text-white mb-4 flex items-center gap-2">
      <span>🎯</span> {{ title }}
    </h3>
    <div class="flex justify-center">
      <canvas
        ref="canvasRef"
        :width="size"
        :height="size"
        class="block"
      />
    </div>
    <div class="mt-4 grid grid-cols-3 gap-2">
      <div
        v-for="item in data"
        :key="item.label"
        class="text-center p-2 bg-dark-bg/50 rounded-lg"
      >
        <div class="text-xs text-gray-400">{{ item.label }}</div>
        <div class="text-lg font-bold text-basketball-orange">{{ Math.round(item.value) }}</div>
      </div>
    </div>
  </div>
</template>
