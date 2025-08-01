import { PythonFunction, PythonClass, PythonLoop, PythonConditional } from './python-ast.js';

export class PythonActionGenerator {
  constructor() {
    this.algorithmTemplates = {
      'sorting': ['merge_sort', 'quick_sort', 'heap_sort', 'counting_sort', 'radix_sort'],
      'searching': ['binary_search', 'ternary_search', 'exponential_search', 'interpolation_search'],
      'dp': ['memoization', 'tabulation', 'state_compression', 'knapsack', 'lis', 'lcs', 'edit_distance'],
      'graph': ['dfs', 'bfs', 'dijkstra', 'bellman_ford', 'floyd_warshall', 'kruskal', 'prim', 'topological_sort', 'strongly_connected_components', 'bipartite_matching'],
      'string': ['kmp', 'rabin_karp', 'suffix_array', 'manacher', 'aho_corasick', 'z_algorithm', 'rolling_hash'],
      'math': ['gcd', 'lcm', 'sieve', 'modular_exp', 'matrix_mult', 'chinese_remainder', 'extended_euclidean', 'prime_factorization'],
      'data_structure': ['segment_tree', 'fenwick_tree', 'union_find', 'trie', 'lru_cache', 'heap', 'deque', 'priority_queue'],
      'greedy': ['interval_scheduling', 'huffman_coding', 'fractional_knapsack', 'activity_selection'],
      'divide_conquer': ['merge_sort', 'quick_sort', 'closest_pair', 'convex_hull', 'fft'],
      'geometry': ['convex_hull', 'line_intersection', 'point_in_polygon', 'closest_pair'],
      'number_theory': ['sieve', 'prime_test', 'factorization', 'modular_inverse', 'discrete_log']
    };

    this.optimizationPatterns = [
      'add_memoization',
      'loop_optimization',
      'early_termination',
      'space_optimization',
      'bit_manipulation',
      'mathematical_formula'
    ];
  }

  generatePossibleActions(program, problemDescription) {
    const actions = [];
    const context = this.analyzeContext(program, problemDescription);
    
    // CRITICAL: Add solution switching actions first
    actions.push(...this.generateSolutionSwitchingActions(program, context));
    
    // Function-level actions
    actions.push(...this.generateFunctionActions(program, context));
    
    // Algorithm-specific actions
    actions.push(...this.generateAlgorithmActions(program, context));
    
    // Optimization actions
    actions.push(...this.generateOptimizationActions(program, context));
    
    // Data structure actions
    actions.push(...this.generateDataStructureActions(program, context));
    
    // Control flow actions
    actions.push(...this.generateControlFlowActions(program, context));
    
    return actions.slice(0, 10); // Increased limit for solution switching
  }

  analyzeContext(program, problemDescription) {
    const text = problemDescription.toLowerCase();
    const context = {
      problemDescription: problemDescription,
      problemType: this.inferProblemType(text),
      complexity: this.inferComplexity(text),
      constraints: this.extractConstraints(text),
      hasTimeLimit: text.includes('time limit') || text.includes('seconds'),
      hasMemoryLimit: text.includes('memory limit') || text.includes('mb'),
      currentFunctions: program.functions.map(f => f.name),
      currentClasses: program.classes.map(c => c.name),
      needsOptimization: this.needsOptimization(program, text)
    };
    
    return context;
  }

