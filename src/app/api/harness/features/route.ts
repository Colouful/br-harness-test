import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

export async function GET() {
  try {
    const runtimePath = path.join(process.cwd(), '.harness/runtime/features');
    const files = await fs.readdir(runtimePath);
    
    const features = [];
    for (const file of files) {
      if (file.endsWith('.json')) {
        const content = await fs.readFile(path.join(runtimePath, file), 'utf-8');
        features.push(JSON.parse(content));
      }
    }
    
    return NextResponse.json(features);
  } catch (error) {
    console.error('Error reading features:', error);
    return NextResponse.json({ error: 'Failed to read features' }, { status: 500 });
  }
}
