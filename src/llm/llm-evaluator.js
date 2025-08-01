import { OpenAIClient } from './openai-client.js';

export class LLMEvaluator {
  constructor(apiKey) {
    this.llm = new OpenAIClient(apiKey);
    this.cache = new Map();
  }

  async evaluate(model, requirement) {
    const cdsCode = model.toCDS();
    const cacheKey = this.getCacheKey(cdsCode, requirement);
    
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    try {
      const scores = await this.computeMultiCriteriaScore(cdsCode, requirement, model);
      const finalScore = this.aggregateScores(scores);
      
      this.cache.set(cacheKey, finalScore);
      return finalScore;
      
    } catch (error) {
      console.warn('LLM evaluation failed, using fallback:', error);
      return this.fallbackEvaluation(model, requirement);
    }
  }

  async computeMultiCriteriaScore(cdsCode, requirement, model) {
    const [
      qualityScore,
      semanticScore,
      structuralScore,
      completenessScore
    ] = await Promise.all([
      this.llm.scoreModelQuality(cdsCode, requirement),
      this.llm.evaluateSemanticSimilarity(cdsCode, requirement),
      this.evaluateStructuralQuality(model),
      this.evaluateCompleteness(model, requirement)
    ]);

    return {
      quality: qualityScore,
      semantic: semanticScore,
      structural: structuralScore,
      completeness: completenessScore
    };
  }

  aggregateScores(scores) {
    const weights = {
      quality: 0.3,
      semantic: 0.3,
      structural: 0.2,
      completeness: 0.2
    };

    return Object.keys(weights).reduce((total, key) => {
      return total + (scores[key] * weights[key]);
    }, 0);
  }

  async evaluateStructuralQuality(model) {
    let score = 0.0;
    const validation = model.validate();
    
    // Base score for valid model
    if (validation.valid) {
      score += 0.4;
    } else {
      score -= 0.2; // Penalty for validation errors
    }

    // Entity structure quality
    const entities = Array.from(model.entities.values());
    if (entities.length > 0) {
      score += 0.2;
      
      // Check for proper ID fields
      const entitiesWithId = entities.filter(e => e.properties.has('ID'));
      score += (entitiesWithId.length / entities.length) * 0.1;
      
      // Check for audit fields
      const entitiesWithAudit = entities.filter(e => 
        e.properties.has('createdAt') || e.properties.has('modifiedAt')
      );
      score += (entitiesWithAudit.length / entities.length) * 0.1;
    }

    // Service exposure
    const services = Array.from(model.services.values());
    if (services.length > 0) {
      score += 0.1;
      
      const exposedEntities = services.reduce((total, service) => 
        total + service.entities.size, 0
      );
      if (exposedEntities > 0) {
        score += 0.1;
      }
    }

    return Math.max(0.0, Math.min(1.0, score));
  }

  async evaluateCompleteness(model, requirement) {
    const cdsCode = model.toCDS();
    
    try {
      const missingEntities = await this.llm.identifyMissingEntities(cdsCode, requirement);
      const completenessRatio = Math.max(0, 1 - (missingEntities.length * 0.2));
      
      return completenessRatio;
    } catch (error) {
      // Fallback: simple heuristic based on entity count
      const entities = model.entities.size;
      return Math.min(1.0, entities * 0.3);
    }
  }

  fallbackEvaluation(model, requirement) {
    let score = 0.0;
    
    // Basic structural checks
    const validation = model.validate();
    if (validation.valid) {
      score += 0.5;
    }
    
    // Entity count heuristic
    const entityCount = model.entities.size;
    score += Math.min(0.3, entityCount * 0.1);
    
    // Service presence
    if (model.services.size > 0) {
      score += 0.2;
    }
    
    return Math.max(0.0, Math.min(1.0, score));
  }

  async getSuggestion(model, requirement) {
    const cdsCode = model.toCDS();
    return await this.llm.suggestImprovement(cdsCode, requirement);
  }

  getCacheKey(cdsCode, requirement) {
    const hash = this.simpleHash(cdsCode + requirement);
    return `eval_${hash}`;
  }

  simpleHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(36);
  }

  clearCache() {
    this.cache.clear();
  }

  getCacheStats() {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys())
    };
  }
}