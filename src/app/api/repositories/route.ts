import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

// GET /api/repositories - 获取所有仓库
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const projectType = searchParams.get('project_type');
    const scanEnabled = searchParams.get('scan_enabled');
    
    let sql = 'SELECT * FROM Repository WHERE 1=1';
    const params: any[] = [];
    
    if (projectType) {
      sql += ' AND projectType = ?';
      params.push(projectType);
    }
    if (scanEnabled !== null) {
      sql += ' AND scanEnabled = ?';
      params.push(scanEnabled === 'true' ? 1 : 0);
    }
    
    sql += ' ORDER BY createdAt DESC';
    
    const repositories = await query(sql, params);
    return NextResponse.json(repositories);
  } catch (error) {
    console.error('Error fetching repositories:', error);
    return NextResponse.json({ error: 'Failed to fetch repositories' }, { status: 500 });
  }
}

// POST /api/repositories - 注册新仓库
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { id, repoKey, name, path, projectType, useComponentLibrary, scanEnabled } = body;
    
    const sql = `
      INSERT INTO Repository (id, repoKey, name, path, projectType, useComponentLibrary, scanEnabled)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    
    await query(sql, [
      id || `repo-${Date.now()}`,
      repoKey,
      name,
      path,
      projectType,
      useComponentLibrary ? 1 : 0,
      scanEnabled !== false ? 1 : 0
    ]);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error creating repository:', error);
    return NextResponse.json({ error: 'Failed to create repository' }, { status: 500 });
  }
}