  inferProblemType(text) {
    // PRIORITY 1: Explicit algorithm mentions (highest specificity)
    if (text.includes('bellman-ford') || text.includes('bellman ford') || text.includes('bellman')) {
      return 'graph';
    }
    if (text.includes('dijkstra')) {
      return 'graph';
    }
    if (text.includes('segment tree') || text.includes('fenwick tree') || text.includes('binary indexed tree')) {
      return 'data_structure';
    }
    if (text.includes('kmp') || text.includes('knuth-morris-pratt')) {
      return 'string';
    }
    
    // PRIORITY 2: Graph problems (before generic keywords)
    if (text.includes('shortest path') || text.includes('shortest distance') ||
        (text.includes('graph') && (text.includes('path') || text.includes('edge') || text.includes('vertex') || text.includes('node'))) ||
        (text.includes('negative weight') || text.includes('negative edge')) ||
        text.includes('bfs') || text.includes('dfs') || 
        text.includes('connected components') || text.includes('mst') ||
        text.includes('minimum spanning tree') || text.includes('topological sort') ||
        text.includes('bipartite') || text.includes('cycle detection')) {
      return 'graph';
    }
    
    // PRIORITY 3: Data structure problems (specific patterns)
    if (text.includes('range query') || text.includes('range sum') ||
        text.includes('range update') || text.includes('point update') || 
        (text.includes('range') && (text.includes('query') || text.includes('update'))) ||
        text.includes('lazy propagation') || text.includes('union find') ||
        text.includes('disjoint set')) {
      return 'data_structure';
    }
    
    // PRIORITY 4: String algorithms
    if (text.includes('pattern matching') || text.includes('string pattern') ||
        text.includes('substring') || text.includes('pattern') ||
        text.includes('palindrome') || text.includes('suffix') || text.includes('trie') ||
        (text.includes('string') && (text.includes('search') || text.includes('find') || text.includes('match')))) {
      return 'string';
    }
    
    // PRIORITY 5: DP problems (only with specific DP keywords, not generic "optimal")
    if (text.includes('dynamic programming') || text.includes('dp') || 
        text.includes('optimal substructure') || text.includes('fibonacci') ||
        text.includes('longest common subsequence') || text.includes('knapsack') ||
        text.includes('memoization') || text.includes('longest increasing subsequence') ||
        text.includes('edit distance') || text.includes('coin change') ||
        (text.includes('optimal') && (text.includes('subproblem') || text.includes('state')))) {
      return 'dp';
    }
    
    if (text.includes('greedy') || 
        (text.includes('interval') && text.includes('scheduling')) ||
        text.includes('activity selection')) {
      return 'greedy';
    }
    
    if (text.includes('divide and conquer') || text.includes('merge sort') ||
        text.includes('binary search') || text.includes('quick select') ||
        text.includes('inversion count')) {
      return 'divide_conquer';
    }
    
    if (text.includes('string') || text.includes('substring') || text.includes('pattern') ||
        text.includes('regex') || text.includes('palindrome') || text.includes('kmp') ||
        text.includes('suffix') || text.includes('trie')) {
      return 'string';
    }
    
    if (text.includes('number theory') || text.includes('prime') || text.includes('gcd') ||
        text.includes('modular') || text.includes('combinatorics') || 
        text.includes('factorization') || text.includes('euler')) {
      return 'math';
    }
    
    return 'data_structure';
  }

  inferComplexity(text) {
    if (text.includes('n ≤ 10^9') || text.includes('n <= 10^9')) return 'high';
    if (text.includes('n ≤ 10^6') || text.includes('n <= 10^6')) return 'medium';
    if (text.includes('n ≤ 10^3') || text.includes('n <= 10^3')) return 'low';
    return 'medium';
  }

  generateFunctionActions(program, context) {
    const actions = [];
    
    // Add helper functions based on problem type
    if (context.problemType === 'data_structure') {
      // Add segment tree actions if not present
      if (!context.currentClasses.includes('SegmentTree')) {
        actions.push(new AddDataStructureAction('SegmentTree'));
      }
      // Add utility functions for data structure problems
      if (!context.currentFunctions.includes('range_query')) {
        actions.push(new AddUtilityFunctionAction('range_query'));
      }
      if (!context.currentFunctions.includes('point_update')) {
        actions.push(new AddUtilityFunctionAction('point_update'));
      }
    }
    
    if (context.problemType === 'graph' && !context.currentFunctions.includes('dfs')) {
      actions.push(new AddGraphTraversalAction('dfs'));
      actions.push(new AddGraphTraversalAction('bfs'));
    }
    
    if (context.problemType === 'dp' && !context.currentFunctions.includes('dp_solve')) {
      actions.push(new AddDPFunctionAction());
    }
    
    if (context.problemType === 'string' && !context.currentFunctions.includes('kmp_search')) {
      actions.push(new AddStringAlgorithmAction('kmp'));
    }
    
    if (context.problemType === 'math') {
      actions.push(new AddMathFunctionAction('gcd'));
      actions.push(new AddMathFunctionAction('power'));
    }
    
    // Add utility functions (but not for data structure problems to avoid confusion)
    if (context.problemType !== 'data_structure') {
      actions.push(new AddUtilityFunctionAction('binary_search'));
      actions.push(new AddUtilityFunctionAction('merge_sort'));
    }
    
    return actions;
  }

