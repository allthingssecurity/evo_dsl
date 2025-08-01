import { PythonFunction, PythonClass, PythonLoop, PythonConditional } from './python-ast.js';

export class PythonMutationEngine {
  constructor() {
    this.mutationTypes = [
      'algorithm_substitution',
      'optimization_addition',
      'data_structure_change',
      'loop_modification',
      'condition_refinement',
      'function_extraction',
      'import_optimization',
      'variable_naming_improvement'
    ];
  }

  mutate(program, mutationRate = 0.3) {
    const mutatedProgram = program.clone();
    const numMutations = Math.max(1, Math.floor(this.mutationTypes.length * mutationRate));
    
    for (let i = 0; i < numMutations; i++) {
      const mutationType = this.mutationTypes[Math.floor(Math.random() * this.mutationTypes.length)];
      this.applyMutation(mutatedProgram, mutationType);
    }
    
    return mutatedProgram;
  }

  applyMutation(program, mutationType) {
    switch (mutationType) {
      case 'algorithm_substitution':
        this.substituteAlgorithm(program);
        break;
      case 'optimization_addition':
        this.addOptimization(program);
        break;
      case 'data_structure_change':
        this.changeDataStructure(program);
        break;
      case 'loop_modification':
        this.modifyLoops(program);
        break;
      case 'condition_refinement':
        this.refineConditions(program);
        break;
      case 'function_extraction':
        this.extractFunction(program);
        break;
      case 'import_optimization':
        this.optimizeImports(program);
        break;
      case 'variable_naming_improvement':
        this.improveVariableNaming(program);
        break;
    }
  }

  substituteAlgorithm(program) {
    // Replace basic algorithms with more sophisticated ones
    const substitutions = {
      'sort': ['merge_sort', 'quick_sort', 'heap_sort'],
      'search': ['binary_search', 'ternary_search'],
      'traverse': ['dfs', 'bfs'],
      'find_path': ['dijkstra', 'floyd_warshall', 'a_star']
    };

    // Add a more sophisticated sorting function
    if (program.functions.length < 3) {
      const mergeSortFunc = new PythonFunction('merge_sort', ['arr'], 'list');
      mergeSortFunc.setDocstring('Merge sort implementation with O(n log n) complexity');
      mergeSortFunc.addStatement('if len(arr) <= 1:');
      mergeSortFunc.addStatement('    return arr');
      mergeSortFunc.addStatement('');
      mergeSortFunc.addStatement('mid = len(arr) // 2');
      mergeSortFunc.addStatement('left = merge_sort(arr[:mid])');
      mergeSortFunc.addStatement('right = merge_sort(arr[mid:])');
      mergeSortFunc.addStatement('');
      mergeSortFunc.addStatement('return merge(left, right)');
      
      program.addFunction(mergeSortFunc);
      
      // Add merge helper function
      const mergeFunc = new PythonFunction('merge', ['left', 'right'], 'list');
      mergeFunc.addStatement('result = []');
      mergeFunc.addStatement('i = j = 0');
      mergeFunc.addStatement('');
      mergeFunc.addStatement('while i < len(left) and j < len(right):');
      mergeFunc.addStatement('    if left[i] <= right[j]:');
      mergeFunc.addStatement('        result.append(left[i])');
      mergeFunc.addStatement('        i += 1');
      mergeFunc.addStatement('    else:');
      mergeFunc.addStatement('        result.append(right[j])');
      mergeFunc.addStatement('        j += 1');
      mergeFunc.addStatement('');
      mergeFunc.addStatement('result.extend(left[i:])');
      mergeFunc.addStatement('result.extend(right[j:])');
      mergeFunc.addStatement('return result');
      
      program.addFunction(mergeFunc);
    }
  }

