import fs from 'fs/promises';
import path from 'path';
import { CDSModel } from './ast/cds-ast.js';
import { CDSGenerator } from './ast/cds-generator.js';
import { MCTSSearch } from './mcts/mcts-search.js';
import { FitnessEvaluator } from './evaluation/fitness-evaluator.js';
import { MutationEngine } from './evolution/mutations.js';
import { CrossoverEngine } from './evolution/crossover.js';

export class CAPSynthesizer {
  constructor(apiKey, options = {}) {
    this.evaluator = new FitnessEvaluator(apiKey);
    this.generator = new CDSGenerator();
    this.mutationEngine = new MutationEngine();
    this.crossoverEngine = new CrossoverEngine();
    
    this.options = {
      maxIterations: options.maxIterations || 500,
      verbose: options.verbose || false,
      mctsOnly: options.mctsOnly || false,
      evolutionOnly: options.evolutionOnly || false,
      populationSize: options.populationSize || 10,
      generations: options.generations || 20,
      ...options
    };

    if (this.options.verbose) {
      console.log('🔧 Synthesizer initialized with options:', this.options);
    }
  }

  async synthesize(requirement, synthesisOptions = {}) {
    const options = {
      numSolutions: 3,
      outputPath: './generated',
      ...synthesisOptions
    };

    console.log('🎯 Starting synthesis process...');
    
    let solutions = [];

    if (this.options.evolutionOnly) {
      solutions = await this.evolutionarySynthesis(requirement, options);
    } else if (this.options.mctsOnly) {
      solutions = await this.mctsSynthesis(requirement, options);
    } else {
      // Hybrid approach: MCTS + Evolution
      solutions = await this.hybridSynthesis(requirement, options);
    }

    // Sort solutions by fitness
    solutions.sort((a, b) => b.fitness - a.fitness);

    // Save results
    await this.saveResults(solutions, options.outputPath, requirement);

    return solutions.slice(0, options.numSolutions);
  }

  async mctsSynthesis(requirement, options) {
    console.log('🌳 Using MCTS-only approach...');
    
    const initialModel = this.createInitialModel(requirement);
    const mcts = new MCTSSearch(this.evaluator, {
      maxIterations: this.options.maxIterations,
      verbose: this.options.verbose
    });

    const solutions = await mcts.findBestSolutions(
      initialModel, 
      requirement, 
      options.numSolutions
    );

    return solutions.map(sol => ({
      model: sol.model,
      fitness: sol.reward,
      method: 'MCTS',
      path: sol.path
    }));
  }

  async evolutionarySynthesis(requirement, options) {
    console.log('🧬 Using evolutionary approach...');
    
    // Generate initial population
    const population = this.generateInitialPopulation(requirement, this.options.populationSize);
    
    let bestSolutions = [];
    let generation = 0;

    while (generation < this.options.generations) {
      console.log(`Generation ${generation + 1}/${this.options.generations}`);
      
      // Evaluate population
      const evaluated = await this.evaluatePopulation(population, requirement);
      
      // Track best solutions
      const currentBest = evaluated
        .sort((a, b) => b.fitness - a.fitness)
        .slice(0, options.numSolutions);
      
      bestSolutions = this.updateBestSolutions(bestSolutions, currentBest);
      
      // Create next generation
      const newPopulation = await this.createNextGeneration(evaluated, requirement);
      population.splice(0, population.length, ...newPopulation);
      
      generation++;
    }

    return bestSolutions.map(sol => ({
      model: sol.model,
      fitness: sol.fitness,
      method: 'Evolution',
      generation: sol.generation
    }));
  }

  async hybridSynthesis(requirement, options) {
    console.log('🔀 Using hybrid MCTS + Evolution approach...');
    
    // Phase 1: MCTS exploration
    console.log('Phase 1: MCTS exploration...');
    const mctsResults = await this.mctsSynthesis(requirement, {
      ...options,
      numSolutions: Math.ceil(options.numSolutions * 1.5)
    });

    // Phase 2: Evolutionary refinement
    console.log('Phase 2: Evolutionary refinement...');
    const seedPopulation = mctsResults.map(r => r.model);
    
    // Fill population with mutations of best MCTS results
    while (seedPopulation.length < this.options.populationSize) {
      const original = mctsResults[Math.floor(Math.random() * mctsResults.length)].model;
      const mutated = this.mutationEngine.mutate(original, 0.3);
      seedPopulation.push(mutated);
    }

    const evolutionResults = await this.evolvePopulation(seedPopulation, requirement, 10);

    // Combine and return best solutions
    const allSolutions = [
      ...mctsResults.map(r => ({ ...r, method: 'MCTS' })),
      ...evolutionResults.map(r => ({ ...r, method: 'Hybrid' }))
    ];

    return allSolutions
      .sort((a, b) => b.fitness - a.fitness)
      .slice(0, options.numSolutions);
  }

