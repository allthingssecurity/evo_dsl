import { MCTSNode } from '../src/mcts/mcts-node.js';
import { ActionGenerator, AddEntityAction, AddPropertyAction } from '../src/mcts/actions.js';
import { CDSModel } from '../src/ast/cds-ast.js';

export async function testMCTS() {
  // Test MCTS Node
  const initialModel = new CDSModel();
  const root = new MCTSNode(initialModel);

  if (root.visits !== 0) {
    throw new Error('New node should have 0 visits');
  }

  if (root.averageReward !== 0) {
    throw new Error('New node should have 0 average reward');
  }

  // Test node operations
  root.backpropagate(0.5);
  if (root.visits !== 1 || root.averageReward !== 0.5) {
    throw new Error('Backpropagation not working correctly');
  }

  // Test action generation
  const actionGenerator = new ActionGenerator();
  const actions = actionGenerator.generatePossibleActions(initialModel, 'employee management');
  
  if (actions.length === 0) {
    throw new Error('Should generate at least one action');
  }

  // Test action application
  const addEntityAction = new AddEntityAction('Employee');
  const newModel = addEntityAction.apply(initialModel);
  
  if (!newModel.entities.has('Employee')) {
    throw new Error('AddEntityAction should create entity');
  }

  // Test property action
  const addPropertyAction = new AddPropertyAction('Employee', 'name', 'String(100)');
  const modelWithProperty = addPropertyAction.apply(newModel);
  
  const employee = modelWithProperty.getEntity('Employee');
  if (!employee || !employee.properties.has('name')) {
    throw new Error('AddPropertyAction should add property to entity');
  }

  // Test UCB1 calculation
  const child1 = root.addChild(newModel, addEntityAction);
  child1.backpropagate(0.8);
  
  const child2 = root.addChild(modelWithProperty, addPropertyAction);
  child2.backpropagate(0.6);

  const bestChild = root.selectBestChild();
  if (!bestChild) {
    throw new Error('Should select a best child');
  }

  console.log('  ✓ MCTS node operations');
  console.log('  ✓ Action generation');
  console.log('  ✓ Action application');
  console.log('  ✓ UCB1 selection');
}