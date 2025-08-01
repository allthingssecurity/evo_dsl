export class CrossoverOperator {
  constructor(name) {
    this.name = name;
  }

  crossover(parent1, parent2) {
    throw new Error('CrossoverOperator.crossover() must be implemented by subclass');
  }
}

export class EntityCrossover extends CrossoverOperator {
  constructor() {
    super('ENTITY_CROSSOVER');
  }

  crossover(parent1, parent2) {
    const child1 = parent1.clone();
    const child2 = parent2.clone();

    const entities1 = Array.from(parent1.entities.keys());
    const entities2 = Array.from(parent2.entities.keys());

    // Find common entities to potentially exchange properties
    const commonEntities = entities1.filter(name => entities2.includes(name));

    if (commonEntities.length > 0) {
      // Select a random common entity for crossover
      const entityName = commonEntities[Math.floor(Math.random() * commonEntities.length)];
      
      this.crossoverEntityProperties(
        child1.getEntity(entityName),
        child2.getEntity(entityName),
        parent1.getEntity(entityName),
        parent2.getEntity(entityName)
      );
    }

    // Exchange unique entities between parents
    this.exchangeUniqueEntities(child1, child2, entities1, entities2);

    return [child1, child2];
  }

  crossoverEntityProperties(child1Entity, child2Entity, parent1Entity, parent2Entity) {
    const props1 = Array.from(parent1Entity.properties.keys());
    const props2 = Array.from(parent2Entity.properties.keys());

    // Single-point crossover for properties
    const crossoverPoint = Math.floor(Math.random() * Math.max(props1.length, props2.length));

    // Exchange properties after crossover point
    const exchangeProps1 = props1.slice(crossoverPoint);
    const exchangeProps2 = props2.slice(crossoverPoint);

    exchangeProps1.forEach(propName => {
      if (parent2Entity.properties.has(propName)) {
        child2Entity.properties.set(propName, parent1Entity.properties.get(propName));
      }
    });

    exchangeProps2.forEach(propName => {
      if (parent1Entity.properties.has(propName)) {
        child1Entity.properties.set(propName, parent2Entity.properties.get(propName));
      }
    });
  }

  exchangeUniqueEntities(child1, child2, entities1, entities2) {
    const unique1 = entities1.filter(name => !entities2.includes(name));
    const unique2 = entities2.filter(name => !entities1.includes(name));

    // Exchange some unique entities with probability
    unique1.forEach(entityName => {
      if (Math.random() < 0.3) { // 30% chance to exchange
        const entity = child1.getEntity(entityName).clone();
        child2.addEntity(entity);
      }
    });

    unique2.forEach(entityName => {
      if (Math.random() < 0.3) {
        const entity = child2.getEntity(entityName).clone();
        child1.addEntity(entity);
      }
    });
  }
}

export class ServiceCrossover extends CrossoverOperator {
  constructor() {
    super('SERVICE_CROSSOVER');
  }

  crossover(parent1, parent2) {
    const child1 = parent1.clone();
    const child2 = parent2.clone();

    const services1 = Array.from(parent1.services.values());
    const services2 = Array.from(parent2.services.values());

    if (services1.length > 0 && services2.length > 0) {
      // Exchange service configurations
      const service1 = services1[Math.floor(Math.random() * services1.length)];
      const service2 = services2[Math.floor(Math.random() * services2.length)];

      this.exchangeServiceFeatures(child1, child2, service1, service2);
    }

    return [child1, child2];
  }

  exchangeServiceFeatures(child1, child2, service1, service2) {
    // Exchange exposed entities
    const exposedEntities1 = Array.from(service1.entities.keys());
    const exposedEntities2 = Array.from(service2.entities.keys());

    // Cross-exchange some exposed entities
    exposedEntities1.forEach(entityName => {
      if (Math.random() < 0.5 && child2.getEntity(entityName)) {
        const targetService = Array.from(child2.services.values())[0];
        if (targetService) {
          targetService.exposeEntity(entityName);
        }
      }
    });

    exposedEntities2.forEach(entityName => {
      if (Math.random() < 0.5 && child1.getEntity(entityName)) {
        const targetService = Array.from(child1.services.values())[0];
        if (targetService) {
          targetService.exposeEntity(entityName);
        }
      }
    });
  }
}

export class AssociationCrossover extends CrossoverOperator {
  constructor() {
    super('ASSOCIATION_CROSSOVER');
  }

  crossover(parent1, parent2) {
    const child1 = parent1.clone();
    const child2 = parent2.clone();

    // Exchange associations between entities
    this.exchangeAssociations(child1, child2, parent1, parent2);

    return [child1, child2];
  }

