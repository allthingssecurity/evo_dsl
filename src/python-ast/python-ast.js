// Python AST generation without external dependencies

export class PythonFunction {
  constructor(name, params = [], returnType = null) {
    this.name = name;
    this.params = params.map(p => typeof p === 'string' ? { name: p, type: null, default: null } : p);
    this.returnType = returnType;
    this.body = [];
    this.decorators = [];
    this.docstring = null;
    this.isAsync = false;
  }

  addParameter(name, type = null, defaultValue = null) {
    this.params.push({ name, type, default: defaultValue });
    return this;
  }

  addStatement(statement) {
    this.body.push(statement);
    return this;
  }

  setDocstring(docstring) {
    this.docstring = docstring;
    return this;
  }

  addDecorator(decorator) {
    this.decorators.push(decorator);
    return this;
  }

  toPython() {
    let code = '';
    
    // Add decorators
    for (const decorator of this.decorators) {
      code += `@${decorator}\n`;
    }
    
    // Function signature
    const asyncKeyword = this.isAsync ? 'async ' : '';
    const params = this.params.map(p => {
      let param = p.name;
      if (p.type) param += `: ${p.type}`;
      if (p.default !== null) param += ` = ${p.default}`;
      return param;
    }).join(', ');
    
    const returnAnnotation = this.returnType ? ` -> ${this.returnType}` : '';
    code += `${asyncKeyword}def ${this.name}(${params})${returnAnnotation}:\n`;
    
    // Docstring
    if (this.docstring) {
      code += `    """${this.docstring}"""\n`;
    }
    
    // Body
    if (this.body.length === 0) {
      code += '    pass\n';
    } else {
      for (const stmt of this.body) {
        const stmtCode = typeof stmt === 'string' ? stmt : stmt.toPython();
        code += this.indentCode(stmtCode, 1);
      }
    }
    
    return code;
  }

  indentCode(code, level) {
    const indent = '    '.repeat(level);
    return code.split('\n').map(line => line.trim() ? indent + line : line).join('\n') + '\n';
  }
}

export class PythonClass {
  constructor(name, bases = [], metaclass = null) {
    this.name = name;
    this.bases = bases;
    this.metaclass = metaclass;
    this.methods = [];
    this.attributes = [];
    this.decorators = [];
    this.docstring = null;
  }

  setDocstring(docstring) {
    this.docstring = docstring;
    return this;
  }

  addMethod(method) {
    this.methods.push(method);
    return this;
  }

  addAttribute(name, value = null, type = null) {
    this.attributes.push({ name, value, type });
    return this;
  }

  toPython() {
    let code = '';
    
    // Decorators
    for (const decorator of this.decorators) {
      code += `@${decorator}\n`;
    }
    
    // Class definition
    let inheritance = '';
    if (this.bases.length > 0 || this.metaclass) {
      const bases = this.bases.join(', ');
      const meta = this.metaclass ? `metaclass=${this.metaclass}` : '';
      const parts = [bases, meta].filter(Boolean);
      inheritance = `(${parts.join(', ')})`;
    }
    
    code += `class ${this.name}${inheritance}:\n`;
    
    // Docstring
    if (this.docstring) {
      code += `    """${this.docstring}"""\n`;
    }
    
    // Class attributes
    for (const attr of this.attributes) {
      const typeAnnotation = attr.type ? `: ${attr.type}` : '';
      const value = attr.value !== null ? ` = ${attr.value}` : '';
      code += `    ${attr.name}${typeAnnotation}${value}\n`;
    }
    
    // Methods
    if (this.methods.length === 0) {
      code += '    pass\n';
    } else {
      for (const method of this.methods) {
        const methodCode = method.toPython();
        code += this.indentCode(methodCode, 1);
      }
    }
    
    return code;
  }

  indentCode(code, level) {
    const indent = '    '.repeat(level);
    return code.split('\n').map(line => line.trim() ? indent + line : line).join('\n') + '\n';
  }
}

export class PythonLoop {
  constructor(type = 'for') {
    this.type = type; // 'for', 'while'
    this.variable = null;
    this.iterable = null;
    this.condition = null;
    this.body = [];
    this.elseBody = [];
  }

  setForLoop(variable, iterable) {
    this.type = 'for';
    this.variable = variable;
    this.iterable = iterable;
    return this;
  }

  setWhileLoop(condition) {
    this.type = 'while';
    this.condition = condition;
    return this;
  }

  addStatement(statement) {
    this.body.push(statement);
    return this;
  }

  addElseStatement(statement) {
    this.elseBody.push(statement);
    return this;
  }

