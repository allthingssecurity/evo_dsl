#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import { CAPSynthesizer } from './cap-synthesizer.js';

const program = new Command();

program
  .name('sap-cap-synthesis')
  .description('LLM-guided MCTS for SAP CAP application synthesis')
  .version('1.0.0');

program
  .command('synthesize')
  .description('Generate SAP CAP application from natural language requirement')
  .requiredOption('-p, --prompt <prompt>', 'Business requirement description')
  .option('-k, --api-key <key>', 'OpenAI API key (or set OPENAI_API_KEY env var)')
  .option('-o, --output <path>', 'Output directory for generated files', './generated')
  .option('-i, --iterations <number>', 'MCTS iterations', '500')
  .option('-s, --solutions <number>', 'Number of solutions to generate', '3')
  .option('-v, --verbose', 'Verbose output')
  .option('--mcts-only', 'Use only MCTS without evolutionary refinement')
  .option('--evolution-only', 'Use only evolutionary approach without MCTS')
  .action(async (options) => {
    try {
      const apiKey = options.apiKey || process.env.OPENAI_API_KEY;
      
      if (!apiKey) {
        console.error(chalk.red('Error: OpenAI API key is required. Set OPENAI_API_KEY environment variable or use --api-key option.'));
        process.exit(1);
      }

      console.log(chalk.blue('🚀 Starting SAP CAP Synthesis...'));
      console.log(chalk.gray(`Requirement: ${options.prompt}`));
      console.log(chalk.gray(`Output: ${options.output}`));
      console.log();

      const synthesizer = new CAPSynthesizer(apiKey, {
        maxIterations: parseInt(options.iterations),
        verbose: options.verbose,
        mctsOnly: options.mctsOnly,
        evolutionOnly: options.evolutionOnly
      });

      const results = await synthesizer.synthesize(options.prompt, {
        numSolutions: parseInt(options.solutions),
        outputPath: options.output
      });

      console.log(chalk.green('✅ Synthesis completed!'));
      console.log();
      
      results.forEach((result, index) => {
        console.log(chalk.yellow(`📋 Solution ${index + 1} (Fitness: ${result.fitness.toFixed(3)}):`));
        console.log(chalk.gray('─'.repeat(60)));
        console.log(result.model.toCDS());
        console.log();
      });

      console.log(chalk.blue(`💾 Generated files saved to: ${options.output}`));

    } catch (error) {
      console.error(chalk.red('❌ Error during synthesis:'), error.message);
      if (options.verbose) {
        console.error(error.stack);
      }
      process.exit(1);
    }
  });

program
  .command('validate')
  .description('Validate a CDS file')
  .requiredOption('-f, --file <path>', 'Path to CDS file')
  .action(async (options) => {
    try {
      // This would require implementing a CDS parser
      console.log(chalk.yellow('Validation feature coming soon...'));
    } catch (error) {
      console.error(chalk.red('Validation error:'), error.message);
      process.exit(1);
    }
  });

program
  .command('examples')
  .description('Show example usage and requirements')
  .action(() => {
    console.log(chalk.blue('📖 Example Requirements:'));
    console.log();
    
    const examples = [
      {
        title: 'Employee Management',
        prompt: 'Create a system to track employees, their departments, and certifications. Each employee belongs to one department and can have multiple certifications.'
      },
      {
        title: 'Order Management',
        prompt: 'Build an order management system with customers, products, and orders. Customers can place multiple orders, and each order contains multiple products.'
      },
      {
        title: 'Project Tracking',
        prompt: 'Design a project tracking application where projects have tasks, and employees can be assigned to multiple tasks across different projects.'
      }
    ];

    examples.forEach((example, index) => {
      console.log(chalk.yellow(`${index + 1}. ${example.title}`));
      console.log(chalk.gray(`   "${example.prompt}"`));
      console.log();
    });

    console.log(chalk.blue('💡 Usage:'));
    console.log(chalk.gray('   npm start synthesize -p "Your business requirement here"'));
    console.log();
  });

// Error handling
process.on('unhandledRejection', (reason, promise) => {
  console.error(chalk.red('Unhandled Rejection at:'), promise, chalk.red('reason:'), reason);
  process.exit(1);
});

process.on('uncaughtException', (error) => {
  console.error(chalk.red('Uncaught Exception:'), error);
  process.exit(1);
});

program.parse();