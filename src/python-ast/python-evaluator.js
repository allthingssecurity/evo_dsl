import { OpenAIClient } from '../llm/openai-client.js';

export class CompetitiveProgrammingEvaluator {
  constructor(apiKey) {
    this.llmClient = new OpenAIClient(apiKey);
    this.evaluationCriteria = {
      correctness: 0.4,      // Does it solve the problem correctly?
      efficiency: 0.3,       // Time and space complexity
      codeQuality: 0.15,     // Readability, structure, best practices
      completeness: 0.15     // All edge cases handled, complete solution
    };
  }

  async evaluate(program, problemDescription) {
    try {
      const code = program.toPython();
      
      // Multi-faceted evaluation
      const evaluations = await Promise.all([
        this.evaluateCorrectness(code, problemDescription),
        this.evaluateEfficiency(code, problemDescription),
        this.evaluateCodeQuality(code),
        this.evaluateCompleteness(code, problemDescription)
      ]);

      const [correctness, efficiency, codeQuality, completeness] = evaluations;

      // Weighted final score
      const finalScore = 
        correctness * this.evaluationCriteria.correctness +
        efficiency * this.evaluationCriteria.efficiency +
        codeQuality * this.evaluationCriteria.codeQuality +
        completeness * this.evaluationCriteria.completeness;

      // Add bonus for advanced techniques
      const bonus = this.calculateAdvancedBonus(code, problemDescription);
      
      return Math.min(1.0, finalScore + bonus);
      
    } catch (error) {
      console.error('Evaluation error:', error);
      return 0.1; // Very low score for invalid solutions
    }
  }

  async evaluateCorrectness(code, problemDescription) {
    const prompt = `
You are a competitive programming expert evaluating a Python solution.

PROBLEM DESCRIPTION:
${problemDescription}

PYTHON SOLUTION:
\`\`\`python
${code}
\`\`\`

EVALUATION TASK:
Rate the CORRECTNESS of this solution on a scale of 0.0 to 1.0, focusing on:

1. **Algorithm Correctness**: Does the solution implement the right algorithmic approach?
2. **Logic Accuracy**: Are the mathematical operations and logical conditions correct?
3. **Input/Output Handling**: Does it read input and produce output in the expected format?
4. **Edge Cases**: Does it handle boundary conditions (empty input, single element, etc.)?
5. **Problem Constraints**: Does it respect the given constraints (time/space limits)?

SPECIFIC CHECKS:
- Does the solution actually solve the stated problem?
- Are there any logical errors in the implementation?
- Does it handle all the test cases mentioned in the problem?
- Are there any obvious bugs or mistakes?

Return ONLY a decimal number between 0.0 and 1.0 representing the correctness score.
Examples: 0.95 for nearly perfect, 0.7 for mostly correct with minor issues, 0.3 for fundamentally flawed.
`;

    try {
      const response = await this.llmClient.generateResponse(prompt, {
        temperature: 0.1,
        max_tokens: 50
      });
      
      const score = this.extractScore(response);
      return Math.max(0, Math.min(1, score));
    } catch (error) {
      console.error('Correctness evaluation error:', error);
      return 0.5;
    }
  }

  async evaluateEfficiency(code, problemDescription) {
    const prompt = `
You are a competitive programming expert evaluating a Python solution for EFFICIENCY.

PROBLEM DESCRIPTION:
${problemDescription}

PYTHON SOLUTION:
\`\`\`python
${code}
\`\`\`

EVALUATION TASK:
Rate the EFFICIENCY of this solution on a scale of 0.0 to 1.0, focusing on:

1. **Time Complexity**: Is the algorithmic time complexity optimal for this problem?
2. **Space Complexity**: Does it use memory efficiently?
3. **Implementation Efficiency**: Are there unnecessary computations or redundant operations?
4. **Scalability**: Will this solution handle large inputs within time limits?
5. **Algorithmic Choice**: Is this the best algorithm for the given constraints?

COMPETITIVE PROGRAMMING CONTEXT:
- Solutions must typically run in < 1-2 seconds
- Memory is usually limited to 256MB
- Optimal complexity is crucial for large inputs (n ≤ 10^6 or 10^9)

SCORING GUIDE:
- 0.9-1.0: Optimal time/space complexity, excellent implementation
- 0.7-0.8: Good complexity, minor inefficiencies
- 0.5-0.6: Acceptable but not optimal complexity
- 0.3-0.4: Poor complexity, will likely TLE on large inputs
- 0.0-0.2: Very inefficient, unsuitable for competitive programming

Return ONLY a decimal number between 0.0 and 1.0.
`;

    try {
      const response = await this.llmClient.generateResponse(prompt, {
        temperature: 0.1,
        max_tokens: 50
      });
      
      const score = this.extractScore(response);
      return Math.max(0, Math.min(1, score));
    } catch (error) {
      console.error('Efficiency evaluation error:', error);
      return 0.5;
    }
  }