  exchangeAssociations(child1, child2, parent1, parent2) {
    const entities1 = Array.from(parent1.entities.values());
    const entities2 = Array.from(parent2.entities.values());

    // Find entities with associations
    const entitiesWithAssocs1 = entities1.filter(e => e.associations.size > 0);
    const entitiesWithAssocs2 = entities2.filter(e => e.associations.size > 0);

    if (entitiesWithAssocs1.length > 0 && entitiesWithAssocs2.length > 0) {
      const entity1 = entitiesWithAssocs1[Math.floor(Math.random() * entitiesWithAssocs1.length)];
      const entity2 = entitiesWithAssocs2[Math.floor(Math.random() * entitiesWithAssocs2.length)];

      // Exchange some associations if target entities exist
      const assocs1 = Array.from(entity1.associations.values());
      const assocs2 = Array.from(entity2.associations.values());

      assocs1.forEach(assoc => {
        if (Math.random() < 0.4 && child2.getEntity(entity1.name) && child2.getEntity(assoc.target)) {
          const targetEntity = child2.getEntity(entity1.name);
          targetEntity.associations.set(assoc.name, { ...assoc });
        }
      });

      assocs2.forEach(assoc => {
        if (Math.random() < 0.4 && child1.getEntity(entity2.name) && child1.getEntity(assoc.target)) {          const targetEntity = child1.getEntity(entity2.name);
          targetEntity.associations.set(assoc.name, { ...assoc });
        }
      });
    }
  }
}

export class UniformCrossover extends CrossoverOperator {
  constructor() {
    super('UNIFORM_CROSSOVER');
  }

  crossover(parent1, parent2) {
    const child1 = parent1.clone();
    const child2 = parent2.clone();

    // Uniform crossover: randomly choose features from each parent
    this.uniformEntityCrossover(child1, child2, parent1, parent2);
    this.uniformServiceCrossover(child1, child2, parent1, parent2);

    return [child1, child2];
  }

  uniformEntityCrossover(child1, child2, parent1, parent2) {
    const allEntityNames = new Set([
      ...Array.from(parent1.entities.keys()),
      ...Array.from(parent2.entities.keys())
    ]);

    allEntityNames.forEach(entityName => {
      const hasInParent1 = parent1.entities.has(entityName);
      const hasInParent2 = parent2.entities.has(entityName);

      if (hasInParent1 && hasInParent2) {
        // Both parents have this entity - uniform crossover of properties
        const entity1 = parent1.getEntity(entityName);
        const entity2 = parent2.getEntity(entityName);
        
        const allProps = new Set([
          ...Array.from(entity1.properties.keys()),
          ...Array.from(entity2.properties.keys())
        ]);

        allProps.forEach(propName => {
          const coin = Math.random() < 0.5;
          
          if (coin && entity1.properties.has(propName)) {
            child1.getEntity(entityName).properties.set(propName, entity1.properties.get(propName));
            child2.getEntity(entityName).properties.set(propName, entity1.properties.get(propName));
          } else if (entity2.properties.has(propName)) {
            child1.getEntity(entityName).properties.set(propName, entity2.properties.get(propName));
            child2.getEntity(entityName).properties.set(propName, entity2.properties.get(propName));
          }
        });
      }
    });
  }

  uniformServiceCrossover(child1, child2, parent1, parent2) {
    // Simple uniform crossover for service exposure patterns
    const services1 = Array.from(parent1.services.values());
    const services2 = Array.from(parent2.services.values());

    if (services1.length > 0 && services2.length > 0) {
      const service1 = services1[0]; // Take first service
      const service2 = services2[0];

      const allExposed = new Set([
        ...Array.from(service1.entities.keys()),
        ...Array.from(service2.entities.keys())
      ]);

      allExposed.forEach(entityName => {
        if (Math.random() < 0.5) {
          // Add to child1's service if entity exists
          if (child1.getEntity(entityName)) {            const childService = Array.from(child1.services.values())[0];
            if (childService) {
              childService.exposeEntity(entityName);
            }
          }
        } else {
          // Add to child2's service if entity exists
          if (child2.getEntity(entityName)) {
            const childService = Array.from(child2.services.values())[0];
            if (childService) {
              childService.exposeEntity(entityName);
            }
          }
        }
      });
    }
  }
}

export class CrossoverEngine {
  constructor() {
    this.operators = [
      new EntityCrossover(),
      new ServiceCrossover(),
      new AssociationCrossover(),
      new UniformCrossover()
    ];
  }

  crossover(parent1, parent2, operatorName = null) {
    let operator;
    
    if (operatorName) {
      operator = this.operators.find(op => op.name === operatorName);
    } else {
      operator = this.operators[Math.floor(Math.random() * this.operators.length)];
    }

    if (!operator) {
      operator = this.operators[0]; // Default to first operator
    }

    try {
      return operator.crossover(parent1, parent2);
    } catch (error) {
      console.warn(`Crossover ${operator.name} failed:`, error);
      // Return clones as fallback
      return [parent1.clone(), parent2.clone()];
    }
  }

  crossoverPopulation(population, crossoverRate = 0.7) {
    const newPopulation = [];
    const populationSize = population.length;

    for (let i = 0; i < populationSize; i += 2) {
      const parent1 = population[i];
      const parent2 = population[Math.min(i + 1, populationSize - 1)];

      if (Math.random() < crossoverRate) {
        const [child1, child2] = this.crossover(parent1, parent2);
        newPopulation.push(child1, child2);
      } else {
        newPopulation.push(parent1.clone(), parent2.clone());
      }
    }

    return newPopulation.slice(0, populationSize); // Ensure same population size
  }
}