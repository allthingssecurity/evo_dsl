import { MCTSNode } from './mcts-node.js';
import { ActionGenerator } from './actions.js';

export class MCTSSearch {
  constructor(evaluator, options = {}) {
    this.evaluator = evaluator;
    this.actionGenerator = new ActionGenerator();
    this.maxIterations = options.maxIterations || 1000;
    this.maxDepth = options.maxDepth || 20;
    this.explorationConstant = options.explorationConstant || Math.sqrt(2);
    this.verbose = options.verbose || false;
  }

  async search(initialState, prompt = '') {
    const root = new MCTSNode(initialState);
    let bestNode = root;
    let bestReward = -Infinity;

    console.log(`Starting MCTS search with ${this.maxIterations} iterations...`);

    for (let i = 0; i < this.maxIterations; i++) {
      // Selection: traverse tree to find leaf
      const leaf = this.select(root);
      
      // Expansion: add child nodes if not terminal
      const expandedNode = await this.expand(leaf, prompt);
      
      // Simulation: run random rollout
      const reward = await this.simulate(expandedNode, prompt);
      
      // Backpropagation: update rewards up the tree
      expandedNode.backpropagate(reward);
      
      // Track best solution
      if (reward > bestReward) {
        bestReward = reward;
        bestNode = expandedNode;
      }

      if (this.verbose && (i + 1) % 100 === 0) {
        console.log(`Iteration ${i + 1}: Best reward = ${bestReward.toFixed(3)}`);
      }
    }

    console.log(`Search completed. Best reward: ${bestReward.toFixed(3)}`);
    
    return {
      bestNode,
      bestReward,
      root,
      stats: this.getSearchStats(root)
    };
  }

  select(node) {
    let current = node;
    
    while (!current.isLeaf() && !current.isTerminal) {
      current = current.selectBestChild();
      if (!current) break;
    }
    
    return current;
  }

  async expand(node, prompt) {
    if (node.isTerminal || this.getDepth(node) >= this.maxDepth) {
      node.isTerminal = true;
      return node;
    }

    // Generate possible actions
    const actions = this.actionGenerator.generatePossibleActions(node.state, prompt);
    
    if (actions.length === 0) {
      node.isTerminal = true;
      return node;
    }

    // If this is the first expansion, add all possible children
    if (node.isLeaf()) {
      for (const action of actions.slice(0, 5)) { // Limit branching factor
        try {
          const newState = action.apply(node.state);
          node.addChild(newState, action);
        } catch (error) {
          console.warn(`Failed to apply action ${action.toString()}: ${error.message}`);
        }
      }
      
      if (node.children.length === 0) {
        node.isTerminal = true;
        return node;
      }
    }

    // Return a random unvisited child or the node itself
    const unvisitedChildren = node.children.filter(child => child.visits === 0);
    return unvisitedChildren.length > 0 
      ? unvisitedChildren[Math.floor(Math.random() * unvisitedChildren.length)]
      : node;
  }

  async simulate(node, prompt, maxSteps = 10) {
    let currentState = node.state.clone();
    let steps = 0;
    
    // Perform random actions for simulation
    while (steps < maxSteps) {
      const actions = this.actionGenerator.generatePossibleActions(currentState, prompt);
      
      if (actions.length === 0) break;
      
      // Select random action
      const randomAction = actions[Math.floor(Math.random() * Math.min(actions.length, 3))];
      
      try {
        currentState = randomAction.apply(currentState);
        steps++;
      } catch (error) {
        break;
      }
    }
    
    // Evaluate final state
    return await this.evaluator.evaluate(currentState, prompt);
  }

  getDepth(node) {
    let depth = 0;
    let current = node;
    
    while (current.parent) {
      depth++;
      current = current.parent;
    }
    
    return depth;
  }

  getSearchStats(root) {
    const stats = {
      totalNodes: 0,
      maxDepth: 0,
      avgReward: 0,
      totalReward: 0
    };

    const traverse = (node, depth = 0) => {
      stats.totalNodes++;
      stats.maxDepth = Math.max(stats.maxDepth, depth);
      stats.totalReward += node.totalReward;
      
      node.children.forEach(child => traverse(child, depth + 1));
    };

    traverse(root);
    stats.avgReward = stats.totalNodes > 0 ? stats.totalReward / stats.totalNodes : 0;
    
    return stats;
  }

  getBestPath(bestNode) {
    const path = [];
    let current = bestNode;
    
    while (current.parent) {
      path.unshift({
        action: current.action.toString(),
        reward: current.averageReward,
        visits: current.visits
      });
      current = current.parent;
    }
    
    return path;
  }

  async findBestSolutions(initialState, prompt, numSolutions = 3) {
    const solutions = [];
    
    for (let i = 0; i < numSolutions; i++) {
      console.log(`Finding solution ${i + 1}/${numSolutions}...`);
      
      const result = await this.search(initialState, prompt);
      solutions.push({
        model: result.bestNode.state,
        reward: result.bestReward,
        path: this.getBestPath(result.bestNode)
      });
      
      // Slightly modify search parameters for diversity
      this.maxIterations = Math.floor(this.maxIterations * 0.8);
    }
    
    // Sort by reward
    solutions.sort((a, b) => b.reward - a.reward);
    
    return solutions;
  }
}