  async evaluateCodeQuality(code) {
    const prompt = `
You are a competitive programming expert evaluating Python code QUALITY.

PYTHON SOLUTION:
\`\`\`python
${code}
\`\`\`

EVALUATION TASK:
Rate the CODE QUALITY on a scale of 0.0 to 1.0, focusing on:

1. **Readability**: Is the code clean and understandable?
2. **Structure**: Good function organization, logical flow?
3. **Variable Naming**: Meaningful variable and function names?
4. **Best Practices**: Follows Python conventions and competitive programming practices?
5. **Maintainability**: Easy to modify or extend?

COMPETITIVE PROGRAMMING CONTEXT:
- Code should be concise but readable
- Fast I/O techniques are valued (sys.stdin.readline, etc.)
- Common algorithmic patterns should be implemented cleanly
- Comments and docstrings are helpful but not strictly required

DEDUCTIONS FOR:
- Overly complex or convoluted logic
- Poor variable naming (single letters everywhere)
- Unnecessary complexity where simple solutions exist
- Missing imports or invalid syntax

Return ONLY a decimal number between 0.0 and 1.0.
`;

    try {
      const response = await this.llmClient.generateResponse(prompt, {
        temperature: 0.1,
        max_tokens: 50
      });
      
      const score = this.extractScore(response);
      return Math.max(0, Math.min(1, score));
    } catch (error) {
      console.error('Code quality evaluation error:', error);
      return 0.5;
    }
  }

  async evaluateCompleteness(code, problemDescription) {
    const prompt = `
You are a competitive programming expert evaluating solution COMPLETENESS.

PROBLEM DESCRIPTION:
${problemDescription}

PYTHON SOLUTION:
\`\`\`python
${code}
\`\`\`

EVALUATION TASK:
Rate the COMPLETENESS on a scale of 0.0 to 1.0, focusing on:

1. **Problem Coverage**: Does the solution address all parts of the problem statement?
2. **Edge Case Handling**: Are boundary conditions properly handled?
3. **Input Validation**: Appropriate handling of different input formats?
4. **Output Format**: Correct output format as specified?
5. **Implementation Completeness**: All necessary functions and logic implemented?

CHECK FOR:
- Missing main execution block
- Incomplete algorithm implementations
- Missing handling of special cases (empty input, single elements, etc.)
- Incorrect output formatting
- Unfinished or placeholder code

SCORING:
- 1.0: Complete, production-ready solution
- 0.8: Nearly complete, minor gaps
- 0.6: Most functionality present, some missing pieces
- 0.4: Basic structure but significant gaps
- 0.2: Minimal implementation, mostly incomplete

Return ONLY a decimal number between 0.0 and 1.0.
`;

    try {
      const response = await this.llmClient.generateResponse(prompt, {
        temperature: 0.1,
        max_tokens: 50
      });
      
      const score = this.extractScore(response);
      return Math.max(0, Math.min(1, score));
    } catch (error) {
      console.error('Completeness evaluation error:', error);
      return 0.5;
    }
  }

