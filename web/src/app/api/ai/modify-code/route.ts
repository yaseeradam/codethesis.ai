import { NextRequest, NextResponse } from 'next/server';
import { generateAcademicAI } from '@/lib/ai';
import { getCurrentUser } from '@/lib/auth';
import { deductUserCredits, getUserById } from '@/lib/db';
import { verifyProjectFiles } from '@/lib/codeVerifier';

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required to modify software with AI.' },
        { status: 401 }
      );
    }

    const dbUser = await getUserById(user.id);
    if (!dbUser || dbUser.credits < 1) {
      return NextResponse.json(
        {
          success: false,
          error: 'Insufficient academic credits. Modifying software with AI requires 1 credit.',
          currentBalance: dbUser?.credits ?? 0,
        },
        { status: 402 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const {
      fileName = 'public/index.html',
      prompt = '',
      topic = 'Academic Software Application',
      techStack = 'Python (Zero-Pip) + SQLite',
      allFiles = {},
    } = body;

    if (!prompt || prompt.trim().length < 3) {
      return NextResponse.json(
        { success: false, error: 'Please provide a clear change request or feature prompt.' },
        { status: 400 }
      );
    }

    const fileEntries = Object.entries(allFiles as Record<string, string>);
    const fileInventory = fileEntries.map(([name, content]) => `- ${name} (${content.length} chars)`).join('\n');

    // Provide full content of the primary/active files (trimmed sensibly to fit prompt budget)
    const relevantContext = fileEntries
      .filter(([name]) => name.endsWith('.html') || name.endsWith('.py') || name.endsWith('.js') || name.endsWith('.sql'))
      .slice(0, 8)
      .map(([name, content]) => `=== FILE: ${name} ===\n${content.slice(0, 6000)}`)
      .join('\n\n');

    const systemPrompt = `You are a Principal Full-Stack Software Engineer modifying a multi-file web application.
Topic: "${topic}"
Tech Stack: "${techStack}"

CRITICAL SMART-PLACEMENT RULES:
1. Automatically decide WHICH file(s) the user's requested change belongs in:
   - If the user asks for a new page/module (e.g. "Add a lab results page"), CREATE a new file like "public/lab_results.html" AND update the navigation bar in existing "public/*.html" files so the new page is linked everywhere!
   - If the user asks for a backend/API/database change, update "server.py" / "server.js" and/or "database/schema.sql".
   - If the user asks for a UI/JS tweak, update the appropriate "public/*.html" file(s).
2. Output COMPLETE file contents for every file you create or modify (NO "..." or TODO placeholders).
3. Return strictly valid JSON matching this schema:
{
  "explanation": "Clear summary of which files were updated/created and why",
  "primaryFile": "The main file path to focus in the editor",
  "updatedFiles": {
    "path/to/file1": "FULL file content",
    "path/to/file2": "FULL file content"
  }
}`;

    const userPrompt = `USER CHANGE REQUEST:
"${prompt.trim()}"

CURRENT PROJECT FILES:
${fileInventory}

CURRENTLY VIEWED FILE: ${fileName}

PROJECT FILE CONTENTS:
${relevantContext}`;

    const aiRes = await generateAcademicAI({
      prompt: userPrompt,
      systemPrompt,
      temperature: 0.3,
      maxTokens: 7500,
    });

    let jsonStr = aiRes.content.trim();
    if (jsonStr.startsWith('```json')) {
      jsonStr = jsonStr.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (jsonStr.startsWith('```')) {
      jsonStr = jsonStr.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }

    let parsed: any = null;
    try {
      parsed = JSON.parse(jsonStr);
    } catch {
      const match = jsonStr.match(/\{[\s\S]*\}/);
      if (match) {
        parsed = JSON.parse(match[0]);
      }
    }

    let updatedFiles: Record<string, string> = {};
    if (parsed?.updatedFiles && typeof parsed.updatedFiles === 'object') {
      for (const [k, v] of Object.entries(parsed.updatedFiles)) {
        if (typeof v === 'string' && v.trim().length > 20) {
          updatedFiles[k] = v;
        }
      }
    } else if (parsed?.modifiedCode && typeof parsed.modifiedCode === 'string') {
      updatedFiles[parsed.fileName || fileName] = parsed.modifiedCode;
    }

    if (Object.keys(updatedFiles).length === 0) {
      throw new Error('AI did not return valid updated file contents.');
    }

    // Verify all updated files together with existing project files
    const mergedProject = { ...(allFiles as Record<string, string>), ...updatedFiles };
    const verification = await verifyProjectFiles(mergedProject);
    if (!verification.passed) {
      const errMsg = verification.checks.find((c) => !c.passed)?.error || 'Syntax verification failed';
      return NextResponse.json(
        {
          success: false,
          error: `AI change failed automated verification (${errMsg}). Your previous working files were preserved.`,
        },
        { status: 422 }
      );
    }

    const deductResult = await deductUserCredits(user.id, 'softwareBuilder', 1);
    const remainingCredits = deductResult.success ? deductResult.remainingCredits : dbUser.credits;
    const primaryFile = parsed?.primaryFile || Object.keys(updatedFiles)[0] || fileName;

    return NextResponse.json({
      success: true,
      fileName: primaryFile,
      explanation: parsed?.explanation || `Updated ${Object.keys(updatedFiles).join(', ')} based on your request.`,
      modifiedCode: updatedFiles[primaryFile] || Object.values(updatedFiles)[0],
      updatedFiles,
      verification,
      remainingCredits,
    });
  } catch (error: any) {
    console.error('Code modification error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to modify code' },
      { status: 500 }
    );
  }
}
