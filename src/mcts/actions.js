import { CDSEntity, CDSService } from '../ast/cds-ast.js';

export class Action {
  constructor(type, params = {}) {
    this.type = type;
    this.params = params;
  }

  apply(model) {
    throw new Error('Action.apply() must be implemented by subclass');
  }

  toString() {
    return `${this.type}(${JSON.stringify(this.params)})`;
  }
}

export class AddEntityAction extends Action {
  constructor(entityName, namespace = 'my') {
    super('ADD_ENTITY', { entityName, namespace });
  }

  apply(model) {
    const newModel = model.clone();
    const entity = new CDSEntity(this.params.entityName, this.params.namespace);
    entity.addProperty('ID', 'UUID', { key: true });
    newModel.addEntity(entity);
    return newModel;
  }
}

export class AddPropertyAction extends Action {
  constructor(entityName, propertyName, propertyType, options = {}) {
    super('ADD_PROPERTY', { entityName, propertyName, propertyType, options });
  }

  apply(model) {
    const newModel = model.clone();
    const entity = newModel.getEntity(this.params.entityName);
    if (entity) {
      entity.addProperty(this.params.propertyName, this.params.propertyType, this.params.options);
    }
    return newModel;
  }
}

export class AddAssociationAction extends Action {
  constructor(fromEntity, toEntity, associationName, cardinality = 'one') {
    super('ADD_ASSOCIATION', { fromEntity, toEntity, associationName, cardinality });
  }

  apply(model) {
    const newModel = model.clone();
    const entity = newModel.getEntity(this.params.fromEntity);
    if (entity && newModel.getEntity(this.params.toEntity)) {
      if (this.params.cardinality === 'many') {
        entity.addComposition(this.params.associationName, this.params.toEntity, 'many');
      } else {
        entity.addAssociation(this.params.associationName, this.params.toEntity, 'one');
      }
    }
    return newModel;
  }
}

export class AddServiceAction extends Action {
  constructor(serviceName) {
    super('ADD_SERVICE', { serviceName });
  }

  apply(model) {
    const newModel = model.clone();
    const service = new CDSService(this.params.serviceName);
    newModel.addService(service);
    return newModel;
  }
}

export class ExposeEntityAction extends Action {
  constructor(serviceName, entityName, options = {}) {
    super('EXPOSE_ENTITY', { serviceName, entityName, options });
  }

  apply(model) {
    const newModel = model.clone();
    const service = newModel.getService(this.params.serviceName);
    if (service && newModel.getEntity(this.params.entityName)) {
      service.exposeEntity(this.params.entityName, null, this.params.options);
    }
    return newModel;
  }
}

export class AddAnnotationAction extends Action {
  constructor(targetType, targetName, annotationKey, annotationValue) {
    super('ADD_ANNOTATION', { targetType, targetName, annotationKey, annotationValue });
  }

  apply(model) {
    const newModel = model.clone();
    
    if (this.params.targetType === 'entity') {
      const entity = newModel.getEntity(this.params.targetName);
      if (entity) {
        entity.addAnnotation(this.params.annotationKey, this.params.annotationValue);
      }
    } else if (this.params.targetType === 'service') {
      const service = newModel.getService(this.params.targetName);
      if (service) {
        service.addAnnotation(this.params.annotationKey, this.params.annotationValue);
      }
    }
    
    return newModel;
  }
}

export class ActionGenerator {
  constructor() {
    this.commonTypes = [
      'String(100)', 'String(255)', 'Integer', 'Decimal(10,2)', 
      'Boolean', 'Date', 'DateTime', 'UUID'
    ];
    
    this.commonProperties = [
      'name', 'description', 'title', 'status', 'code', 
      'email', 'phone', 'address', 'createdAt', 'modifiedAt'
    ];
    
    this.commonAnnotations = [
      '@title', '@description', '@readonly', '@mandatory'
    ];
  }

