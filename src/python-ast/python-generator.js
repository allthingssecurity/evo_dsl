import { PythonProgram, PythonFunction, PythonClass, PythonLoop, PythonConditional } from './python-ast.js';

export class CompetitiveProgrammingGenerator {
  constructor() {
    this.algorithmPatterns = {
      'dp': this.generateDPSolution.bind(this),
      'graph': this.generateGraphSolution.bind(this),
      'greedy': this.generateGreedySolution.bind(this),
      'divide_conquer': this.generateDivideConquerSolution.bind(this),
      'string': this.generateStringSolution.bind(this),
      'math': this.generateMathSolution.bind(this),
      'data_structure': this.generateDataStructureSolution.bind(this)
    };

    this.commonImports = [
      'sys', 'math', 'collections', 'itertools', 'functools', 
      'heapq', 'bisect', 're', 'operator'
    ];

    this.advancedDataStructures = [
      'SegmentTree', 'FenwickTree', 'UnionFind', 'Trie', 'SuffixArray'
    ];
  }

  generateSolution(problemDescription, algorithmType = 'auto') {
    const program = new PythonProgram();
    
    // Add common competitive programming imports
    program.addImport('sys');
    program.addImport('collections', null, 'defaultdict, deque, Counter');
    program.addImport('heapq');
    program.addImport('bisect');
    program.addImport('math');
    program.addImport('itertools');
    program.addImport('functools', null, 'lru_cache');

    // Add fast I/O setup
    program.addGlobalStatement('sys.setrecursionlimit(10**6)');
    program.addGlobalStatement('input = sys.stdin.readline');

    // Determine algorithm type from problem description
    if (algorithmType === 'auto') {
      algorithmType = this.inferAlgorithmType(problemDescription);
      console.log(`🔍 Problem type detected: "${algorithmType}" for: "${problemDescription.substring(0, 100)}..."`);
    }

    // Generate solution based on algorithm type
    if (this.algorithmPatterns[algorithmType]) {
      this.algorithmPatterns[algorithmType](program, problemDescription);
    } else {
      this.generateGenericSolution(program, problemDescription);
    }

    return program;
  }

