import { LLMEvaluator } from '../llm/llm-evaluator.js';

export class FitnessEvaluator {
  constructor(apiKey, options = {}) {
    this.llmEvaluator = new LLMEvaluator(apiKey);
    this.weights = {
      structural: options.structuralWeight || 0.25,
      semantic: options.semanticWeight || 0.35,
      completeness: options.completenessWeight || 0.25,
      complexity: options.complexityWeight || 0.15
    };
    this.cache = new Map();
  }

  async evaluate(model, requirement) {
    const cacheKey = this.getCacheKey(model, requirement);
    
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    try {
      const [
        structuralScore,
        semanticScore,
        completenessScore,
        complexityScore
      ] = await Promise.all([
        this.evaluateStructural(model),
        this.llmEvaluator.evaluate(model, requirement),
        this.evaluateCompleteness(model, requirement),
        this.evaluateComplexity(model)
      ]);

      const fitness = this.aggregateFitness({
        structural: structuralScore,
        semantic: semanticScore,
        completeness: completenessScore,
        complexity: complexityScore
      });

      this.cache.set(cacheKey, fitness);
      return fitness;

    } catch (error) {
      console.warn('Fitness evaluation failed, using fallback:', error);
      return this.fallbackEvaluation(model);
    }
  }

  evaluateStructural(model) {
    let score = 0.0;
    const validation = model.validate();

    // Base score for valid model
    if (validation.valid) {
      score += 0.4;
    } else {
      score -= 0.3 * validation.errors.length; // Penalty for each error
    }

    // Entity quality metrics
    const entities = Array.from(model.entities.values());
    if (entities.length > 0) {
      score += 0.2;

      // Check for proper primary keys
      const entitiesWithKeys = entities.filter(e => 
        Array.from(e.properties.values()).some(p => p.key)
      );
      score += (entitiesWithKeys.length / entities.length) * 0.15;

      // Check for meaningful property counts (not too empty, not too bloated)
      const avgPropertyCount = entities.reduce((sum, e) => sum + e.properties.size, 0) / entities.length;
      if (avgPropertyCount >= 3 && avgPropertyCount <= 10) {
        score += 0.1;
      }

      // Check for associations
      const entitiesWithAssocs = entities.filter(e => e.associations.size > 0);
      if (entitiesWithAssocs.length > 0) {
        score += (entitiesWithAssocs.length / entities.length) * 0.1;
      }

      // Check for annotations
      const entitiesWithAnnotations = entities.filter(e => e.annotations.size > 0);
      score += (entitiesWithAnnotations.length / entities.length) * 0.05;
    }

    // Service quality metrics
    const services = Array.from(model.services.values());
    if (services.length > 0) {
      score += 0.1;
      
      const totalExposedEntities = services.reduce((sum, s) => sum + s.entities.size, 0);
      if (totalExposedEntities > 0) {
        score += 0.1;
      }
    }

    return Math.max(0.0, Math.min(1.0, score));
  }

  async evaluateCompleteness(model, requirement) {
    const requiredConcepts = this.extractRequiredConcepts(requirement);
    const modelConcepts = this.extractModelConcepts(model);
    
    if (requiredConcepts.length === 0) {
      return 0.5; // Neutral score if no clear requirements
    }

    let matchScore = 0;
    requiredConcepts.forEach(concept => {
      if (modelConcepts.some(modelConcept => 
        this.conceptsMatch(concept, modelConcept)
      )) {
        matchScore += 1;
      }
    });

    const completenessRatio = matchScore / requiredConcepts.length;
    
    // Bonus for having appropriate number of entities
    let entityCountScore = 1.0;
    const entityCount = model.entities.size;
    if (entityCount === 0) {
      entityCountScore = 0.0;
    } else if (entityCount < requiredConcepts.length) {
      entityCountScore = entityCount / requiredConcepts.length;
    }

    return completenessRatio * 0.7 + entityCountScore * 0.3;
  }

