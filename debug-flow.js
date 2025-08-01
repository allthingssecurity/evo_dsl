#!/usr/bin/env node

import { CDSGenerator } from './src/ast/cds-generator.js';
import { MCTSSearch } from './src/mcts/mcts-search.js';
import { FitnessEvaluator } from './src/evaluation/fitness-evaluator.js';
import { MutationEngine } from './src/evolution/mutations.js';
import { CrossoverEngine } from './src/evolution/crossover.js';
import chalk from 'chalk';

// Enhanced debug MCTS with detailed logging
class DebugMCTSSearch extends MCTSSearch {
  constructor(evaluator, options = {}) {
    super(evaluator, options);
    this.iterationDetails = [];
  }

  async search(initialState, prompt = '') {
    const root = this.createNode(initialState, null, null, 'ROOT');
    let bestNode = root;
    let bestReward = -Infinity;

    console.log(chalk.blue('🌳 MCTS Tree Search Process'));
    console.log(chalk.blue('============================'));
    console.log(chalk.gray(`Initial state: ${initialState.entities.size} entities, ${initialState.services.size} services`));
    console.log();

    for (let i = 0; i < Math.min(this.maxIterations, 10); i++) { // Limit to 10 for demo
      console.log(chalk.yellow(`📍 Iteration ${i + 1}`));
      
      // 1. SELECTION
      console.log(chalk.cyan('  🎯 Selection Phase:'));
      const leaf = this.select(root);
      console.log(chalk.gray(`    Selected node at depth ${this.getDepth(leaf)}`));
      
      // 2. EXPANSION  
      console.log(chalk.cyan('  🌱 Expansion Phase:'));
      const expandedNode = await this.expand(leaf, prompt);
      if (expandedNode !== leaf) {
        console.log(chalk.gray(`    Added ${leaf.children.length} new child nodes`));
      } else {
        console.log(chalk.gray(`    Node is terminal or at max depth`));
      }
      
      // 3. SIMULATION
      console.log(chalk.cyan('  🎲 Simulation Phase:'));
      const reward = await this.simulate(expandedNode, prompt);
      console.log(chalk.gray(`    Simulation reward: ${reward.toFixed(3)}`));
      
      // 4. BACKPROPAGATION
      console.log(chalk.cyan('  ⬆️  Backpropagation Phase:'));
      expandedNode.backpropagate(reward);
      console.log(chalk.gray(`    Updated ${this.getDepth(expandedNode) + 1} nodes in path`));
      
      // Track best
      if (reward > bestReward) {
        bestReward = reward;
        bestNode = expandedNode;
        console.log(chalk.green(`    🏆 New best solution found! Fitness: ${bestReward.toFixed(3)}`));
      }
      
      console.log(chalk.gray(`    Tree stats: ${this.getTreeSize(root)} total nodes`));
      console.log();
    }

    console.log(chalk.green('✅ Search completed!'));
    this.printTreeStructure(root, 0, 2); // Show tree structure
    
    return {
      bestNode,
      bestReward,
      root,
      stats: this.getSearchStats(root)
    };
  }

  createNode(state, parent, action, label = '') {
    const node = super.select ? super.select(state) : { 
      state, parent, action, children: [], visits: 0, totalReward: 0, 
      isTerminal: false, label,
      get averageReward() { return this.visits === 0 ? 0 : this.totalReward / this.visits; },
      addChild: function(childState, childAction) {
        const child = { 
          state: childState, parent: this, action: childAction, children: [], 
          visits: 0, totalReward: 0, isTerminal: false,
          get averageReward() { return this.visits === 0 ? 0 : this.totalReward / this.visits; },
          addChild: this.addChild,
          backpropagate: this.backpropagate,
          selectBestChild: this.selectBestChild
        };
        this.children.push(child);
        return child;
      },
      backpropagate: function(reward) {
        this.visits++;
        this.totalReward += reward;
        if (this.parent) this.parent.backpropagate(reward);
      },
      selectBestChild: function() {
        if (this.children.length === 0) return null;
        return this.children.reduce((best, child) => {
          const ucb1 = child.visits === 0 ? Number.POSITIVE_INFINITY : 
            child.averageReward + Math.sqrt(2 * Math.log(this.visits) / child.visits);
          const bestUcb1 = best.visits === 0 ? Number.POSITIVE_INFINITY :
            best.averageReward + Math.sqrt(2 * Math.log(this.visits) / best.visits);
          return ucb1 > bestUcb1 ? child : best;
        });
      }
    };
    return node;
  }

  getTreeSize(node) {
    let size = 1;
    node.children.forEach(child => size += this.getTreeSize(child));
    return size;
  }