  inferAlgorithmType(problemDescription) {
    const text = problemDescription.toLowerCase();
    
    // PRIORITY 1: Explicit algorithm mentions (highest specificity)
    if (text.includes('bellman-ford') || text.includes('bellman ford')) {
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

  generateDPSolution(program, problemDescription) {
    // Generate a sophisticated DP solution
    const solutionFunc = new PythonFunction('solve', [], 'int');
    solutionFunc.setDocstring('Dynamic Programming Solution');
    
    // Add memoization decorator
    solutionFunc.addDecorator('lru_cache(maxsize=None)');
    
    solutionFunc.addStatement('n = int(input())');
    solutionFunc.addStatement('arr = list(map(int, input().split()))');
    solutionFunc.addStatement('');
    solutionFunc.addStatement('# DP table initialization');
    solutionFunc.addStatement('dp = [[-1 for _ in range(n + 1)] for _ in range(n + 1)]');
    solutionFunc.addStatement('');
    
    // Add recursive DP function
    const dpFunc = new PythonFunction('dp_solve', ['i', 'j', 'state'], 'int');
    dpFunc.setDocstring('Recursive DP with memoization');
    
    const baseCase = new PythonConditional();
    baseCase.addCondition('i >= n or j >= n', ['return 0']);
    dpFunc.addStatement(baseCase);
    
    const memoCheck = new PythonConditional();
    memoCheck.addCondition('dp[i][j] != -1', ['return dp[i][j]']);
    dpFunc.addStatement(memoCheck);
    
    dpFunc.addStatement('');
    dpFunc.addStatement('# Compute result');
    dpFunc.addStatement('result = 0');
    
    // Add transition logic
    const transitionLoop = new PythonLoop();
    transitionLoop.setForLoop('k', 'range(i, n)');
    transitionLoop.addStatement('option1 = dp_solve(k + 1, j, state | (1 << k))');
    transitionLoop.addStatement('option2 = dp_solve(i, k + 1, state | (1 << k))');
    transitionLoop.addStatement('result = max(result, option1, option2)');
    
    dpFunc.addStatement(transitionLoop);
    dpFunc.addStatement('');
    dpFunc.addStatement('dp[i][j] = result');
    dpFunc.addStatement('return result');
    
    program.addFunction(dpFunc);
    
    solutionFunc.addStatement('result = dp_solve(0, 0, 0)');
    solutionFunc.addStatement('return result');
    
    program.addFunction(solutionFunc);
    program.addMainStatement('print(solve())');
  }

  generateGraphSolution(program, problemDescription) {
    // Generate graph algorithm solution
    const text = problemDescription.toLowerCase();
    const hasNegativeWeights = text.includes('negative') || text.includes('bellman');
    
    const solutionFunc = new PythonFunction('solve', [], 'int');
    solutionFunc.setDocstring('Graph Algorithm Solution');
    
    solutionFunc.addStatement('n, m = map(int, input().split())');
    
    if (hasNegativeWeights) {
      // Use edge list for Bellman-Ford
      solutionFunc.addStatement('edges = []');
    } else {
      // Use adjacency list for Dijkstra
      solutionFunc.addStatement('graph = defaultdict(list)');
    }
    
    solutionFunc.addStatement('');
    
    const inputLoop = new PythonLoop();
    inputLoop.setForLoop('_', 'range(m)');
    inputLoop.addStatement('u, v, w = map(int, input().split())');
    
    if (hasNegativeWeights) {
      inputLoop.addStatement('edges.append((u, v, w))');
    } else {
      inputLoop.addStatement('graph[u].append((v, w))');
      inputLoop.addStatement('graph[v].append((u, w))');
    }
    
    solutionFunc.addStatement(inputLoop);
    solutionFunc.addStatement('');

    if (hasNegativeWeights) {
      // Add Bellman-Ford algorithm implementation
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
      
      bellmanFordFunc.addStatement('return dist');
      
      program.addFunction(bellmanFordFunc);
      
      solutionFunc.addStatement('distances = bellman_ford(edges, n, 1)');
      solutionFunc.addStatement('return distances[n] if distances[n] != float("inf") else -1');
    } else {
      // Add Dijkstra's algorithm implementation
      const dijkstraFunc = new PythonFunction('dijkstra', ['graph', 'start'], 'dict');
      dijkstraFunc.setDocstring('Dijkstra shortest path algorithm');
      
      dijkstraFunc.addStatement('distances = defaultdict(lambda: float("inf"))');
      dijkstraFunc.addStatement('distances[start] = 0');
      dijkstraFunc.addStatement('pq = [(0, start)]');
      dijkstraFunc.addStatement('visited = set()');
      dijkstraFunc.addStatement('');
      
      const dijkstraLoop = new PythonLoop();
      dijkstraLoop.setWhileLoop('pq');
      dijkstraLoop.addStatement('current_distance, current_vertex = heapq.heappop(pq)');
      
      const visitedCheck = new PythonConditional();
      visitedCheck.addCondition('current_vertex in visited', ['continue']);
      dijkstraLoop.addStatement(visitedCheck);
      
      dijkstraLoop.addStatement('visited.add(current_vertex)');
      dijkstraLoop.addStatement('');
      
      const neighborLoop = new PythonLoop();
      neighborLoop.setForLoop('neighbor, weight', 'graph[current_vertex]');
      neighborLoop.addStatement('distance = current_distance + weight');
      
      const relaxationCheck = new PythonConditional();
      relaxationCheck.addCondition('distance < distances[neighbor]', [
        'distances[neighbor] = distance',
        'heapq.heappush(pq, (distance, neighbor))'
      ]);
      
      neighborLoop.addStatement(relaxationCheck);
      dijkstraLoop.addStatement(neighborLoop);
      
      dijkstraFunc.addStatement(dijkstraLoop);
      dijkstraFunc.addStatement('return dict(distances)');
      
      program.addFunction(dijkstraFunc);
      
      solutionFunc.addStatement('distances = dijkstra(graph, 1)');
      solutionFunc.addStatement('return distances[n] if distances[n] != float("inf") else -1');
    }
    
    program.addFunction(solutionFunc);
    program.addMainStatement('print(solve())');
  }

  generateDataStructureSolution(program, problemDescription) {
    // Generate advanced data structure solution
    
    // Add Segment Tree implementation
    const segTreeClass = new PythonClass('SegmentTree');
    segTreeClass.setDocstring('Segment Tree for range queries and updates');
    
    const initMethod = new PythonFunction('__init__', ['self', 'arr']);
    initMethod.addStatement('self.n = len(arr)');
    initMethod.addStatement('self.tree = [0] * (4 * self.n)');
    initMethod.addStatement('self.lazy = [0] * (4 * self.n)');
    initMethod.addStatement('self.build(arr, 0, 0, self.n - 1)');
    
    segTreeClass.addMethod(initMethod);
    
    const buildMethod = new PythonFunction('build', ['self', 'arr', 'node', 'start', 'end']);
    
    const buildBaseCase = new PythonConditional();
    buildBaseCase.addCondition('start == end', [
      'self.tree[node] = arr[start]'
    ]);
    buildBaseCase.addElse([
      'mid = (start + end) // 2',
      'self.build(arr, 2 * node + 1, start, mid)',
      'self.build(arr, 2 * node + 2, mid + 1, end)',
      'self.tree[node] = self.tree[2 * node + 1] + self.tree[2 * node + 2]'
    ]);
    
    buildMethod.addStatement(buildBaseCase);
    segTreeClass.addMethod(buildMethod);
    
    const queryMethod = new PythonFunction('query', ['self', 'node', 'start', 'end', 'l', 'r'], 'int');
    queryMethod.setDocstring('Range sum query');
    
    const queryOutOfRange = new PythonConditional();
    queryOutOfRange.addCondition('r < start or end < l', ['return 0']);
    queryMethod.addStatement(queryOutOfRange);
    
    const queryFullRange = new PythonConditional();
    queryFullRange.addCondition('l <= start and end <= r', ['return self.tree[node]']);
    queryMethod.addStatement(queryFullRange);
    
    queryMethod.addStatement('mid = (start + end) // 2');
    queryMethod.addStatement('left_sum = self.query(2 * node + 1, start, mid, l, r)');
    queryMethod.addStatement('right_sum = self.query(2 * node + 2, mid + 1, end, l, r)');
    queryMethod.addStatement('return left_sum + right_sum');
    
    segTreeClass.addMethod(queryMethod);
    
    // Add update method for point updates
    const updateMethod = new PythonFunction('update', ['self', 'node', 'start', 'end', 'idx', 'val']);
    updateMethod.setDocstring('Point update - set arr[idx] = val');
    
    const updateBaseCase = new PythonConditional();
    updateBaseCase.addCondition('start == end', [
      'self.tree[node] = val'
    ]);
    updateBaseCase.addElse([
      'mid = (start + end) // 2',
      'if idx <= mid:',
      '    self.update(2 * node + 1, start, mid, idx, val)',
      'else:',
      '    self.update(2 * node + 2, mid + 1, end, idx, val)',
      'self.tree[node] = self.tree[2 * node + 1] + self.tree[2 * node + 2]'
    ]);
    
    updateMethod.addStatement(updateBaseCase);
    segTreeClass.addMethod(updateMethod);
    
    program.addClass(segTreeClass);
    
    // Main solution using segment tree  
    const solutionFunc = new PythonFunction('solve', []);
    solutionFunc.setDocstring('Segment tree solution for range sum queries and point updates');
    solutionFunc.addStatement('n, q = map(int, input().split())');
    solutionFunc.addStatement('arr = list(map(int, input().split()))');
    solutionFunc.addStatement('seg_tree = SegmentTree(arr)');
    solutionFunc.addStatement('');
    
    const queryLoop = new PythonLoop();
    queryLoop.setForLoop('_', 'range(q)');
    queryLoop.addStatement('query = list(map(int, input().split()))');
    queryLoop.addStatement('');
    
    const queryTypeCheck = new PythonConditional();
    queryTypeCheck.addCondition('query[0] == 1', [
      '# Point update: set arr[idx] = val',
      'idx, val = query[1] - 1, query[2]  # Convert to 0-indexed',
      'seg_tree.update(0, 0, n - 1, idx, val)'
    ]);
    queryTypeCheck.addCondition('query[0] == 2', [
      '# Range sum query',
      'l, r = query[1] - 1, query[2] - 1  # Convert to 0-indexed',
      'result = seg_tree.query(0, 0, n - 1, l, r)',
      'print(result)'
    ]);
    
    queryLoop.addStatement(queryTypeCheck);
    solutionFunc.addStatement(queryLoop);
    
    program.addFunction(solutionFunc);
    program.addMainStatement('solve()');
  }

  generateGreedySolution(program, problemDescription) {
    const solutionFunc = new PythonFunction('solve', [], 'int');
    solutionFunc.setDocstring('Greedy Algorithm Solution');
    
    solutionFunc.addStatement('n = int(input())');
    solutionFunc.addStatement('intervals = []');
    
    const inputLoop = new PythonLoop();
    inputLoop.setForLoop('_', 'range(n)');
    inputLoop.addStatement('start, end = map(int, input().split())');
    inputLoop.addStatement('intervals.append((start, end))');
    
    solutionFunc.addStatement(inputLoop);
    solutionFunc.addStatement('');
    solutionFunc.addStatement('# Sort by end time (greedy choice)');
    solutionFunc.addStatement('intervals.sort(key=lambda x: x[1])');
    solutionFunc.addStatement('');
    solutionFunc.addStatement('count = 0');
    solutionFunc.addStatement('last_end = -1');
    solutionFunc.addStatement('');
    
    const greedyLoop = new PythonLoop();
    greedyLoop.setForLoop('start, end', 'intervals');
    
    const greedyCondition = new PythonConditional();
    greedyCondition.addCondition('start >= last_end', [
      'count += 1',
      'last_end = end'
    ]);
    
    greedyLoop.addStatement(greedyCondition);
    solutionFunc.addStatement(greedyLoop);
    solutionFunc.addStatement('return count');
    
    program.addFunction(solutionFunc);
    program.addMainStatement('print(solve())');
  }

  generateDivideConquerSolution(program, problemDescription) {
    const solutionFunc = new PythonFunction('solve', [], 'int');
    solutionFunc.setDocstring('Divide and Conquer Solution');
    
    const mergeSort = new PythonFunction('merge_sort', ['arr', 'left', 'right'], 'int');
    mergeSort.setDocstring('Merge sort with inversion count');
    
    const baseCaseCheck = new PythonConditional();
    baseCaseCheck.addCondition('left >= right', ['return 0']);
    mergeSort.addStatement(baseCaseCheck);
    
    mergeSort.addStatement('mid = (left + right) // 2');
    mergeSort.addStatement('inv_count = 0');
    mergeSort.addStatement('inv_count += merge_sort(arr, left, mid)');
    mergeSort.addStatement('inv_count += merge_sort(arr, mid + 1, right)');
    mergeSort.addStatement('inv_count += merge(arr, left, mid, right)');
    mergeSort.addStatement('return inv_count');
    
    program.addFunction(mergeSort);
    
    const mergeFunc = new PythonFunction('merge', ['arr', 'left', 'mid', 'right'], 'int');
    mergeFunc.addStatement('temp = []');
    mergeFunc.addStatement('i, j = left, mid + 1');
    mergeFunc.addStatement('inv_count = 0');
    
    const mergeLoop = new PythonLoop();
    mergeLoop.setWhileLoop('i <= mid and j <= right');
    
    const mergeCondition = new PythonConditional();
    mergeCondition.addCondition('arr[i] <= arr[j]', [
      'temp.append(arr[i])',
      'i += 1'
    ]);
    mergeCondition.addElse([
      'temp.append(arr[j])',
      'inv_count += (mid - i + 1)',
      'j += 1'
    ]);
    
    mergeLoop.addStatement(mergeCondition);
    mergeFunc.addStatement(mergeLoop);
    
    mergeFunc.addStatement('temp.extend(arr[i:mid+1])');
    mergeFunc.addStatement('temp.extend(arr[j:right+1])');
    mergeFunc.addStatement('arr[left:right+1] = temp');
    mergeFunc.addStatement('return inv_count');
    
    program.addFunction(mergeFunc);
    
    solutionFunc.addStatement('n = int(input())');
    solutionFunc.addStatement('arr = list(map(int, input().split()))');
    solutionFunc.addStatement('return merge_sort(arr, 0, n - 1)');
    
    program.addFunction(solutionFunc);
    program.addMainStatement('print(solve())');
  }

  generateStringSolution(program, problemDescription) {
    const solutionFunc = new PythonFunction('solve', [], 'int');
    solutionFunc.setDocstring('String Algorithm Solution');
    
    // KMP algorithm implementation
    const kmpFunc = new PythonFunction('kmp_search', ['text', 'pattern'], 'list');
    kmpFunc.setDocstring('KMP pattern matching algorithm');
    
    kmpFunc.addStatement('def compute_lps(pattern):');
    kmpFunc.addStatement('    lps = [0] * len(pattern)');
    kmpFunc.addStatement('    length = 0');
    kmpFunc.addStatement('    i = 1');
    kmpFunc.addStatement('    ');
    kmpFunc.addStatement('    while i < len(pattern):');
    kmpFunc.addStatement('        if pattern[i] == pattern[length]:');
    kmpFunc.addStatement('            length += 1');
    kmpFunc.addStatement('            lps[i] = length');
    kmpFunc.addStatement('            i += 1');
    kmpFunc.addStatement('        else:');
    kmpFunc.addStatement('            if length != 0:');
    kmpFunc.addStatement('                length = lps[length - 1]');
    kmpFunc.addStatement('            else:');
    kmpFunc.addStatement('                lps[i] = 0');
    kmpFunc.addStatement('                i += 1');
    kmpFunc.addStatement('    return lps');
    
    kmpFunc.addStatement('');
    kmpFunc.addStatement('lps = compute_lps(pattern)');
    kmpFunc.addStatement('matches = []');
    kmpFunc.addStatement('i = j = 0');
    kmpFunc.addStatement('');
    
    const kmpLoop = new PythonLoop();
    kmpLoop.setWhileLoop('i < len(text)');
    
    const matchCondition = new PythonConditional();
    matchCondition.addCondition('pattern[j] == text[i]', [
      'i += 1',
      'j += 1'
    ]);
    
    const fullMatchCondition = new PythonConditional();
    fullMatchCondition.addCondition('j == len(pattern)', [
      'matches.append(i - j)',
      'j = lps[j - 1]'
    ]);
    matchCondition.addElse([
      'if j != 0:',
      '    j = lps[j - 1]',
      'else:',
      '    i += 1'
    ]);
    
    kmpLoop.addStatement(matchCondition);
    kmpLoop.addStatement(fullMatchCondition);
    
    kmpFunc.addStatement(kmpLoop);
    kmpFunc.addStatement('return matches');
    
    program.addFunction(kmpFunc);
    
    solutionFunc.addStatement('text = input().strip()');
    solutionFunc.addStatement('pattern = input().strip()');
    solutionFunc.addStatement('matches = kmp_search(text, pattern)');
    solutionFunc.addStatement('return len(matches)');
    
    program.addFunction(solutionFunc);
    program.addMainStatement('print(solve())');
  }

  generateMathSolution(program, problemDescription) {
    const solutionFunc = new PythonFunction('solve', [], 'int');
    solutionFunc.setDocstring('Mathematical Algorithm Solution');
    
    // Add number theory functions
    const gcdFunc = new PythonFunction('gcd', ['a', 'b'], 'int');
    gcdFunc.setDocstring('Greatest Common Divisor using Euclidean algorithm');
    
    const gcdLoop = new PythonLoop();
    gcdLoop.setWhileLoop('b');
    gcdLoop.addStatement('a, b = b, a % b');
    gcdFunc.addStatement(gcdLoop);
    gcdFunc.addStatement('return a');
    
    program.addFunction(gcdFunc);
    
    const powerFunc = new PythonFunction('power', ['base', 'exp', 'mod'], 'int');
    powerFunc.setDocstring('Fast modular exponentiation');
    
    powerFunc.addStatement('result = 1');
    powerFunc.addStatement('base = base % mod');
    
    const powerLoop = new PythonLoop();
    powerLoop.setWhileLoop('exp > 0');
    
    const oddExpCondition = new PythonConditional();
    oddExpCondition.addCondition('exp % 2 == 1', [
      'result = (result * base) % mod'
    ]);
    
    powerLoop.addStatement(oddExpCondition);
    powerLoop.addStatement('exp = exp >> 1');
    powerLoop.addStatement('base = (base * base) % mod');
    
    powerFunc.addStatement(powerLoop);
    powerFunc.addStatement('return result');
    
    program.addFunction(powerFunc);
    
    solutionFunc.addStatement('n = int(input())');
    solutionFunc.addStatement('MOD = 10**9 + 7');
    solutionFunc.addStatement('result = power(2, n, MOD)');
    solutionFunc.addStatement('return result');
    
    program.addFunction(solutionFunc);
    program.addMainStatement('print(solve())');
  }

  generateGenericSolution(program, problemDescription) {
    const solutionFunc = new PythonFunction('solve', [], 'int');
    solutionFunc.setDocstring('Generic competitive programming solution');
    
    solutionFunc.addStatement('# Read input');
    solutionFunc.addStatement('n = int(input())');
    solutionFunc.addStatement('arr = list(map(int, input().split()))');
    solutionFunc.addStatement('');
    solutionFunc.addStatement('# Process data');
    solutionFunc.addStatement('result = 0');
    
    const processLoop = new PythonLoop();
    processLoop.setForLoop('i', 'range(n)');
    processLoop.addStatement('# Add processing logic here');
    processLoop.addStatement('result += arr[i]');
    
    solutionFunc.addStatement(processLoop);
    solutionFunc.addStatement('return result');
    
    program.addFunction(solutionFunc);
    program.addMainStatement('print(solve())');
  }
}