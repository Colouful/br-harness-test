import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

// GET /api/components - 获取组件复用计划
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const featureId = searchParams.get('feature_id');
    const enabled = searchParams.get('enabled');
    
    let sql = 'SELECT * FROM ComponentReusePlan WHERE 1=1';
    const params: any[] = [];
    
    if (featureId) {
      sql += ' AND featureId = ?';
      params.push(featureId);
    }
    if (enabled !== null) {
      sql += ' AND enabled = ?';
      params.push(enabled === 'true' ? 1 : 0);
    }
    
    sql += ' ORDER BY createdAt DESC';
    
    const plans = await query(sql, params);
    return NextResponse.json(plans);
  } catch (error) {
    console.error('Error fetching component plans:', error);
    return NextResponse.json({ error: 'Failed to fetch component plans' }, { status: 500 });
  }
}

// POST /api/components - 创建或更新组件复用计划
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { id, featureId, enabled, recommendedComponents, actualComponents, missingCapabilities, duplicateImplementationRisk, riskReason } = body;
    
    const sql = `
      INSERT INTO ComponentReusePlan (id, featureId, enabled, recommendedComponentsJson, actualComponentsJson, missingCapabilitiesJson, duplicateImplementationRisk, riskReason, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())
      ON DUPLICATE KEY UPDATE
        enabled = VALUES(enabled),
        recommendedComponentsJson = VALUES(recommendedComponentsJson),
        actualComponentsJson = VALUES(actualComponentsJson),
        missingCapabilitiesJson = VALUES(missingCapabilitiesJson),
        duplicateImplementationRisk = VALUES(duplicateImplementationRisk),
        riskReason = VALUES(riskReason),
        updatedAt = NOW()
    `;
    
    await query(sql, [
      id || `crp-${Date.now()}`,
      featureId,
      enabled ? 1 : 0,
      JSON.stringify(recommendedComponents || []),
      JSON.stringify(actualComponents || []),
      JSON.stringify(missingCapabilities || []),
      duplicateImplementationRisk ? 1 : 0,
      riskReason || ''
    ]);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error saving component plan:', error);
    return NextResponse.json({ error: 'Failed to save component plan' }, { status: 500 });
  }
}
