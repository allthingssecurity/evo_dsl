#!/usr/bin/env node

import { testCDSAST } from './test-cds-ast.js';
import { testMCTS } from './test-mcts.js';
import { testEvolution } from './test-evolution.js';
import chalk from 'chalk';

async function runAllTests() {
  console.log(chalk.blue('🧪 Running SAP CAP Synthesis Tests'));
  console.log(chalk.blue('==================================\n'));

  const tests = [
    { name: 'CDS AST', test: testCDSAST },
    { name: 'MCTS', test: testMCTS },
    { name: 'Evolution', test: testEvolution }
  ];

  let passed = 0;
  let failed = 0;

  for (const { name, test } of tests) {
    console.log(chalk.yellow(`Testing ${name}...`));
    
    try {
      await test();
      console.log(chalk.green(`✅ ${name} tests passed\n`));
      passed++;
    } catch (error) {
      console.log(chalk.red(`❌ ${name} tests failed: ${error.message}\n`));
      failed++;
    }
  }

  console.log(chalk.blue('Test Summary:'));
  console.log(chalk.green(`✅ Passed: ${passed}`));
  console.log(chalk.red(`❌ Failed: ${failed}`));
  
  if (failed > 0) {
    process.exit(1);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runAllTests();
}