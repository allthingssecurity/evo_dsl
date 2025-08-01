import { v4 as uuidv4 } from 'uuid';

export class MCTSNode {
  constructor(state, parent = null, action = null) {
    this.id = uuidv4();
    this.state = state; // CDSModel instance
    this.parent = parent;
    this.action = action; // Action that led to this state
    this.children = [];
    this.visits = 0;
    this.totalReward = 0;
    this.isTerminal = false;
    this.isFullyExpanded = false;
  }

  get averageReward() {
    return this.visits === 0 ? 0 : this.totalReward / this.visits;
  }

  get ucb1Score() {
    if (this.visits === 0) return Number.POSITIVE_INFINITY;
    if (!this.parent) return this.averageReward;
    
    const exploitation = this.averageReward;
    const exploration = Math.sqrt(2 * Math.log(this.parent.visits) / this.visits);
    return exploitation + exploration;
  }

  addChild(childState, action) {
    const child = new MCTSNode(childState, this, action);
    this.children.push(child);
    return child;
  }

  selectBestChild() {
    if (this.children.length === 0) return null;
    
    return this.children.reduce((best, child) => 
      child.ucb1Score > best.ucb1Score ? child : best
    );
  }

  selectRandomChild() {
    if (this.children.length === 0) return null;
    return this.children[Math.floor(Math.random() * this.children.length)];
  }

  backpropagate(reward) {
    this.visits++;
    this.totalReward += reward;
    
    if (this.parent) {
      this.parent.backpropagate(reward);
    }
  }

  isLeaf() {
    return this.children.length === 0;
  }

  getPath() {
    const path = [];
    let current = this;
    
    while (current.parent) {
      path.unshift({
        action: current.action,
        reward: current.averageReward,
        visits: current.visits
      });
      current = current.parent;
    }
    
    return path;
  }

  toString() {
    const actionStr = this.action ? `Action: ${this.action.type}` : 'Root';
    return `${actionStr}, Visits: ${this.visits}, Avg Reward: ${this.averageReward.toFixed(3)}`;
  }
}