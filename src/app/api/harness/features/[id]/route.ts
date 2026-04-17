import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const filePath = path.join(process.cwd(), '.harness/runtime/features', `${id}.json`);
    
    const content = await fs.readFile(filePath, 'utf-8');
    const feature = JSON.parse(content);
    
    return NextResponse.json(feature);
  } catch (error) {
    console.error('Error reading feature:', error);
    return NextResponse.json({ error: 'Feature not found' }, { status: 404 });
  }
}
