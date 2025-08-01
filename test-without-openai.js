#!/usr/bin/env node

import { CDSGenerator } from './src/ast/cds-generator.js';
import { MCTSSearch } from './src/mcts/mcts-search.js';
import { MutationEngine } from './src/evolution/mutations.js';
import { CrossoverEngine } from './src/evolution/crossover.js';
import chalk from 'chalk';

// Mock evaluator that doesn't need OpenAI
class MockEvaluator {
  async evaluate(model, requirement) {
    // Simple evaluation based on structural properties
    let score = 0.0;
    
    const entities = model.entities.size;
    const services = model.services.size;
    const validation = model.validate();
    
    if (validation.valid) score += 0.4;
    if (entities > 0) score += Math.min(0.4, entities * 0.1);
    if (services > 0) score += 0.2;
    
    // Add some randomness to simulate LLM evaluation
    score += (Math.random() - 0.5) * 0.2;
    
    return Math.max(0.0, Math.min(1.0, score));
  }
}

async function testWithoutOpenAI() {
  console.log(chalk.blue('🧪 Testing SAP CAP Synthesis WITHOUT OpenAI'));
  console.log(chalk.blue('==============================================\n'));

  try {
    // Test basic generation
    console.log(chalk.yellow('1. Testing basic CDS generation...'));
    const generator = new CDSGenerator();
    const requirement = 'employee management system with departments and certifications';
    const model = generator.generateBasicCRUDModel(requirement);
    
    console.log(chalk.green('✅ Generated model:'));
    console.log(model.toCDS());
    console.log();

    // Test MCTS with mock evaluator
    console.log(chalk.yellow('2. Testing MCTS search (5 iterations)...'));
    const mockEvaluator = new MockEvaluator();
    const mcts = new MCTSSearch(mockEvaluator, { 
      maxIterations: 5, 
      verbose: false 
    });
    
    const searchResult = await mcts.search(model.clone(), requirement);
    console.log(chalk.green(`✅ MCTS completed. Best fitness: ${searchResult.bestReward.toFixed(3)}`));
    console.log();

    // Test mutations
    console.log(chalk.yellow('3. Testing mutations...'));
    const mutationEngine = new MutationEngine();
    const mutated = mutationEngine.mutate(model, 0.5);
    
    console.log(chalk.green('✅ Mutated model:'));
    console.log(mutated.toCDS());
    console.log();

    // Test crossover
    console.log(chalk.yellow('4. Testing crossover...'));
    const crossoverEngine = new CrossoverEngine();
    const [child1, child2] = crossoverEngine.crossover(model, mutated);
    
    console.log(chalk.green('✅ Crossover child 1:'));
    console.log(child1.toCDS());
    console.log();

    console.log(chalk.green('🎉 All tests passed! The system works without OpenAI.'));
    console.log(chalk.gray('Note: For full semantic evaluation, you need an OpenAI API key.'));

  } catch (error) {
    console.error(chalk.red('❌ Test failed:'), error.message);
    console.error(error.stack);
  }
}

testWithoutOpenAI();