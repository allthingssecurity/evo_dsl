export class MutationOperator {
  constructor(name, probability = 0.1) {
    this.name = name;
    this.probability = probability;
  }

  shouldApply() {
    return Math.random() < this.probability;
  }

  apply(model) {
    throw new Error('Mutation.apply() must be implemented by subclass');
  }
}

export class PropertyTypeMutation extends MutationOperator {
  constructor(probability = 0.15) {
    super('PROPERTY_TYPE', probability);
    this.typeAlternatives = {
      'String(100)': ['String(255)', 'String(50)'],
      'String(255)': ['String(100)', 'String(500)'],
      'Integer': ['Decimal(10,2)', 'String(20)'],
      'Boolean': ['String(10)', 'Integer'],
      'DateTime': ['Date', 'Timestamp'],
      'UUID': ['String(36)']
    };
  }

  apply(model) {
    const mutated = model.clone();
    const entities = Array.from(mutated.entities.values());
    
    if (entities.length === 0) return mutated;
    
    const randomEntity = entities[Math.floor(Math.random() * entities.length)];
    const properties = Array.from(randomEntity.properties.keys()).filter(key => key !== 'ID');
    
    if (properties.length === 0) return mutated;
    
    const randomProperty = properties[Math.floor(Math.random() * properties.length)];
    const currentProp = randomEntity.properties.get(randomProperty);
    const alternatives = this.typeAlternatives[currentProp.type];
    
    if (alternatives && alternatives.length > 0) {
      const newType = alternatives[Math.floor(Math.random() * alternatives.length)];
      currentProp.type = newType;
    }
    
    return mutated;
  }
}

export class AddPropertyMutation extends MutationOperator {
  constructor(probability = 0.2) {
    super('ADD_PROPERTY', probability);
    this.propertyPool = [
      { name: 'status', type: 'String(20)' },
      { name: 'priority', type: 'Integer' },
      { name: 'notes', type: 'String(500)' },
      { name: 'isActive', type: 'Boolean' },
      { name: 'version', type: 'Integer' },
      { name: 'category', type: 'String(50)' },
      { name: 'tags', type: 'String(255)' },
      { name: 'metadata', type: 'String(1000)' }
    ];
  }

  apply(model) {
    const mutated = model.clone();
    const entities = Array.from(mutated.entities.values());
    
    if (entities.length === 0) return mutated;
    
    const randomEntity = entities[Math.floor(Math.random() * entities.length)];
    const availableProps = this.propertyPool.filter(prop => 
      !randomEntity.properties.has(prop.name)
    );
    
    if (availableProps.length > 0) {
      const newProp = availableProps[Math.floor(Math.random() * availableProps.length)];
      randomEntity.addProperty(newProp.name, newProp.type);
    }
    
    return mutated;
  }
}

export class RemovePropertyMutation extends MutationOperator {
  constructor(probability = 0.1) {
    super('REMOVE_PROPERTY', probability);
  }

  apply(model) {
    const mutated = model.clone();
    const entities = Array.from(mutated.entities.values());
    
    if (entities.length === 0) return mutated;
    
    const randomEntity = entities[Math.floor(Math.random() * entities.length)];
    const removableProps = Array.from(randomEntity.properties.keys()).filter(key => 
      key !== 'ID' && !key.includes('createdAt') && !key.includes('modifiedAt')
    );
    
    if (removableProps.length > 0) {
      const propToRemove = removableProps[Math.floor(Math.random() * removableProps.length)];
      randomEntity.properties.delete(propToRemove);
    }
    
    return mutated;
  }
}

export class RenamePropertyMutation extends MutationOperator {
  constructor(probability = 0.05) {
    super('RENAME_PROPERTY', probability);
    this.nameAlternatives = {
      'name': ['title', 'label'],
      'description': ['notes', 'details'],
      'status': ['state', 'condition'],
      'isActive': ['enabled', 'valid'],
      'email': ['emailAddress', 'contactEmail']
    };
  }

  apply(model) {
    const mutated = model.clone();
    const entities = Array.from(mutated.entities.values());
    
    if (entities.length === 0) return mutated;
    
    const randomEntity = entities[Math.floor(Math.random() * entities.length)];
    const renamableProps = Array.from(randomEntity.properties.keys()).filter(key => 
      this.nameAlternatives[key] && key !== 'ID'
    );
    
    if (renamableProps.length > 0) {
      const oldName = renamableProps[Math.floor(Math.random() * renamableProps.length)];
      const alternatives = this.nameAlternatives[oldName];
      const newName = alternatives[Math.floor(Math.random() * alternatives.length)];
      
      if (!randomEntity.properties.has(newName)) {
        const prop = randomEntity.properties.get(oldName);
        randomEntity.properties.delete(oldName);
        randomEntity.properties.set(newName, { ...prop, name: newName });
      }
    }
    
    return mutated;
  }
}

export class AddAssociationMutation extends MutationOperator {
  constructor(probability = 0.15) {
    super('ADD_ASSOCIATION', probability);
  }