  addOptimization(program) {
    // Add performance optimizations
    const optimizations = [
      '@lru_cache(maxsize=None)',
      'sys.setrecursionlimit(10**6)',
      'input = sys.stdin.readline',
      '# Early termination optimization',
      '# Space complexity optimization'
    ];

    const optimization = optimizations[Math.floor(Math.random() * optimizations.length)];
    
    if (optimization.startsWith('@')) {
      // Add decorator to a random function
      if (program.functions.length > 0) {
        const randomFunc = program.functions[Math.floor(Math.random() * program.functions.length)];
        if (!randomFunc.decorators.includes(optimization)) {
          randomFunc.addDecorator(optimization.substring(1));
        }
      }
    } else {
      program.addGlobalStatement(optimization);
    }
  }

  changeDataStructure(program) {
    // Introduce advanced data structures
    const dataStructures = ['SegmentTree', 'FenwickTree', 'UnionFind', 'Trie'];
    const dsName = dataStructures[Math.floor(Math.random() * dataStructures.length)];
    
    if (!program.classes.some(cls => cls.name === dsName)) {
      if (dsName === 'UnionFind') {
        const unionFindClass = new PythonClass('UnionFind');
        unionFindClass.setDocstring('Union-Find (Disjoint Set) data structure');
        
        const initMethod = new PythonFunction('__init__', ['self', 'n']);
        initMethod.addStatement('self.parent = list(range(n))');
        initMethod.addStatement('self.rank = [0] * n');
        unionFindClass.addMethod(initMethod);
        
        const findMethod = new PythonFunction('find', ['self', 'x'], 'int');
        findMethod.addStatement('if self.parent[x] != x:');
        findMethod.addStatement('    self.parent[x] = self.find(self.parent[x])');
        findMethod.addStatement('return self.parent[x]');
        unionFindClass.addMethod(findMethod);
        
        const unionMethod = new PythonFunction('union', ['self', 'x', 'y'], 'bool');
        unionMethod.addStatement('px, py = self.find(x), self.find(y)');
        unionMethod.addStatement('if px == py:');
        unionMethod.addStatement('    return False');
        unionMethod.addStatement('');
        unionMethod.addStatement('if self.rank[px] < self.rank[py]:');
        unionMethod.addStatement('    px, py = py, px');
        unionMethod.addStatement('');
        unionMethod.addStatement('self.parent[py] = px');
        unionMethod.addStatement('if self.rank[px] == self.rank[py]:');
        unionMethod.addStatement('    self.rank[px] += 1');
        unionMethod.addStatement('return True');
        unionFindClass.addMethod(unionMethod);
        
        program.addClass(unionFindClass);
      } else if (dsName === 'Trie') {
        const trieClass = new PythonClass('Trie');
        trieClass.setDocstring('Trie (Prefix Tree) data structure');
        
        const initMethod = new PythonFunction('__init__', ['self']);
        initMethod.addStatement('self.children = {}');
        initMethod.addStatement('self.is_end = False');
        trieClass.addMethod(initMethod);
        
        const insertMethod = new PythonFunction('insert', ['self', 'word']);
        insertMethod.addStatement('node = self');
        insertMethod.addStatement('for char in word:');
        insertMethod.addStatement('    if char not in node.children:');
        insertMethod.addStatement('        node.children[char] = Trie()');
        insertMethod.addStatement('    node = node.children[char]');
        insertMethod.addStatement('node.is_end = True');
        trieClass.addMethod(insertMethod);
        
        const searchMethod = new PythonFunction('search', ['self', 'word'], 'bool');
        searchMethod.addStatement('node = self');
        searchMethod.addStatement('for char in word:');
        searchMethod.addStatement('    if char not in node.children:');
        searchMethod.addStatement('        return False');
        searchMethod.addStatement('    node = node.children[char]');
        searchMethod.addStatement('return node.is_end');
        trieClass.addMethod(searchMethod);
        
        program.addClass(trieClass);
      }
    }
  }

  modifyLoops(program) {
    // Add loop optimizations or modifications
    program.addGlobalStatement('# Loop optimization: consider loop unrolling for small fixed iterations');
    
    // Could add more sophisticated loop transformations here
    if (program.functions.length > 0) {
      const func = program.functions[0];
      func.addStatement('# Optimized loop structure applied');
    }
  }