  evaluateComplexity(model) {
    const entities = Array.from(model.entities.values());
    const services = Array.from(model.services.values());
    
    // Complexity factors
    const entityCount = entities.length;
    const avgPropertiesPerEntity = entities.length > 0 
      ? entities.reduce((sum, e) => sum + e.properties.size, 0) / entities.length 
      : 0;
    const totalAssociations = entities.reduce((sum, e) => sum + e.associations.size, 0);
    const serviceCount = services.length;

    // Optimal complexity scoring (not too simple, not too complex)
    let complexityScore = 0.5; // Base score

    // Entity count scoring (optimal range: 2-6 entities)
    if (entityCount >= 2 && entityCount <= 6) {
      complexityScore += 0.2;
    } else if (entityCount > 6) {
      complexityScore -= (entityCount - 6) * 0.05; // Penalty for too many entities
    }

    // Property density scoring (optimal: 3-8 properties per entity)
    if (avgPropertiesPerEntity >= 3 && avgPropertiesPerEntity <= 8) {
      complexityScore += 0.15;
    }

    // Association scoring (good to have relationships)
    if (totalAssociations > 0) {
      complexityScore += Math.min(0.1, totalAssociations * 0.02);
    }

    // Service presence
    if (serviceCount === 1) {
      complexityScore += 0.05; // Prefer single service for simplicity
    } else if (serviceCount > 1) {
      complexityScore -= (serviceCount - 1) * 0.02;
    }

    return Math.max(0.0, Math.min(1.0, complexityScore));
  }

  extractRequiredConcepts(requirement) {
    const businessTerms = [
      'employee', 'employees', 'staff', 'worker', 'person', 'people',
      'department', 'departments', 'division', 'team', 'unit',
      'project', 'projects', 'task', 'tasks', 'assignment',
      'certification', 'certifications', 'certificate', 'skill', 'qualification',
      'customer', 'customers', 'client', 'clients',
      'order', 'orders', 'purchase', 'sale',
      'product', 'products', 'item', 'items', 'goods',
      'invoice', 'invoices', 'bill', 'payment',
      'document', 'documents', 'file', 'files',
      'role', 'roles', 'permission', 'permissions',
      'category', 'categories', 'type', 'classification'
    ];

    const found = new Set();
    const words = requirement.toLowerCase().match(/\b\w+/g) || [];
    
    businessTerms.forEach(term => {
      if (words.includes(term)) {
        found.add(term.replace(/s$/, '')); // Normalize to singular
      }
    });

    return Array.from(found);
  }

  extractModelConcepts(model) {
    const concepts = [];
    
    // Extract from entity names
    Array.from(model.entities.keys()).forEach(entityName => {
      concepts.push(entityName.toLowerCase().replace(/s$/, ''));
    });

    // Extract from property names
    Array.from(model.entities.values()).forEach(entity => {
      Array.from(entity.properties.keys()).forEach(propName => {
        concepts.push(propName.toLowerCase());
      });
    });

    return concepts;
  }

  conceptsMatch(concept1, concept2) {
    // Simple string matching with some fuzzy logic
    if (concept1 === concept2) return true;
    
    // Check for common variations
    const variations = {
      'employee': ['staff', 'worker', 'person'],
      'department': ['division', 'team', 'unit'],
      'certification': ['certificate', 'skill', 'qualification'],
      'customer': ['client'],
      'product': ['item', 'good'],
      'project': ['task', 'assignment']
    };

    for (const [key, alts] of Object.entries(variations)) {
      if ((concept1 === key && alts.includes(concept2)) ||
          (concept2 === key && alts.includes(concept1))) {
        return true;
      }
    }

    // Check if one concept contains the other
    return concept1.includes(concept2) || concept2.includes(concept1);
  }

  aggregateFitness(scores) {
    return Object.keys(this.weights).reduce((total, key) => {
      return total + (scores[key] * this.weights[key]);
    }, 0);
  }

  fallbackEvaluation(model) {
    // Simple fallback based on basic structural metrics
    const entities = model.entities.size;
    const services = model.services.size;
    const validation = model.validate();

    let score = 0.0;

    if (validation.valid) score += 0.4;
    if (entities > 0) score += Math.min(0.4, entities * 0.1);
    if (services > 0) score += 0.2;

    return Math.max(0.0, Math.min(1.0, score));
  }

  getCacheKey(model, requirement) {
    const modelHash = this.hashModel(model);
    const reqHash = this.simpleHash(requirement);
    return `${modelHash}_${reqHash}`;
  }

  hashModel(model) {
    const cdsString = model.toCDS();
    return this.simpleHash(cdsString);
  }

  simpleHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(36);
  }

  clearCache() {
    this.cache.clear();
    this.llmEvaluator.clearCache();
  }

  getEvaluationStats() {
    return {
      cacheSize: this.cache.size,
      weights: this.weights,
      llmCacheStats: this.llmEvaluator.getCacheStats()
    };
  }
}