  toPython() {
    let code = '';
    
    if (this.type === 'for') {
      code += `for ${this.variable} in ${this.iterable}:\n`;
    } else {
      code += `while ${this.condition}:\n`;
    }
    
    // Body
    if (this.body.length === 0) {
      code += '    pass\n';
    } else {
      for (const stmt of this.body) {
        const stmtCode = typeof stmt === 'string' ? stmt : stmt.toPython();
        code += this.indentCode(stmtCode, 1);
      }
    }
    
    // Else clause
    if (this.elseBody.length > 0) {
      code += 'else:\n';
      for (const stmt of this.elseBody) {
        const stmtCode = typeof stmt === 'string' ? stmt : stmt.toPython();
        code += this.indentCode(stmtCode, 1);
      }
    }
    
    return code;
  }

  indentCode(code, level) {
    const indent = '    '.repeat(level);
    return code.split('\n').map(line => line.trim() ? indent + line : line).join('\n') + '\n';
  }
}

export class PythonConditional {
  constructor() {
    this.conditions = []; // {condition, body}
    this.elseBody = [];
  }

  addCondition(condition, body = []) {
    this.conditions.push({ condition, body });
    return this;
  }

  addElse(body = []) {
    this.elseBody = body;
    return this;
  }

  toPython() {
    let code = '';
    
    for (let i = 0; i < this.conditions.length; i++) {
      const { condition, body } = this.conditions[i];
      const keyword = i === 0 ? 'if' : 'elif';
      code += `${keyword} ${condition}:\n`;
      
      if (body.length === 0) {
        code += '    pass\n';
      } else {
        for (const stmt of body) {
          const stmtCode = typeof stmt === 'string' ? stmt : stmt.toPython();
          code += this.indentCode(stmtCode, 1);
        }
      }
    }
    
    if (this.elseBody.length > 0) {
      code += 'else:\n';
      for (const stmt of this.elseBody) {
        const stmtCode = typeof stmt === 'string' ? stmt : stmt.toPython();
        code += this.indentCode(stmtCode, 1);
      }
    }
    
    return code;
  }

  indentCode(code, level) {
    const indent = '    '.repeat(level);
    return code.split('\n').map(line => line.trim() ? indent + line : line).join('\n') + '\n';
  }
}

export class PythonProgram {
  constructor() {
    this.imports = [];
    this.functions = [];
    this.classes = [];
    this.globalStatements = [];
    this.mainBlock = [];
  }

  addImport(module, alias = null, fromItems = null) {
    if (fromItems) {
      // from module import items
      this.imports.push({
        type: 'from',
        module,
        items: fromItems,
        alias
      });
    } else {
      // import module [as alias]
      this.imports.push({
        type: 'import',
        module,
        alias
      });
    }
    return this;
  }

  addFunction(func) {
    this.functions.push(func);
    return this;
  }

  addClass(cls) {
    this.classes.push(cls);
    return this;
  }

  addGlobalStatement(statement) {
    this.globalStatements.push(statement);
    return this;
  }

  addMainStatement(statement) {
    this.mainBlock.push(statement);
    return this;
  }

  toPython() {
    let code = '';
    
    // Imports
    for (const imp of this.imports) {
      if (imp.type === 'from') {
        const items = Array.isArray(imp.items) ? imp.items.join(', ') : imp.items;
        code += `from ${imp.module} import ${items}\n`;
      } else {
        const alias = imp.alias ? ` as ${imp.alias}` : '';
        code += `import ${imp.module}${alias}\n`;
      }
    }
    
    if (this.imports.length > 0) code += '\n';
    
    // Global statements
    for (const stmt of this.globalStatements) {
      const stmtCode = typeof stmt === 'string' ? stmt : stmt.toPython();
      code += stmtCode + '\n';
    }
    
    if (this.globalStatements.length > 0) code += '\n';
    
    // Classes
    for (const cls of this.classes) {
      code += cls.toPython() + '\n';
    }
    
    // Functions
    for (const func of this.functions) {
      code += func.toPython() + '\n';
    }
    
    // Main block
    if (this.mainBlock.length > 0) {
      code += 'if __name__ == "__main__":\n';
      for (const stmt of this.mainBlock) {
        const stmtCode = typeof stmt === 'string' ? stmt : stmt.toPython();
        code += this.indentCode(stmtCode, 1);
      }
    }
    
    return code;
  }

  indentCode(code, level) {
    const indent = '    '.repeat(level);
    return code.split('\n').map(line => line.trim() ? indent + line : line).join('\n') + '\n';
  }

  clone() {
    const cloned = new PythonProgram();
    cloned.imports = [...this.imports];
    cloned.functions = this.functions.map(f => Object.assign(Object.create(Object.getPrototypeOf(f)), f));
    cloned.classes = this.classes.map(c => Object.assign(Object.create(Object.getPrototypeOf(c)), c));
    cloned.globalStatements = [...this.globalStatements];
    cloned.mainBlock = [...this.mainBlock];
    return cloned;
  }
}