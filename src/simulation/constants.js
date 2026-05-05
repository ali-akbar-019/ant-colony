export const CONFIG = {
  CANVAS_WIDTH: 900,
  CANVAS_HEIGHT: 600,

  // ACO parameters
  ALPHA: 1.5,          // pheromone influence
  BETA: 2.5,           // heuristic (distance) influence
  EVAPORATION: 0.015,  // rho — pheromone evaporation rate per frame
  Q: 120,              // pheromone deposit constant
  INITIAL_PHEROMONE: 0.1,

  // Ant behavior
  ANT_SPEED: 1.8,
  ANT_SENSE_RADIUS: 40,
  ANT_SENSE_ANGLE: Math.PI * 0.6,  // 108 degrees field of view
  ANT_WANDER_STRENGTH: 0.35,
  ANT_SIZE: 3,

  // Pheromone grid
  GRID_CELL: 6,        // pixels per pheromone cell

  // Colony
  NEST_RADIUS: 16,
  FOOD_RADIUS: 12,

  // Rendering
  PHEROMONE_ALPHA_MAX: 0.75,
  TRAIL_COLOR_EXPLORE: '255, 160, 40',    // orange — exploring
  TRAIL_COLOR_RETURN:  '80, 200, 120',    // green — returning with food

  // Evolution / adaptation
  GENERATION_INTERVAL: 8000,  // ms between generations
  ELITE_TRAILS: 3,            // top trails reinforced each generation
};
