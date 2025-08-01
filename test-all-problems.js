#!/usr/bin/env node

import { CompetitiveProgrammingGenerator } from './src/python-ast/python-generator.js';

const generator = new CompetitiveProgrammingGenerator();

const testProblems = [
  {
    name: "Graph - Shortest Path (with 'optimal')",
    text: "Given a weighted directed graph with n vertices and m edges, find the shortest path from vertex 1 to vertex n. The graph may contain negative edge weights but no negative cycles. If no path exists, return -1. Implement using an appropriate algorithm with optimal time complexity.",
    expected: "graph"
  },
  {
    name: "Data Structure - Segment Tree",
    text: "Given an integer array nums, handle multiple queries efficiently: 1) Update the value of an element at index i to val. 2) Calculate the sum of elements from index l to r (inclusive). Implement using a Segment Tree data structure with O(log n) operations.",
    expected: "data_structure"
  },
  {
    name: "DP - Longest Increasing Subsequence",
    text: "Given an integer array nums, return the length of the longest strictly increasing subsequence. Use dynamic programming with O(n log n) time complexity.",
    expected: "dp"
  },
  {
    name: "String - Pattern Matching",
    text: "Given a text string and a pattern string, find all occurrences of the pattern in the text. Return the starting indices of all matches. Implement using KMP algorithm.",
    expected: "string"
  },
  {
    name: "DP - Knapsack (with 'optimal')",
    text: "Given items with weights and values, find the optimal selection to maximize value within weight constraint. Use dynamic programming for optimal substructure.",
    expected: "dp"
  },
  {
    name: "Graph - Bellman-Ford Explicit",
    text: "Implement Bellman-Ford algorithm for shortest paths in graphs with negative weights.",
    expected: "graph"
  },
  {
    name: "Greedy - Activity Selection",
    text: "Given start and end times of activities, select maximum number of non-overlapping activities using greedy approach.",
    expected: "greedy"
  }
];

console.log('🧪 Testing comprehensive problem detection...\n');

let correct = 0;
let total = testProblems.length;

for (const problem of testProblems) {
  const detected = generator.inferAlgorithmType(problem.text);
  const isCorrect = detected === problem.expected;
  
  console.log(`${isCorrect ? '✅' : '❌'} ${problem.name}`);
  console.log(`   Expected: ${problem.expected}, Detected: ${detected}`);
  if (!isCorrect) {
    console.log(`   Text: "${problem.text}"`);
  }
  console.log('');
  
  if (isCorrect) correct++;
}

console.log(`📊 Results: ${correct}/${total} correct (${Math.round(correct/total*100)}%)`);

if (correct === total) {
  console.log('🎉 ALL TESTS PASSED! Problem detection is working correctly.');
} else {
  console.log('⚠️  Some tests failed. Problem detection needs more work.');
}