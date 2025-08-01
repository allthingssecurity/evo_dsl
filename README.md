# SAP CAP Synthesis Engine

LLM-guided Monte Carlo Tree Search (MCTS) for automated SAP Cloud Application Programming (CAP) model synthesis.

## Features

- **AST-based CDS Generation**: Structured generation of CAP entities, services, and associations
- **MCTS Search**: Tree-based exploration of solution space
- **LLM Guidance**: OpenAI GPT-4o integration for semantic evaluation and suggestions
- **Evolutionary Refinement**: Mutation and crossover operations for code improvement
- **Fitness Evaluation**: Multi-criteria assessment including compilation and semantic alignment

## Architecture

![Evolution MCTS Architecture](evolution_mcts.png)

```
src/
├── ast/           # CDS AST representation and generation
├── mcts/          # Monte Carlo Tree Search implementation
├── llm/           # LLM integration and prompt engineering
├── evolution/     # Mutation and crossover operators
├── evaluation/    # Fitness functions and validation
└── index.js       # Main orchestrator
```

## Usage

```bash
npm install
npm start -- --prompt "Create a CAP app for employee management"
```

## Example Output

Given: "Track employees and their certifications"

Generates:
- CDS entity definitions
- Service layer exposing entities
- Proper associations and annotations
- Validation and test queries