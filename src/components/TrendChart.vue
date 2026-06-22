<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue';

interface DataPoint {
  label: string;
  value: number;
}

interface Props {
  data: DataPoint[];
  title: string;
  color?: string;
  height?: number;
  showAverage?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  color: '#FF6B35',
  height: 200,
  showAverage: true,
});

const canvasRef = ref<HTMLCanvasElement | null>(null);

const average = computed(() => {
  if (props.data.length === 0) return 0;
  const sum = props.data.reduce((acc, d) => acc + d.value, 0);
  return Math.round((sum / props.data.length) * 10) / 10;
});

const maxValue = computed(() => {
  if (props.data.length === 0) return 100;
  return Math.max(...props.data.map((d) => d.value), 100);
});

const minValue = computed(() => {
  if (props.data.length === 0) return 0;
  return Math.min(...props.data.map((d) => d.value), 0);
});

function drawChart() {
  const canvas = canvasRef.value;
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * dpr;
  canvas.height = props.height * dpr;
  ctx.scale(dpr, dpr);

  const width = rect.width;
  const height = props.height;
  const padding = { top: 20, right: 20, bottom: 30, left: 40 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  ctx.clearRect(0, 0, width, height);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = padding.top + (chartHeight * i) / 4;
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(width - padding.right, y);
    ctx.stroke();

    const value = Math.round(maxValue.value - ((maxValue.value - minValue.value) * i) / 4);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.font = '10px Arial';
    ctx.textAlign = 'right';
    ctx.fillText(`${value}%`, padding.left - 5, y + 3);
  }

  if (props.showAverage && props.data.length > 0) {
    const avgY =
      padding.top +
      chartHeight -
      ((average.value - minValue.value) / (maxValue.value - minValue.value)) * chartHeight;
    ctx.strokeStyle = 'rgba(255, 215, 0, 0.5)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(padding.left, avgY);
    ctx.lineTo(width - padding.right, avgY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = 'rgba(255, 215, 0, 0.8)';
    ctx.font = 'bold 10px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(`平均: ${average.value}%`, width - padding.right - 60, avgY - 5);
  }

  if (props.data.length < 2) return;

  const points = props.data.map((d, i) => {
    const x = padding.left + (chartWidth * i) / (props.data.length - 1);
    const y =
      padding.top +
      chartHeight -
      ((d.value - minValue.value) / (maxValue.value - minValue.value)) * chartHeight;
    return { x, y, value: d.value, label: d.label };
  });

  const gradient = ctx.createLinearGradient(0, padding.top, 0, height - padding.bottom);
  gradient.addColorStop(0, `${props.color}40`);
  gradient.addColorStop(1, `${props.color}00`);
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(points[0].x, height - padding.bottom);
  points.forEach((p) => ctx.lineTo(p.x, p.y));
  ctx.lineTo(points[points.length - 1].x, height - padding.bottom);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = props.color;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  points.forEach((p) => ctx.lineTo(p.x, p.y));
  ctx.stroke();

  points.forEach((p, i) => {
    const isLatest = i === points.length - 1;
    
    ctx.fillStyle = isLatest ? '#FFD700' : props.color;
    ctx.strokeStyle = '#1a1a2e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, isLatest ? 6 : 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (isLatest || i % Math.ceil(points.length / 6) === 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.font = '10px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(p.label, p.x, height - padding.bottom + 15);
    }

    if (isLatest) {
      ctx.fillStyle = '#FFD700';
      ctx.font = 'bold 12px Arial';
      ctx.textAlign = 'left';
      ctx.fillText(`${p.value}%`, p.x + 8, p.y + 4);
    }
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
  window.addEventListener('resize', drawChart);
});
</script>

<template>
  <div class="bg-dark-card/90 backdrop-blur rounded-2xl p-6 border border-white/10">
    <div class="flex items-center justify-between mb-4">
      <h3 class="text-xl font-bold text-white flex items-center gap-2">
        <span>📈</span> {{ title }}
      </h3>
      <div class="flex items-center gap-4">
        <div class="flex items-center gap-2">
          <div class="w-3 h-3 rounded-full" :style="{ backgroundColor: color }" />
          <span class="text-gray-400 text-sm">命中率</span>
        </div>
        <div v-if="showAverage" class="flex items-center gap-2">
          <div class="w-3 h-0.5 bg-yellow-400" style="border-bottom: 2px dashed #FFD700" />
          <span class="text-yellow-400 text-sm">平均</span>
        </div>
      </div>
    </div>
    <canvas
      ref="canvasRef"
      class="w-full"
      :style="{ height: `${height}px` }"
    />
    <div v-if="data.length === 0" class="flex items-center justify-center text-gray-500" :style="{ height: `${height}px` }">
      暂无数据，完成训练后显示趋势
    </div>
  </div>
</template>
