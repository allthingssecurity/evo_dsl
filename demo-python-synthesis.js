#!/usr/bin/env node

import axios from 'axios';
import chalk from 'chalk';

const competitiveProgrammingProblems = [
  {
    title: "Two Sum Problem",
    description: "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution, and you may not use the same element twice. Time complexity should be O(n) or better.",
    difficulty: "Easy"
  },
  {
    title: "Longest Increasing Subsequence",
    description: "Given an integer array nums, return the length of the longest strictly increasing subsequence. A subsequence is a sequence that can be derived from an array by deleting some or no elements without changing the order of the remaining elements. Use dynamic programming with O(n log n) time complexity.",
    difficulty: "Medium"
  },
  {
    title: "Range Sum Query - Segment Tree",
    description: "Given an integer array nums, handle multiple queries efficiently: 1) Update the value of an element at index i to val. 2) Calculate the sum of elements from index l to r (inclusive). Implement using a Segment Tree data structure with O(log n) update and query operations. Array size can be up to 10^5 with up to 10^5 queries.",
    difficulty: "Hard"
  },
  {
    title: "Graph Shortest Path",
    description: "Given a weighted directed graph with n vertices and m edges, find the shortest path from vertex 1 to vertex n. The graph may contain negative edge weights but no negative cycles. If no path exists, return -1. Implement using an appropriate algorithm with optimal time complexity. Constraints: n ≤ 10^4, m ≤ 10^5.",
    difficulty: "Medium"
  },
  {
    title: "String Pattern Matching",
    description: "Given a text string and a pattern string, find all occurrences of the pattern in the text. Return the starting indices of all matches. Implement using KMP (Knuth-Morris-Pratt) algorithm for O(n + m) time complexity where n is text length and m is pattern length. Handle edge cases like empty strings.",
    difficulty: "Medium"
  }
];

async function runPythonDemo(problemIndex = 0) {
  const problem = competitiveProgrammingProblems[problemIndex];
  
  console.log(chalk.blue('🐍 Python Competitive Programming Synthesis Demo'));
  console.log(chalk.blue('================================================\n'));
  
  console.log(chalk.yellow('📋 Problem:'), chalk.cyan(problem.title));
  console.log(chalk.yellow('🎯 Difficulty:'), getDifficultyColor(problem.difficulty)(problem.difficulty));
  console.log(chalk.yellow('📝 Description:'));
  console.log(chalk.gray(problem.description));
  console.log(chalk.cyan('\n⚡ Starting synthesis with competitive programming parameters...\n'));

  try {
    const startTime = Date.now();
    
    const response = await axios.post('http://localhost:3002/api/synthesize-python', {
      problemDescription: problem.description,
      options: {
        mctsIterations: 6,
        populationSize: 4,
        generations: 3
      }
    });

    const endTime = Date.now();
    const duration = ((endTime - startTime) / 1000).toFixed(1);

    console.log(chalk.green('✅ Python synthesis completed successfully!'));
    console.log(chalk.gray(`⏱️  Total time: ${duration} seconds\n`));

    const { mcts, evolution, solutions, stats } = response.data;

    // Show MCTS results
    console.log(chalk.magenta('🌳 MCTS Results:'));
    console.log(chalk.gray(`   Iterations: ${mcts.iterations.length}`));
    console.log(chalk.gray(`   Best fitness: ${mcts.bestFitness.toFixed(3)}`));
    console.log(chalk.gray(`   Tree nodes explored: ${mcts.stats.totalNodes}`));
    console.log();

    // Show evolution results
    console.log(chalk.magenta('🧬 Evolution Results:'));
    console.log(chalk.gray(`   Generations: ${evolution.generations.length}`));
    if (evolution.generations.length > 0) {
      const lastGen = evolution.generations[evolution.generations.length - 1];
      const bestFitness = Math.max(...lastGen.population.map(p => p.fitness));
      console.log(chalk.gray(`   Final best fitness: ${bestFitness.toFixed(3)}`));
      console.log(chalk.gray(`   Population diversity: ${lastGen.stats.diversity}`));
    }
    console.log();

    // Show final solution
    console.log(chalk.magenta('💻 Generated Python Solution:'));
    console.log(chalk.yellow('─'.repeat(80)));
    console.log(chalk.cyan(solutions[0]?.pythonCode || 'Code generation failed'));
    console.log(chalk.yellow('─'.repeat(80)));

    // Show solution analysis
    console.log(chalk.blue('\n📊 Solution Analysis:'));
    console.log(chalk.gray(`   • Functions implemented: ${solutions[0].functions.length} (${solutions[0].functions.join(', ')})`));
    console.log(chalk.gray(`   • Data structures used: ${solutions[0].classes.length} (${solutions[0].classes.join(', ')})`));
    console.log(chalk.gray(`   • Code lines: ${solutions[0].codeLines}`));
    console.log(chalk.gray(`   • Estimated complexity: ${solutions[0].complexity}`));
    console.log(chalk.gray(`   • Final fitness score: ${solutions[0].fitness.toFixed(3)}`));

    console.log(chalk.blue('\n📈 Synthesis Statistics:'));
    console.log(chalk.gray(`   • MCTS Iterations: ${stats.mctsIterations}`));
    console.log(chalk.gray(`   • Evolution Generations: ${stats.evolutionGenerations}`));
    console.log(chalk.gray(`   • LLM Evaluations: ${stats.llmEvaluations}`));
    console.log(chalk.gray(`   • Best Fitness Achieved: ${stats.bestFitness ? stats.bestFitness.toFixed(3) : 'N/A'}`));
    console.log(chalk.gray(`   • Average Final Fitness: ${stats.averageFitness ? stats.averageFitness.toFixed(3) : 'N/A'}`));

    console.log(chalk.green('\n🎯 Demo completed! Open http://localhost:3000 to see the visualization.'));
    console.log(chalk.blue('💡 The Python backend is running on http://localhost:3002'));

  } catch (error) {
    console.error(chalk.red('❌ Demo failed:'), error.response?.data?.error || error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log(chalk.yellow('\n💡 Make sure the Python backend server is running:'));
      console.log(chalk.gray('   node python-backend-server.js'));
    }
  }
}