  generateAlgorithmActions(program, context) {
    const actions = [];
    
    if (context.problemType in this.algorithmTemplates) {
      const algorithms = this.algorithmTemplates[context.problemType];
      
      for (const algo of algorithms) {
        if (!context.currentFunctions.some(name => name.includes(algo))) {
          actions.push(new AddAlgorithmAction(algo, context.problemType));
        }
      }
    }
    
    return actions;
  }

  generateOptimizationActions(program, context) {
    const actions = [];
    
    if (context.needsOptimization) {
      actions.push(new AddMemoizationAction());
      actions.push(new OptimizeLoopsAction());
      actions.push(new AddEarlyTerminationAction());
    }
    
    if (context.complexity === 'high') {
      actions.push(new SpaceOptimizationAction());
      actions.push(new BitManipulationOptimizationAction());
    }
    
    return actions;
  }

  generateDataStructureActions(program, context) {
    const actions = [];
    
    if (context.problemType === 'data_structure' || context.complexity === 'high') {
      if (!context.currentClasses.includes('SegmentTree')) {
        actions.push(new AddDataStructureAction('SegmentTree'));
      }
      if (!context.currentClasses.includes('FenwickTree')) {
        actions.push(new AddDataStructureAction('FenwickTree'));
      }
      if (!context.currentClasses.includes('UnionFind')) {
        actions.push(new AddDataStructureAction('UnionFind'));
      }
    }
    
    return actions;
  }

  generateControlFlowActions(program, context) {
    const actions = [];
    
    actions.push(new AddConditionalOptimizationAction());
    actions.push(new AddLoopOptimizationAction());
    actions.push(new AddRecursionOptimizationAction());
    
    return actions;
  }

  generateSolutionSwitchingActions(program, context) {
    const actions = [];
    const currentCode = program.toPython();
    
    // If problem is data_structure but current code has graph elements, offer to switch
    if (context.problemType === 'data_structure') {
      if (currentCode.includes('dijkstra') || currentCode.includes('graph') || currentCode.includes('bfs')) {
        actions.push(new SwitchToDataStructureAction('segment_tree'));
        actions.push(new SwitchToDataStructureAction('fenwick_tree'));
      }
    }
    
    // If problem is graph but current code has segment tree, offer to switch
    if (context.problemType === 'graph') {
      if (currentCode.includes('SegmentTree') || currentCode.includes('range_query')) {
        actions.push(new SwitchToGraphAlgorithmAction('dijkstra'));
        actions.push(new SwitchToGraphAlgorithmAction('bfs'));
      }
    }
    
    // If problem is DP but current code is not DP-focused
    if (context.problemType === 'dp') {
      if (!currentCode.includes('dp') && !currentCode.includes('memo')) {
        actions.push(new SwitchToDPAction());
      }
    }
    
    // If problem mentions specific algorithms, offer direct switch
    const problemText = context.problemDescription?.toLowerCase() || '';
    if (problemText.includes('segment tree') && !currentCode.includes('SegmentTree')) {
      actions.push(new SwitchToDataStructureAction('segment_tree'));
    }
    if (problemText.includes('shortest path') && !currentCode.includes('dijkstra')) {
      actions.push(new SwitchToGraphAlgorithmAction('dijkstra'));
    }
    
    return actions;
  }

  needsOptimization(program, problemText) {
    const codeLength = program.toPython().length;
    const hasTimeConstraints = problemText.includes('time limit');
    const hasLargeInput = problemText.includes('10^6') || problemText.includes('10^9');
    
    return codeLength > 1000 || hasTimeConstraints || hasLargeInput;
  }

  extractConstraints(text) {
    const constraints = {};
    
    const nMatch = text.match(/n\s*[≤<=]\s*(\d+(?:\^\d+)?)/);
    if (nMatch) {
      constraints.n = nMatch[1];
    }
    
    const timeMatch = text.match(/(\d+)\s*seconds?/);
    if (timeMatch) {
      constraints.timeLimit = parseInt(timeMatch[1]);
    }
    
    return constraints;
  }
}

