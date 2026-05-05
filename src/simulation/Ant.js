import { CONFIG } from './constants.js';

export class Ant {
  constructor(nestX, nestY, id) {
    this.id = id;
    this.nestX = nestX;
    this.nestY = nestY;

    this.x = nestX + (Math.random() - 0.5) * 10;
    this.y = nestY + (Math.random() - 0.5) * 10;
    this.angle = Math.random() * Math.PI * 2;
    this.speed = CONFIG.ANT_SPEED * (0.85 + Math.random() * 0.3);

    this.hasFood = false;
    this.foodSource = null;

    // Path memory for pheromone deposit
    this.pathToFood = [];
    this.pathToNest = [];

    // Stagnation counter
    this.stepsSinceLastEvent = 0;
    this.maxSteps = 1200 + Math.floor(Math.random() * 400);

    // Visual trail for rendering
    this.trail = [];
    this.maxTrailLen = 30;

    // Stats
    this.foodCollected = 0;
    this.totalDistance = 0;
  }

  update(grid, foods, canvasW, canvasH, evapRate) {
    this.stepsSinceLastEvent++;

    if (this.hasFood) {
      this._returnToNest(grid);
    } else {
      this._searchForFood(grid, foods);
    }

    this._move(canvasW, canvasH);
    this._recordTrail();

    // Reset if lost for too long
    if (this.stepsSinceLastEvent > this.maxSteps) {
      this._resetToNest();
    }
  }

  _searchForFood(grid, foods) {
    // Check if we reached food
    for (const food of foods) {
      if (food.amount <= 0) continue;
      const dx = food.x - this.x;
      const dy = food.y - this.y;
      if (Math.sqrt(dx * dx + dy * dy) < CONFIG.FOOD_RADIUS + 4) {
        this.hasFood = true;
        this.foodSource = food;
        food.amount = Math.max(0, food.amount - 1);
        this.angle = Math.atan2(this.nestY - this.y, this.nestX - this.x);
        this.pathToNest = [...this.pathToFood];
        this.pathToFood = [];
        this.stepsSinceLastEvent = 0;
        this.foodCollected++;
        return;
      }
    }

    // ACO steering — sample pheromone cone, bias toward return trails
    const { left, forward, right } = grid.sampleCone(this.x, this.y, this.angle, 'return');
    const total = left + forward + right + 0.001;

    // Probabilistic turn based on pheromone strength (ACO rule)
    const r = Math.random() * total;
    let turnStrength = 0;
    if (r < left) {
      turnStrength = -(CONFIG.ANT_WANDER_STRENGTH + 0.2);
    } else if (r < left + forward) {
      turnStrength = 0;
    } else {
      turnStrength = (CONFIG.ANT_WANDER_STRENGTH + 0.2);
    }

    // Add random wander on top
    const wander = (Math.random() - 0.5) * CONFIG.ANT_WANDER_STRENGTH * 2;
    this.angle += turnStrength * 0.3 + wander;

    // Deposit explore pheromone
    grid.deposit(this.x, this.y, 0.02, 'explore');
    this.pathToFood.push([this.x, this.y]);
    if (this.pathToFood.length > 800) this.pathToFood.shift();
  }

  _returnToNest(grid) {
    const dx = this.nestX - this.x;
    const dy = this.nestY - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < CONFIG.NEST_RADIUS) {
      // Reached nest — deposit pheromone on the path taken
      this._depositReturnTrail(grid);
      this.hasFood = false;
      this.foodSource = null;
      this.pathToNest = [];
      this.angle = Math.random() * Math.PI * 2;
      this.stepsSinceLastEvent = 0;
      return;
    }

    // Steer toward nest with some pheromone influence
    const targetAngle = Math.atan2(dy, dx);
    let angleDiff = targetAngle - this.angle;
    while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
    while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

    this.angle += angleDiff * 0.15 + (Math.random() - 0.5) * 0.1;

    // Deposit return pheromone — stronger deposit = better path reinforcement
    const depositAmt = CONFIG.Q / (dist + 1) * 0.08;
    grid.deposit(this.x, this.y, depositAmt, 'return');
  }

  _depositReturnTrail(grid) {
    if (this.pathToNest.length === 0) return;
    const pathQuality = CONFIG.Q / (this.pathToNest.length + 1);
    // Deposit more on shorter paths — core ACO principle
    for (let i = 0; i < this.pathToNest.length; i += 3) {
      const [px, py] = this.pathToNest[i];
      grid.deposit(px, py, pathQuality * 0.15, 'return');
    }
  }

  _move(canvasW, canvasH) {
    const prev = { x: this.x, y: this.y };
    this.x += Math.cos(this.angle) * this.speed;
    this.y += Math.sin(this.angle) * this.speed;

    // Bounce off walls
    const margin = 8;
    if (this.x < margin) { this.x = margin; this.angle = Math.PI - this.angle; }
    if (this.x > canvasW - margin) { this.x = canvasW - margin; this.angle = Math.PI - this.angle; }
    if (this.y < margin) { this.y = margin; this.angle = -this.angle; }
    if (this.y > canvasH - margin) { this.y = canvasH - margin; this.angle = -this.angle; }

    const dx = this.x - prev.x;
    const dy = this.y - prev.y;
    this.totalDistance += Math.sqrt(dx * dx + dy * dy);
  }

  _recordTrail() {
    this.trail.push({ x: this.x, y: this.y, hasFood: this.hasFood });
    if (this.trail.length > this.maxTrailLen) this.trail.shift();
  }

  _resetToNest() {
    this.x = this.nestX + (Math.random() - 0.5) * 8;
    this.y = this.nestY + (Math.random() - 0.5) * 8;
    this.angle = Math.random() * Math.PI * 2;
    this.hasFood = false;
    this.foodSource = null;
    this.pathToFood = [];
    this.pathToNest = [];
    this.stepsSinceLastEvent = 0;
  }

  getPathToNest() {
    return this.pathToNest;
  }
}
