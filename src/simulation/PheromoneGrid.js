import { CONFIG } from './constants.js';

export class PheromoneGrid {
  constructor(width, height) {
    this.cellSize = CONFIG.GRID_CELL;
    this.cols = Math.ceil(width / this.cellSize);
    this.rows = Math.ceil(height / this.cellSize);

    // Two layers: explore (searching) and return (carrying food)
    this.explore = new Float32Array(this.cols * this.rows).fill(CONFIG.INITIAL_PHEROMONE);
    this.returnTrail = new Float32Array(this.cols * this.rows).fill(CONFIG.INITIAL_PHEROMONE);

    // Track best paths for elite reinforcement
    this.bestPathCells = [];
  }

  _idx(cx, cy) {
    return cy * this.cols + cx;
  }

  cellAt(x, y) {
    const cx = Math.floor(x / this.cellSize);
    const cy = Math.floor(y / this.cellSize);
    if (cx < 0 || cx >= this.cols || cy < 0 || cy >= this.rows) return null;
    return { cx, cy, idx: this._idx(cx, cy) };
  }

  deposit(x, y, amount, layer = 'return') {
    const c = this.cellAt(x, y);
    if (!c) return;
    if (layer === 'return') {
      this.returnTrail[c.idx] = Math.min(5.0, this.returnTrail[c.idx] + amount);
    } else {
      this.explore[c.idx] = Math.min(5.0, this.explore[c.idx] + amount);
    }
  }

  getStrength(x, y, layer = 'return') {
    const c = this.cellAt(x, y);
    if (!c) return 0;
    return layer === 'return' ? this.returnTrail[c.idx] : this.explore[c.idx];
  }

  // Sample pheromone in a cone ahead of the ant — used for steering
  sampleCone(x, y, angle, layer = 'return') {
    const radius = CONFIG.ANT_SENSE_RADIUS;
    const halfAngle = CONFIG.ANT_SENSE_ANGLE / 2;
    const steps = 5;
    let left = 0, forward = 0, right = 0;
    const offsets = [-halfAngle, 0, halfAngle];

    for (const offset of offsets) {
      let sum = 0;
      for (let r = 1; r <= steps; r++) {
        const dist = (r / steps) * radius;
        const sx = x + Math.cos(angle + offset) * dist;
        const sy = y + Math.sin(angle + offset) * dist;
        sum += this.getStrength(sx, sy, layer);
      }
      if (offset < 0) left = sum;
      else if (offset === 0) forward = sum;
      else right = sum;
    }
    return { left, forward, right };
  }

  evaporate(evapRate) {
    const decay = 1 - evapRate;
    for (let i = 0; i < this.explore.length; i++) {
      this.explore[i] *= decay;
      this.returnTrail[i] *= decay;
      if (this.explore[i] < 0.001) this.explore[i] = 0;
      if (this.returnTrail[i] < 0.001) this.returnTrail[i] = 0;
    }
  }

  // Elite reinforcement — top paths get bonus pheromone each generation
  reinforceBestPaths(paths) {
    for (const path of paths) {
      const bonus = CONFIG.Q / (path.length + 1);
      for (const [px, py] of path) {
        this.deposit(px, py, bonus * 0.5, 'return');
      }
    }
  }

  reset() {
    this.explore.fill(CONFIG.INITIAL_PHEROMONE);
    this.returnTrail.fill(CONFIG.INITIAL_PHEROMONE);
  }
}