  printTreeStructure(node, depth, maxDepth) {
    if (depth > maxDepth) return;
    
    const indent = '  '.repeat(depth);
    const actionStr = node.action ? node.action.toString() : 'ROOT';
    const stats = `(visits: ${node.visits}, avg: ${node.averageReward.toFixed(3)})`;
    
    console.log(chalk.gray(`${indent}${depth === 0 ? '🌳' : '├─'} ${actionStr} ${stats}`));
    
    node.children.slice(0, 3).forEach(child => { // Show only first 3 children
      this.printTreeStructure(child, depth + 1, maxDepth);
    });
    
    if (node.children.length > 3) {
      console.log(chalk.gray(`${indent}  └─ ... (${node.children.length - 3} more children)`));
    }
  }
}

async function debugFullFlow() {
  console.log(chalk.blue('🔬 SAP CAP Synthesis - Full Flow Debug'));
  console.log(chalk.blue('======================================\n'));

  try {
    const requirement = 'Create an employee management system with departments and certifications';
    console.log(chalk.yellow('📋 Requirement:'), requirement);
    console.log();

    // 1. Initial Generation
    console.log(chalk.magenta('Phase 1: Initial Model Generation'));
    console.log(chalk.magenta('================================='));
    const generator = new CDSGenerator();
    const initialModel = generator.generateBasicCRUDModel(requirement);
    
    console.log(chalk.green('✅ Generated initial model:'));
    console.log(chalk.gray(initialModel.toCDS()));
    console.log();

    // 2. MCTS Search with LLM Evaluation
    console.log(chalk.magenta('Phase 2: MCTS Tree Search with LLM Evaluation'));
    console.log(chalk.magenta('============================================'));
    
    const evaluator = new FitnessEvaluator(process.env.OPENAI_API_KEY);
    const debugMCTS = new DebugMCTSSearch(evaluator, {
      maxIterations: 8,
      verbose: true
    });

    const searchResult = await debugMCTS.search(initialModel, requirement);
    
    console.log(chalk.green('\n🏆 Best MCTS Solution:'));
    console.log(chalk.gray(searchResult.bestNode.state.toCDS()));
    console.log();

    // 3. Evolutionary Refinement
    console.log(chalk.magenta('Phase 3: Evolutionary Refinement'));
    console.log(chalk.magenta('================================'));
    
    const mutationEngine = new MutationEngine();
    const crossoverEngine = new CrossoverEngine();
    
    // Create small population
    const population = [searchResult.bestNode.state];
    for (let i = 0; i < 3; i++) {
      const mutated = mutationEngine.mutate(searchResult.bestNode.state, 0.4);
      population.push(mutated);
    }
    
    console.log(chalk.cyan(`Created population of ${population.length} individuals`));
    
    // Evaluate population
    console.log(chalk.cyan('Evaluating population...'));
    const evaluated = [];
    for (const [index, individual] of population.entries()) {
      const fitness = await evaluator.evaluate(individual, requirement);
      evaluated.push({ model: individual, fitness });
      console.log(chalk.gray(`  Individual ${index + 1}: fitness = ${fitness.toFixed(3)}`));
    }
    
    // Sort by fitness
    evaluated.sort((a, b) => b.fitness - a.fitness);
    console.log(chalk.green(`Best individual has fitness: ${evaluated[0].fitness.toFixed(3)}`));
    
    // Show crossover
    if (evaluated.length >= 2) {
      console.log(chalk.cyan('\nPerforming crossover...'));
      const [child1, child2] = crossoverEngine.crossover(evaluated[0].model, evaluated[1].model);
      const child1Fitness = await evaluator.evaluate(child1, requirement);
      const child2Fitness = await evaluator.evaluate(child2, requirement);
      
      console.log(chalk.gray(`Child 1 fitness: ${child1Fitness.toFixed(3)}`));
      console.log(chalk.gray(`Child 2 fitness: ${child2Fitness.toFixed(3)}`));
    }

    // 4. Final Results
    console.log(chalk.magenta('\nPhase 4: Final Results'));
    console.log(chalk.magenta('====================='));
    
    console.log(chalk.green('🎯 Final Best Solution:'));
    console.log(chalk.yellow('─'.repeat(60)));
    console.log(evaluated[0].model.toCDS());
    
    console.log(chalk.blue('\n📊 Process Summary:'));
    console.log(chalk.gray(`• Initial model entities: ${initialModel.entities.size}`));
    console.log(chalk.gray(`• MCTS iterations: 8`));
    console.log(chalk.gray(`• Best MCTS fitness: ${searchResult.bestReward.toFixed(3)}`));
    console.log(chalk.gray(`• Final evolved fitness: ${evaluated[0].fitness.toFixed(3)}`));
    console.log(chalk.gray(`• Total LLM evaluations: ~${8 + population.length + 2}`));

  } catch (error) {
    console.error(chalk.red('❌ Error during debug flow:'), error.message);
    if (error.response) {
      console.error(chalk.red('API Response:'), error.response.data);
    }
    console.error(error.stack);
  }
}

debugFullFlow();