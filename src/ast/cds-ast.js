import { v4 as uuidv4 } from 'uuid';

export class CDSEntity {
  constructor(name, namespace = 'my') {
    this.name = name;
    this.namespace = namespace;
    this.properties = new Map();
    this.associations = new Map();
    this.annotations = new Map();
  }

  addProperty(name, type, options = {}) {
    this.properties.set(name, {
      name,
      type,
      nullable: options.nullable !== false,
      key: options.key || false,
      ...options
    });
    return this;
  }

  addAssociation(name, targetEntity, cardinality = 'one') {
    this.associations.set(name, {
      name,
      target: targetEntity,
      cardinality,
      type: 'Association'
    });
    return this;
  }

  addComposition(name, targetEntity, cardinality = 'many') {
    this.associations.set(name, {
      name,
      target: targetEntity,
      cardinality,
      type: 'Composition'
    });
    return this;
  }

  addAnnotation(key, value) {
    this.annotations.set(key, value);
    return this;
  }

  toCDS() {
    let cds = '';
    
    // Add annotations
    for (const [key, value] of this.annotations) {
      cds += `@${key}`;
      if (value !== true) {
        cds += typeof value === 'string' ? `('${value}')` : `(${value})`;
      }
      cds += '\n';
    }

    cds += `entity ${this.name} {\n`;

    // Add properties
    for (const [, prop] of this.properties) {
      cds += `  ${prop.name}`;
      if (prop.key) cds += ' key';
      cds += ` : ${prop.type}`;
      if (!prop.nullable) cds += ' not null';
      cds += ';\n';
    }

    // Add associations
    for (const [, assoc] of this.associations) {
      cds += `  ${assoc.name} : ${assoc.type}`;
      if (assoc.cardinality === 'many') cds += ' to many';
      else cds += ' to';
      cds += ` ${assoc.target};\n`;
    }

    cds += '}\n';
    return cds;
  }

  clone() {
    const cloned = new CDSEntity(this.name, this.namespace);
    cloned.properties = new Map(this.properties);
    cloned.associations = new Map(this.associations);
    cloned.annotations = new Map(this.annotations);
    return cloned;
  }
}

export class CDSService {
  constructor(name) {
    this.name = name;
    this.entities = new Map();
    this.functions = new Map();
    this.annotations = new Map();
  }

  exposeEntity(entityName, projectionName = null, options = {}) {
    this.entities.set(projectionName || entityName, {
      originalName: entityName,
      projectionName: projectionName || entityName,
      readonly: options.readonly || false,
      ...options
    });
    return this;
  }

  addFunction(name, returnType, parameters = []) {
    this.functions.set(name, {
      name,
      returnType,
      parameters
    });
    return this;
  }

  addAnnotation(key, value) {
    this.annotations.set(key, value);
    return this;
  }

  toCDS() {
    let cds = '';
    
    // Add annotations
    for (const [key, value] of this.annotations) {
      cds += `@${key}`;
      if (value !== true) {
        cds += typeof value === 'string' ? `('${value}')` : `(${value})`;
      }
      cds += '\n';
    }

    cds += `service ${this.name} {\n`;

    // Add entity projections
    for (const [, entity] of this.entities) {
      cds += '  ';
      if (entity.readonly) cds += '@readonly ';
      cds += `entity ${entity.projectionName} as projection on ${entity.originalName}`;
      cds += ';\n';
    }

    // Add functions
    for (const [, func] of this.functions) {
      cds += `  function ${func.name}(`;
      cds += func.parameters.map(p => `${p.name} : ${p.type}`).join(', ');
      cds += `) returns ${func.returnType};\n`;
    }

    cds += '}\n';
    return cds;
  }

  clone() {
    const cloned = new CDSService(this.name);
    cloned.entities = new Map(this.entities);
    cloned.functions = new Map(this.functions);
    cloned.annotations = new Map(this.annotations);
    return cloned;
  }
}

export class CDSModel {
  constructor(namespace = 'my') {
    this.namespace = namespace;
    this.entities = new Map();
    this.services = new Map();
    this.using = new Set();
  }

  addUsing(module) {
    this.using.add(module);
    return this;
  }

  addEntity(entity) {
    this.entities.set(entity.name, entity);
    return this;
  }

  addService(service) {
    this.services.set(service.name, service);
    return this;
  }

  getEntity(name) {
    return this.entities.get(name);
  }

  getService(name) {
    return this.services.get(name);
  }

  toCDS() {
    let cds = '';

    // Add using statements
    for (const module of this.using) {
      cds += `using ${module};\n`;
    }
    if (this.using.size > 0) cds += '\n';

    // Add namespace
    cds += `namespace ${this.namespace};\n\n`;

    // Add entities
    for (const [, entity] of this.entities) {
      cds += entity.toCDS() + '\n';
    }

    // Add services
    for (const [, service] of this.services) {
      cds += service.toCDS() + '\n';
    }

    return cds;
  }

  clone() {
    const cloned = new CDSModel(this.namespace);
    cloned.using = new Set(this.using);
    for (const [name, entity] of this.entities) {
      cloned.entities.set(name, entity.clone());
    }
    for (const [name, service] of this.services) {
      cloned.services.set(name, service.clone());
    }
    return cloned;
  }

  validate() {
    const errors = [];
    
    // Check for entity reference consistency
    for (const [, entity] of this.entities) {
      for (const [, assoc] of entity.associations) {
        if (!this.entities.has(assoc.target)) {
          errors.push(`Entity ${entity.name} references unknown entity ${assoc.target}`);
        }
      }
    }

    // Check service projections
    for (const [, service] of this.services) {
      for (const [, projection] of service.entities) {
        if (!this.entities.has(projection.originalName)) {
          errors.push(`Service ${service.name} projects unknown entity ${projection.originalName}`);
        }
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}