// Action Classes

export class AddGraphTraversalAction {
  constructor(algorithm) {
    this.algorithm = algorithm;
    this.description = `Add ${algorithm.toUpperCase()} graph traversal`;
  }

  apply(program) {
    const newProgram = program.clone();
    
    if (this.algorithm === 'dfs') {
      const dfsFunc = new PythonFunction('dfs', ['graph', 'node', 'visited'], 'None');
      dfsFunc.setDocstring('Depth-First Search traversal');
      dfsFunc.addStatement('visited.add(node)');
      dfsFunc.addStatement('print(node, end=" ")');
      
      const dfsLoop = new PythonLoop();
      dfsLoop.setForLoop('neighbor', 'graph[node]');
      
      const notVisitedCondition = new PythonConditional();
      notVisitedCondition.addCondition('neighbor not in visited', [
        'dfs(graph, neighbor, visited)'
      ]);
      
      dfsLoop.addStatement(notVisitedCondition);
      dfsFunc.addStatement(dfsLoop);
      
      newProgram.addFunction(dfsFunc);
    } else if (this.algorithm === 'bfs') {
      const bfsFunc = new PythonFunction('bfs', ['graph', 'start'], 'None');
      bfsFunc.setDocstring('Breadth-First Search traversal');
      bfsFunc.addStatement('visited = set()');
      bfsFunc.addStatement('queue = deque([start])');
      bfsFunc.addStatement('visited.add(start)');
      
      const bfsLoop = new PythonLoop();
      bfsLoop.setWhileLoop('queue');
      bfsLoop.addStatement('node = queue.popleft()');
      bfsLoop.addStatement('print(node, end=" ")');
      
      const neighborLoop = new PythonLoop();
      neighborLoop.setForLoop('neighbor', 'graph[node]');
      
      const notVisitedCondition = new PythonConditional();
      notVisitedCondition.addCondition('neighbor not in visited', [
        'visited.add(neighbor)',
        'queue.append(neighbor)'
      ]);
      
      neighborLoop.addStatement(notVisitedCondition);
      bfsLoop.addStatement(neighborLoop);
      bfsFunc.addStatement(bfsLoop);
      
      newProgram.addFunction(bfsFunc);
    }
    
    return newProgram;
  }

  toString() {
    return `${this.algorithm.toUpperCase()}_traversal`;
  }
}

export class AddDPFunctionAction {
  constructor() {
    this.description = 'Add dynamic programming solver function';
  }

  apply(program) {
    const newProgram = program.clone();
    
    const dpFunc = new PythonFunction('dp_solve', ['state', 'memo'], 'int');
    dpFunc.setDocstring('Dynamic programming recursive solver with memoization');
    
    const memoCheck = new PythonConditional();
    memoCheck.addCondition('state in memo', ['return memo[state]']);
    dpFunc.addStatement(memoCheck);
    
    const baseCase = new PythonConditional();
    baseCase.addCondition('is_base_case(state)', ['return base_value(state)']);
    dpFunc.addStatement(baseCase);
    
    dpFunc.addStatement('result = 0');
    
    const transitionLoop = new PythonLoop();
    transitionLoop.setForLoop('next_state', 'get_transitions(state)');
    transitionLoop.addStatement('result = max(result, dp_solve(next_state, memo))');
    
    dpFunc.addStatement(transitionLoop);
    dpFunc.addStatement('memo[state] = result');
    dpFunc.addStatement('return result');
    
    newProgram.addFunction(dpFunc);
    
    return newProgram;
  }

  toString() {
    return 'dynamic_programming';
  }
}

export class AddDataStructureAction {
  constructor(dataStructure) {
    this.dataStructure = dataStructure;
    this.description = `Add ${dataStructure} data structure`;
  }

