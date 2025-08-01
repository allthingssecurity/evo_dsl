#!/usr/bin/env node

import { CDSModel, CDSEntity } from './src/ast/cds-ast.js';
import { ActionGenerator, AddEntityAction, AddPropertyAction, AddAssociationAction } from './src/mcts/actions.js';
import { FitnessEvaluator } from './src/evaluation/fitness-evaluator.js';
import chalk from 'chalk';

class FlowVisualizer {
  constructor() {
    this.evaluator = new FitnessEvaluator(process.env.OPENAI_API_KEY);
    this.actionGenerator = new ActionGenerator();
    this.treeNodes = new Map();
    this.nodeCounter = 0;
  }

  async visualizeMCTSFlow() {
    console.log(chalk.blue('📊 MCTS Tree Formation Visualization'));
    console.log(chalk.blue('====================================\n'));

    const requirement = 'employee management with departments';
    console.log(chalk.yellow('🎯 Requirement:'), requirement);
    console.log();

    // Step 1: Create Root Node
    console.log(chalk.magenta('Step 1: Initialize Root Node'));
    console.log(chalk.magenta('==========================='));
    
    const rootModel = new CDSModel();
    const rootId = this.addNode(rootModel, null, 'ROOT');
    
    console.log(chalk.green('🌱 Root node created:'));
    console.log(chalk.gray(`   Node ID: ${rootId}`));
    console.log(chalk.gray(`   Entities: ${rootModel.entities.size}`));
    console.log(chalk.gray(`   Services: ${rootModel.services.size}`));
    console.log();

    // Step 2: Generate Actions
    console.log(chalk.magenta('Step 2: Generate Possible Actions'));
    console.log(chalk.magenta('================================='));
    
    const actions = this.actionGenerator.generatePossibleActions(rootModel, requirement);
    console.log(chalk.cyan(`🎭 Generated ${actions.length} possible actions:`));
    
    actions.slice(0, 5).forEach((action, i) => {
      console.log(chalk.gray(`   ${i + 1}. ${action.toString()}`));
    });
    console.log();

    // Step 3: Expand Tree (First Level)
    console.log(chalk.magenta('Step 3: First Level Expansion'));
    console.log(chalk.magenta('============================='));
    
    const firstLevelNodes = [];
    for (let i = 0; i < Math.min(3, actions.length); i++) {
      const action = actions[i];
      const newModel = action.apply(rootModel);
      const nodeId = this.addNode(newModel, rootId, action.toString());
      firstLevelNodes.push({ id: nodeId, model: newModel, action });
      
      console.log(chalk.green(`🌿 Created child node ${nodeId}:`));
      console.log(chalk.gray(`   Action: ${action.toString()}`));
      console.log(chalk.gray(`   Entities: ${newModel.entities.size}`));
      console.log(chalk.gray(`   Valid: ${newModel.validate().valid}`));
    }
    console.log();

    // Step 4: Evaluate Nodes
    console.log(chalk.magenta('Step 4: Node Evaluation with LLM'));
    console.log(chalk.magenta('================================='));
    
    const evaluations = [];
    for (const node of firstLevelNodes) {
      console.log(chalk.cyan(`🔍 Evaluating node ${node.id}...`));
      const fitness = await this.evaluator.evaluate(node.model, requirement);
      evaluations.push({ ...node, fitness });
      
      console.log(chalk.green(`   LLM Fitness: ${fitness.toFixed(3)}`));
      this.updateNodeFitness(node.id, fitness);
    }
    console.log();

    // Step 5: Select Best Node
    console.log(chalk.magenta('Step 5: UCB1 Selection'));
    console.log(chalk.magenta('====================='));
    
    evaluations.sort((a, b) => b.fitness - a.fitness);
    const bestNode = evaluations[0];
    
    console.log(chalk.green(`🏆 Best node selected: ${bestNode.id}`));
    console.log(chalk.gray(`   Fitness: ${bestNode.fitness.toFixed(3)}`));
    console.log(chalk.gray(`   Action: ${bestNode.action.toString()}`));
    console.log();

    // Step 6: Second Level Expansion
    console.log(chalk.magenta('Step 6: Second Level Expansion'));
    console.log(chalk.magenta('=============================='));
    
    const secondLevelActions = this.actionGenerator.generatePossibleActions(bestNode.model, requirement);
    console.log(chalk.cyan(`🎭 Generated ${secondLevelActions.length} actions for best node`));
    
    const secondLevelNodes = [];
    for (let i = 0; i < Math.min(2, secondLevelActions.length); i++) {
      const action = secondLevelActions[i];
      const newModel = action.apply(bestNode.model);
      const nodeId = this.addNode(newModel, bestNode.id, action.toString());
      secondLevelNodes.push({ id: nodeId, model: newModel, action });
      
      console.log(chalk.green(`🌸 Created grandchild node ${nodeId}:`));
      console.log(chalk.gray(`   Action: ${action.toString()}`));
      console.log(chalk.gray(`   Entities: ${newModel.entities.size}`));
    }
    console.log();

    // Step 7: Show Final Tree Structure
    console.log(chalk.magenta('Step 7: Final Tree Structure'));
    console.log(chalk.magenta('============================'));
    
    this.printTree();
    console.log();

    // Step 8: Show Best Solution
    console.log(chalk.magenta('Step 8: Best Solution Generated'));
    console.log(chalk.magenta('==============================='));
    
    console.log(chalk.green('🎯 Best CDS Model:'));
    console.log(chalk.yellow('─'.repeat(50)));
    console.log(chalk.cyan(bestNode.model.toCDS()));
    
    console.log(chalk.blue('\n📈 Tree Statistics:'));
    console.log(chalk.gray(`• Total nodes created: ${this.nodeCounter}`));
    console.log(chalk.gray(`• Tree depth: 2 levels`));
    console.log(chalk.gray(`• LLM evaluations: ${firstLevelNodes.length}`));
    console.log(chalk.gray(`• Best fitness: ${bestNode.fitness.toFixed(3)}`));
  }

  addNode(model, parentId, action) {
    const nodeId = ++this.nodeCounter;
    this.treeNodes.set(nodeId, {
      id: nodeId,
      model: model,
      parentId: parentId,
      action: action,
      fitness: null,
      children: []
    });
    
    if (parentId) {
      const parent = this.treeNodes.get(parentId);
      parent.children.push(nodeId);
    }
    
    return nodeId;
  }

  updateNodeFitness(nodeId, fitness) {
    const node = this.treeNodes.get(nodeId);
    node.fitness = fitness;
  }

  printTree() {
    const rootNode = this.treeNodes.get(1);
    this.printNodeRecursive(rootNode, 0);
  }

  printNodeRecursive(node, depth) {
    const indent = '  '.repeat(depth);
    const icon = depth === 0 ? '🌳' : (depth === 1 ? '├─🌿' : '├─🌸');
    const fitnessStr = node.fitness ? `(${node.fitness.toFixed(3)})` : '(uneval)';
    
    console.log(chalk.gray(`${indent}${icon} Node ${node.id}: ${node.action} ${fitnessStr}`));
    
    node.children.forEach(childId => {
      const child = this.treeNodes.get(childId);
      this.printNodeRecursive(child, depth + 1);
    });
  }
}

async function runVisualization() {
  try {
    const visualizer = new FlowVisualizer();
    await visualizer.visualizeMCTSFlow();
  } catch (error) {
    console.error(chalk.red('❌ Visualization error:'), error.message);
    console.error(error.stack);
  }
}

runVisualization();