  async evolvePopulation(population, requirement, generations) {
    let currentPop = [...population];
    let bestSolutions = [];

    for (let gen = 0; gen < generations; gen++) {
      if (this.options.verbose) {
        console.log(`Evolution generation ${gen + 1}/${generations}`);
      }

      // Evaluate
      const evaluated = await this.evaluatePopulation(currentPop, requirement);
      
      // Track best
      const currentBest = evaluated
        .sort((a, b) => b.fitness - a.fitness)
        .slice(0, 3);
      
      bestSolutions = this.updateBestSolutions(bestSolutions, currentBest);
      
      // Create next generation
      currentPop = await this.createNextGeneration(evaluated, requirement);
    }

    return bestSolutions;
  }

  createInitialModel(requirement) {
    return this.generator.generateBasicCRUDModel(requirement);
  }

  generateInitialPopulation(requirement, size) {
    const population = [];
    
    // Generate diverse initial models
    for (let i = 0; i < size; i++) {
      let model = this.createInitialModel(requirement);
      
      // Add some random variations
      if (i > 0) {
        model = this.mutationEngine.mutate(model, 0.4);
      }
      
      population.push(model);
    }
    
    return population;
  }

  async evaluatePopulation(population, requirement) {
    const evaluated = [];
    
    for (const [index, model] of population.entries()) {
      if (this.options.verbose && index % 5 === 0) {
        console.log(`Evaluating model ${index + 1}/${population.length}...`);
      }
      
      const fitness = await this.evaluator.evaluate(model, requirement);
      evaluated.push({ model, fitness });
    }
    
    return evaluated;
  }

  async createNextGeneration(evaluated, requirement) {
    // Sort by fitness
    evaluated.sort((a, b) => b.fitness - a.fitness);
    
    const populationSize = evaluated.length;
    const eliteSize = Math.floor(populationSize * 0.2); // Keep top 20%
    const newPopulation = [];
    
    // Elitism: keep best solutions
    for (let i = 0; i < eliteSize; i++) {
      newPopulation.push(evaluated[i].model.clone());
    }
    
    // Crossover and mutation for the rest
    while (newPopulation.length < populationSize) {
      // Tournament selection
      const parent1 = this.tournamentSelection(evaluated);
      const parent2 = this.tournamentSelection(evaluated);
      
      // Crossover
      const [child1, child2] = this.crossoverEngine.crossover(parent1.model, parent2.model);
      
      // Mutation
      const mutatedChild1 = this.mutationEngine.mutate(child1, 0.3);
      const mutatedChild2 = this.mutationEngine.mutate(child2, 0.3);
      
      newPopulation.push(mutatedChild1);
      if (newPopulation.length < populationSize) {
        newPopulation.push(mutatedChild2);
      }
    }
    
    return newPopulation;
  }

  tournamentSelection(evaluated, tournamentSize = 3) {
    const tournament = [];
    
    for (let i = 0; i < tournamentSize; i++) {
      const randomIndex = Math.floor(Math.random() * evaluated.length);
      tournament.push(evaluated[randomIndex]);
    }
    
    return tournament.reduce((best, current) => 
      current.fitness > best.fitness ? current : best
    );
  }

  updateBestSolutions(bestSolutions, currentBest) {
    const combined = [...bestSolutions, ...currentBest];
    const unique = new Map();
    
    combined.forEach(sol => {
      const key = sol.model.toCDS();
      if (!unique.has(key) || unique.get(key).fitness < sol.fitness) {
        unique.set(key, sol);
      }
    });
    
    return Array.from(unique.values())
      .sort((a, b) => b.fitness - a.fitness)
      .slice(0, 5); // Keep top 5
  }

  async saveResults(solutions, outputPath, requirement) {
    try {
      await fs.mkdir(outputPath, { recursive: true });
      
      // Save individual CDS files
      for (const [index, solution] of solutions.entries()) {
        const filename = `solution_${index + 1}.cds`;
        const filepath = path.join(outputPath, filename);
        
        let content = `// Generated SAP CAP Model\n`;
        content += `// Requirement: ${requirement}\n`;
        content += `// Fitness Score: ${solution.fitness.toFixed(3)}\n`;
        content += `// Method: ${solution.method || 'Unknown'}\n\n`;
        content += solution.model.toCDS();
        
        await fs.writeFile(filepath, content);
      }
      
      // Save summary report
      const summary = {
        requirement,
        timestamp: new Date().toISOString(),
        solutions: solutions.map((sol, index) => ({
          index: index + 1,
          fitness: sol.fitness,
          method: sol.method,
          entityCount: sol.model.entities.size,
          serviceCount: sol.model.services.size
        })),
        options: this.options
      };
      
      await fs.writeFile(
        path.join(outputPath, 'synthesis_report.json'),
        JSON.stringify(summary, null, 2)
      );
      
    } catch (error) {
      console.warn('Failed to save results:', error);
    }
  }
}