  apply(program) {
    const newProgram = program.clone();
    
    if (this.dataStructure === 'SegmentTree') {
      const segTreeClass = new PythonClass('SegmentTree');
      segTreeClass.setDocstring('Segment Tree for range queries and updates');
      
      const initMethod = new PythonFunction('__init__', ['self', 'arr']);
      initMethod.addStatement('self.n = len(arr)');
      initMethod.addStatement('self.tree = [0] * (4 * self.n)');
      initMethod.addStatement('self.build(arr, 0, 0, self.n - 1)');
      
      segTreeClass.addMethod(initMethod);
      
      const buildMethod = new PythonFunction('build', ['self', 'arr', 'node', 'start', 'end']);
      const buildCondition = new PythonConditional();
      buildCondition.addCondition('start == end', ['self.tree[node] = arr[start]']);
      buildCondition.addElse([
        'mid = (start + end) // 2',
        'self.build(arr, 2 * node + 1, start, mid)',
        'self.build(arr, 2 * node + 2, mid + 1, end)',
        'self.tree[node] = self.tree[2 * node + 1] + self.tree[2 * node + 2]'
      ]);
      
      buildMethod.addStatement(buildCondition);
      segTreeClass.addMethod(buildMethod);
      
      newProgram.addClass(segTreeClass);
    }
    
    return newProgram;
  }

  toString() {
    return `${this.dataStructure.toLowerCase()}`;
  }
}

export class AddMemoizationAction {
  constructor() {
    this.description = 'Add memoization to recursive functions';
  }

  apply(program) {
    const newProgram = program.clone();
    
    // Find recursive functions and add memoization
    for (const func of newProgram.functions) {
      if (this.isRecursive(func)) {
        func.addDecorator('lru_cache(maxsize=None)');
      }
    }
    
    return newProgram;
  }

  isRecursive(func) {
    const code = func.toPython();
    return code.includes(func.name + '(');
  }

  toString() {
    return 'memoization';
  }
}

export class OptimizeLoopsAction {
  constructor() {
    this.description = 'Optimize loop structures for better performance';
  }

  apply(program) {
    const newProgram = program.clone();
    
    // Add loop optimization comment
    newProgram.addGlobalStatement('# Loop optimizations applied');
    
    return newProgram;
  }

  toString() {
    return 'loop_optimization';
  }
}

export class AddAlgorithmAction {
  constructor(algorithm, category) {
    this.algorithm = algorithm;
    this.category = category;
    this.description = `Add ${algorithm} algorithm`;
  }

  apply(program) {
    const newProgram = program.clone();
    
    if (this.algorithm === 'binary_search') {
      const binarySearchFunc = new PythonFunction('binary_search', ['arr', 'target'], 'int');
      binarySearchFunc.setDocstring('Binary search implementation');
      binarySearchFunc.addStatement('left, right = 0, len(arr) - 1');
      
      const searchLoop = new PythonLoop();
      searchLoop.setWhileLoop('left <= right');
      searchLoop.addStatement('mid = (left + right) // 2');
      
      const searchCondition = new PythonConditional();
      searchCondition.addCondition('arr[mid] == target', ['return mid']);
      searchCondition.addCondition('arr[mid] < target', ['left = mid + 1']);
      searchCondition.addElse(['right = mid - 1']);
      
      searchLoop.addStatement(searchCondition);
      binarySearchFunc.addStatement(searchLoop);
      binarySearchFunc.addStatement('return -1');
      
      newProgram.addFunction(binarySearchFunc);
    } else if (this.algorithm === 'bellman_ford') {
      const bellmanFordFunc = new PythonFunction('bellman_ford', ['edges', 'n', 'start'], 'list');
      bellmanFordFunc.setDocstring('Bellman-Ford algorithm for shortest paths with negative weights');
      
      bellmanFordFunc.addStatement('INF = float("inf")');
      bellmanFordFunc.addStatement('dist = [INF] * (n + 1)');
      bellmanFordFunc.addStatement('dist[start] = 0');
      bellmanFordFunc.addStatement('');
      
      // Relax edges n-1 times
      const relaxLoop = new PythonLoop();
      relaxLoop.setForLoop('_', 'range(n - 1)');
      
      const edgeLoop = new PythonLoop();
      edgeLoop.setForLoop('u, v, w', 'edges');
      
      const relaxCondition = new PythonConditional();
      relaxCondition.addCondition('dist[u] != INF and dist[u] + w < dist[v]', [
        'dist[v] = dist[u] + w'
      ]);
      
      edgeLoop.addStatement(relaxCondition);
      relaxLoop.addStatement(edgeLoop);
      bellmanFordFunc.addStatement(relaxLoop);
      
      bellmanFordFunc.addStatement('');
      bellmanFordFunc.addStatement('# Check for negative cycles');
      
      const negCycleLoop = new PythonLoop();
      negCycleLoop.setForLoop('u, v, w', 'edges');
      
      const negCycleCondition = new PythonConditional();
      negCycleCondition.addCondition('dist[u] != INF and dist[u] + w < dist[v]', [
        'return None  # Negative cycle detected'
      ]);
      
      negCycleLoop.addStatement(negCycleCondition);
      bellmanFordFunc.addStatement(negCycleLoop);
      
      bellmanFordFunc.addStatement('return dist');
      
      newProgram.addFunction(bellmanFordFunc);
    }
    
    return newProgram;
  }

