import { NextRequest, NextResponse } from 'next/server';
import { generateAcademicAI, AIResponse } from '@/lib/ai';
import { getCurrentUser } from '@/lib/auth';
import { deductUserCredits, getUserById } from '@/lib/db';
import { autoArchiveProject } from '@/lib/credits';
import { verifyProjectFiles } from '@/lib/codeVerifier';
import {
  detectDomainBlueprint,
  generateSchemaSql,
  generateSeedSql,
  generateBackendCode,
  generateFrontendHtml,
  generateManifestAndLaunchers,
  DomainBlueprint,
} from '@/lib/domainSoftwareGenerator';

async function callAIWithCascade(
  prompt: string,
  opts: { temperature?: number; maxTokens?: number; timeoutMs?: number } = {}
): Promise<AIResponse | null> {
  const providers: Array<'gemini' | 'openrouter' | 'groq'> = ['gemini', 'openrouter', 'groq'];
  const timeoutMs = opts.timeoutMs ?? 45000;

  for (const provider of providers) {
    try {
      const res = await Promise.race([
        generateAcademicAI({
          prompt,
          temperature: opts.temperature ?? 0.4,
          maxTokens: opts.maxTokens ?? 6000,
          preferredProvider: provider,
        }),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), timeoutMs)),
      ]);
      if (res && res.provider !== 'codethesis-academic-heuristic' && res.content && res.content.trim().length > 80) {
        return res;
      }
    } catch {
      // try next provider
    }
  }
  return null;
}

