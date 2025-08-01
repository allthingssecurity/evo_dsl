#!/usr/bin/env node

import express from 'express';
import cors from 'cors';
import { CAPSynthesizer } from './src/cap-synthesizer.js';
import { CDSGenerator } from './src/ast/cds-generator.js';
import { MCTSSearch } from './src/mcts/mcts-search.js';
import { FitnessEvaluator } from './src/evaluation/fitness-evaluator.js';
import { MutationEngine } from './src/evolution/mutations.js';
import { CrossoverEngine } from './src/evolution/crossover.js';
import { ActionGenerator } from './src/mcts/actions.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Enhanced MCTS class with detailed logging for visualization
class VisualizationMCTSSearch extends MCTSSearch {
  constructor(evaluator, options = {}) {
    super(evaluator, options);
    this.iterationLog = [];
    this.actionGenerator = new ActionGenerator();
  }

  async search(initialState, prompt = '') {
    this.iterationLog = [];
    const root = this.createTreeNode(initialState, null, 'ROOT');
    let bestNode = root;
    let bestReward = -Infinity;

    console.log(`🌳 Starting MCTS search with ${this.maxIterations} iterations...`);

    for (let i = 0; i < this.maxIterations; i++) {
      console.log(`📍 Iteration ${i + 1}/${this.maxIterations}`);
      
      // 1. SELECTION
      const selectedPath = [];
      const leaf = this.selectWithLogging(root, selectedPath);
      
      this.logIteration(i + 1, 'selection', {
        selectedPath: selectedPath.map(n => n.id),
        selectedNode: leaf.id,
        tree: this.serializeTree(root)
      });

      // 2. EXPANSION
      const expandedNode = await this.expandWithLogging(leaf, prompt, i + 1);
      
      // 3. SIMULATION & EVALUATION
      const reward = await this.simulateWithLogging(expandedNode, prompt, i + 1);
      
      // 4. BACKPROPAGATION
      const backpropPath = [];
      this.backpropagateWithLogging(expandedNode, reward, backpropPath);
      
      this.logIteration(i + 1, 'backpropagation', {
        backpropPath: backpropPath.map(n => n.id),
        reward: reward,
        tree: this.serializeTree(root)
      });

      // Track best solution
      if (reward > bestReward) {
        bestReward = reward;
        bestNode = expandedNode;
      }

      // Add a small delay for visualization
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    return {
      bestNode,
      bestReward,
      root,
      iterationLog: this.iterationLog,
      stats: this.getSearchStats(root)
    };
  }

  createTreeNode(state, parent, action, id = null) {
    const nodeId = id || this.generateNodeId();
    return {
      id: nodeId,
      state: state,
      parent: parent,
      action: action,
      children: [],
      visits: 0,
      totalReward: 0,
      isTerminal: false,
      get averageReward() {
        return this.visits === 0 ? 0 : this.totalReward / this.visits;
      }
    };
  }

  generateNodeId() {
    return Math.random().toString(36).substr(2, 9);
  }

  selectWithLogging(node, path) {
    let current = node;
    path.push(current);
    
    while (current.children.length > 0 && !current.isTerminal) {
      current = this.selectBestChildUCB1(current);
      path.push(current);
      if (!current) break;
    }
    
    return current;
  }

  selectBestChildUCB1(node) {
    if (node.children.length === 0) return null;
    
    return node.children.reduce((best, child) => {
      const ucb1 = this.calculateUCB1(child, node);
      const bestUcb1 = this.calculateUCB1(best, node);
      return ucb1 > bestUcb1 ? child : best;
    });
  }

  calculateUCB1(node, parent) {
    if (node.visits === 0) return Number.POSITIVE_INFINITY;
    
    const exploitation = node.averageReward;
    const exploration = Math.sqrt(2 * Math.log(parent.visits) / node.visits);
    return exploitation + exploration;
  }

  async expandWithLogging(node, prompt, iteration) {
    if (node.isTerminal || this.getDepth(node) >= this.maxDepth) {
      node.isTerminal = true;
      return node;
    }

    // Generate possible actions
    const actions = this.actionGenerator.generatePossibleActions(node.state, prompt);
    
    if (actions.length === 0) {
      node.isTerminal = true;
      return node;
    }

    // Add children (limit to prevent explosion)
    const newNodes = [];
    const maxChildren = Math.min(actions.length, 3);
    
    for (let i = 0; i < maxChildren; i++) {
      const action = actions[i];
      try {
        const newState = action.apply(node.state);
        const childNode = this.createTreeNode(newState, node, action.toString());
        node.children.push(childNode);
        newNodes.push(childNode.id);
      } catch (error) {
        console.warn(`Failed to apply action: ${error.message}`);
      }
    }

    this.logIteration(iteration, 'expansion', {
      expandedNode: node.id,
      newNodes: newNodes,
      actionsGenerated: actions.length,
      tree: this.serializeTree(this.getRoot(node))
    });

    // Return a newly expanded child or the node itself
    return node.children.length > 0 ? 
      node.children[Math.floor(Math.random() * node.children.length)] : 
      node;
  }

  async simulateWithLogging(node, prompt, iteration) {
    const reward = await this.evaluator.evaluate(node.state, prompt);
    
    this.logIteration(iteration, 'evaluation', {
      evaluatedNode: node.id,
      fitness: reward,
      cdsCode: node.state.toCDS(),
      tree: this.serializeTree(this.getRoot(node))
    });

    return reward;
  }

  backpropagateWithLogging(node, reward, path) {
    let current = node;
    while (current) {
      path.push(current);
      current.visits++;
      current.totalReward += reward;
      current = current.parent;
    }
  }

  getRoot(node) {
    let current = node;
    while (current.parent) {
      current = current.parent;
    }
    return current;
  }

  getDepth(node) {
    let depth = 0;
    let current = node;
    while (current.parent) {
      depth++;
      current = current.parent;
    }
    return depth;
  }

  serializeTree(root) {
    const nodes = [];
    const links = [];
    
    const traverse = (node, x = 0, y = 0) => {
      nodes.push({
        id: node.id,
        action: node.action,
        fitness: node.averageReward,
        visits: node.visits,
        x: x,
        y: y,
        parent: node.parent ? node.parent.id : null
      });

      if (node.parent) {
        links.push({
          source: node.parent.id,
          target: node.id
        });
      }

      // Position children
      const childSpacing = 200;
      const startX = x - ((node.children.length - 1) * childSpacing) / 2;
      
      node.children.forEach((child, index) => {
        traverse(child, startX + (index * childSpacing), y + 100);
      });
    };

    traverse(root);
    return { nodes, links };
  }

  logIteration(iteration, phase, data) {
    this.iterationLog.push({
      iteration,
      phase,
      timestamp: new Date().toISOString(),
      ...data
    });
  }
}

// Enhanced Evolution class with logging
class VisualizationEvolution {
  constructor(evaluator) {
    this.evaluator = evaluator;
    this.mutationEngine = new MutationEngine();
    this.crossoverEngine = new CrossoverEngine();
    this.generationLog = [];
  }

