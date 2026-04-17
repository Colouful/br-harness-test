import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const evidencePath = path.join(process.cwd(), '.harness/runtime/evidence');
    
    const files = await fs.readdir(evidencePath);
    const evidence = [];
    
    for (const file of files) {
      if (file.startsWith(id) && file.endsWith('.json')) {
        const content = await fs.readFile(path.join(evidencePath, file), 'utf-8');
        evidence.push(JSON.parse(content));
      }
    }
    
    return NextResponse.json(evidence);
  } catch (error) {
    console.error('Error reading evidence:', error);
    return NextResponse.json({ error: 'Failed to read evidence' }, { status: 500 });
  }
}