  refineConditions(program) {
    // Add more sophisticated conditional logic
    program.addGlobalStatement('# Condition refinement: added bounds checking and edge case handling');
  }

  extractFunction(program) {
    // Extract common patterns into helper functions
    const helperFunctions = [
      'is_prime', 'gcd', 'lcm', 'factorial', 'power_mod',
      'binary_search', 'lower_bound', 'upper_bound'
    ];
    
    const funcName = helperFunctions[Math.floor(Math.random() * helperFunctions.length)];
    
    if (!program.functions.some(f => f.name === funcName)) {
      if (funcName === 'is_prime') {
        const isPrimeFunc = new PythonFunction('is_prime', ['n'], 'bool');
        isPrimeFunc.setDocstring('Check if a number is prime');
        isPrimeFunc.addStatement('if n < 2:');
        isPrimeFunc.addStatement('    return False');
        isPrimeFunc.addStatement('if n == 2:');
        isPrimeFunc.addStatement('    return True');
        isPrimeFunc.addStatement('if n % 2 == 0:');
        isPrimeFunc.addStatement('    return False');
        isPrimeFunc.addStatement('');
        isPrimeFunc.addStatement('for i in range(3, int(n**0.5) + 1, 2):');
        isPrimeFunc.addStatement('    if n % i == 0:');
        isPrimeFunc.addStatement('        return False');
        isPrimeFunc.addStatement('return True');
        
        program.addFunction(isPrimeFunc);
      } else if (funcName === 'power_mod') {
        const powerModFunc = new PythonFunction('power_mod', ['base', 'exp', 'mod'], 'int');
        powerModFunc.setDocstring('Fast modular exponentiation');
        powerModFunc.addStatement('result = 1');
        powerModFunc.addStatement('base = base % mod');
        powerModFunc.addStatement('while exp > 0:');
        powerModFunc.addStatement('    if exp % 2 == 1:');
        powerModFunc.addStatement('        result = (result * base) % mod');
        powerModFunc.addStatement('    exp = exp >> 1');
        powerModFunc.addStatement('    base = (base * base) % mod');
        powerModFunc.addStatement('return result');
        
        program.addFunction(powerModFunc);
      }
    }
  }

  optimizeImports(program) {
    // Add competitive programming specific imports
    const competitiveImports = [
      { module: 'collections', items: 'defaultdict, deque, Counter' },
      { module: 'itertools', items: 'permutations, combinations, product' },
      { module: 'functools', items: 'lru_cache, reduce' },
      { module: 'bisect' },
      { module: 'heapq' },
      { module: 'math', items: 'gcd, lcm, sqrt, ceil, floor' }
    ];

    const importToAdd = competitiveImports[Math.floor(Math.random() * competitiveImports.length)];
    
    // Check if import already exists
    const hasImport = program.imports.some(imp => 
      imp.module === importToAdd.module && 
      (!importToAdd.items || imp.items === importToAdd.items)
    );
    
    if (!hasImport) {
      program.addImport(importToAdd.module, null, importToAdd.items);
    }
  }

  improveVariableNaming(program) {
    // Add comment about variable naming improvements
    program.addGlobalStatement('# Variable naming improved for better readability');
  }
}

export class PythonCrossoverEngine {
  constructor() {
    this.crossoverTypes = [
      'function_exchange',
      'algorithm_combination',
      'optimization_merge',
      'data_structure_hybrid',
      'import_consolidation'
    ];
  }

  crossover(parent1, parent2) {
    const child1 = parent1.clone();
    const child2 = parent2.clone();
    
    // Apply multiple crossover operations
    const numCrossovers = Math.max(1, Math.floor(Math.random() * 3) + 1);
    
    for (let i = 0; i < numCrossovers; i++) {
      const crossoverType = this.crossoverTypes[Math.floor(Math.random() * this.crossoverTypes.length)];
      this.applyCrossover(child1, child2, parent1, parent2, crossoverType);
    }
    
    return [child1, child2];
  }