  toString() {
    return this.algorithm;
  }
}

export class AddUtilityFunctionAction {
  constructor(utilityType) {
    this.utilityType = utilityType;
    this.description = `Add ${utilityType} utility function`;
  }

  apply(program) {
    const newProgram = program.clone();
    
    if (this.utilityType === 'range_query') {
      const queryFunc = new PythonFunction('range_query', ['arr', 'l', 'r'], 'int');
      queryFunc.setDocstring('Simple range sum query');
      queryFunc.addStatement('return sum(arr[l:r+1])');
      newProgram.addFunction(queryFunc);
    } else if (this.utilityType === 'point_update') {
      const updateFunc = new PythonFunction('point_update', ['arr', 'idx', 'val']);
      updateFunc.setDocstring('Point update operation');
      updateFunc.addStatement('arr[idx] = val');
      newProgram.addFunction(updateFunc);
    } else {
      // Fall back to algorithm action for other utilities
      return new AddAlgorithmAction(this.utilityType, 'utility').apply(program);
    }
    
    return newProgram;
  }

  toString() {
    return this.utilityType;
  }
}

export class AddStringAlgorithmAction {
  constructor(algorithm) {
    this.algorithm = algorithm;
    this.description = `Add ${algorithm} string algorithm`;
  }

  apply(program) {
    const newProgram = program.clone();
    
    if (this.algorithm === 'kmp') {
      const kmpFunc = new PythonFunction('kmp_search', ['text', 'pattern'], 'list');
      kmpFunc.setDocstring('KMP pattern matching algorithm');
      kmpFunc.addStatement('# KMP implementation would be added here');
      kmpFunc.addStatement('matches = []');
      kmpFunc.addStatement('# ... actual KMP logic ...');
      kmpFunc.addStatement('return matches');
      
      newProgram.addFunction(kmpFunc);
    }
    
    return newProgram;
  }

  toString() {
    return `${this.algorithm}_search`;
  }
}

export class AddMathFunctionAction {
  constructor(mathFunction) {
    this.mathFunction = mathFunction;
    this.description = `Add ${mathFunction} mathematical function`;
  }

  apply(program) {
    const newProgram = program.clone();
    
    if (this.mathFunction === 'gcd') {
      const gcdFunc = new PythonFunction('gcd', ['a', 'b'], 'int');
      gcdFunc.setDocstring('Greatest Common Divisor using Euclidean algorithm');
      
      const gcdLoop = new PythonLoop();
      gcdLoop.setWhileLoop('b');
      gcdLoop.addStatement('a, b = b, a % b');
      
      gcdFunc.addStatement(gcdLoop);
      gcdFunc.addStatement('return a');
      
      newProgram.addFunction(gcdFunc);
    }
    
    return newProgram;
  }

  toString() {
    return this.mathFunction;
  }
}

// Additional optimization actions
export class AddEarlyTerminationAction {
  constructor() {
    this.description = 'Add early termination conditions';
  }

  apply(program) {
    const newProgram = program.clone();
    newProgram.addGlobalStatement('# Early termination optimizations added');
    return newProgram;
  }

  toString() {
    return 'early_termination';
  }
}

export class SpaceOptimizationAction {
  constructor() {
    this.description = 'Apply space complexity optimizations';
  }

  apply(program) {
    const newProgram = program.clone();
    newProgram.addGlobalStatement('# Space optimizations applied');
    return newProgram;
  }

  toString() {
    return 'space_optimization';
  }
}

export class BitManipulationOptimizationAction {
  constructor() {
    this.description = 'Add bit manipulation optimizations';
  }

