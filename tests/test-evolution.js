import { MutationEngine, PropertyTypeMutation, AddPropertyMutation } from '../src/evolution/mutations.js';
import { CrossoverEngine, EntityCrossover } from '../src/evolution/crossover.js';
import { CDSEntity, CDSModel } from '../src/ast/cds-ast.js';

export async function testEvolution() {
  // Create test models
  const model1 = new CDSModel();
  const employee1 = new CDSEntity('Employee');
  employee1.addProperty('ID', 'UUID', { key: true });
  employee1.addProperty('name', 'String(100)');
  employee1.addProperty('email', 'String(255)');
  model1.addEntity(employee1);

  const model2 = new CDSModel();
  const employee2 = new CDSEntity('Employee');
  employee2.addProperty('ID', 'UUID', { key: true });
  employee2.addProperty('firstName', 'String(50)');
  employee2.addProperty('lastName', 'String(50)');
  employee2.addProperty('phone', 'String(20)');
  model2.addEntity(employee2);

  // Test mutations
  const mutationEngine = new MutationEngine();
  const mutated = mutationEngine.mutate(model1, 1.0); // Force mutation

  if (model1 === mutated) {
    throw new Error('Mutation should return a new instance');
  }

  // Test specific mutations
  const propertyMutation = new PropertyTypeMutation(1.0);
  if (!propertyMutation.shouldApply()) {
    throw new Error('High probability mutation should apply');
  }

  const addPropertyMutation = new AddPropertyMutation(1.0);
  const mutatedWithProp = addPropertyMutation.apply(model1);
  
  const originalPropCount = model1.getEntity('Employee').properties.size;
  const mutatedPropCount = mutatedWithProp.getEntity('Employee').properties.size;
  
  if (mutatedPropCount <= originalPropCount) {
    throw new Error('AddPropertyMutation should add properties');
  }

  // Test crossover
  const crossoverEngine = new CrossoverEngine();
  const [child1, child2] = crossoverEngine.crossover(model1, model2);

  if (child1 === model1 || child2 === model2) {
    throw new Error('Crossover should return new instances');
  }

  // Test specific crossover
  const entityCrossover = new EntityCrossover();
  const [offspring1, offspring2] = entityCrossover.crossover(model1, model2);

  if (!offspring1.entities.has('Employee') || !offspring2.entities.has('Employee')) {
    throw new Error('Crossover should preserve common entities');
  }

  // Test population operations
  const population = [model1, model2];
  const mutatedPopulation = mutationEngine.mutatePopulation(population, 1.0);
  
  if (mutatedPopulation.length !== population.length) {
    throw new Error('Population size should be preserved');
  }

  const crossedPopulation = crossoverEngine.crossoverPopulation(population, 1.0);
  
  if (crossedPopulation.length !== population.length) {
    throw new Error('Population size should be preserved after crossover');
  }

  console.log('  ✓ Mutation operations');
  console.log('  ✓ Property mutations');
  console.log('  ✓ Crossover operations');
  console.log('  ✓ Population-level operations');
}