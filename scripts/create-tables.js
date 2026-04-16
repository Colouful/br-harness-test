// Script to create tables in br-harness-openclaw database
import mysql from 'mysql2/promise';

async function createTables() {
  const connection = await mysql.createConnection({
    host: '127.0.0.1',
    user: 'root',
    password: 'Li123456.',
    database: 'br-harness-openclaw',
  });

  try {
    // Repository table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS Repository (
        id VARCHAR(191) PRIMARY KEY,
        repoKey VARCHAR(191) NOT NULL UNIQUE,
        name VARCHAR(191) NOT NULL,
        path VARCHAR(191) NOT NULL,
        projectType VARCHAR(191) NOT NULL,
        useComponentLibrary TINYINT NOT NULL DEFAULT 0,
        scanEnabled TINYINT NOT NULL DEFAULT 1,
        lastScannedAt DATETIME(3),
        createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        updatedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
      )
    `);
    console.log('✅ Repository table created');

    // Feature table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS Feature (
        id VARCHAR(191) PRIMARY KEY,
        featureKey VARCHAR(191) NOT NULL,
        repositoryId VARCHAR(191) NOT NULL,
        title VARCHAR(191) NOT NULL,
        currentStage VARCHAR(191) NOT NULL,
        status VARCHAR(191) NOT NULL,
        riskLevel VARCHAR(191) NOT NULL,
        figmaUrl VARCHAR(191),
        prUrl VARCHAR(191),
        useComponentLibrary TINYINT NOT NULL DEFAULT 0,
        blockerSummary VARCHAR(191),
        sourcePath VARCHAR(191),
        createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        updatedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
        INDEX idx_repositoryId (repositoryId),
        INDEX idx_featureKey (featureKey)
      )
    `);
    console.log('✅ Feature table created');

    // LifecycleStageRecord table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS LifecycleStageRecord (
        id VARCHAR(191) PRIMARY KEY,
        featureId VARCHAR(191) NOT NULL,
        stageKey VARCHAR(191) NOT NULL,
        status VARCHAR(191) NOT NULL,
        startedAt DATETIME(3),
        endedAt DATETIME(3),
        blockerReason VARCHAR(191),
        evidenceCount INT NOT NULL DEFAULT 0,
        createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        updatedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
        INDEX idx_featureId (featureId)
      )
    `);
    console.log('✅ LifecycleStageRecord table created');

    // EvidenceRecord table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS EvidenceRecord (
        id VARCHAR(191) PRIMARY KEY,
        featureId VARCHAR(191) NOT NULL,
        stageKey VARCHAR(191) NOT NULL,
        evidenceType VARCHAR(191) NOT NULL,
        status VARCHAR(191) NOT NULL,
        title VARCHAR(191) NOT NULL,
        summary VARCHAR(191) NOT NULL,
        sourcePath VARCHAR(191),
        metadataJson JSON,
        createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        updatedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
        INDEX idx_featureId (featureId)
      )
    `);
    console.log('✅ EvidenceRecord table created');

    // ComponentReusePlan table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS ComponentReusePlan (
        id VARCHAR(191) PRIMARY KEY,
        featureId VARCHAR(191) NOT NULL UNIQUE,
        enabled TINYINT NOT NULL DEFAULT 0,
        recommendedComponentsJson JSON,
        actualComponentsJson JSON,
        missingCapabilitiesJson JSON,
        duplicateImplementationRisk TINYINT NOT NULL DEFAULT 0,
        riskReason VARCHAR(191),
        createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        updatedAt DATETIME(3) NOT NULL
      )
    `);
    console.log('✅ ComponentReusePlan table created');

    // RuleHit table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS RuleHit (
        id VARCHAR(191) PRIMARY KEY,
        featureId VARCHAR(191) NOT NULL,
        repositoryId VARCHAR(191) NOT NULL,
        ruleId VARCHAR(191) NOT NULL,
        ruleName VARCHAR(191) NOT NULL,
        ruleType VARCHAR(191) NOT NULL,
        blocking TINYINT NOT NULL DEFAULT 0,
        hitStatus VARCHAR(191) NOT NULL,
        hitSummary VARCHAR(191) NOT NULL,
        sourcePath VARCHAR(191),
        detectedAt DATETIME(3) NOT NULL,
        createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        updatedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
        INDEX idx_featureId (featureId),
        INDEX idx_repositoryId (repositoryId)
      )
    `);
    console.log('✅ RuleHit table created');

    // ScanRun table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS ScanRun (
        id VARCHAR(191) PRIMARY KEY,
        repositoryId VARCHAR(191) NOT NULL,
        runStatus VARCHAR(191) NOT NULL,
        scannedAt DATETIME(3) NOT NULL,
        durationMs INT NOT NULL,
        featureCount INT NOT NULL,
        errorSummary VARCHAR(191),
        createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        updatedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
        INDEX idx_repositoryId (repositoryId)
      )
    `);
    console.log('✅ ScanRun table created');

    // ActionEvent table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS ActionEvent (
        id VARCHAR(191) PRIMARY KEY,
        repositoryId VARCHAR(191) NOT NULL,
        eventType VARCHAR(191) NOT NULL,
        summary VARCHAR(191) NOT NULL,
        payloadJson JSON,
        createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        INDEX idx_repositoryId (repositoryId)
      )
    `);
    console.log('✅ ActionEvent table created');

    console.log('\\n🎉 All tables created successfully!');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await connection.end();
  }
}

createTables();