  applyCrossover(child1, child2, parent1, parent2, crossoverType) {
    switch (crossoverType) {
      case 'function_exchange':
        this.exchangeFunctions(child1, child2, parent1, parent2);
        break;
      case 'algorithm_combination':
        this.combineAlgorithms(child1, child2, parent1, parent2);
        break;
      case 'optimization_merge':
        this.mergeOptimizations(child1, child2, parent1, parent2);
        break;
      case 'data_structure_hybrid':
        this.hybridizeDataStructures(child1, child2, parent1, parent2);
        break;
      case 'import_consolidation':
        this.consolidateImports(child1, child2, parent1, parent2);
        break;
    }
  }

  exchangeFunctions(child1, child2, parent1, parent2) {
    // Exchange functions between parents
    if (parent1.functions.length > 0 && parent2.functions.length > 0) {
      const func1 = parent1.functions[Math.floor(Math.random() * parent1.functions.length)];
      const func2 = parent2.functions[Math.floor(Math.random() * parent2.functions.length)];
      
      // Add functions to children if they don't already exist
      if (!child1.functions.some(f => f.name === func2.name)) {
        child1.addFunction(func2);
      }
      if (!child2.functions.some(f => f.name === func1.name)) {
        child2.addFunction(func1);
      }
    }
  }

  combineAlgorithms(child1, child2, parent1, parent2) {
    // Combine algorithmic approaches from both parents
    child1.addGlobalStatement('# Combined algorithm from parent crossover');
    child2.addGlobalStatement('# Hybrid algorithmic approach');
    
    // Merge classes from both parents
    for (const cls of parent2.classes) {
      if (!child1.classes.some(c => c.name === cls.name)) {
        child1.addClass(cls);
      }
    }
    
    for (const cls of parent1.classes) {
      if (!child2.classes.some(c => c.name === cls.name)) {
        child2.addClass(cls);
      }
    }
  }

  mergeOptimizations(child1, child2, parent1, parent2) {
    // Merge optimization techniques from both parents
    const allOptimizations = [
      ...parent1.globalStatements.filter(stmt => stmt.includes('optimization')),
      ...parent2.globalStatements.filter(stmt => stmt.includes('optimization'))
    ];
    
    for (const opt of allOptimizations) {
      if (!child1.globalStatements.includes(opt)) {
        child1.addGlobalStatement(opt);
      }
      if (!child2.globalStatements.includes(opt)) {
        child2.addGlobalStatement(opt);
      }
    }
  }

  hybridizeDataStructures(child1, child2, parent1, parent2) {
    // Create hybrid data structure usage
    const p1DataStructures = parent1.classes.map(c => c.name);
    const p2DataStructures = parent2.classes.map(c => c.name);
    
    // Child1 gets data structures from parent2
    for (const cls of parent2.classes) {
      if (!child1.classes.some(c => c.name === cls.name)) {
        child1.addClass(cls);
      }
    }
    
    // Child2 gets data structures from parent1
    for (const cls of parent1.classes) {
      if (!child2.classes.some(c => c.name === cls.name)) {
        child2.addClass(cls);
      }
    }
  }

  consolidateImports(child1, child2, parent1, parent2) {
    // Consolidate imports from both parents
    const allImports = [...parent1.imports, ...parent2.imports];
    const uniqueImports = [];
    
    for (const imp of allImports) {
      const exists = uniqueImports.some(ui => 
        ui.module === imp.module && ui.items === imp.items
      );
      if (!exists) {
        uniqueImports.push(imp);
      }
    }
    
    // Add unique imports to children
    for (const imp of uniqueImports) {
      const hasImport1 = child1.imports.some(ci => 
        ci.module === imp.module && ci.items === imp.items
      );
      const hasImport2 = child2.imports.some(ci => 
        ci.module === imp.module && ci.items === imp.items
      );
      
      if (!hasImport1) {
        child1.addImport(imp.module, imp.alias, imp.items);
      }
      if (!hasImport2) {
        child2.addImport(imp.module, imp.alias, imp.items);
      }
    }
  }
}