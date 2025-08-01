#!/usr/bin/env node

import { CDSGenerator } from './src/ast/cds-generator.js';
import { FitnessEvaluator } from './src/evaluation/fitness-evaluator.js';
import { MutationEngine } from './src/evolution/mutations.js';
import { OpenAIClient } from './src/llm/openai-client.js';
import chalk from 'chalk';

async function simpleLLMDemo() {
  console.log(chalk.blue('🤖 SAP CAP Synthesis with REAL LLM Integration'));
  console.log(chalk.blue('==============================================\n'));

  try {
    const requirement = 'Create an employee management system with departments and certifications';
    console.log(chalk.yellow('📋 Requirement:'), requirement);
    console.log();

    // 1. Generate Initial Model
    console.log(chalk.magenta('Step 1: Initial Model Generation'));
    console.log(chalk.magenta('================================'));
    const generator = new CDSGenerator();
    const model = generator.generateBasicCRUDModel(requirement);
    
    console.log(chalk.green('✅ Generated CDS Model:'));
    console.log(chalk.cyan(model.toCDS()));
    console.log();

    // 2. LLM Evaluation
    console.log(chalk.magenta('Step 2: LLM Fitness Evaluation'));
    console.log(chalk.magenta('=============================='));
    
    const evaluator = new FitnessEvaluator(process.env.OPENAI_API_KEY);
    
    console.log(chalk.cyan('🔍 Evaluating model quality with GPT-4o...'));
    const fitness = await evaluator.evaluate(model, requirement);
    console.log(chalk.green(`✅ LLM Fitness Score: ${fitness.toFixed(3)}/1.0`));
    console.log();

    // 3. LLM Suggestions
    console.log(chalk.magenta('Step 3: LLM Improvement Suggestions'));
    console.log(chalk.magenta('==================================='));
    
    const llmClient = new OpenAIClient(process.env.OPENAI_API_KEY);
    
    console.log(chalk.cyan('🧠 Getting improvement suggestions from GPT-4o...'));
    const suggestion = await llmClient.suggestImprovement(model.toCDS(), requirement);
    
    if (suggestion) {
      console.log(chalk.green('💡 LLM Suggests:'));
      console.log(chalk.gray(`   Type: ${suggestion.type}`));
      console.log(chalk.gray(`   Action: ${suggestion.action}`));
      console.log(chalk.gray(`   Reason: ${suggestion.justification}`));
    }
    console.log();

    // 4. Test Semantic Similarity
    console.log(chalk.magenta('Step 4: Semantic Similarity Analysis'));
    console.log(chalk.magenta('===================================='));
    
    const cdsCode = model.toCDS();
    console.log(chalk.cyan('🔗 Checking semantic alignment...'));
    const similarity = await llmClient.evaluateSemanticSimilarity(cdsCode, requirement);
    console.log(chalk.green(`✅ Semantic Similarity: ${similarity.toFixed(3)}/1.0`));
    console.log();

    // 5. Test Missing Entity Detection
    console.log(chalk.magenta('Step 5: Missing Entity Analysis'));
    console.log(chalk.magenta('==============================='));
    
    console.log(chalk.cyan('🕵️ Detecting missing entities...'));
    const missingEntities = await llmClient.identifyMissingEntities(cdsCode, requirement);
    
    if (missingEntities.length > 0) {
      console.log(chalk.yellow('⚠️  Missing entities suggested:'));
      missingEntities.forEach(entity => {
        console.log(chalk.gray(`   - ${entity}`));
      });
    } else {
      console.log(chalk.green('✅ No missing entities detected'));
    }
    console.log();

    // 6. Evolutionary Improvement
    console.log(chalk.magenta('Step 6: Evolutionary Mutation'));
    console.log(chalk.magenta('============================='));
    
    const mutationEngine = new MutationEngine();
    console.log(chalk.cyan('🧬 Applying mutations...'));
    
    const mutated = mutationEngine.mutate(model, 0.5);
    const mutatedFitness = await evaluator.evaluate(mutated, requirement);
    
    console.log(chalk.green('🔬 Mutation Results:'));
    console.log(chalk.gray(`   Original fitness: ${fitness.toFixed(3)}`));
    console.log(chalk.gray(`   Mutated fitness:  ${mutatedFitness.toFixed(3)}`));
    
    if (mutatedFitness > fitness) {
      console.log(chalk.green('✅ Mutation improved the model!'));
      console.log(chalk.cyan('Improved model:'));
      console.log(chalk.gray(mutated.toCDS()));
    } else {
      console.log(chalk.yellow('⚠️  Mutation didn\'t improve fitness'));
    }
    console.log();

    // 7. Summary
    console.log(chalk.magenta('Step 7: Summary'));
    console.log(chalk.magenta('=============='));
    console.log(chalk.blue('🎯 Process Completed Successfully!'));
    console.log(chalk.green(`✅ Generated model with ${model.entities.size} entities`));
    console.log(chalk.green(`✅ LLM evaluated fitness: ${fitness.toFixed(3)}`));
    console.log(chalk.green(`✅ Semantic similarity: ${similarity.toFixed(3)}`));
    console.log(chalk.green('✅ Full LLM integration working!'));

  } catch (error) {
    console.error(chalk.red('❌ Error:'), error.message);
    
    if (error.response) {
      console.error(chalk.red('API Error:'), error.response.status);
      console.error(chalk.red('Details:'), error.response.data?.error?.message || 'Unknown API error');
    }
    
    if (error.message.includes('API key')) {
      console.error(chalk.yellow('💡 Make sure OPENAI_API_KEY environment variable is set'));
    }
  }
}

simpleLLMDemo();