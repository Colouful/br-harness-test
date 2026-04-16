import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

// GET /api/lifecycle - 获取 lifecycle stages
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const featureId = searchParams.get('feature_id');
    
    let sql = 'SELECT * FROM LifecycleStageRecord';
    const params: any[] = [];
    
    if (featureId) {
      sql += ' WHERE featureId = ?';
      params.push(featureId);
    }
    
    sql += ' ORDER BY createdAt ASC';
    
    const stages = await query(sql, params);
    return NextResponse.json(stages);
  } catch (error) {
    console.error('Error fetching lifecycle stages:', error);
    return NextResponse.json({ error: 'Failed to fetch lifecycle stages' }, { status: 500 });
  }
}

// POST /api/lifecycle - 创建或更新 lifecycle stage
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { id, featureId, stageKey, status, startedAt, endedAt, blockerReason, evidenceCount } = body;
    
    // 检查是否已存在
    const existing = await query(
      'SELECT * FROM LifecycleStageRecord WHERE featureId = ? AND stageKey = ?',
      [featureId, stageKey]
    );
    
    if ((existing as any[]).length > 0) {
      // 更新
      const sql = `
        UPDATE LifecycleStageRecord 
        SET status = ?, startedAt = COALESCE(?, startedAt), endedAt = ?, blockerReason = ?, evidenceCount = ?
        WHERE featureId = ? AND stageKey = ?
      `;
      await query(sql, [status, startedAt, endedAt, blockerReason, evidenceCount || 0, featureId, stageKey]);
    } else {
      // 创建
      const sql = `
        INSERT INTO LifecycleStageRecord (id, featureId, stageKey, status, startedAt, endedAt, blockerReason, evidenceCount)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `;
      await query(sql, [id || `lsr-${Date.now()}`, featureId, stageKey, status, startedAt, endedAt, blockerReason, evidenceCount || 0]);
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating lifecycle stage:', error);
    return NextResponse.json({ error: 'Failed to update lifecycle stage' }, { status: 500 });
  }
}
