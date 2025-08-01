#!/usr/bin/env node

import axios from 'axios';
import chalk from 'chalk';

async function runDemo() {
  console.log(chalk.blue('🎬 SAP CAP Synthesis Demo'));
  console.log(chalk.blue('=========================\n'));

  const requirement = 'Create an employee management system with departments and certifications';
  
  console.log(chalk.yellow('📋 Requirement:'), requirement);
  console.log(chalk.cyan('⚡ Starting synthesis with small parameters for quick demo...\n'));

  try {
    const startTime = Date.now();
    
    const response = await axios.post('http://localhost:3001/api/synthesize-visual', {
      requirement: requirement,
      options: {
        mctsIterations: 3,
        populationSize: 3,
        generations: 2
      }
    });

    const endTime = Date.now();
    const duration = ((endTime - startTime) / 1000).toFixed(1);

    console.log(chalk.green('✅ Synthesis completed successfully!'));
    console.log(chalk.gray(`⏱️  Total time: ${duration} seconds\n`));

    const { mcts, evolution, solutions, stats } = response.data;

    // Show MCTS results
    console.log(chalk.magenta('🌳 MCTS Results:'));
    console.log(chalk.gray(`   Iterations: ${mcts.iterations.length}`));
    console.log(chalk.gray(`   Best fitness: ${mcts.bestFitness.toFixed(3)}`));
    console.log();

    // Show evolution results
    console.log(chalk.magenta('🧬 Evolution Results:'));
    console.log(chalk.gray(`   Generations: ${evolution.generations.length}`));
    if (evolution.generations.length > 0) {
      const lastGen = evolution.generations[evolution.generations.length - 1];
      const bestFitness = Math.max(...lastGen.population.map(p => p.fitness));
      console.log(chalk.gray(`   Final best fitness: ${bestFitness.toFixed(3)}`));
    }
    console.log();

    // Show final solution
    console.log(chalk.magenta('💻 Generated CDS Model:'));
    console.log(chalk.yellow('─'.repeat(60)));
    console.log(chalk.cyan(solutions[0]?.cdsCode || 'Code generation failed'));
    console.log(chalk.yellow('─'.repeat(60)));

    console.log(chalk.blue('\n📊 Summary Statistics:'));
    console.log(chalk.gray(`   • MCTS Iterations: ${stats.mctsIterations}`));
    console.log(chalk.gray(`   • Evolution Generations: ${stats.evolutionGenerations}`));
    console.log(chalk.gray(`   • LLM Evaluations: ${stats.llmEvaluations}`));
    console.log(chalk.gray(`   • Final Fitness: ${stats.bestFitness ? stats.bestFitness.toFixed(3) : 'N/A'}`));

    console.log(chalk.green('\n🎯 Demo completed! Open http://localhost:3000 to see the visualization.'));

  } catch (error) {
    console.error(chalk.red('❌ Demo failed:'), error.response?.data?.error || error.message);
  }
}

runDemo();