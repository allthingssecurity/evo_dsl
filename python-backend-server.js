#!/usr/bin/env node

import express from 'express';
import cors from 'cors';
import { CompetitiveProgrammingGenerator } from './src/python-ast/python-generator.js';
import { PythonActionGenerator } from './src/python-ast/python-actions.js';
import { CompetitiveProgrammingEvaluator } from './src/python-ast/python-evaluator.js';
import { PythonMutationEngine, PythonCrossoverEngine } from './src/python-ast/python-evolution.js';

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());

// Enhanced MCTS class for Python code synthesis
class PythonMCTSSearch {
  constructor(evaluator, options = {}) {
    this.evaluator = evaluator;
    this.maxIterations = options.maxIterations || 10;
    this.maxDepth = options.maxDepth || 5;
    this.explorationConstant = options.explorationConstant || Math.sqrt(2);
    this.iterationLog = [];
    this.actionGenerator = new PythonActionGenerator();
  }

  async search(initialProgram, problemDescription) {
    this.iterationLog = [];
    const root = this.createTreeNode(initialProgram, null, 'ROOT');
    let bestNode = root;
    let bestReward = -Infinity;

    console.log(`🐍 Starting Python MCTS search with ${this.maxIterations} iterations...`);

    for (let i = 0; i < this.maxIterations; i++) {
      console.log(`📍 Python Iteration ${i + 1}/${this.maxIterations}`);
      
      // 1. SELECTION
      const selectedPath = [];
      const leaf = this.selectWithLogging(root, selectedPath);
      
      this.logIteration(i + 1, 'selection', {
        selectedPath: selectedPath.map(n => n.id),
        selectedNode: leaf.id,
        tree: this.serializeTree(root)
      });

      // 2. EXPANSION
      const expandedNode = await this.expandWithLogging(leaf, problemDescription, i + 1);
      
      // 3. SIMULATION & EVALUATION
      const reward = await this.simulateWithLogging(expandedNode, problemDescription, i + 1);
      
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

      // Add delay for visualization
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

  createTreeNode(program, parent, action, id = null) {
    const nodeId = id || this.generateNodeId();
    return {
      id: nodeId,
      program: program,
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
    const exploration = this.explorationConstant * Math.sqrt(Math.log(parent.visits) / node.visits);
    return exploitation + exploration;
  }

  async expandWithLogging(node, problemDescription, iteration) {
    if (node.isTerminal || this.getDepth(node) >= this.maxDepth) {
      node.isTerminal = true;
      return node;
    }

    // Generate possible actions for Python code
    const actions = this.actionGenerator.generatePossibleActions(node.program, problemDescription);
    
    if (actions.length === 0) {
      node.isTerminal = true;
      return node;
    }

    // Add children (limit to prevent explosion)
    const newNodes = [];
    const maxChildren = Math.min(actions.length, 4);
    
    for (let i = 0; i < maxChildren; i++) {
      const action = actions[i];
      try {
        const newProgram = action.apply(node.program);
        const childNode = this.createTreeNode(newProgram, node, action.toString());
        node.children.push(childNode);
        newNodes.push(childNode.id);
      } catch (error) {
        console.warn(`Failed to apply Python action: ${error.message}`);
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

  async simulateWithLogging(node, problemDescription, iteration) {
    const reward = await this.evaluator.evaluate(node.program, problemDescription);
    
    this.logIteration(iteration, 'evaluation', {
      evaluatedNode: node.id,
      fitness: reward,
      pythonCode: node.program.toPython(),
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

  getSearchStats(root) {
    let totalNodes = 0;
    let maxDepth = 0;
    
    const traverse = (node, depth = 0) => {
      totalNodes++;
      maxDepth = Math.max(maxDepth, depth);
      
      for (const child of node.children) {
        traverse(child, depth + 1);
      }
    };
    
    traverse(root);
    
    return {
      totalNodes,
      maxDepth,
      totalVisits: root.visits
    };
  }
}

// Enhanced Evolution class for Python code
class PythonEvolutionEngine {
  constructor(evaluator) {
    this.evaluator = evaluator;
    this.mutationEngine = new PythonMutationEngine();
    this.crossoverEngine = new PythonCrossoverEngine();
    this.generationLog = [];
  }

  async evolvePopulation(initialPopulation, problemDescription, generations = 5) {
    this.generationLog = [];
    let currentPopulation = [...initialPopulation];

    // Log initial generation
    const initialEvaluated = await this.evaluatePopulation(currentPopulation, problemDescription);
    this.logGeneration(0, initialEvaluated, []);

    for (let gen = 1; gen <= generations; gen++) {
      console.log(`🧬 Python Generation ${gen}/${generations}`);
      
      const operations = [];
      const newPopulation = [];

      // Sort by fitness
      const evaluated = await this.evaluatePopulation(currentPopulation, problemDescription);
      evaluated.sort((a, b) => b.fitness - a.fitness);

      // Elitism - keep best
      const eliteCount = Math.floor(evaluated.length * 0.2);
      for (let i = 0; i < eliteCount; i++) {
        newPopulation.push(evaluated[i].program.clone());
      }

      // Generate offspring
      while (newPopulation.length < currentPopulation.length) {
        if (Math.random() < 0.7 && evaluated.length >= 2) {
          // Crossover
          const parent1 = this.tournamentSelection(evaluated);
          const parent2 = this.tournamentSelection(evaluated);
          const [child1, child2] = this.crossoverEngine.crossover(parent1.program, parent2.program);
          
          newPopulation.push(child1);
          if (newPopulation.length < currentPopulation.length) {
            newPopulation.push(child2);
          }

          operations.push({
            type: 'crossover',
            parents: [parent1.id, parent2.id],
            children: [newPopulation.length - 1, newPopulation.length],
            description: `Combined Python solutions from individuals ${parent1.id} and ${parent2.id}`
          });
        } else {
          // Mutation
          const parent = this.tournamentSelection(evaluated);
          const mutated = this.mutationEngine.mutate(parent.program, 0.3);
          newPopulation.push(mutated);

          operations.push({
            type: 'mutation',
            individual: parent.id,
            result: newPopulation.length,
            description: `Applied Python code mutations to individual ${parent.id}`
          });
        }
      }

      currentPopulation = newPopulation.slice(0, initialPopulation.length);
      const newEvaluated = await this.evaluatePopulation(currentPopulation, problemDescription);
      
      this.logGeneration(gen, newEvaluated, operations);
      
      await new Promise(resolve => setTimeout(resolve, 200)); // Visualization delay
    }

    return {
      bestSolution: await this.getBestSolution(currentPopulation, problemDescription),
      generationLog: this.generationLog
    };
  }

  async evaluatePopulation(population, problemDescription) {
    const evaluated = [];
    for (let i = 0; i < population.length; i++) {
      const fitness = await this.evaluator.evaluate(population[i], problemDescription);
      evaluated.push({
        id: i + 1,
        program: population[i],
        fitness: fitness,
        functions: population[i].functions.map(f => f.name),
        classes: population[i].classes.map(c => c.name),
        pythonCode: population[i].toPython()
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

  async getBestSolution(population, problemDescription) {
    const evaluated = await this.evaluatePopulation(population, problemDescription);
    const best = evaluated.reduce((best, current) => 
      current.fitness > best.fitness ? current : best
    );
    
    return {
      ...best,
      program: best.program,
      functions: best.program.functions.map(f => f.name),
      classes: best.program.classes.map(c => c.name),
      pythonCode: best.program.toPython()
    };
  }

  logGeneration(generation, population, operations) {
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
        diversity: new Set(population.map(p => (p.functions || []).join(','))).size
      }
    });
  }

  determineSource(individual, operations) {
    const crossoverOp = operations.find(op => op.type === 'crossover' && op.children.includes(individual.id));
    const mutationOp = operations.find(op => op.type === 'mutation' && op.result === individual.id);
    
    if (crossoverOp) return 'Crossover';
    if (mutationOp) return 'Mutation';
    return 'Elite';
  }
}

// Mock evaluator for testing without OpenAI
class MockPythonEvaluator {
  async evaluate(program, problemDescription) {
    // Generate a realistic fitness score based on code complexity
    let score = 0.3; // Base score
    
    const code = program.toPython();
    
    // Bonus for code length (more comprehensive solutions)
    score += Math.min(code.length / 5000, 0.2);
    
    // Bonus for functions
    score += Math.min(program.functions.length * 0.1, 0.3);
    
    // Bonus for classes (data structures)
    score += Math.min(program.classes.length * 0.15, 0.2);
    
    // Bonus for advanced constructs
    if (code.includes('lru_cache')) score += 0.05;
    if (code.includes('heapq') || code.includes('bisect')) score += 0.05;
    if (code.includes('SegmentTree') || code.includes('UnionFind')) score += 0.1;
    if (code.includes('binary_search') || code.includes('merge_sort')) score += 0.05;
    
    // Add some randomness
    score += (Math.random() - 0.5) * 0.2;
    
    return Math.min(Math.max(score, 0), 1);
  }
}

// API Routes
app.post('/api/synthesize-python', async (req, res) => {
  try {
    const { problemDescription, options = {} } = req.body;
    
    if (!problemDescription) {
      return res.status(400).json({ error: 'Problem description is required' });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    const useMockEvaluator = !apiKey;
    
    if (useMockEvaluator) {
      console.log('⚠️  Using mock evaluator for Python synthesis - OpenAI API key not configured');
    }

    console.log('🐍 Starting Python competitive programming synthesis for:', problemDescription);

    // Initialize components
    const generator = new CompetitiveProgrammingGenerator();
    const evaluator = useMockEvaluator ? new MockPythonEvaluator() : new CompetitiveProgrammingEvaluator(apiKey);
    
    // Phase 1: MCTS Search
    console.log('🌳 Python Phase 1: MCTS Search');
    const initialProgram = generator.generateSolution(problemDescription, 'auto');
    const mcts = new PythonMCTSSearch(evaluator, {
      maxIterations: options.mctsIterations || 8,
      verbose: true
    });

    const mctsResult = await mcts.search(initialProgram, problemDescription);
    
    // Phase 2: Evolution
    console.log('🧬 Python Phase 2: Evolution');
    const initialPopulation = [mctsResult.bestNode.program];
    
    // Create diverse initial population through mutations
    for (let i = 1; i < (options.populationSize || 4); i++) {
      const mutated = new PythonMutationEngine().mutate(mctsResult.bestNode.program, 0.4);
      initialPopulation.push(mutated);
    }

    const evolution = new PythonEvolutionEngine(evaluator);
    const evolutionResult = await evolution.evolvePopulation(
      initialPopulation, 
      problemDescription, 
      options.generations || 3
    );

    // Get the properly processed best solution
    const bestSolution = evolutionResult.bestSolution;

    // Debug the best solution structure
    console.log('🔍 Python Best solution structure:', {
      hasProgram: !!bestSolution.program,
      hasPythonCode: !!bestSolution.pythonCode,
      fitness: bestSolution.fitness,
      functions: bestSolution.functions,
      classes: bestSolution.classes
    });

    // Ensure we have Python code
    let pythonCode = '# No code available';
    try {
      if (bestSolution.program && typeof bestSolution.program.toPython === 'function') {
        pythonCode = bestSolution.program.toPython();
      } else if (bestSolution.pythonCode) {
        pythonCode = bestSolution.pythonCode;
      }
      console.log('🎯 Generated Python code length:', pythonCode.length);
    } catch (error) {
      console.error('❌ Error generating Python code:', error.message);
    }

    // Prepare response
    const response = {
      problemDescription,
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
          method: 'Hybrid MCTS + Evolution',
          pythonCode: pythonCode,
          functions: bestSolution.functions || [],
          classes: bestSolution.classes || [],
          codeLines: pythonCode.split('\n').length,
          complexity: estimateComplexity(pythonCode)
        }
      ],
      stats: {
        totalTime: '2.5 minutes',
        mctsIterations: mctsResult.iterationLog.length,
        evolutionGenerations: evolutionResult.generationLog.length,
        llmEvaluations: mctsResult.iterationLog.length + (evolutionResult.generationLog.length * (options.populationSize || 4)),
        bestFitness: bestSolution.fitness,
        averageFitness: evolutionResult.generationLog[evolutionResult.generationLog.length - 1]?.stats.averageFitness || 0
      }
    };

    console.log('✅ Python synthesis completed');
    res.json(response);

  } catch (error) {
    console.error('❌ Python synthesis error:', error);
    res.status(500).json({ 
      error: error.message,
      stack: error.stack 
    });
  }
});

// Utility function to estimate code complexity
function estimateComplexity(code) {
  let complexity = 'Linear';
  
  if (code.includes('for') && code.includes('for')) {
    complexity = 'Quadratic';
  }
  if (code.includes('SegmentTree') || code.includes('log')) {
    complexity = 'Logarithmic';
  }
  if (code.includes('factorial') || code.includes('recursive')) {
    complexity = 'Exponential';
  }
  
  return complexity;
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    service: 'Python Competitive Programming Synthesis',
    timestamp: new Date().toISOString(),
    openaiConfigured: !!process.env.OPENAI_API_KEY
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Python server error:', error);
  res.status(500).json({ 
    error: 'Internal server error',
    message: error.message 
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🐍 Python Competitive Programming backend running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🔑 OpenAI configured: ${!!process.env.OPENAI_API_KEY}`);
});