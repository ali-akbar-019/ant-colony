import { CONFIG } from '../simulation/constants.js';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this._pheromoneCache = null;
    this._cacheFrame = 0;
  }

  clear() {
    this.ctx.fillStyle = '#0d1117';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  drawPheromones(grid, showLayer = 'both') {
    const ctx = this.ctx;
    const cs = grid.cellSize;

    for (let cy = 0; cy < grid.rows; cy++) {
      for (let cx = 0; cx < grid.cols; cx++) {
        const idx = cy * grid.cols + cx;
        const rVal = grid.returnTrail[idx];
        const eVal = grid.explore[idx];

        if (rVal < 0.01 && eVal < 0.01) continue;

        const px = cx * cs;
        const py = cy * cs;

        if (showLayer === 'return' || showLayer === 'both') {
          if (rVal > 0.01) {
            const a = Math.min(CONFIG.PHEROMONE_ALPHA_MAX, rVal * 0.22);
            ctx.fillStyle = `rgba(${CONFIG.TRAIL_COLOR_RETURN}, ${a})`;
            ctx.fillRect(px, py, cs, cs);
          }
        }

        if (showLayer === 'explore' || showLayer === 'both') {
          if (eVal > 0.01) {
            const a = Math.min(0.3, eVal * 0.1);
            ctx.fillStyle = `rgba(${CONFIG.TRAIL_COLOR_EXPLORE}, ${a})`;
            ctx.fillRect(px, py, cs, cs);
          }
        }
      }
    }
  }

  drawAnts(ants) {
    const ctx = this.ctx;

    for (const ant of ants) {
      // Draw trail
      if (ant.trail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(ant.trail[0].x, ant.trail[0].y);
        for (let i = 1; i < ant.trail.length; i++) {
          ctx.lineTo(ant.trail[i].x, ant.trail[i].y);
        }
        ctx.strokeStyle = ant.hasFood
          ? `rgba(${CONFIG.TRAIL_COLOR_RETURN}, 0.15)`
          : `rgba(${CONFIG.TRAIL_COLOR_EXPLORE}, 0.08)`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Draw ant body
      ctx.save();
      ctx.translate(ant.x, ant.y);
      ctx.rotate(ant.angle);

      if (ant.hasFood) {
        // Ant carrying food — slightly larger, green tint
        ctx.fillStyle = '#3fb950';
        ctx.beginPath();
        ctx.ellipse(0, 0, 4, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Food dot on top
        ctx.fillStyle = '#7ee787';
        ctx.beginPath();
        ctx.arc(3, 0, 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Regular ant
        ctx.fillStyle = '#c9d1d9';
        ctx.beginPath();
        ctx.ellipse(0, 0, 3.5, 2, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Antennae
      ctx.strokeStyle = ant.hasFood ? '#3fb950' : '#8b949e';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(3, 0);
      ctx.lineTo(7, -3);
      ctx.moveTo(3, 0);
      ctx.lineTo(7, 3);
      ctx.stroke();

      ctx.restore();
    }
  }

  drawNest(x, y) {
    const ctx = this.ctx;
    const r = CONFIG.NEST_RADIUS;

    // Outer glow ring
    ctx.beginPath();
    ctx.arc(x, y, r + 6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(239, 159, 39, 0.08)';
    ctx.fill();

    // Nest body
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = '#2a1a00';
    ctx.strokeStyle = '#EF9F27';
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();

    // Inner circle
    ctx.beginPath();
    ctx.arc(x, y, r * 0.5, 0, Math.PI * 2);
    ctx.fillStyle = '#EF9F27';
    ctx.fill();

    // Label
    ctx.fillStyle = '#EF9F27';
    ctx.font = '10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('NEST', x, y + r + 18);
  }

  drawFoods(foods) {
    const ctx = this.ctx;

    for (const food of foods) {
      if (food.amount <= 0) continue;
      const ratio = food.amount / food.maxAmount;
      const r = CONFIG.FOOD_RADIUS * (0.5 + ratio * 0.5);

      // Glow
      ctx.beginPath();
      ctx.arc(food.x, food.y, r + 5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(63, 185, 80, ${0.06 * ratio})`;
      ctx.fill();

      // Body
      ctx.beginPath();
      ctx.arc(food.x, food.y, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(22, 58, 22, ${0.8 + ratio * 0.2})`;
      ctx.strokeStyle = `rgba(63, 185, 80, ${0.4 + ratio * 0.6})`;
      ctx.lineWidth = 1.5;
      ctx.fill();
      ctx.stroke();

      // Amount bar
      const bw = 28;
      const bh = 3;
      const bx = food.x - bw / 2;
      const by = food.y + r + 6;
      ctx.fillStyle = '#21262d';
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = '#3fb950';
      ctx.fillRect(bx, by, bw * ratio, bh);

      // Amount label
      ctx.fillStyle = '#8b949e';
      ctx.font = '9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(food.amount, food.x, by + 12);
    }
  }

  drawClickHint(x, y, opacity) {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.arc(x, y, 18 * (1 - opacity), 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(63, 185, 80, ${opacity})`;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}
