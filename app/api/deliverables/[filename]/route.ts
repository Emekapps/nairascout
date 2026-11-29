import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';

// NS-UI-330: Direct single-click attachment download endpoint for approved NairaScout v3.3 specs
const DELIVERABLE_ALLOWLIST: Record<string, { filePath: string; contentType: string }> = {
  'NairaScout_UI_Share_Creation_Overhaul_PRD_v3.3.md': {
    filePath: path.join(
      process.cwd(),
      'public',
      'downloads',
      'v3.3',
      'NairaScout_UI_Share_Creation_Overhaul_PRD_v3.3.md'
    ),
    contentType: 'text/markdown; charset=utf-8',
  },
  'CUSTOM_INSTRUCTIONS_v3.3.md': {
    filePath: path.join(
      process.cwd(),
      'public',
      'downloads',
      'v3.3',
      'CUSTOM_INSTRUCTIONS_v3.3.md'
    ),
    contentType: 'text/markdown; charset=utf-8',
  },
  'nairascout_v3_3_share_guide_lga_overhaul.sql': {
    filePath: path.join(
      process.cwd(),
      'public',
      'downloads',
      'v3.3',
      'nairascout_v3_3_share_guide_lga_overhaul.sql'
    ),
    contentType: 'application/sql; charset=utf-8',
  },
};

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  const entry = DELIVERABLE_ALLOWLIST[filename];

  if (!entry) {
    return NextResponse.json({ error: 'Deliverable not found.' }, { status: 404 });
  }

  try {
    const fileBuffer = await readFile(entry.filePath);
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        'Content-Type': entry.contentType,
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Unable to read deliverable file.' }, { status: 500 });
  }
}
