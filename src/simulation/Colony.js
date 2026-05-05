import { CONFIG } from './constants.js';
import { PheromoneGrid } from './PheromoneGrid.js';
import { Ant } from './Ant.js';

export class Colony {
  constructor(canvasW, canvasH) {
    this.width = canvasW;
    this.height = canvasH;

    this.nestX = canvasW / 2;
    this.nestY = canvasH / 2;

    this.grid = new PheromoneGrid(canvasW, canvasH);
    this.ants = [];
    this.foods = [];

    this.generation = 1;
    this.totalFoodCollected = 0;
    this.lastGenTime = Date.now();

    // Evolution params — mutate each generation
    this.evapRate = CONFIG.EVAPORATION;
    this.alpha = CONFIG.ALPHA;
    this.beta = CONFIG.BETA;

    // History for chart
    this.generationHistory = [];

    this.spawnAnts(150);
    this.spawnDefaultFood();
  }

  spawnAnts(count) {
    this.ants = [];
    for (let i = 0; i < count; i++) {
      this.ants.push(new Ant(this.nestX, this.nestY, i));
    }
  }

  spawnDefaultFood() {
    const positions = [
      { x: 120, y: 100 },
      { x: this.width - 130, y: 90 },
      { x: 100, y: this.height - 110 },
      { x: this.width - 120, y: this.height - 100 },
      { x: this.width / 2, y: 60 },
    ];
    for (const pos of positions) {
      this.foods.push({ ...pos, amount: 300, maxAmount: 300, id: Math.random() });
    }
  }

  addFood(x, y) {
    this.foods.push({ x, y, amount: 300, maxAmount: 300, id: Math.random() });
  }

  removeDepletedFood() {
    this.foods = this.foods.filter(f => f.amount > 0);
  }

  step(params = {}) {
    const evapRate = params.evapRate ?? this.evapRate;
    const antCount = params.antCount ?? this.ants.length;

    // Resize ant colony if slider changed
    if (antCount !== this.ants.length) {
      if (antCount > this.ants.length) {
        for (let i = this.ants.length; i < antCount; i++) {
          this.ants.push(new Ant(this.nestX, this.nestY, i));
        }
      } else {
        this.ants = this.ants.slice(0, antCount);
      }
    }

    // Update all ants
    const activeFoods = this.foods.filter(f => f.amount > 0);
    let foodThisFrame = 0;
    for (const ant of this.ants) {
      const prevFood = ant.foodCollected;
      ant.update(this.grid, activeFoods, this.width, this.height, evapRate);
      if (ant.foodCollected > prevFood) {
        foodThisFrame++;
        this.totalFoodCollected++;
      }
    }

    // Evaporate pheromones
    this.grid.evaporate(evapRate);

    // Remove empty food
    this.removeDepletedFood();

    // Generational evolution
    const now = Date.now();
    if (now - this.lastGenTime > CONFIG.GENERATION_INTERVAL) {
      this._evolve();
    }

    return { foodThisFrame };
  }

  _evolve() {
    this.generation++;
    this.lastGenTime = Date.now();

    // Find best performing ants (most food collected)
    const sorted = [...this.ants].sort((a, b) => b.foodCollected - a.foodCollected);
    const elite = sorted.slice(0, CONFIG.ELITE_TRAILS);

    // Reinforce their paths
    const paths = elite.map(a => a.pathToNest.length > 0 ? a.pathToNest : a.pathToFood);
    this.grid.reinforceBestPaths(paths);

    // Adaptive parameter mutation — colony "learns" over generations
    // If food collection is good, reduce evaporation (preserve trails)
    // If stagnating, increase randomness
    const avgFood = this.ants.reduce((s, a) => s + a.foodCollected, 0) / this.ants.length;
    this.generationHistory.push({ gen: this.generation, avgFood: Math.round(avgFood * 10) / 10 });
    if (this.generationHistory.length > 20) this.generationHistory.shift();

    // Mutate evapRate slightly each gen
    this.evapRate = Math.max(0.005, Math.min(0.06, this.evapRate + (Math.random() - 0.5) * 0.004));

    // Respawn depleted foods
    if (this.foods.length < 2) {
      const margin = 80;
      this.foods.push({
        x: margin + Math.random() * (this.width - margin * 2),
        y: margin + Math.random() * (this.height - margin * 2),
        amount: 300,
        maxAmount: 300,
        id: Math.random(),
      });
    }
  }

  getStats() {
    const carrying = this.ants.filter(a => a.hasFood).length;
    const searching = this.ants.length - carrying;
    const avgDist = this.ants.reduce((s, a) => s + a.totalDistance, 0) / this.ants.length;
    return {
      total: this.ants.length,
      carrying,
      searching,
      totalFood: this.totalFoodCollected,
      foodSources: this.foods.length,
      generation: this.generation,
      evapRate: Math.round(this.evapRate * 1000) / 1000,
      avgDist: Math.round(avgDist),
      history: this.generationHistory,
    };
  }

  reset() {
    this.grid.reset();
    this.foods = [];
    this.totalFoodCollected = 0;
    this.generation = 1;
    this.generationHistory = [];
    this.evapRate = CONFIG.EVAPORATION;
    this.spawnAnts(this.ants.length);
    this.spawnDefaultFood();
  }
}