  generatePossibleActions(model, prompt = '') {
    const actions = [];
    const entities = Array.from(model.entities.keys());
    const services = Array.from(model.services.keys());
    
    // Add entity actions
    actions.push(...this.generateEntityActions(prompt));
    
    // Add property actions for existing entities
    entities.forEach(entityName => {
      actions.push(...this.generatePropertyActions(entityName, model));
    });
    
    // Add association actions
    if (entities.length >= 2) {
      actions.push(...this.generateAssociationActions(entities));
    }
    
    // Add service actions
    if (services.length === 0) {
      actions.push(new AddServiceAction('CatalogService'));
    }
    
    // Add expose entity actions
    services.forEach(serviceName => {
      const service = model.getService(serviceName);
      entities.forEach(entityName => {
        if (!service.entities.has(entityName)) {
          actions.push(new ExposeEntityAction(serviceName, entityName));
        }
      });
    });
    
    // Add annotation actions
    actions.push(...this.generateAnnotationActions(entities, services));
    
    return actions;
  }

  generateEntityActions(prompt) {
    const actions = [];
    const businessTerms = this.extractBusinessTerms(prompt);
    
    businessTerms.forEach(term => {
      actions.push(new AddEntityAction(this.capitalize(term)));
    });
    
    if (businessTerms.length === 0) {
      ['Items', 'Records', 'Entries'].forEach(name => {
        actions.push(new AddEntityAction(name));
      });
    }
    
    return actions;
  }

  generatePropertyActions(entityName, model) {
    const actions = [];
    const entity = model.getEntity(entityName);
    const existingProps = Array.from(entity.properties.keys());
    
    this.commonProperties.forEach(propName => {
      if (!existingProps.includes(propName)) {
        const type = this.selectTypeForProperty(propName);
        actions.push(new AddPropertyAction(entityName, propName, type));
      }
    });
    
    return actions;
  }

  generateAssociationActions(entities) {
    const actions = [];
    
    for (let i = 0; i < entities.length; i++) {
      for (let j = i + 1; j < entities.length; j++) {
        const from = entities[i];
        const to = entities[j];
        
        // Generate meaningful association names
        const assocName = this.generateAssociationName(from, to);
        actions.push(new AddAssociationAction(from, to, assocName, 'one'));
        actions.push(new AddAssociationAction(from, to, assocName + 's', 'many'));
      }
    }
    
    return actions;
  }

  generateAnnotationActions(entities, services) {
    const actions = [];
    
    entities.forEach(entityName => {
      this.commonAnnotations.forEach(annotation => {
        const value = annotation === '@title' ? entityName : true;
        actions.push(new AddAnnotationAction('entity', entityName, annotation, value));
      });
    });
    
    return actions;
  }

  extractBusinessTerms(prompt) {
    const businessKeywords = [
      'employee', 'department', 'project', 'task', 'certification',
      'customer', 'order', 'product', 'invoice', 'payment',
      'user', 'role', 'permission', 'document', 'file',
      'company', 'organization', 'team', 'group'
    ];
    
    const found = new Set();
    const words = prompt.toLowerCase().match(/\b\w+/g) || [];
    
    businessKeywords.forEach(keyword => {
      if (words.includes(keyword) || words.includes(keyword + 's')) {
        found.add(keyword + 's');
      }
    });
    
    return Array.from(found);
  }

  selectTypeForProperty(propName) {
    const typeMap = {
      name: 'String(100)',
      title: 'String(100)',
      description: 'String(500)',
      email: 'String(255)',
      phone: 'String(20)',
      address: 'String(255)',
      code: 'String(50)',
      status: 'String(20)',
      createdAt: 'DateTime',
      modifiedAt: 'DateTime',
      price: 'Decimal(10,2)',
      amount: 'Decimal(10,2)',
      quantity: 'Integer',
      active: 'Boolean'
    };
    
    return typeMap[propName] || 'String(100)';
  }

  generateAssociationName(fromEntity, toEntity) {
    // Simple heuristic for meaningful association names
    const from = fromEntity.toLowerCase().replace(/s$/, '');
    const to = toEntity.toLowerCase().replace(/s$/, '');
    
    const patterns = [
      [/employee/, /department/, 'department'],
      [/order/, /customer/, 'customer'],
      [/product/, /category/, 'category'],
      [/task/, /project/, 'project']
    ];
    
    for (const [fromPattern, toPattern, name] of patterns) {
      if (fromPattern.test(from) && toPattern.test(to)) {
        return name;
      }
    }
    
    return to;
  }

  capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }
}