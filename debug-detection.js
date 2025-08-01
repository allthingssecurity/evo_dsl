#!/usr/bin/env node

import { CompetitiveProgrammingGenerator } from './src/python-ast/python-generator.js';

const generator = new CompetitiveProgrammingGenerator();

const problemDescription = "Given a weighted directed graph with n vertices and m edges, find the shortest path from vertex 1 to vertex n. The graph may contain negative edge weights but no negative cycles. If no path exists, return -1. Implement using an appropriate algorithm with optimal time complexity. Constraints: n ≤ 10^4, m ≤ 10^5.";

console.log('🔍 Testing problem type detection...');
console.log('Problem:', problemDescription);
console.log('');

const detectedType = generator.inferAlgorithmType(problemDescription);
console.log('🎯 Detected Type:', detectedType);

const program = generator.generateSolution(problemDescription, 'auto');
console.log('');
console.log('📝 Generated Code:');
console.log(program.toPython());