function getDifficultyColor(difficulty) {
  switch(difficulty.toLowerCase()) {
    case 'easy': return chalk.green;
    case 'medium': return chalk.yellow;
    case 'hard': return chalk.red;
    default: return chalk.white;
  }
}

async function runAllProblems() {
  console.log(chalk.blue('🚀 Running all competitive programming problems...\n'));
  
  for (let i = 0; i < competitiveProgrammingProblems.length; i++) {
    console.log(chalk.blue(`\n${'='.repeat(60)}`));
    console.log(chalk.blue(`Problem ${i + 1}/${competitiveProgrammingProblems.length}`));
    console.log(chalk.blue(`${'='.repeat(60)}`));
    
    await runPythonDemo(i);
    
    if (i < competitiveProgrammingProblems.length - 1) {
      console.log(chalk.gray('\nWaiting 3 seconds before next problem...'));
      await new Promise(resolve => setTimeout(resolve, 3000));
    }
  }
}

// CLI handling
const args = process.argv.slice(2);

if (args.includes('--all')) {
  runAllProblems();
} else if (args.includes('--help') || args.includes('-h')) {
  console.log(chalk.blue('🐍 Python Competitive Programming Synthesis Demo\n'));
  console.log(chalk.white('Usage:'));
  console.log(chalk.gray('  node demo-python-synthesis.js [options]\n'));
  console.log(chalk.white('Options:'));
  console.log(chalk.gray('  --all         Run all available problems'));
  console.log(chalk.gray('  --problem N   Run specific problem (1-5)'));
  console.log(chalk.gray('  --help, -h    Show this help message\n'));
  console.log(chalk.white('Available Problems:'));
  competitiveProgrammingProblems.forEach((problem, index) => {
    console.log(chalk.gray(`  ${index + 1}. ${problem.title} (${problem.difficulty})`));
  });
} else if (args.includes('--problem')) {
  const problemIndex = parseInt(args[args.indexOf('--problem') + 1]) - 1;
  if (problemIndex >= 0 && problemIndex < competitiveProgrammingProblems.length) {
    runPythonDemo(problemIndex);
  } else {
    console.error(chalk.red('Invalid problem number. Use 1-5.'));
  }
} else {
  // Default: run the range sum query problem (most impressive)
  runPythonDemo(2);
}