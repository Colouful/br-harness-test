import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

// GET /api/evidence - 获取证据记录
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const featureId = searchParams.get('feature_id');
    const stageKey = searchParams.get('stage_key');
    const evidenceType = searchParams.get('type');
    
    let sql = 'SELECT * FROM EvidenceRecord WHERE 1=1';
    const params: any[] = [];
    
    if (featureId) {
      sql += ' AND featureId = ?';
      params.push(featureId);
    }
    if (stageKey) {
      sql += ' AND stageKey = ?';
      params.push(stageKey);
    }
    if (evidenceType) {
      sql += ' AND evidenceType = ?';
      params.push(evidenceType);
    }
    
    sql += ' ORDER BY createdAt DESC';
    
    const evidence = await query(sql, params);
    return NextResponse.json(evidence);
  } catch (error) {
    console.error('Error fetching evidence:', error);
    return NextResponse.json({ error: 'Failed to fetch evidence' }, { status: 500 });
  }
}

// POST /api/evidence - 添加证据
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { id, featureId, stageKey, evidenceType, status, title, summary, sourcePath, metadataJson } = body;
    
    const sql = `
      INSERT INTO EvidenceRecord (id, featureId, stageKey, evidenceType, status, title, summary, sourcePath, metadataJson)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    await query(sql, [
      id || `ev-${Date.now()}`,
      featureId,
      stageKey,
      evidenceType,
      status,
      title,
      summary,
      sourcePath || null,
      metadataJson ? JSON.stringify(metadataJson) : null
    ]);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error adding evidence:', error);
    return NextResponse.json({ error: 'Failed to add evidence' }, { status: 500 });
  }
}