  apply(model) {
    const mutated = model.clone();
    const entities = Array.from(mutated.entities.keys());
    
    if (entities.length < 2) return mutated;
    
    const fromEntity = entities[Math.floor(Math.random() * entities.length)];
    const toEntities = entities.filter(e => e !== fromEntity);
    const toEntity = toEntities[Math.floor(Math.random() * toEntities.length)];
    
    const entity = mutated.getEntity(fromEntity);
    const associationName = this.generateAssociationName(fromEntity, toEntity);
    
    if (!entity.associations.has(associationName)) {
      const cardinality = Math.random() < 0.3 ? 'many' : 'one';
      entity.addAssociation(associationName, toEntity, cardinality);
    }
    
    return mutated;
  }

  generateAssociationName(fromEntity, toEntity) {
    const to = toEntity.toLowerCase().replace(/s$/, '');
    return Math.random() < 0.5 ? to : to + 's';
  }
}

export class RemoveAssociationMutation extends MutationOperator {
  constructor(probability = 0.08) {
    super('REMOVE_ASSOCIATION', probability);
  }

  apply(model) {
    const mutated = model.clone();
    const entities = Array.from(mutated.entities.values());
    
    const entitiesWithAssocs = entities.filter(e => e.associations.size > 0);
    if (entitiesWithAssocs.length === 0) return mutated;
    
    const randomEntity = entitiesWithAssocs[Math.floor(Math.random() * entitiesWithAssocs.length)];
    const associations = Array.from(randomEntity.associations.keys());
    const assocToRemove = associations[Math.floor(Math.random() * associations.length)];
    
    randomEntity.associations.delete(assocToRemove);
    
    return mutated;
  }
}

export class ChangeAssociationCardinalityMutation extends MutationOperator {
  constructor(probability = 0.1) {
    super('CHANGE_CARDINALITY', probability);
  }

  apply(model) {
    const mutated = model.clone();
    const entities = Array.from(mutated.entities.values());
    
    const entitiesWithAssocs = entities.filter(e => e.associations.size > 0);
    if (entitiesWithAssocs.length === 0) return mutated;
    
    const randomEntity = entitiesWithAssocs[Math.floor(Math.random() * entitiesWithAssocs.length)];
    const associations = Array.from(randomEntity.associations.values());
    const randomAssoc = associations[Math.floor(Math.random() * associations.length)];
    
    randomAssoc.cardinality = randomAssoc.cardinality === 'one' ? 'many' : 'one';
    
    return mutated;
  }
}

export class AddAnnotationMutation extends MutationOperator {
  constructor(probability = 0.12) {
    super('ADD_ANNOTATION', probability);
    this.annotations = [
      { key: 'title', getValue: (entityName) => entityName },
      { key: 'description', getValue: (entityName) => `Entity for ${entityName.toLowerCase()}` },
      { key: 'readonly', getValue: () => true },
      { key: 'insertonly', getValue: () => true }
    ];
  }

  apply(model) {
    const mutated = model.clone();
    const entities = Array.from(mutated.entities.values());
    
    if (entities.length === 0) return mutated;
    
    const randomEntity = entities[Math.floor(Math.random() * entities.length)];
    const availableAnnotations = this.annotations.filter(ann => 
      !randomEntity.annotations.has(ann.key)
    );
    
    if (availableAnnotations.length > 0) {
      const annotation = availableAnnotations[Math.floor(Math.random() * availableAnnotations.length)];
      const value = annotation.getValue(randomEntity.name);
      randomEntity.addAnnotation(annotation.key, value);
    }
    
    return mutated;
  }
}

export class MutationEngine {
  constructor() {
    this.mutations = [
      new PropertyTypeMutation(0.15),
      new AddPropertyMutation(0.2),
      new RemovePropertyMutation(0.1),
      new RenamePropertyMutation(0.05),
      new AddAssociationMutation(0.15),
      new RemoveAssociationMutation(0.08),
      new ChangeAssociationCardinalityMutation(0.1),
      new AddAnnotationMutation(0.12)
    ];
  }

  mutate(model, mutationRate = 0.3) {
    let mutated = model.clone();
    const numMutations = Math.floor(Math.random() * 3) + 1; // 1-3 mutations
    
    for (let i = 0; i < numMutations && Math.random() < mutationRate; i++) {
      const availableMutations = this.mutations.filter(m => m.shouldApply());
      
      if (availableMutations.length > 0) {
        const mutation = availableMutations[Math.floor(Math.random() * availableMutations.length)];
        try {
          mutated = mutation.apply(mutated);
        } catch (error) {
          console.warn(`Mutation ${mutation.name} failed:`, error);
        }
      }
    }
    
    return mutated;
  }

  mutatePopulation(population, mutationRate = 0.3) {
    return population.map(individual => {
      if (Math.random() < mutationRate) {
        return this.mutate(individual);
      }
      return individual;
    });
  }
}