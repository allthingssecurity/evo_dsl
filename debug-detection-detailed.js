#!/usr/bin/env node

import { CompetitiveProgrammingGenerator } from './src/python-ast/python-generator.js';

const generator = new CompetitiveProgrammingGenerator();

const problemDescriptions = [
  {
    name: "Original problem (with 'optimal')",
    text: "Given a weighted directed graph with n vertices and m edges, find the shortest path from vertex 1 to vertex n. The graph may contain negative edge weights but no negative cycles. If no path exists, return -1. Implement using an appropriate algorithm with optimal time complexity. Constraints: n ≤ 10^4, m ≤ 10^5."
  },
  {
    name: "Same problem (without 'optimal')",
    text: "Given a weighted directed graph with n vertices and m edges, find the shortest path from vertex 1 to vertex n. The graph may contain negative edge weights but no negative cycles. If no path exists, return -1. Constraints: n ≤ 10^4, m ≤ 10^5."
  },
  {
    name: "Bellman-Ford specific",
    text: "Given a weighted directed graph, find shortest path using Bellman-Ford algorithm for negative weights."
  }
];

console.log('🔍 Testing problem type detection...');

for (const problem of problemDescriptions) {
  console.log('\n' + '='.repeat(60));
  console.log('Problem:', problem.name);
  console.log('Text:', problem.text);
  
  const text = problem.text.toLowerCase();
  console.log('\nDetection checks:');
  console.log('- Contains "optimal":', text.includes('optimal'));
  console.log('- Contains "graph":', text.includes('graph'));
  console.log('- Contains "shortest path":', text.includes('shortest path'));
  console.log('- Contains "negative":', text.includes('negative'));
  
  const detectedType = generator.inferAlgorithmType(problem.text);
  console.log('🎯 Detected Type:', detectedType);
}