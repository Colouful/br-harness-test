import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

// GET /api/rules - 获取规则命中记录
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const featureId = searchParams.get('feature_id');
    const repositoryId = searchParams.get('repository_id');
    const blocking = searchParams.get('blocking');
    
    let sql = 'SELECT * FROM RuleHit WHERE 1=1';
    const params: any[] = [];
    
    if (featureId) {
      sql += ' AND featureId = ?';
      params.push(featureId);
    }
    if (repositoryId) {
      sql += ' AND repositoryId = ?';
      params.push(repositoryId);
    }
    if (blocking === 'true') {
      sql += ' AND blocking = 1';
    }
    
    sql += ' ORDER BY detectedAt DESC';
    
    const rules = await query(sql, params);
    return NextResponse.json(rules);
  } catch (error) {
    console.error('Error fetching rules:', error);
    return NextResponse.json({ error: 'Failed to fetch rules' }, { status: 500 });
  }
}
