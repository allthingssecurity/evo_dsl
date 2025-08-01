import OpenAI from 'openai';

export class OpenAIClient {
  constructor(apiKey) {
    if (!apiKey) {
      throw new Error('OpenAI API key is required');
    }
    
    this.client = new OpenAI({
      apiKey: apiKey
    });
  }

  async generateCompletion(prompt, options = {}) {
    const defaultOptions = {
      model: 'gpt-4o',
      temperature: 0.7,
      max_tokens: 1000,
      ...options
    };

    try {
      const response = await this.client.chat.completions.create({
        model: defaultOptions.model,
        messages: [{ role: 'user', content: prompt }],
        temperature: defaultOptions.temperature,
        max_tokens: defaultOptions.max_tokens
      });

      return response.choices[0].message.content;
    } catch (error) {
      console.error('OpenAI API error:', error);
      throw error;
    }
  }

  async evaluateSemanticSimilarity(text1, text2) {
    const prompt = `
Rate the semantic similarity between these two texts on a scale of 0.0 to 1.0:

Text 1: "${text1}"
Text 2: "${text2}"

Consider:
- Conceptual overlap
- Domain alignment
- Functional similarity

Respond with only a decimal number between 0.0 and 1.0.
`;

    try {
      const response = await this.generateCompletion(prompt, { 
        temperature: 0.1,
        max_tokens: 10 
      });
      
      const score = parseFloat(response.trim());
      return isNaN(score) ? 0.0 : Math.max(0.0, Math.min(1.0, score));
    } catch (error) {
      console.warn('Failed to evaluate semantic similarity:', error);
      return 0.0;
    }
  }

  async suggestImprovement(cdsCode, requirement) {
    const prompt = `
Given this SAP CAP CDS model:

\`\`\`cds
${cdsCode}
\`\`\`

And this business requirement: "${requirement}"

Suggest ONE specific improvement to better align the model with the requirement.
Respond with:
1. Type of improvement (entity, property, association, annotation, service)
2. Specific action to take
3. Brief justification

Format: TYPE|ACTION|JUSTIFICATION
Example: property|Add 'department' association to Employees entity|Employees typically belong to departments
`;

    try {
      const response = await this.generateCompletion(prompt, { 
        temperature: 0.3,
        max_tokens: 200 
      });
      
      return this.parseSuggestion(response);
    } catch (error) {
      console.warn('Failed to get LLM suggestion:', error);
      return null;
    }
  }

  parseSuggestion(response) {
    const parts = response.trim().split('|');
    if (parts.length !== 3) return null;
    
    return {
      type: parts[0].trim().toLowerCase(),
      action: parts[1].trim(),
      justification: parts[2].trim()
    };
  }

  async scoreModelQuality(cdsCode, requirement) {
    const prompt = `
Evaluate this SAP CAP CDS model against the business requirement:

Requirement: "${requirement}"

CDS Model:
\`\`\`cds
${cdsCode}
\`\`\`

Score from 0.0 to 1.0 based on:
- Completeness (covers requirement)
- Correctness (valid CDS syntax and structure)  
- Best practices (proper naming, associations, annotations)
- Extensibility (easy to maintain and extend)

Respond with only a decimal number between 0.0 and 1.0.
`;

    try {
      const response = await this.generateCompletion(prompt, { 
        temperature: 0.1,
        max_tokens: 10 
      });
      
      const score = parseFloat(response.trim());
      return isNaN(score) ? 0.0 : Math.max(0.0, Math.min(1.0, score));
    } catch (error) {
      console.warn('Failed to score model quality:', error);
      return 0.0;
    }
  }

  async identifyMissingEntities(cdsCode, requirement) {
    const prompt = `
Given this business requirement: "${requirement}"

And this partial CDS model:
\`\`\`cds
${cdsCode}
\`\`\`

What important entities are missing? List up to 3 entity names that would be needed.
Respond with entity names separated by commas, or "none" if complete.

Example: Departments, Certifications, Projects
`;

    try {
      const response = await this.generateCompletion(prompt, { 
        temperature: 0.3,
        max_tokens: 50 
      });
      
      const entities = response.trim();
      if (entities.toLowerCase() === 'none') return [];
      
      return entities.split(',').map(e => e.trim()).filter(e => e.length > 0);
    } catch (error) {
      console.warn('Failed to identify missing entities:', error);
      return [];
    }
  }

  async generateEntityProperties(entityName, requirement) {
    const prompt = `
For a SAP CAP entity named "${entityName}" in the context of: "${requirement}"

Suggest 3-5 essential properties with their CDS types.

Format each as: propertyName:Type
Example:
name:String(100)
email:String(255)
isActive:Boolean

Respond with properties only, one per line.
`;

    try {
      const response = await this.generateCompletion(prompt, { 
        temperature: 0.4,
        max_tokens: 200 
      });
      
      return this.parseProperties(response);
    } catch (error) {
      console.warn('Failed to generate entity properties:', error);
      return [];
    }
  }

  parseProperties(response) {
    const properties = [];
    const lines = response.trim().split('\n');
    
    for (const line of lines) {
      const match = line.match(/^(\w+)\s*:\s*(.+)$/);
      if (match) {
        properties.push({
          name: match[1].trim(),
          type: match[2].trim()
        });
      }
    }
    
    return properties;
  }
}