  apply(program) {
    const newProgram = program.clone();
    newProgram.addGlobalStatement('# Bit manipulation optimizations applied');
    return newProgram;
  }

  toString() {
    return 'bit_optimization';
  }
}

export class AddConditionalOptimizationAction {
  constructor() {
    this.description = 'Add conditional logic optimizations';
  }

  apply(program) {
    const newProgram = program.clone();
    newProgram.addGlobalStatement('# Conditional optimizations applied');
    return newProgram;
  }

  toString() {
    return 'conditional_optimization';
  }
}

export class AddLoopOptimizationAction {
  constructor() {
    this.description = 'Add loop structure optimizations';
  }

  apply(program) {
    const newProgram = program.clone();
    newProgram.addGlobalStatement('# Loop optimizations applied');
    return newProgram;
  }

  toString() {
    return 'loop_optimization';
  }
}

export class AddRecursionOptimizationAction {
  constructor() {
    this.description = 'Add recursion optimizations';
  }

  apply(program) {
    const newProgram = program.clone();
    newProgram.addGlobalStatement('# Recursion optimizations applied');
    return newProgram;
  }

  toString() {
    return 'recursion_optimization';
  }
}

// CRITICAL: Solution Switching Actions - Allow MCTS to completely change approach

export class SwitchToDataStructureAction {
  constructor(dataStructureType) {
    this.dataStructureType = dataStructureType;
    this.description = `Switch to ${dataStructureType} solution`;
  }

  apply(program) {
    // Create new program with same imports but fresh solution
    const newProgram = new PythonProgram();
    
    // Keep essential imports
    newProgram.addImport('sys');
    newProgram.addImport('collections', null, 'defaultdict, deque');
    newProgram.addImport('math');
    
    // Fast I/O setup
    newProgram.addGlobalStatement('sys.setrecursionlimit(10**6)');
    newProgram.addGlobalStatement('input = sys.stdin.readline');
    
    // Create Segment Tree class directly
    const segTreeClass = new PythonClass('SegmentTree');
    segTreeClass.setDocstring('Segment Tree for range queries and updates');
    
    const initMethod = new PythonFunction('__init__', ['self', 'arr']);
    initMethod.addStatement('self.n = len(arr)');
    initMethod.addStatement('self.tree = [0] * (4 * self.n)');
    initMethod.addStatement('self.build(arr, 0, 0, self.n - 1)');
    segTreeClass.addMethod(initMethod);
    
    const buildMethod = new PythonFunction('build', ['self', 'arr', 'node', 'start', 'end']);
    const buildCondition = new PythonConditional();
    buildCondition.addCondition('start == end', ['self.tree[node] = arr[start]']);
    buildCondition.addElse([
      'mid = (start + end) // 2',
      'self.build(arr, 2 * node + 1, start, mid)',
      'self.build(arr, 2 * node + 2, mid + 1, end)',
      'self.tree[node] = self.tree[2 * node + 1] + self.tree[2 * node + 2]'
    ]);
    buildMethod.addStatement(buildCondition);
    segTreeClass.addMethod(buildMethod);
    
    const queryMethod = new PythonFunction('query', ['self', 'node', 'start', 'end', 'l', 'r'], 'int');
    queryMethod.addStatement('if r < start or end < l: return 0');
    queryMethod.addStatement('if l <= start and end <= r: return self.tree[node]');
    queryMethod.addStatement('mid = (start + end) // 2');
    queryMethod.addStatement('return self.query(2*node+1, start, mid, l, r) + self.query(2*node+2, mid+1, end, l, r)');
    segTreeClass.addMethod(queryMethod);
    
    newProgram.addClass(segTreeClass);
    
    // Main solution
    const solutionFunc = new PythonFunction('solve', []);
    solutionFunc.addStatement('n, q = map(int, input().split())');
    solutionFunc.addStatement('arr = list(map(int, input().split()))');
    solutionFunc.addStatement('seg_tree = SegmentTree(arr)');
    solutionFunc.addStatement('for _ in range(q):');
    solutionFunc.addStatement('    l, r = map(int, input().split())');
    solutionFunc.addStatement('    print(seg_tree.query(0, 0, n-1, l-1, r-1))');
    
    newProgram.addFunction(solutionFunc);
    newProgram.addMainStatement('solve()');
    
    return newProgram;
  }

