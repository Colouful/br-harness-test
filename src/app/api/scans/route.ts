import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

// GET /api/scans - 获取扫描记录
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const repositoryId = searchParams.get('repository_id');
    
    let sql = 'SELECT * FROM ScanRun';
    const params: any[] = [];
    
    if (repositoryId) {
      sql += ' WHERE repositoryId = ?';
      params.push(repositoryId);
    }
    
    sql += ' ORDER BY scannedAt DESC LIMIT 50';
    
    const scans = await query(sql, params);
    return NextResponse.json(scans);
  } catch (error) {
    console.error('Error fetching scans:', error);
    return NextResponse.json({ error: 'Failed to fetch scans' }, { status: 500 });
  }
}

// POST /api/scans - 创建扫描记录
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { id, repositoryId, runStatus, scannedAt, durationMs, featureCount, errorSummary } = body;
    
    const sql = `
      INSERT INTO ScanRun (id, repositoryId, runStatus, scannedAt, durationMs, featureCount, errorSummary)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    
    await query(sql, [
      id || `scan-${Date.now()}`,
      repositoryId,
      runStatus,
      scannedAt || new Date().toISOString(),
      durationMs || 0,
      featureCount || 0,
      errorSummary || null
    ]);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error creating scan:', error);
    return NextResponse.json({ error: 'Failed to create scan' }, { status: 500 });
  }
}
