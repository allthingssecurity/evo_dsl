#!/usr/bin/env node

import { CAPSynthesizer } from '../src/cap-synthesizer.js';

async function runEmployeeManagementExample() {
  console.log('🏢 Employee Management System Example');
  console.log('=====================================\n');

  // Check for API key
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    console.error('❌ Please set OPENAI_API_KEY environment variable');
    process.exit(1);
  }

  const requirement = `
    Create a comprehensive employee management system for a mid-sized company. 
    The system should track employees, their departments, roles, and certifications. 
    Each employee belongs to one department and can have multiple certifications. 
    Departments have managers who are also employees. The system should also track 
    employee skills and their proficiency levels.
  `;

  const synthesizer = new CAPSynthesizer(apiKey, {
    maxIterations: 300,
    verbose: true
  });

  try {
    console.log('🎯 Requirement:', requirement.trim());
    console.log('\n🚀 Starting synthesis...\n');

    const solutions = await synthesizer.synthesize(requirement, {
      numSolutions: 2,
      outputPath: './examples/output/employee-management'
    });

    console.log('\n✅ Synthesis completed!\n');

    solutions.forEach((solution, index) => {
      console.log(`📋 Solution ${index + 1} (Fitness: ${solution.fitness.toFixed(3)}):`);
      console.log('─'.repeat(80));
      console.log(solution.model.toCDS());
      console.log('\n');
    });

  } catch (error) {
    console.error('❌ Error during synthesis:', error.message);
    console.error(error.stack);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runEmployeeManagementExample();
}