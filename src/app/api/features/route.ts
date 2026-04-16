import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

// GET /api/features - 获取所有 features
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const stage = searchParams.get('stage');
    
    let sql = `
      SELECT f.*, r.name as repositoryName, r.path as repositoryPath
      FROM Feature f
      LEFT JOIN Repository r ON f.repositoryId = r.id
      WHERE 1=1
    `;
    const params: any[] = [];
    
    if (status) {
      sql += ' AND f.status = ?';
      params.push(status);
    }
    if (stage) {
      sql += ' AND f.currentStage = ?';
      params.push(stage);
    }
    
    sql += ' ORDER BY f.createdAt DESC';
    
    const features = await query(sql, params);
    return NextResponse.json(features);
  } catch (error) {
    console.error('Error fetching features:', error);
    return NextResponse.json({ error: 'Failed to fetch features' }, { status: 500 });
  }
}

// POST /api/features - 创建新 feature
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { id, title, repositoryId, project_type, use_component_library, risk_level } = body;
    
    const sql = `
      INSERT INTO Feature (id, featureKey, repositoryId, title, currentStage, status, riskLevel, useComponentLibrary)
      VALUES (?, ?, ?, ?, 'proposal', 'active', ?, ?)
    `;
    
    const featureKey = `feat-${Date.now()}`;
    await query(sql, [id, featureKey, repositoryId || '', title, risk_level || 'medium', use_component_library ? 1 : 0]);
    
    return NextResponse.json({ success: true, id, featureKey });
  } catch (error) {
    console.error('Error creating feature:', error);
    return NextResponse.json({ error: 'Failed to create feature' }, { status: 500 });
  }
}
