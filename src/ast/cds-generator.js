import { CDSEntity, CDSService, CDSModel } from './cds-ast.js';

export class CDSGenerator {
  constructor() {
    this.commonTypes = [
      'String', 'Integer', 'Decimal', 'Boolean', 'Date', 'Time', 'DateTime', 'Timestamp', 'UUID'
    ];
    
    this.commonAnnotations = {
      entity: ['@title', '@description', '@readonly', '@insertonly'],
      property: ['@title', '@description', '@readonly', '@mandatory'],
      service: ['@path', '@requires']
    };
  }

  generateRandomType() {
    const type = this.commonTypes[Math.floor(Math.random() * this.commonTypes.length)];
    
    if (type === 'String') {
      const maxLength = [50, 100, 255, 500][Math.floor(Math.random() * 4)];
      return `String(${maxLength})`;
    }
    
    if (type === 'Decimal') {
      return 'Decimal(10,2)';
    }
    
    return type;
  }

  generateEntityFromPrompt(prompt, entityName) {
    const entity = new CDSEntity(entityName);
    
    // Always add ID as key
    entity.addProperty('ID', 'UUID', { key: true });
    
    // Extract likely properties from prompt
    const propertyPatterns = [
      { pattern: /name|title/i, type: 'String(100)' },
      { pattern: /description|notes/i, type: 'String(500)' },
      { pattern: /email/i, type: 'String(255)' },
      { pattern: /phone/i, type: 'String(20)' },
      { pattern: /date|time/i, type: 'DateTime' },
      { pattern: /price|cost|amount/i, type: 'Decimal(10,2)' },
      { pattern: /count|number|quantity/i, type: 'Integer' },
      { pattern: /active|enabled|valid/i, type: 'Boolean' }
    ];

    for (const pattern of propertyPatterns) {
      if (pattern.pattern.test(prompt)) {
        const propName = this.extractPropertyName(prompt, pattern.pattern);
        if (propName && !entity.properties.has(propName)) {
          entity.addProperty(propName, pattern.type);
        }
      }
    }

    // Add common audit fields
    entity.addProperty('createdAt', 'DateTime');
    entity.addProperty('modifiedAt', 'DateTime');

    return entity;
  }

  extractPropertyName(prompt, pattern) {
    const words = prompt.toLowerCase().match(/\b\w+/g) || [];
    const matches = words.filter(word => pattern.test(word));
    return matches[0] || null;
  }

  generateServiceForEntities(serviceName, entities) {
    const service = new CDSService(serviceName);
    
    entities.forEach(entity => {
      service.exposeEntity(entity.name);
    });

    return service;
  }

  generateBasicCRUDModel(prompt) {
    const model = new CDSModel();
    
    // Extract entity names from prompt
    const entityNames = this.extractEntityNames(prompt);
    
    entityNames.forEach(name => {
      const entity = this.generateEntityFromPrompt(prompt, name);
      model.addEntity(entity);
    });

    // Generate relationships
    this.addRelationships(model, prompt);

    // Generate service
    const serviceName = 'CatalogService';
    const service = this.generateServiceForEntities(serviceName, Array.from(model.entities.values()));
    model.addService(service);

    return model;
  }

  extractEntityNames(prompt) {
    // Simple heuristic to extract entity names
    const businessTerms = [
      'employee', 'department', 'project', 'task', 'certification',
      'customer', 'order', 'product', 'invoice', 'payment',
      'user', 'role', 'permission', 'document', 'file'
    ];

    const found = new Set();
    const words = prompt.toLowerCase().match(/\b\w+/g) || [];
    
    businessTerms.forEach(term => {
      if (words.includes(term) || words.includes(term + 's')) {
        found.add(this.capitalize(term + 's'));
      }
    });

    // Ensure at least one entity
    if (found.size === 0) {
      found.add('Items');
    }

    return Array.from(found);
  }

  addRelationships(model, prompt) {
    const entities = Array.from(model.entities.values());
    
    // Common relationship patterns
    const relationshipPatterns = [
      {
        pattern: /(employee|staff).*department/i,
        from: 'Employees',
        to: 'Departments',
        relationship: 'department'
      },
      {
        pattern: /certification.*employee/i,
        from: 'Employees',
        to: 'Certifications',
        relationship: 'certifications',
        cardinality: 'many'
      },
      {
        pattern: /order.*customer/i,
        from: 'Orders',
        to: 'Customers',
        relationship: 'customer'
      }
    ];

    relationshipPatterns.forEach(pattern => {
      if (pattern.pattern.test(prompt)) {
        const fromEntity = model.getEntity(pattern.from);
        const toEntity = model.getEntity(pattern.to);
        
        if (fromEntity && toEntity) {
          if (pattern.cardinality === 'many') {
            fromEntity.addComposition(pattern.relationship, pattern.to, 'many');
          } else {
            fromEntity.addAssociation(pattern.relationship, pattern.to, 'one');
          }
        }
      }
    });
  }

  capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  addCommonAnnotations(entity) {
    entity.addAnnotation('title', `${entity.name}`);
    entity.addAnnotation('description', `Entity for ${entity.name.toLowerCase()}`);
    
    // Add property annotations
    for (const [name, prop] of entity.properties) {
      if (name === 'ID') continue;
      
      if (name.toLowerCase().includes('name') || name.toLowerCase().includes('title')) {
        entity.properties.get(name).annotations = { '@title': true };
      }
    }

    return entity;
  }
}