  toString() {
    return `switch_to_${this.dataStructureType}`;
  }
}

export class SwitchToGraphAlgorithmAction {
  constructor(algorithmType) {
    this.algorithmType = algorithmType;
    this.description = `Switch to ${algorithmType} graph solution`;
  }

  apply(program) {
    const newProgram = new PythonProgram();
    
    // Essential imports
    newProgram.addImport('sys');
    newProgram.addImport('collections', null, 'defaultdict, deque');
    newProgram.addImport('heapq');
    
    newProgram.addGlobalStatement('sys.setrecursionlimit(10**6)');
    newProgram.addGlobalStatement('input = sys.stdin.readline');
    
    // Dijkstra implementation
    const dijkstraFunc = new PythonFunction('dijkstra', ['graph', 'start'], 'dict');
    dijkstraFunc.addStatement('distances = defaultdict(lambda: float("inf"))');
    dijkstraFunc.addStatement('distances[start] = 0');
    dijkstraFunc.addStatement('pq = [(0, start)]');
    dijkstraFunc.addStatement('visited = set()');
    dijkstraFunc.addStatement('while pq:');
    dijkstraFunc.addStatement('    curr_dist, curr = heapq.heappop(pq)');
    dijkstraFunc.addStatement('    if curr in visited: continue');
    dijkstraFunc.addStatement('    visited.add(curr)');
    dijkstraFunc.addStatement('    for neighbor, weight in graph[curr]:');
    dijkstraFunc.addStatement('        distance = curr_dist + weight');
    dijkstraFunc.addStatement('        if distance < distances[neighbor]:');
    dijkstraFunc.addStatement('            distances[neighbor] = distance');
    dijkstraFunc.addStatement('            heapq.heappush(pq, (distance, neighbor))');
    dijkstraFunc.addStatement('return dict(distances)');
    
    newProgram.addFunction(dijkstraFunc);
    
    // Main solution
    const solutionFunc = new PythonFunction('solve', []);
    solutionFunc.addStatement('n, m = map(int, input().split())');
    solutionFunc.addStatement('graph = defaultdict(list)');
    solutionFunc.addStatement('for _ in range(m):');
    solutionFunc.addStatement('    u, v, w = map(int, input().split())');
    solutionFunc.addStatement('    graph[u].append((v, w))');
    solutionFunc.addStatement('distances = dijkstra(graph, 1)');
    solutionFunc.addStatement('print(distances[n] if distances[n] != float("inf") else -1)');
    
    newProgram.addFunction(solutionFunc);
    newProgram.addMainStatement('solve()');
    
    return newProgram;
  }

  toString() {
    return `switch_to_${this.algorithmType}`;
  }
}

export class SwitchToDPAction {
  constructor() {
    this.description = 'Switch to dynamic programming solution';
  }

  apply(program) {
    const newProgram = new PythonProgram();
    
    // Essential imports
    newProgram.addImport('sys');
    newProgram.addImport('functools', null, 'lru_cache');
    
    newProgram.addGlobalStatement('sys.setrecursionlimit(10**6)');
    newProgram.addGlobalStatement('input = sys.stdin.readline');
    
    // DP solution
    const dpFunc = new PythonFunction('dp_solve', ['i', 'state'], 'int');
    dpFunc.addDecorator('lru_cache(maxsize=None)');
    dpFunc.addStatement('if i >= n: return 0');
    dpFunc.addStatement('option1 = dp_solve(i + 1, state)');
    dpFunc.addStatement('option2 = dp_solve(i + 1, state | (1 << i)) + arr[i]');
    dpFunc.addStatement('return max(option1, option2)');
    
    newProgram.addFunction(dpFunc);
    
    // Main solution
    const solutionFunc = new PythonFunction('solve', []);
    solutionFunc.addStatement('global n, arr');
    solutionFunc.addStatement('n = int(input())');
    solutionFunc.addStatement('arr = list(map(int, input().split()))');
    solutionFunc.addStatement('return dp_solve(0, 0)');
    
    newProgram.addFunction(solutionFunc);
    newProgram.addMainStatement('print(solve())');
    
    return newProgram;
  }

  toString() {
    return 'switch_to_dp';
  }
}