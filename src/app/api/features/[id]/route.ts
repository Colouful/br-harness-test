import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

// GET /api/features/[id] - 获取单个 feature 详情
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    // 获取 feature 基本信息
    const features = await query('SELECT * FROM features WHERE id = ?', [id]);
    const feature = (features as any[])[0];
    
    if (!feature) {
      return NextResponse.json({ error: 'Feature not found' }, { status: 404 });
    }
    
    // 获取 lifecycle stages
    const stages = await query(
      'SELECT * FROM lifecycle_stages WHERE feature_id = ? ORDER BY created_at ASC',
      [id]
    );
    
    // 获取 evidence
    const evidence = await query(
      'SELECT * FROM evidence WHERE feature_id = ? ORDER BY created_at DESC',
      [id]
    );
    
    return NextResponse.json({
      ...feature,
      lifecycle_stages: stages,
      evidence,
    });
  } catch (error) {
    console.error('Error fetching feature:', error);
    return NextResponse.json({ error: 'Failed to fetch feature' }, { status: 500 });
  }
}

// PATCH /api/features/[id] - 更新 feature
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    
    const updates: string[] = [];
    const values: any[] = [];
    
    if (body.title !== undefined) {
      updates.push('title = ?');
      values.push(body.title);
    }
    if (body.status !== undefined) {
      updates.push('status = ?');
      values.push(body.status);
    }
    if (body.current_stage !== undefined) {
      updates.push('current_stage = ?');
      values.push(body.current_stage);
    }
    if (body.risk_level !== undefined) {
      updates.push('risk_level = ?');
      values.push(body.risk_level);
    }
    
    if (updates.length === 0) {
      return NextResponse.json({ error: 'No fields to update' }, { status: 400 });
    }
    
    values.push(id);
    const sql = `UPDATE features SET ${updates.join(', ')} WHERE id = ?`;
    
    await query(sql, values);
    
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
    await query('DELETE FROM features WHERE id = ?', [id]);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting feature:', error);
    return NextResponse.json({ error: 'Failed to delete feature' }, { status: 500 });
  }
}