function cleanCodeOutput(raw: string): string {
  let s = raw.trim();
  s = s.replace(/^```[a-zA-Z]*\s*\n?/, '').replace(/\n?\s*```$/, '').trim();
  return s;
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: 'Authentication required. Please sign in to synthesize turnkey software.',
        },
        { status: 401 }
      );
    }

    const dbUser = await getUserById(user.id);
    if (!dbUser || dbUser.credits < 2) {
      return NextResponse.json(
        {
          success: false,
          error: 'Insufficient academic credits. Synthesizing turnkey software requires 2 credits.',
          currentBalance: dbUser?.credits ?? 0,
        },
        { status: 402 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const {
      topic = 'Academic Enterprise System',
      description = '',
      techStack = 'Python (Zero-Pip) + SQLite',
      course = 'Computer Science',
      features = {},
      architectureAnswers = {},
      spec = null,
    } = body;

    if (!topic || topic.trim().length < 3) {
      return NextResponse.json(
        { success: false, error: 'Please provide a valid application topic.' },
        { status: 400 }
      );
    }

    const cleanTopic = topic.trim();
    const effectiveStack = techStack || 'Python (Zero-Pip) + SQLite';

    const specContext = spec
      ? `\nUSER PROPOSAL / SPECIFICATION:\n${typeof spec === 'string' ? spec : JSON.stringify(spec).slice(0, 1000)}`
      : '';
    const descContext = description ? `\nADDITIONAL DESCRIPTION:\n${String(description).slice(0, 600)}` : '';
    const answersContext =
      architectureAnswers && Object.keys(architectureAnswers).length > 0
        ? `\nUSER-SPECIFIED ARCHITECTURAL & DEFENSE DECISIONS:\n${Object.entries(architectureAnswers)
            .map(([k, v]) => `- ${k.replace(/_/g, ' ').toUpperCase()}: "${v}"`)
            .join('\n')}\nCRITICAL: Incorporate these exact architectural decisions into schemaFields, workflowActions, categories, and entities.`
        : '';

    const aiArchitectPrompt = `You are a Principal Software Architect synthesizing turnkey university degree software.
PROJECT TOPIC: "${cleanTopic}"
TARGET TECH STACK: "${effectiveStack}"
DEPARTMENT: "${course}"
${descContext}
${specContext}
${answersContext}

CRITICAL ARCHITECTURE REQUIREMENT:
Design a REAL, highly specific, authentic software blueprint specifically tailored for "${cleanTopic}".
Strictly NEVER use generic placeholders like "Record", "Item", "Entry", "Data1".
Always use authentic domain-specific entities (e.g., if Poultry Farm: "FlockBatch", "EggIncubation"; if Court/Judiciary: "LegalCase", "CourtHearing"; if Hospital/Blood Bank: "BloodDonor", "TransfusionBatch").

Respond strictly in valid JSON matching this schema:
{
  "systemName": "Formal authoritative system title",
  "tagline": "Clear professional summary of the software purpose and capabilities",
  "category": "Domain classification",
  "primaryEntity": "Singular domain entity name",
  "primaryEntityPlural": "Plural domain entity name",
  "secondaryEntity": "Secondary entity name",
  "kpis": [
    {"label": "KPI 1 Label", "value": "Metric value", "change": "+14% this month", "icon": "Activity"},
    {"label": "KPI 2 Label", "value": "Metric value", "change": "Operational status", "icon": "CheckCircle"},
    {"label": "KPI 3 Label", "value": "Metric value", "change": "Pending items", "icon": "Clock"},
    {"label": "KPI 4 Label", "value": "Metric value", "change": "Efficiency rating", "icon": "TrendingUp"}
  ],
  "schemaFields": [
    {"name": "field_name_in_snake_case", "type": "TEXT", "label": "Field Label", "sample": "Sample Value", "required": true},
    {"name": "category", "type": "TEXT", "label": "Category / Type", "sample": "Standard", "required": true},
    {"name": "metric_value", "type": "REAL", "label": "Key Numeric Metric", "sample": "75.5"},
    {"name": "assigned_to", "type": "TEXT", "label": "Responsible Person / Officer", "sample": "Officer In Charge"},
    {"name": "status", "type": "TEXT", "label": "Status", "sample": "Active", "required": true}
  ],
  "categories": ["Category A", "Category B", "Category C", "Category D"],
  "statuses": ["Active", "Completed", "Pending", "Flagged"],
  "workflowActions": ["Approve Entity", "Verify Compliance", "Export Report"],
  "seedRecords": [
    {"id": 1, "field_name_in_snake_case": "Realistic domain value 1", "category": "Category A", "metric_value": 85.0, "assigned_to": "Engr. A. T. Sulaiman", "status": "Active"},
    {"id": 2, "field_name_in_snake_case": "Realistic domain value 2", "category": "Category B", "metric_value": 92.5, "assigned_to": "Dr. Chidi N. Okoro", "status": "Completed"},
    {"id": 3, "field_name_in_snake_case": "Realistic domain value 3", "category": "Category A", "metric_value": 78.0, "assigned_to": "Hajiya Maryam Sani", "status": "Pending"},
    {"id": 4, "field_name_in_snake_case": "Realistic domain value 4", "category": "Category C", "metric_value": 64.2, "assigned_to": "Mr. Olumide Adeleke", "status": "Active"},
    {"id": 5, "field_name_in_snake_case": "Realistic domain value 5", "category": "Category B", "metric_value": 91.0, "assigned_to": "Barrister Fatima Bello", "status": "Completed"}
  ]
}`;

    let blueprint: DomainBlueprint | null = null;
    let aiProviderUsed = 'heuristic';

    try {
      const aiRes = await callAIWithCascade(aiArchitectPrompt, { temperature: 0.35, maxTokens: 3500, timeoutMs: 40000 });
      if (aiRes) {
        const jsonMatch = aiRes.content.match(/\{[\s\S]*\}/);
        const jsonStr = jsonMatch ? jsonMatch[0] : aiRes.content.trim();
        const parsed = JSON.parse(jsonStr);
        if (parsed.systemName && parsed.primaryEntityPlural && Array.isArray(parsed.schemaFields)) {
          aiProviderUsed = `${aiRes.provider} (${aiRes.model})`;
          blueprint = {
            domainKey: parsed.primaryEntityPlural.toLowerCase().replace(/[^a-z0-9]/g, '_'),
            category: parsed.category || course || 'Applied Software Systems',
            systemName: parsed.systemName,
            tagline: parsed.tagline || `Automated data processing and management for ${cleanTopic}`,
            primaryEntity: parsed.primaryEntity || 'Record',
            primaryEntityPlural: parsed.primaryEntityPlural,
            secondaryEntity: parsed.secondaryEntity || `${parsed.primaryEntity || 'Record'} Audit Log`,
            kpis:
              Array.isArray(parsed.kpis) && parsed.kpis.length >= 2
                ? parsed.kpis
                : [
                    { label: `Total ${parsed.primaryEntityPlural}`, value: '142', change: '+12% this month', icon: 'Folder' },
                    { label: 'Completed Workflows', value: '1,029', change: '100% verified', icon: 'CheckCircle' },
                    { label: 'Pending Reviews', value: '8 Items', change: 'Action required', icon: 'Clock' },
                    { label: 'System Uptime', value: '99.98%', change: 'Operational integrity', icon: 'Activity' },
                  ],
            schemaFields: parsed.schemaFields,
            categories: Array.isArray(parsed.categories) ? parsed.categories : ['Standard', 'Priority', 'Audit', 'Special'],
            statuses: Array.isArray(parsed.statuses) ? parsed.statuses : ['Active', 'Completed', 'Pending', 'Flagged'],
            seedRecords: Array.isArray(parsed.seedRecords) && parsed.seedRecords.length > 0 ? parsed.seedRecords : [],
            workflowActions:
              Array.isArray(parsed.workflowActions) && parsed.workflowActions.length > 0
                ? parsed.workflowActions
                : [`Approve ${parsed.primaryEntity || 'Record'}`, 'Export CSV', 'Generate Audit Report'],
          };
        }
      }
    } catch (aiErr) {
      console.warn('AI Architecture synthesis error, utilizing heuristic blueprint:', aiErr);
    }

    if (!blueprint) {
      blueprint = detectDomainBlueprint(cleanTopic, course);
    }

    if (architectureAnswers && typeof architectureAnswers === 'object' && Object.keys(architectureAnswers).length > 0) {
      blueprint.userDecisions = architectureAnswers;
    }

    if (!blueprint.seedRecords || blueprint.seedRecords.length === 0) {
      blueprint.seedRecords = [
        {
          id: 1,
          [blueprint.schemaFields[0]?.name || 'title']: `${blueprint.primaryEntity} Primary Alpha Unit`,
          category: blueprint.categories[0] || 'Standard',
          status: blueprint.statuses[0] || 'Active',
          date_logged: '2026-11-15',
        },
        {
          id: 2,
          [blueprint.schemaFields[0]?.name || 'title']: `${blueprint.primaryEntity} Verification Cohort`,
          category: blueprint.categories[1] || 'Priority',
          status: blueprint.statuses[1] || 'Completed',
          date_logged: '2026-11-16',
        },
      ];
    }

    const stackLower = effectiveStack.toLowerCase();
    const backendFileName = stackLower.includes('node')
      ? 'server.js'
      : stackLower.includes('php')
        ? 'index.php'
        : stackLower.includes('fastapi')
          ? 'main.py'
          : 'server.py';

    const frontendCodePrompt = `You are a Senior Full-Stack UI Engineer. Build a complete, self-contained, interactive single-file web application (public/index.html) for:
SYSTEM NAME: "${blueprint.systemName}"
TOPIC: "${cleanTopic}"
TAGLINE: "${blueprint.tagline}"
PRIMARY ENTITY: "${blueprint.primaryEntity}" (Plural: "${blueprint.primaryEntityPlural}")
SCHEMA FIELDS: ${JSON.stringify(blueprint.schemaFields)}
CATEGORIES: ${JSON.stringify(blueprint.categories)}
STATUSES: ${JSON.stringify(blueprint.statuses)}
INITIAL RECORDS: ${JSON.stringify(blueprint.seedRecords)}
${answersContext}

STRICT CODE QUALITY REQUIREMENTS:
1. Output ONLY raw HTML starting with <!DOCTYPE html> and ending with </html> (NO markdown code fences, NO explanation).
2. Include <script src="https://cdn.tailwindcss.com"></script> in <head>.
3. Design a bespoke, authentic UI tailored specifically to "${cleanTopic}" — DO NOT use generic templates or TODOs.
4. Include domain-specific navigation tabs (Dashboard Overview, ${blueprint.primaryEntityPlural} Management, Analytics & Reports, Audit Trail), interactive KPI cards, live search/filter, a working "Add New ${blueprint.primaryEntity}" modal/form, status transition buttons (Approve/Flag/Delete), and CSV export.
5. Use vanilla JavaScript with localStorage persistence (seeded with INITIAL RECORDS) AND fetch('/api/records') fallback so it works 100% interactively in both standalone preview and live server mode.
6. Every JS function, event listener, and closing tag must be complete with ZERO syntax errors and ZERO placeholder comments.`;

    const backendCodePrompt = `You are a Principal Backend Engineer. Write a complete, clean, runnable ${effectiveStack} backend file (${backendFileName}) for:
SYSTEM NAME: "${blueprint.systemName}"
TOPIC: "${cleanTopic}"
PRIMARY ENTITY: "${blueprint.primaryEntity}"
SCHEMA FIELDS: ${JSON.stringify(blueprint.schemaFields)}
${answersContext}

STRICT CODE QUALITY REQUIREMENTS:
1. Output ONLY raw, complete source code for ${backendFileName} (NO markdown fences, NO explanation, NO TODOs or "..." placeholders).
2. Implement SQLite persistence (database.db), serving static files from ./public, and REST endpoints:
   - GET /api/health
   - GET /api/records (list & search)
   - POST /api/records (create with validation)
   - PATCH /api/records/:id (update status/fields)
   - DELETE /api/records/:id
   - GET /api/stats (domain-specific KPIs)
3. Ensure zero syntax errors, proper imports, and clean error handling.`;

    const [aiFrontendRes, aiBackendRes] = await Promise.all([
      callAIWithCascade(frontendCodePrompt, { temperature: 0.4, maxTokens: 7500, timeoutMs: 55000 }),
      callAIWithCascade(backendCodePrompt, { temperature: 0.3, maxTokens: 4500, timeoutMs: 45000 }),
    ]);

    const files: Record<string, string> = {};
    files['database/schema.sql'] = generateSchemaSql(blueprint, cleanTopic);
    files['database/seed_data.sql'] = generateSeedSql(blueprint, cleanTopic);
    files['database/setup_db.py'] = `import sqlite3, os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(BASE_DIR, "database.db")
SCHEMA_PATH = os.path.join(BASE_DIR, "database", "schema.sql")
SEED_PATH = os.path.join(BASE_DIR, "database", "seed_data.sql")

def init_db():
    conn = sqlite3.connect(DB_PATH)
    with open(SCHEMA_PATH, "r", encoding="utf-8") as f:
        conn.executescript(f.read())
    with open(SEED_PATH, "r", encoding="utf-8") as f:
        conn.executescript(f.read())
    conn.commit()
    conn.close()
    print("[OK] Database initialized at", DB_PATH)

if __name__ == "__main__":
    init_db()
`;

    const fallbackBackend = generateBackendCode(blueprint, cleanTopic, effectiveStack);
    let aiCodeUsed = false;

    if (aiBackendRes && aiBackendRes.content.trim().length > 450) {
      files[backendFileName] = cleanCodeOutput(aiBackendRes.content);
      aiCodeUsed = true;
      aiProviderUsed = `${aiBackendRes.provider} (${aiBackendRes.model})`;
    } else {
      files[fallbackBackend.fileName] = fallbackBackend.code;
    }

    const aiHtml = aiFrontendRes ? cleanCodeOutput(aiFrontendRes.content) : '';
    if (aiHtml.length > 1200 && /<html/i.test(aiHtml) && /<script/i.test(aiHtml)) {
      files['public/index.html'] = aiHtml;
      aiCodeUsed = true;
      aiProviderUsed = `${aiFrontendRes!.provider} (${aiFrontendRes!.model})`;
    } else {
      files['public/index.html'] = generateFrontendHtml(blueprint, cleanTopic, effectiveStack);
    }

    const extras = generateManifestAndLaunchers(blueprint, cleanTopic, effectiveStack);
    Object.assign(files, extras);

    // 3. Automated Code Verification & Self-Repair Loop (Zero Junk Code Guarantee)
    let verification = await verifyProjectFiles(files);
    const repairedFiles: string[] = [];

    if (!verification.passed) {
      // Attempt 1-shot AI self-repair on failed AI files, else fall back cleanly to verified domain generator
      for (const failedFile of verification.failedFiles) {
        const failedCheck = verification.checks.find((c) => c.file === failedFile && !c.passed);
        const errMsg = failedCheck?.error || 'Syntax or completeness check failed';

        if (failedFile === 'public/index.html') {
          const repairRes = await callAIWithCascade(
            `Fix the following HTML/JS error in public/index.html: "${errMsg}".\nReturn ONLY the complete, fixed raw HTML starting with <!DOCTYPE html> and ending with </html>:\n\n${files['public/index.html'].slice(0, 14000)}`,
            { temperature: 0.2, maxTokens: 7500, timeoutMs: 40000 }
          );
          if (repairRes) {
            files['public/index.html'] = cleanCodeOutput(repairRes.content);
            repairedFiles.push('public/index.html (AI repaired)');
          }
        } else if (failedFile === backendFileName) {
          const repairRes = await callAIWithCascade(
            `Fix the following error in ${backendFileName}: "${errMsg}".\nReturn ONLY the complete, fixed raw source code with no markdown fences:\n\n${files[backendFileName].slice(0, 10000)}`,
            { temperature: 0.2, maxTokens: 4500, timeoutMs: 35000 }
          );
          if (repairRes) {
            files[backendFileName] = cleanCodeOutput(repairRes.content);
            repairedFiles.push(`${backendFileName} (AI repaired)`);
          }
        }
      }

      // Re-verify after AI repair; if still failing, swap ONLY the still-failing file with verified domain generator
      verification = await verifyProjectFiles(files);
      if (!verification.passed) {
        for (const stillFailed of verification.failedFiles) {
          if (stillFailed === 'public/index.html') {
            files['public/index.html'] = generateFrontendHtml(blueprint, cleanTopic, effectiveStack);
            repairedFiles.push('public/index.html (verified fallback)');
          } else if (stillFailed === backendFileName) {
            files[fallbackBackend.fileName] = fallbackBackend.code;
            repairedFiles.push(`${fallbackBackend.fileName} (verified fallback)`);
          } else if (stillFailed === 'database/schema.sql') {
            files['database/schema.sql'] = generateSchemaSql(blueprint, cleanTopic);
            files['database/seed_data.sql'] = generateSeedSql(blueprint, cleanTopic);
            repairedFiles.push('database/schema.sql (verified fallback)');
          }
        }
        verification = await verifyProjectFiles(files);
      }
    }

    let remainingCredits: number | undefined;
    if (user) {
      try {
        const deductResult = await deductUserCredits(user.id, 'softwareBuilder');
        if (deductResult.success) {
          remainingCredits = deductResult.remainingCredits;
        }
        await autoArchiveProject({
          userId: user.id,
          toolId: 'software-builder',
          title: cleanTopic,
          course,
          institution: 'Turnkey Software Prototype',
          summary: `${blueprint.systemName} (${effectiveStack}) — ${blueprint.tagline}`,
          fileType: 'zip',
          metadata: {
            techStack: effectiveStack,
            aiGenerated: aiCodeUsed,
            aiProvider: aiProviderUsed,
            verificationPassed: verification.passed,
          },
        });
      } catch (deductErr) {
        console.warn('Credits deduction error on build-software:', deductErr);
      }
    }

    return NextResponse.json({
      success: true,
      topic: cleanTopic,
      techStack: effectiveStack,
      aiGenerated: aiCodeUsed,
      aiProvider: aiProviderUsed,
      verification: {
        ...verification,
        repairedFiles,
      },
      remainingCredits,
      blueprint: {
        category: blueprint.category,
        systemName: blueprint.systemName,
        tagline: blueprint.tagline,
        primaryEntity: blueprint.primaryEntity,
        primaryEntityPlural: blueprint.primaryEntityPlural,
        kpis: blueprint.kpis,
      },
      files,
    });
  } catch (error: any) {
    console.error('Software synthesis error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to synthesize software' },
      { status: 500 }
    );
  }
}