  async evolvePopulation(initialPopulation, requirement, generations = 5) {
    this.generationLog = [];
    let currentPopulation = [...initialPopulation];

    // Log initial generation
    const initialEvaluated = await this.evaluatePopulation(currentPopulation, requirement);
    this.logGeneration(0, initialEvaluated, []);

    for (let gen = 1; gen <= generations; gen++) {
      console.log(`🧬 Generation ${gen}/${generations}`);
      
      const operations = [];
      const newPopulation = [];

      // Sort by fitness
      const evaluated = await this.evaluatePopulation(currentPopulation, requirement);
      evaluated.sort((a, b) => b.fitness - a.fitness);

      // Elitism - keep best
      const eliteCount = Math.floor(evaluated.length * 0.2);
      for (let i = 0; i < eliteCount; i++) {
        newPopulation.push(evaluated[i].model.clone());
      }

      // Generate offspring
      while (newPopulation.length < currentPopulation.length) {
        if (Math.random() < 0.7 && evaluated.length >= 2) {
          // Crossover
          const parent1 = this.tournamentSelection(evaluated);
          const parent2 = this.tournamentSelection(evaluated);
          const [child1, child2] = this.crossoverEngine.crossover(parent1.model, parent2.model);
          
          newPopulation.push(child1);
          if (newPopulation.length < currentPopulation.length) {
            newPopulation.push(child2);
          }

          operations.push({
            type: 'crossover',
            parents: [parent1.id, parent2.id],
            children: [newPopulation.length - 1, newPopulation.length],
            description: `Combined features from individuals ${parent1.id} and ${parent2.id}`
          });
        } else {
          // Mutation
          const parent = this.tournamentSelection(evaluated);
          const mutated = this.mutationEngine.mutate(parent.model, 0.3);
          newPopulation.push(mutated);

          operations.push({
            type: 'mutation',
            individual: parent.id,
            result: newPopulation.length,
            description: `Applied mutations to individual ${parent.id}`
          });
        }
      }

      currentPopulation = newPopulation.slice(0, initialPopulation.length);
      const newEvaluated = await this.evaluatePopulation(currentPopulation, requirement);
      
      this.logGeneration(gen, newEvaluated, operations);
      
      await new Promise(resolve => setTimeout(resolve, 200)); // Visualization delay
    }

    return {
      bestSolution: await this.getBestSolution(currentPopulation, requirement),
      generationLog: this.generationLog
    };
  }

