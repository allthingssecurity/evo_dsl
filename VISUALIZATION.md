# 🎬 SAP CAP Synthesis Visualizer

Real-time visualization of MCTS tree formation and evolutionary refinement for SAP CAP model generation.

## 🚀 Quick Start

1. **Set your OpenAI API key:**
   ```bash
   export OPENAI_API_KEY='your-openai-api-key-here'
   ```

2. **Run the setup script:**
   ```bash
   chmod +x setup-visualization.sh
   ./setup-visualization.sh
   ```

3. **Start the visualization:**
   ```bash
   npm run dev
   ```

4. **Open your browser to:**
   ```
   http://localhost:3000
   ```

## 🎯 What You'll See

### 📊 Input Panel
- **Requirement Input**: Natural language business requirements
- **Advanced Options**: Configure MCTS iterations, population size, mutation rates
- **Example Templates**: Pre-built scenarios (Employee Management, Order Management, etc.)

### 🌳 MCTS Tree Visualization
- **Real-time Node Creation**: Watch as the tree grows with each iteration
- **Selection Phase**: See UCB1 algorithm choose the best path (blue nodes)
- **Expansion Phase**: New child nodes appear (green nodes)
- **Evaluation Phase**: LLM scores each node (orange nodes)
- **Backpropagation**: Rewards flow up the tree (red animated paths)

### 🧬 Evolutionary Process
- **Population Grid**: See individual solutions with fitness bars
- **Crossover Operations**: Watch parents combine to create children
- **Mutation Effects**: Observe random changes improving solutions
- **Fitness Tracking**: Real-time improvement graphs
- **Generation Statistics**: Diversity and performance metrics

### 💻 Generated Code
- **Syntax-Highlighted CDS**: Beautiful code presentation
- **Multiple Solutions**: Compare different approaches
- **Download Options**: Save generated `.cds` files
- **Entity Breakdown**: Visual structure analysis

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐
│   React Frontend │◄──►│  Express Backend │
│   (Port 3000)   │    │   (Port 3001)   │
└─────────────────┘    └─────────────────┘
         │                       │
         ▼                       ▼
┌─────────────────┐    ┌─────────────────┐
│  D3.js Visualization│ │  OpenAI GPT-4o  │
│  • Tree Animation   │ │  • Semantic Eval│
│  • Node Interactions│ │  • Fitness Score│
│  • Real-time Updates│ │  • Suggestions  │
└─────────────────┘    └─────────────────┘
```

## 🔧 Advanced Configuration

### MCTS Parameters
- **Iterations**: Number of tree search steps (5-50)
- **Max Depth**: Tree depth limit (default: 20)
- **Exploration**: UCB1 exploration constant (default: √2)

### Evolution Parameters
- **Population Size**: Number of individuals (3-20)
- **Generations**: Evolution cycles (2-15)
- **Mutation Rate**: Change probability (0.1-0.8)
- **Crossover Rate**: Breeding probability (0.3-0.9)

### Visualization Options
- **Animation Speed**: Control playback timing
- **Tree Layout**: Automatic positioning algorithm
- **Color Coding**: Phase-based node highlighting
- **Interactive Tooltips**: Detailed node information

## 📊 Understanding the Visualization

### MCTS Tree Colors
- 🔵 **Blue**: Selected nodes (UCB1 choice)
- 🟢 **Green**: Newly expanded nodes
- 🟠 **Orange**: Currently being evaluated
- 🔴 **Red**: Backpropagation path
- ⚪ **Gray**: Unvisited nodes

### Fitness Interpretation
- **0.0 - 0.3**: Poor alignment with requirements
- **0.3 - 0.6**: Reasonable basic structure
- **0.6 - 0.8**: Good coverage and relationships
- **0.8 - 1.0**: Excellent semantic alignment

### Evolution Indicators
- **Elite**: Best individuals from previous generation
- **Crossover**: Children from parent combination
- **Mutation**: Modified copies with variations
- **New**: Completely new random individuals

## 🎮 Interactive Features

### Tree Exploration
- **Click Nodes**: View detailed information
- **Hover Effects**: Quick statistics tooltip
- **Pan/Zoom**: Navigate large trees
- **Path Highlighting**: Trace decision paths

### Population Management
- **Individual Selection**: Compare solutions side-by-side
- **Fitness Sorting**: Automatic best-to-worst ordering
- **Code Inspection**: Drill down into CDS structure
- **Export Options**: Download any solution

## 🚨 Troubleshooting

### Common Issues

**Frontend won't start:**
```bash
cd frontend && npm install
```

**Backend API errors:**
```bash
# Check your API key
echo $OPENAI_API_KEY

# Test backend health
curl http://localhost:3001/api/health
```

**Slow performance:**
- Reduce MCTS iterations (< 10)
- Smaller population size (< 6)
- Lower animation speed
- Check network connectivity

**Empty visualizations:**
- Verify OpenAI API key is valid
- Check browser console for errors
- Try simpler requirements first
- Ensure backend is running

## 📈 Performance Tips

### For Better Results
1. **Clear Requirements**: Be specific about entities and relationships
2. **Reasonable Complexity**: Start simple, then increase scope
3. **Balanced Parameters**: Don't maximize all settings at once
4. **Network Stability**: Stable internet for OpenAI calls

### For Faster Visualization
1. **Reduce Iterations**: 5-10 for demos, 15+ for production
2. **Smaller Populations**: 3-6 individuals for quick evolution
3. **Faster Animation**: Increase speed slider for quick reviews
4. **Local Caching**: Backend caches LLM responses automatically

## 🎯 Use Cases

### Educational
- **Algorithm Demonstration**: Show MCTS and evolution concepts
- **SAP CAP Learning**: Understand entity modeling patterns
- **AI-Assisted Development**: Experience human-AI collaboration

### Development
- **Rapid Prototyping**: Generate starting models quickly
- **Idea Exploration**: Try different architectural approaches
- **Pattern Discovery**: Learn from AI-generated solutions

### Research
- **Algorithm Comparison**: MCTS vs pure evolution vs random
- **Parameter Tuning**: Find optimal search configurations
- **Quality Analysis**: Study fitness function effectiveness

## 🔬 Technical Details

### MCTS Implementation
- **UCB1 Selection**: Balances exploration vs exploitation
- **Progressive Expansion**: Gradual tree growth
- **Monte Carlo Rollouts**: Random simulation for evaluation
- **Best Arm Identification**: Finds optimal solutions

### Evolutionary Operators
- **Tournament Selection**: Fitness-based parent choice
- **Uniform Crossover**: Property-level gene mixing
- **Multi-point Mutation**: Various change operators
- **Elitism**: Preserve best individuals

### LLM Integration
- **Semantic Scoring**: Natural language alignment
- **Structural Analysis**: CAP best practices evaluation
- **Completeness Check**: Missing entity detection
- **Quality Assessment**: Multi-criteria fitness function

---

**Ready to see your SAP CAP models evolve in real-time? Start the visualization and watch the magic happen!** ✨