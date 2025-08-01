import { CDSEntity, CDSService, CDSModel } from '../src/ast/cds-ast.js';
import { CDSGenerator } from '../src/ast/cds-generator.js';

export async function testCDSAST() {
  // Test entity creation
  const employee = new CDSEntity('Employee');
  employee.addProperty('ID', 'UUID', { key: true });
  employee.addProperty('name', 'String(100)');
  employee.addProperty('email', 'String(255)');

  const department = new CDSEntity('Department');
  department.addProperty('ID', 'UUID', { key: true });
  department.addProperty('name', 'String(100)');

  employee.addAssociation('department', 'Department', 'one');

  if (!employee.properties.has('ID')) {
    throw new Error('Entity should have ID property');
  }

  if (!employee.associations.has('department')) {
    throw new Error('Entity should have department association');
  }

  // Test CDS generation
  const cds = employee.toCDS();
  if (!cds.includes('entity Employee')) {
    throw new Error('CDS should contain entity declaration');
  }

  if (!cds.includes('ID key : UUID')) {
    throw new Error('CDS should contain key property');
  }

  // Test service creation
  const service = new CDSService('EmployeeService');
  service.exposeEntity('Employee');
  
  const serviceCDS = service.toCDS();
  if (!serviceCDS.includes('service EmployeeService')) {
    throw new Error('Service CDS should contain service declaration');
  }

  // Test model validation
  const model = new CDSModel();
  model.addEntity(employee);
  model.addEntity(department); // Add department entity so association is valid
  model.addService(service);

  const validation = model.validate();
  if (!validation.valid) {
    throw new Error(`Model validation failed: ${validation.errors.join(', ')}`);
  }

  // Test generator
  const generator = new CDSGenerator();
  const generated = generator.generateBasicCRUDModel('employee management system');
  
  if (generated.entities.size === 0) {
    throw new Error('Generator should create at least one entity');
  }

  console.log('  ✓ Entity creation and property management');
  console.log('  ✓ CDS code generation');
  console.log('  ✓ Service definition');
  console.log('  ✓ Model validation');
  console.log('  ✓ Basic CRUD generation');
}