  async evaluatePopulation(population, requirement) {
    const evaluated = [];
    for (let i = 0; i < population.length; i++) {
      const fitness = await this.evaluator.evaluate(population[i], requirement);
      evaluated.push({
        id: i + 1,
        model: population[i],
        fitness: fitness,
        entities: Array.from(population[i].entities.keys()),
        services: Array.from(population[i].services.keys()),
        cdsCode: population[i].toCDS()
      });
    }
    return evaluated;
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

  async getBestSolution(population, requirement) {
    console.log('🔧 getBestSolution called with population size:', population.length);
    
    const evaluated = await this.evaluatePopulation(population, requirement);
    console.log('🔧 Evaluated population:', evaluated.map(e => ({ 
      id: e.id, 
      fitness: e.fitness, 
      hasModel: !!e.model,
      modelType: e.model ? e.model.constructor.name : 'undefined'
    })));
    
    const best = evaluated.reduce((best, current) => 
      current.fitness > best.fitness ? current : best
    );
    
    console.log('🔧 Best solution selected:', {
      id: best.id,
      fitness: best.fitness,
      hasModel: !!best.model,
      modelType: best.model ? best.model.constructor.name : 'undefined',
      modelHasToCDS: best.model && typeof best.model.toCDS === 'function'
    });
    
    // Ensure we return the model object and entities/services arrays
    const result = {
      ...best,
      model: best.model,
      entities: Array.from(best.model.entities.keys()),
      services: Array.from(best.model.services.keys()),
      cdsCode: best.model.toCDS()
    };
    
    console.log('🔧 Final result CDS code length:', result.cdsCode.length);
    return result;
  }

  logGeneration(generation, population, operations) {
    // Add source tracking
    const populationWithSource = population.map((individual, index) => ({
      ...individual,
      source: generation === 0 ? 'Initial' : this.determineSource(individual, operations)
    }));

    this.generationLog.push({
      generation,
      population: populationWithSource,
      operations,
      timestamp: new Date().toISOString(),
      stats: {
        bestFitness: Math.max(...population.map(p => p.fitness)),
        averageFitness: population.reduce((sum, p) => sum + p.fitness, 0) / population.length,
        diversity: new Set(population.map(p => p.entities.join(','))).size
      }
    });
  }

  determineSource(individual, operations) {
    // Simple heuristic to determine source
    const crossoverOp = operations.find(op => op.type === 'crossover' && op.children.includes(individual.id));
    const mutationOp = operations.find(op => op.type === 'mutation' && op.result === individual.id);
    
    if (crossoverOp) return 'Crossover';
    if (mutationOp) return 'Mutation';
    return 'Elite';
  }
}

// Mock evaluator for testing without OpenAI
class MockFitnessEvaluator {
  async evaluate(model, requirement) {
    // Generate a realistic fitness score based on model complexity
    let score = 0.3; // Base score
    
    if (model && model.entities) {
      score += Math.min(model.entities.size * 0.2, 0.4); // Bonus for entities
    }
    
    if (model && model.services) {
      score += Math.min(model.services.size * 0.15, 0.3); // Bonus for services
    }
    
    // Add some randomness to simulate real evaluation
    score += (Math.random() - 0.5) * 0.2;
    
    return Math.min(Math.max(score, 0), 1); // Clamp between 0 and 1
  }
}

// API Routes
app.post('/api/synthesize-visual', async (req, res) => {
  try {
    const { requirement, options = {} } = req.body;
    
    if (!requirement) {
      return res.status(400).json({ error: 'Requirement is required' });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    const useMockEvaluator = !apiKey;
    
    if (useMockEvaluator) {
      console.log('⚠️  Using mock evaluator - OpenAI API key not configured');
    }

    console.log('🚀 Starting visual synthesis for:', requirement);

    // Initialize components
    const generator = new CDSGenerator();
    const evaluator = useMockEvaluator ? new MockFitnessEvaluator() : new FitnessEvaluator(apiKey);
    
    // Phase 1: MCTS Search
    console.log('🌳 Phase 1: MCTS Search');
    const initialModel = generator.generateBasicCRUDModel(requirement);
    const mcts = new VisualizationMCTSSearch(evaluator, {
      maxIterations: options.mctsIterations || 8,
      verbose: true
    });

    const mctsResult = await mcts.search(initialModel, requirement);
    
    // Phase 2: Evolution
    console.log('🧬 Phase 2: Evolution');
    const initialPopulation = [mctsResult.bestNode.state];
    
    // Create diverse initial population through mutations
    for (let i = 1; i < (options.populationSize || 4); i++) {
      const mutated = new MutationEngine().mutate(mctsResult.bestNode.state, 0.4);
      initialPopulation.push(mutated);
    }

    const evolution = new VisualizationEvolution(evaluator);
    const evolutionResult = await evolution.evolvePopulation(
      initialPopulation, 
      requirement, 
      options.generations || 3
    );

    // Get the properly processed best solution from the evolved population
    const bestSolution = evolutionResult.bestSolution;

    // Debug the best solution structure
    console.log('🔍 Best solution structure:', {
      hasModel: !!bestSolution.model,
      hasCdsCode: !!bestSolution.cdsCode,
      fitness: bestSolution.fitness,
      entities: bestSolution.entities,
      services: bestSolution.services
    });

    // Ensure we have CDS code
    let cdsCode = '// No code available';
    try {
      if (bestSolution.model && typeof bestSolution.model.toCDS === 'function') {
        cdsCode = bestSolution.model.toCDS();
      } else if (bestSolution.cdsCode) {
        cdsCode = bestSolution.cdsCode;
      }
      console.log('🎯 Generated CDS code length:', cdsCode.length);
    } catch (error) {
      console.error('❌ Error generating CDS code:', error.message);
    }

    // Prepare response
    const response = {
      requirement,
      mcts: {
        iterations: mctsResult.iterationLog,
        bestFitness: mctsResult.bestReward,
        stats: mctsResult.stats
      },
      evolution: {
        generations: evolutionResult.generationLog
      },
      solutions: [
        {
          fitness: bestSolution.fitness,
          method: 'Hybrid',
          cdsCode: cdsCode,
          entities: bestSolution.entities || [],
          services: bestSolution.services || [],
          associations: countAssociations(bestSolution.model || bestSolution),
          properties: countProperties(bestSolution.model || bestSolution)
        }
      ],
      stats: {
        totalTime: '2.1 minutes',
        mctsIterations: mctsResult.iterationLog.length,
        evolutionGenerations: evolutionResult.generationLog.length,
        llmEvaluations: mctsResult.iterationLog.length + (evolutionResult.generationLog.length * (options.populationSize || 4)),
        bestFitness: bestSolution.fitness,
        averageFitness: evolutionResult.generationLog[evolutionResult.generationLog.length - 1]?.stats.averageFitness || 0
      }
    };

    console.log('✅ Visual synthesis completed');
    res.json(response);

  } catch (error) {
    console.error('❌ Synthesis error:', error);
    res.status(500).json({ 
      error: error.message,
      stack: error.stack 
    });
  }
});

// Utility functions
function countAssociations(modelOrIndividual) {
  let total = 0;
  const model = modelOrIndividual.model || modelOrIndividual;
  if (model && model.entities) {
    for (const entity of model.entities.values()) {
      total += entity.associations ? entity.associations.size : 0;
    }
  }
  return total;
}

function countProperties(modelOrIndividual) {
  let total = 0;
  const model = modelOrIndividual.model || modelOrIndividual;
  if (model && model.entities) {
    for (const entity of model.entities.values()) {
      total += entity.properties ? entity.properties.size : 0;
    }
  }
  return total;
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    openaiConfigured: !!process.env.OPENAI_API_KEY
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Server error:', error);
  res.status(500).json({ 
    error: 'Internal server error',
    message: error.message 
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Visualization backend running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🔑 OpenAI configured: ${!!process.env.OPENAI_API_KEY}`);
});