  calculateAdvancedBonus(code, problemDescription) {
    let bonus = 0;
    const codeText = code.toLowerCase();
    
    // Bonus for advanced data structures
    if (codeText.includes('segmenttree') || codeText.includes('segment tree')) bonus += 0.05;
    if (codeText.includes('fenwicktree') || codeText.includes('fenwick tree')) bonus += 0.05;
    if (codeText.includes('unionfind') || codeText.includes('union find')) bonus += 0.03;
    if (codeText.includes('trie')) bonus += 0.03;
    
    // Bonus for advanced algorithms
    if (codeText.includes('dijkstra')) bonus += 0.04;
    if (codeText.includes('floyd')) bonus += 0.04;
    if (codeText.includes('kmp')) bonus += 0.03;
    if (codeText.includes('lru_cache') || codeText.includes('memoization')) bonus += 0.02;
    
    // Bonus for optimizations
    if (codeText.includes('sys.setrecursionlimit')) bonus += 0.01;
    if (codeText.includes('sys.stdin.readline')) bonus += 0.01;
    if (codeText.includes('bisect')) bonus += 0.02;
    if (codeText.includes('heapq')) bonus += 0.02;
    
    // Bonus for mathematical techniques
    if (codeText.includes('modular') && codeText.includes('exponentiation')) bonus += 0.03;
    if (codeText.includes('sieve')) bonus += 0.03;
    if (codeText.includes('gcd') || codeText.includes('lcm')) bonus += 0.01;
    
    return Math.min(0.15, bonus); // Cap bonus at 15%
  }

  extractScore(response) {
    // Extract decimal number from LLM response
    const scoreMatch = response.match(/\b(0\.\d+|1\.0|0|1)\b/);
    if (scoreMatch) {
      return parseFloat(scoreMatch[0]);
    }
    
    // Fallback: try to extract any number
    const numberMatch = response.match(/\b(\d+(?:\.\d+)?)\b/);
    if (numberMatch) {
      const num = parseFloat(numberMatch[0]);
      if (num <= 1) return num;
      if (num <= 10) return num / 10; // Scale down if out of 10
      if (num <= 100) return num / 100; // Scale down if out of 100
    }
    
    return 0.5; // Default fallback
  }

  // Additional evaluation method for specific problem types
  async evaluateForProblemType(program, problemDescription, problemType) {
    const code = program.toPython();
    
    const typeSpecificPrompts = {
      'dp': this.createDPEvaluationPrompt(code, problemDescription),
      'graph': this.createGraphEvaluationPrompt(code, problemDescription),
      'string': this.createStringEvaluationPrompt(code, problemDescription),
      'math': this.createMathEvaluationPrompt(code, problemDescription)
    };

    if (problemType in typeSpecificPrompts) {
      try {
        const response = await this.llmClient.generateResponse(
          typeSpecificPrompts[problemType], 
          { temperature: 0.1, max_tokens: 100 }
        );
        
        return this.extractScore(response);
      } catch (error) {
        console.error(`${problemType} evaluation error:`, error);
        return await this.evaluate(program, problemDescription);
      }
    }
    
    return await this.evaluate(program, problemDescription);
  }

  createDPEvaluationPrompt(code, problemDescription) {
    return `
Evaluate this Dynamic Programming solution for competitive programming:

PROBLEM: ${problemDescription}

CODE:
\`\`\`python
${code}
\`\`\`

Rate 0.0-1.0 based on:
1. Correct DP state definition and transitions
2. Proper base cases and memoization
3. Optimal time/space complexity
4. Handling of DP table boundaries

Return only a number.
`;
  }

  createGraphEvaluationPrompt(code, problemDescription) {
    return `
Evaluate this Graph Algorithm solution for competitive programming:

PROBLEM: ${problemDescription}

CODE:
\`\`\`python
${code}
\`\`\`

Rate 0.0-1.0 based on:
1. Correct graph representation and traversal
2. Appropriate algorithm choice (BFS/DFS/Dijkstra/etc.)
3. Proper handling of graph properties (weighted, directed, etc.)
4. Efficient implementation

Return only a number.
`;
  }

  createStringEvaluationPrompt(code, problemDescription) {
    return `
Evaluate this String Algorithm solution for competitive programming:

PROBLEM: ${problemDescription}

CODE:
\`\`\`python
${code}
\`\`\`

Rate 0.0-1.0 based on:
1. Correct string processing and pattern matching
2. Appropriate algorithm choice (KMP, Rabin-Karp, etc.)
3. Efficient string operations
4. Proper handling of string edge cases

Return only a number.
`;
  }

  createMathEvaluationPrompt(code, problemDescription) {
    return `
Evaluate this Mathematical solution for competitive programming:

PROBLEM: ${problemDescription}

CODE:
\`\`\`python
${code}
\`\`\`

Rate 0.0-1.0 based on:
1. Correct mathematical formulation
2. Efficient number theory algorithms
3. Proper modular arithmetic if needed
4. Numerical stability and precision

Return only a number.
`;
  }
}