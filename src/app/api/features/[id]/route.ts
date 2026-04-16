import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

// GET /api/features/[id] - 获取单个 feature 详情
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    // 获取 feature
    const features = await query(
      `SELECT f.*, r.name as repositoryName, r.path as repositoryPath
       FROM Feature f
       LEFT JOIN Repository r ON f.repositoryId = r.id
       WHERE f.id = ?`,
      [id]
    );
    
    if ((features as any[]).length === 0) {
      return NextResponse.json({ error: 'Feature not found' }, { status: 404 });
    }
    
    const feature = (features as any[])[0];
    
    // 获取 lifecycle stages
    const stages = await query(
      'SELECT * FROM LifecycleStageRecord WHERE featureId = ? ORDER BY createdAt ASC',
      [id]
    );
    
    // 获取 evidence records
    const evidence = await query(
      'SELECT * FROM EvidenceRecord WHERE featureId = ? ORDER BY createdAt DESC',
      [id]
    );
    
    // 获取 component reuse plan
    const plans = await query(
      'SELECT * FROM ComponentReusePlan WHERE featureId = ?',
      [id]
    );
    
    // 获取 rule hits
    const rules = await query(
      'SELECT * FROM RuleHit WHERE featureId = ? ORDER BY detectedAt DESC',
      [id]
    );
    
    return NextResponse.json({
      feature,
      lifecycle: stages,
      evidence,
      componentPlan: (plans as any[]).length > 0 ? (plans as any[])[0] : null,
      ruleHits: rules
    });
  } catch (error) {
    console.error('Error fetching feature:', error);
    return NextResponse.json({ error: 'Failed to fetch feature' }, { status: 500 });
  }
}

// PUT /api/features/[id] - 更新 feature
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { title, currentStage, status, riskLevel, figmaUrl, prUrl, blockerSummary } = body;
    
    const sql = `
      UPDATE Feature 
      SET title = COALESCE(?, title),
          currentStage = COALESCE(?, currentStage),
          status = COALESCE(?, status),
          riskLevel = COALESCE(?, riskLevel),
          figmaUrl = COALESCE(?, figmaUrl),
          prUrl = COALESCE(?, prUrl),
          blockerSummary = COALESCE(?, blockerSummary),
          updatedAt = NOW()
      WHERE id = ?
    `;
    
    await query(sql, [title, currentStage, status, riskLevel, figmaUrl, prUrl, blockerSummary, id]);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating feature:', error);
    return NextResponse.json({ error: 'Failed to update feature' }, { status: 500 });
  }
}

// DELETE /api/features/[id] - 删除 feature
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    // 删除相关记录
    await query('DELETE FROM LifecycleStageRecord WHERE featureId = ?', [id]);
    await query('DELETE FROM EvidenceRecord WHERE featureId = ?', [id]);
    await query('DELETE FROM ComponentReusePlan WHERE featureId = ?', [id]);
    await query('DELETE FROM RuleHit WHERE featureId = ?', [id]);
    await query('DELETE FROM Feature WHERE id = ?', [id]);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting feature:', error);
    return NextResponse.json({ error: 'Failed to delete feature' }, { status: 500 });
  }
}
