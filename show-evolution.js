#!/usr/bin/env node

import { CDSModel, CDSEntity, CDSService } from './src/ast/cds-ast.js';
import { MutationEngine } from './src/evolution/mutations.js';
import { CrossoverEngine } from './src/evolution/crossover.js';
import { FitnessEvaluator } from './src/evaluation/fitness-evaluator.js';
import chalk from 'chalk';

async function showEvolution() {
  console.log(chalk.blue('🧬 Evolutionary Refinement Process'));
  console.log(chalk.blue('==================================\n'));

  const requirement = 'employee management with departments and certifications';
  console.log(chalk.yellow('🎯 Requirement:'), requirement);
  console.log();

  // Create initial population
  console.log(chalk.magenta('Step 1: Create Initial Population'));
  console.log(chalk.magenta('================================='));

  const population = [];
  
  // Individual 1: Basic employee model
  const model1 = new CDSModel();
  const emp1 = new CDSEntity('Employee');
  emp1.addProperty('ID', 'UUID', { key: true });
  emp1.addProperty('name', 'String(100)');
  model1.addEntity(emp1);
  
  // Individual 2: Department model
  const model2 = new CDSModel();
  const dept2 = new CDSEntity('Department');
  dept2.addProperty('ID', 'UUID', { key: true });
  dept2.addProperty('name', 'String(100)');
  model2.addEntity(dept2);
  
  // Individual 3: Combined model
  const model3 = new CDSModel();
  const emp3 = new CDSEntity('Employee');
  emp3.addProperty('ID', 'UUID', { key: true });
  emp3.addProperty('firstName', 'String(50)');
  emp3.addProperty('lastName', 'String(50)');
  const dept3 = new CDSEntity('Department');
  dept3.addProperty('ID', 'UUID', { key: true });
  dept3.addProperty('title', 'String(100)');
  emp3.addAssociation('department', 'Department', 'one');
  model3.addEntity(emp3);
  model3.addEntity(dept3);
  
  population.push(model1, model2, model3);
  
  console.log(chalk.green(`👥 Created population of ${population.length} individuals:`));
  population.forEach((model, i) => {
    console.log(chalk.gray(`   Individual ${i + 1}: ${model.entities.size} entities`));
  });
  console.log();

  // Step 2: Evaluate initial fitness
  console.log(chalk.magenta('Step 2: Initial Fitness Evaluation'));
  console.log(chalk.magenta('=================================='));
  
  const evaluator = new FitnessEvaluator(process.env.OPENAI_API_KEY);
  const evaluated = [];
  
  for (let i = 0; i < population.length; i++) {
    console.log(chalk.cyan(`🔍 Evaluating Individual ${i + 1}...`));
    const fitness = await evaluator.evaluate(population[i], requirement);
    evaluated.push({ model: population[i], fitness, id: i + 1 });
    console.log(chalk.green(`   Fitness: ${fitness.toFixed(3)}`));
  }
  console.log();

  // Step 3: Selection and Crossover
  console.log(chalk.magenta('Step 3: Crossover Operation'));
  console.log(chalk.magenta('==========================='));
  
  const crossoverEngine = new CrossoverEngine();
  
  // Sort by fitness and select top 2
  evaluated.sort((a, b) => b.fitness - a.fitness);
  const parent1 = evaluated[0];
  const parent2 = evaluated[1];
  
  console.log(chalk.green('👥 Selected parents for crossover:'));
  console.log(chalk.gray(`   Parent 1: Individual ${parent1.id} (fitness: ${parent1.fitness.toFixed(3)})`));
  console.log(chalk.gray(`   Parent 2: Individual ${parent2.id} (fitness: ${parent2.fitness.toFixed(3)})`));
  console.log();
  
  console.log(chalk.cyan('🔀 Performing crossover...'));
  const [child1, child2] = crossoverEngine.crossover(parent1.model, parent2.model);
  
  console.log(chalk.green('👶 Generated children:'));
  console.log(chalk.gray(`   Child 1: ${child1.entities.size} entities`));
  console.log(chalk.gray(`   Child 2: ${child2.entities.size} entities`));
  console.log();

  // Step 4: Mutation
  console.log(chalk.magenta('Step 4: Mutation Operations'));
  console.log(chalk.magenta('==========================='));
  
  const mutationEngine = new MutationEngine();
  
  console.log(chalk.cyan('🧪 Applying mutations to best individual...'));
  const original = parent1.model;
  const mutated = mutationEngine.mutate(original, 0.7); // High mutation rate for demo
  
  console.log(chalk.green('🔬 Mutation results:'));
  console.log(chalk.gray('Original model:'));
  console.log(chalk.gray(original.toCDS()));
  console.log();
  console.log(chalk.gray('Mutated model:'));
  console.log(chalk.gray(mutated.toCDS()));
  console.log();

  // Step 5: Evaluate offspring
  console.log(chalk.magenta('Step 5: Offspring Evaluation'));
  console.log(chalk.magenta('============================'));
  
  console.log(chalk.cyan('🔍 Evaluating offspring fitness...'));
  
  const child1Fitness = await evaluator.evaluate(child1, requirement);
  const child2Fitness = await evaluator.evaluate(child2, requirement);
  const mutatedFitness = await evaluator.evaluate(mutated, requirement);
  
  console.log(chalk.green('📊 Fitness comparison:'));
  console.log(chalk.gray(`   Original best: ${parent1.fitness.toFixed(3)}`));
  console.log(chalk.gray(`   Child 1:       ${child1Fitness.toFixed(3)} ${child1Fitness > parent1.fitness ? '✅' : '❌'}`));
  console.log(chalk.gray(`   Child 2:       ${child2Fitness.toFixed(3)} ${child2Fitness > parent1.fitness ? '✅' : '❌'}`));
  console.log(chalk.gray(`   Mutated:       ${mutatedFitness.toFixed(3)} ${mutatedFitness > parent1.fitness ? '✅' : '❌'}`));
  console.log();

  // Step 6: Selection for next generation
  console.log(chalk.magenta('Step 6: Next Generation Selection'));
  console.log(chalk.magenta('================================='));
  
  const allIndividuals = [
    { model: parent1.model, fitness: parent1.fitness, source: 'Parent 1' },
    { model: parent2.model, fitness: parent2.fitness, source: 'Parent 2' },
    { model: child1, fitness: child1Fitness, source: 'Child 1' },
    { model: child2, fitness: child2Fitness, source: 'Child 2' },
    { model: mutated, fitness: mutatedFitness, source: 'Mutated' }
  ];
  
  allIndividuals.sort((a, b) => b.fitness - a.fitness);
  const nextGeneration = allIndividuals.slice(0, 3); // Keep top 3
  
  console.log(chalk.green('🏆 Next generation (top 3):'));
  nextGeneration.forEach((ind, i) => {
    console.log(chalk.gray(`   ${i + 1}. ${ind.source}: ${ind.fitness.toFixed(3)}`));
  });
  console.log();

  // Step 7: Show best evolved solution
  console.log(chalk.magenta('Step 7: Best Evolved Solution'));
  console.log(chalk.magenta('============================='));
  
  const bestEvolved = nextGeneration[0];
  console.log(chalk.green(`🎯 Best solution from ${bestEvolved.source}:`));
  console.log(chalk.yellow('─'.repeat(60)));
  console.log(chalk.cyan(bestEvolved.model.toCDS()));
  
  console.log(chalk.blue('\n📈 Evolution Statistics:'));
  console.log(chalk.gray(`• Initial best fitness: ${parent1.fitness.toFixed(3)}`));
  console.log(chalk.gray(`• Final best fitness:   ${bestEvolved.fitness.toFixed(3)}`));
  console.log(chalk.gray(`• Improvement:          ${((bestEvolved.fitness - parent1.fitness) * 100).toFixed(1)}%`));
  console.log(chalk.gray(`• Operations performed: Crossover + Mutation`));
  console.log(chalk.gray(`• LLM evaluations:      ${5} total`));
}

async function runEvolution() {
  try {
    await showEvolution();
  } catch (error) {
    console.error(chalk.red('❌ Evolution demo error:'), error.message);
    console.error(error.stack);
  }
}

runEvolution();