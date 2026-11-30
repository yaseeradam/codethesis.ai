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

export type PageTier = 'standard' | 'complete' | 'enterprise';

const TIER_CONFIG: Record<PageTier, { pageCount: number; credits: number; label: string }> = {
  standard: { pageCount: 4, credits: 2, label: 'Standard Prototype (4 Pages)' },
  complete: { pageCount: 7, credits: 4, label: 'Complete System (7 Pages)' },
  enterprise: { pageCount: 10, credits: 6, label: 'Enterprise Suite (10 Pages)' },
};

interface PlannedPage {
  fileName: string; // e.g. public/index.html, public/triage.html
  navLabel: string; // e.g. Home, Triage Queue
  title: string;
  purpose: string;
}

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

function buildFallbackPages(bp: DomainBlueprint, count: number): PlannedPage[] {
  const slug = bp.domainKey.replace(/[^a-z0-9]/g, '_') || 'records';
  const pool: PlannedPage[] = [
    { fileName: 'public/index.html', navLabel: 'Overview', title: `${bp.systemName} — Overview`, purpose: `Main operational dashboard, KPIs, and ${bp.primaryEntityPlural} management` },
    { fileName: 'public/login.html', navLabel: 'Sign In', title: `${bp.systemName} — Portal Login`, purpose: 'Role-based authentication portal with pre-seeded demo credentials' },
    { fileName: `public/${slug}.html`, navLabel: bp.primaryEntityPlural.slice(0, 16), title: `${bp.primaryEntityPlural} Registry`, purpose: `Full ${bp.primaryEntity} registration, search, filtering, and status updates` },
    { fileName: 'public/reports.html', navLabel: 'Reports & Print', title: `Reports & Printable Summary`, purpose: 'Domain analytics, CSV export, and printable defense report' },
    { fileName: 'public/workflow.html', navLabel: (bp.workflowActions[0] || 'Workflows').slice(0, 16), title: `${bp.secondaryEntity} Workspace`, purpose: `Specialized workflow execution for ${bp.secondaryEntity}` },
    { fileName: 'public/audit.html', navLabel: 'Audit Trail', title: 'Security & Activity Audit Trail', purpose: 'Chronological ledger of user actions and system verification events' },
    { fileName: 'public/users.html', navLabel: 'Staff & Roles', title: 'Staff & Role Access Control', purpose: 'Manage operators, roles, and permissions' },
    { fileName: 'public/analytics.html', navLabel: 'Analytics', title: 'Operational Telemetry & Charts', purpose: 'Visual breakdown by category and status' },
    { fileName: 'public/settings.html', navLabel: 'Settings', title: 'System Configuration', purpose: 'Configure domain rules, backup, and institution profile' },
    { fileName: 'public/help.html', navLabel: 'User Guide', title: 'System Documentation & Help', purpose: 'Interactive guide for examiners and end users' },
  ];
  return pool.slice(0, count);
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

    const body = await req.json().catch(() => ({}));
    const {
      topic = 'Academic Enterprise System',
      description = '',
      userRoles = '',
      techStack = 'Python (Zero-Pip) + SQLite',
      course = 'Computer Science',
      pageTier = 'standard',
      architectureAnswers = {},
      spec = null,
    } = body;

    const resolvedTier: PageTier = (pageTier in TIER_CONFIG ? pageTier : 'standard') as PageTier;
    const tierCfg = TIER_CONFIG[resolvedTier];

    const dbUser = await getUserById(user.id);
    if (!dbUser || dbUser.credits < tierCfg.credits) {
      return NextResponse.json(
        {
          success: false,
          error: `Insufficient academic credits. ${tierCfg.label} requires ${tierCfg.credits} credits, but your balance is ${dbUser?.credits ?? 0}.`,
          requiredCredits: tierCfg.credits,
          currentBalance: dbUser?.credits ?? 0,
        },
        { status: 402 }
      );
    }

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
    const rolesContext = userRoles ? `\nTARGET USER ROLES / ACTORS:\n${String(userRoles).slice(0, 200)}` : '';
    const answersContext =
      architectureAnswers && Object.keys(architectureAnswers).length > 0
        ? `\nUSER-SPECIFIED ARCHITECTURAL DECISIONS:\n${Object.entries(architectureAnswers)
            .map(([k, v]) => `- ${k.replace(/_/g, ' ').toUpperCase()}: "${v}"`)
            .join('\n')}`
        : '';

    // 1. AI Product Architect: Designs unique domain blueprint, visual theme, demo credentials, AND custom N pages
    const aiArchitectPrompt = `You are a Principal Software Architect designing a unique, complete ${tierCfg.pageCount}-page web application.
PROJECT TOPIC: "${cleanTopic}"
TARGET TECH STACK: "${effectiveStack}"
DEPARTMENT: "${course}"
REQUIRED PAGE COUNT: Exactly ${tierCfg.pageCount} distinct HTML pages!
${descContext}
${rolesContext}
${specContext}
${answersContext}

CRITICAL UNIQUENESS RULES:
1. Design pages specifically needed for "${cleanTopic}" — NEVER use generic names if domain-specific pages fit better (e.g. a Hospital needs triage.html, consultations.html, pharmacy.html, lab_results.html; a Voting app needs accreditation.html, ballot.html, results_tally.html; a Poultry Farm needs flock_batches.html, feeding_log.html, egg_production.html).
2. Always include "public/index.html" (main landing/dashboard hub) and "public/login.html" (role-based sign-in) as the first two pages, followed by ${tierCfg.pageCount - 2} domain-specific workflow pages under "public/*.html".
3. Pick a unique visual theme (primaryColor hex, accentColor hex, styleTone like "clinical-clean", "fintech-navy", "emerald-agri", "academic-royal").

Respond strictly in valid JSON:
{
  "systemName": "Formal authoritative system title",
  "tagline": "Clear professional summary",
  "category": "Domain classification",
  "primaryEntity": "Singular domain entity (e.g. Patient, Voter, FlockBatch)",
  "primaryEntityPlural": "Plural domain entity",
  "secondaryEntity": "Secondary entity",
  "theme": {
    "primaryColor": "#0f766e",
    "accentColor": "#0284c7",
    "bgTone": "slate-50"
  },
  "demoUsers": {
    "adminEmail": "admin@domain.ng",
    "staffEmail": "staff@domain.ng"
  },
  "pages": [
    {"fileName": "public/index.html", "navLabel": "Dashboard", "title": "Main Hub", "purpose": "..."},
    {"fileName": "public/login.html", "navLabel": "Portal Login", "title": "Sign In", "purpose": "..."}
  ],
  "kpis": [
    {"label": "KPI 1", "value": "142", "change": "+14% this month", "icon": "Activity"},
    {"label": "KPI 2", "value": "98.4%", "change": "Operational", "icon": "CheckCircle"},
    {"label": "KPI 3", "value": "18", "change": "Pending review", "icon": "Clock"},
    {"label": "KPI 4", "value": "1,024", "change": "Verified total", "icon": "TrendingUp"}
  ],
  "schemaFields": [
    {"name": "field_name_snake_case", "type": "TEXT", "label": "Field Label", "sample": "Sample Value", "required": true},
    {"name": "category", "type": "TEXT", "label": "Category", "sample": "Standard", "required": true},
    {"name": "metric_value", "type": "REAL", "label": "Numeric Metric", "sample": "85.0"},
    {"name": "assigned_to", "type": "TEXT", "label": "Assigned Officer", "sample": "Dr. Amina Bello"},
    {"name": "status", "type": "TEXT", "label": "Status", "sample": "Active", "required": true}
  ],
  "categories": ["Cat A", "Cat B", "Cat C", "Cat D"],
  "statuses": ["Active", "Completed", "Pending", "Flagged"],
  "workflowActions": ["Approve", "Verify", "Export Report"],
  "seedRecords": [
    {"id": 1, "field_name_snake_case": "Domain sample 1", "category": "Cat A", "metric_value": 85.0, "assigned_to": "Dr. Amina Bello", "status": "Active"},
    {"id": 2, "field_name_snake_case": "Domain sample 2", "category": "Cat B", "metric_value": 92.5, "assigned_to": "Engr. Chidi Okoro", "status": "Completed"},
    {"id": 3, "field_name_snake_case": "Domain sample 3", "category": "Cat C", "metric_value": 74.0, "assigned_to": "Hajiya Maryam Sani", "status": "Pending"}
  ]
}`;

    let blueprint: DomainBlueprint | null = null;
    let plannedPages: PlannedPage[] = [];
    let theme = { primaryColor: '#1d4ed8', accentColor: '#059669', bgTone: 'slate-50' };
    let demoUsers = { adminEmail: 'admin@codethesis.edu.ng', staffEmail: 'operator@codethesis.edu.ng' };
    let aiProviderUsed = 'heuristic';

    try {
      const aiRes = await callAIWithCascade(aiArchitectPrompt, { temperature: 0.4, maxTokens: 4000, timeoutMs: 40000 });
      if (aiRes) {
        const jsonMatch = aiRes.content.match(/\{[\s\S]*\}/);
        const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : aiRes.content.trim());
        if (parsed.systemName && parsed.primaryEntityPlural && Array.isArray(parsed.schemaFields)) {
          aiProviderUsed = `${aiRes.provider} (${aiRes.model})`;
          if (parsed.theme?.primaryColor) theme = { ...theme, ...parsed.theme };
          if (parsed.demoUsers?.adminEmail) demoUsers = { ...demoUsers, ...parsed.demoUsers };
          blueprint = {
            domainKey: parsed.primaryEntityPlural.toLowerCase().replace(/[^a-z0-9]/g, '_'),
            category: parsed.category || course || 'Applied Software Systems',
            systemName: parsed.systemName,
            tagline: parsed.tagline || `Automated workflow platform for ${cleanTopic}`,
            primaryEntity: parsed.primaryEntity || 'Entity',
            primaryEntityPlural: parsed.primaryEntityPlural,
            secondaryEntity: parsed.secondaryEntity || `${parsed.primaryEntity || 'Entity'} Log`,
            kpis: Array.isArray(parsed.kpis) && parsed.kpis.length >= 2 ? parsed.kpis : [],
            schemaFields: parsed.schemaFields,
            categories: Array.isArray(parsed.categories) ? parsed.categories : ['Standard', 'Priority', 'Review'],
            statuses: Array.isArray(parsed.statuses) ? parsed.statuses : ['Active', 'Completed', 'Pending'],
            seedRecords: Array.isArray(parsed.seedRecords) ? parsed.seedRecords : [],
            workflowActions: Array.isArray(parsed.workflowActions) ? parsed.workflowActions : ['Approve', 'Verify', 'Export'],
          };
          if (Array.isArray(parsed.pages) && parsed.pages.length >= 2) {
            plannedPages = parsed.pages.slice(0, tierCfg.pageCount).map((p: any, idx: number) => {
              let fn = String(p.fileName || `public/page_${idx + 1}.html`).replace(/^\/+/, '');
              if (!fn.startsWith('public/')) fn = `public/${fn}`;
              if (!fn.endsWith('.html')) fn = `${fn}.html`;
              return {
                fileName: idx === 0 ? 'public/index.html' : idx === 1 ? 'public/login.html' : fn,
                navLabel: String(p.navLabel || `Module ${idx + 1}`).slice(0, 20),
                title: String(p.title || `${blueprint!.systemName}`),
                purpose: String(p.purpose || 'Domain workflow module'),
              };
            });
          }
        }
      }
    } catch (err) {
      console.warn('AI Architect error, falling back to domain blueprint:', err);
    }

    if (!blueprint) {
      blueprint = detectDomainBlueprint(cleanTopic, course);
    }
    if (architectureAnswers && typeof architectureAnswers === 'object' && Object.keys(architectureAnswers).length > 0) {
      blueprint.userDecisions = architectureAnswers;
    }
    if (!blueprint.kpis || blueprint.kpis.length < 2) {
      blueprint.kpis = [
        { label: `Total ${blueprint.primaryEntityPlural}`, value: '142', change: '+12% MoM', icon: 'Folder' },
        { label: 'Completed Workflows', value: '1,029', change: '100% verified', icon: 'CheckCircle' },
        { label: 'Pending Reviews', value: '8', change: 'Action required', icon: 'Clock' },
        { label: 'System Uptime', value: '99.98%', change: 'Operational', icon: 'Activity' },
      ];
    }
    if (!blueprint.seedRecords || blueprint.seedRecords.length === 0) {
      blueprint.seedRecords = [
        { id: 1, [blueprint.schemaFields[0]?.name || 'title']: `${blueprint.primaryEntity} Unit Alpha`, category: blueprint.categories[0] || 'Standard', status: blueprint.statuses[0] || 'Active', date_logged: '2026-11-15' },
        { id: 2, [blueprint.schemaFields[0]?.name || 'title']: `${blueprint.primaryEntity} Unit Beta`, category: blueprint.categories[1] || 'Priority', status: blueprint.statuses[1] || 'Completed', date_logged: '2026-11-16' },
      ];
    }

    const fallbackPages = buildFallbackPages(blueprint, tierCfg.pageCount);
    while (plannedPages.length < tierCfg.pageCount) {
      const nextFallback = fallbackPages[plannedPages.length];
      if (nextFallback && !plannedPages.some((p) => p.fileName === nextFallback.fileName)) {
        plannedPages.push(nextFallback);
      } else {
        plannedPages.push({
          fileName: `public/module_${plannedPages.length + 1}.html`,
          navLabel: `Module ${plannedPages.length + 1}`,
          title: `${blueprint.systemName} — Module ${plannedPages.length + 1}`,
          purpose: `Extended workflow module for ${blueprint.primaryEntityPlural}`,
        });
      }
    }

    const navLinksDesc = plannedPages
      .map((p) => `- ${p.navLabel} -> href="${p.fileName.replace(/^public\//, '')}" (${p.purpose})`)
      .join('\n');

    const stackLower = effectiveStack.toLowerCase();
    const backendFileName = stackLower.includes('node')
      ? 'server.js'
      : stackLower.includes('php')
        ? 'index.php'
        : stackLower.includes('fastapi')
          ? 'main.py'
          : 'server.py';

    // 2. Synthesize Backend + All Unique Pages in Parallel
    const backendPrompt = `You are a Principal Backend Engineer. Write a complete, runnable ${effectiveStack} backend (${backendFileName}) for:
SYSTEM: "${blueprint.systemName}"
TOPIC: "${cleanTopic}"
PRIMARY ENTITY: "${blueprint.primaryEntity}"
SCHEMA FIELDS: ${JSON.stringify(blueprint.schemaFields)}
DEMO ACCOUNTS: Admin=${demoUsers.adminEmail} (pass: admin123), Staff=${demoUsers.staffEmail} (pass: staff123)

REQUIREMENTS:
1. Output ONLY raw source code for ${backendFileName} (NO markdown fences, NO TODOs).
2. Use SQLite (database.db), serve static files from ./public (including /, /login.html, and all .html files), and implement:
   - GET /api/health
   - POST /api/auth/login (returns user + role + token)
   - POST /api/auth/register
   - GET /api/records (list & search)
   - POST /api/records (create)
   - PATCH /api/records/:id (update status/fields)
   - DELETE /api/records/:id
   - GET /api/stats (KPI summary)`;

    const pagePromises = plannedPages.map(async (page) => {
      const pagePrompt = `You are a Senior Full-Stack UI Engineer building ONE page (${page.fileName}) of a ${tierCfg.pageCount}-page web application.
SYSTEM NAME: "${blueprint!.systemName}"
TOPIC: "${cleanTopic}"
PAGE TITLE: "${page.title}"
PAGE PURPOSE: "${page.purpose}"
THEME: Primary ${theme.primaryColor}, Accent ${theme.accentColor}, Clean modern UI with Tailwind CSS (<script src="https://cdn.tailwindcss.com"></script>).
PRIMARY ENTITY: "${blueprint!.primaryEntity}" (Plural: "${blueprint!.primaryEntityPlural}")
SCHEMA FIELDS: ${JSON.stringify(blueprint!.schemaFields)}
CATEGORIES: ${JSON.stringify(blueprint!.categories)}
STATUSES: ${JSON.stringify(blueprint!.statuses)}
INITIAL RECORDS: ${JSON.stringify(blueprint!.seedRecords)}
DEMO ACCOUNTS: Admin=${demoUsers.adminEmail} / admin123 | Staff=${demoUsers.staffEmail} / staff123

NAVIGATION BAR (MUST include working <a href="..."> links to EVERY page in the app, highlighting "${page.navLabel}" as active):
${navLinksDesc}

STRICT REQUIREMENTS:
1. Output ONLY raw HTML starting with <!DOCTYPE html> and ending with </html> (NO markdown fences, NO TODOs).
2. Make this page genuinely specialized for "${page.purpose}" — do NOT duplicate the same generic table on every page!
   - If this is login.html: build a sleek role-based login/register portal with clickable 1-click "Fill Demo Admin" and "Fill Demo Staff" buttons, saving session to localStorage and calling fetch('/api/auth/login') with localStorage fallback.
   - If this is a reports/print page: include interactive summary stats, CSV export, and a working window.print() button.
   - If this is a workflow/domain page: build interactive forms, status pipelines, filters, and live updates backed by localStorage (shared key "ct_records_${blueprint!.domainKey}") + fetch('/api/records') fallback so data created on one page appears on all other pages!
3. Zero JS syntax errors.`;

      const res = await callAIWithCascade(pagePrompt, { temperature: 0.45, maxTokens: 6500, timeoutMs: 50000 });
      return { fileName: page.fileName, html: res ? cleanCodeOutput(res.content) : '', provider: res?.provider };
    });

    const [aiBackendRes, ...pageResults] = await Promise.all([
      callAIWithCascade(backendPrompt, { temperature: 0.3, maxTokens: 4500, timeoutMs: 45000 }),
      ...pagePromises,
    ]);

    const files: Record<string, string> = {};
    files['database/schema.sql'] = generateSchemaSql(blueprint, cleanTopic);
    files['database/seed_data.sql'] = generateSeedSql(blueprint, cleanTopic);
    files['database/setup_db.py'] = `import sqlite3, os
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
conn = sqlite3.connect(os.path.join(BASE_DIR, "database.db"))
with open(os.path.join(BASE_DIR, "database", "schema.sql"), "r", encoding="utf-8") as f:
    conn.executescript(f.read())
with open(os.path.join(BASE_DIR, "database", "seed_data.sql"), "r", encoding="utf-8") as f:
    conn.executescript(f.read())
conn.commit()
conn.close()
print("[OK] Database initialized.")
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

    const fallbackHtml = generateFrontendHtml(blueprint, cleanTopic, effectiveStack);
    for (const pr of pageResults) {
      if (pr.html.length > 700 && /<html/i.test(pr.html) && /<\/html>/i.test(pr.html)) {
        files[pr.fileName] = pr.html;
        aiCodeUsed = true;
      } else {
        files[pr.fileName] = fallbackHtml;
      }
    }

    const extras = generateManifestAndLaunchers(blueprint, cleanTopic, effectiveStack);
    Object.assign(files, extras);

    // 3. Automated Multi-File Verification & Self-Repair
    let verification = await verifyProjectFiles(files);
    const repairedFiles: string[] = [];

    if (!verification.passed) {
      for (const failedFile of verification.failedFiles) {
        const errMsg = verification.checks.find((c) => c.file === failedFile && !c.passed)?.error || 'Syntax error';
        if (failedFile.endsWith('.html')) {
          const repairRes = await callAIWithCascade(
            `Fix this error in ${failedFile}: "${errMsg}". Return ONLY complete raw HTML (<!DOCTYPE html>...</html>):\n\n${files[failedFile].slice(0, 12000)}`,
            { temperature: 0.2, maxTokens: 6500, timeoutMs: 35000 }
          );
          if (repairRes) {
            files[failedFile] = cleanCodeOutput(repairRes.content);
            repairedFiles.push(`${failedFile} (AI repaired)`);
          }
        } else if (failedFile === backendFileName) {
          const repairRes = await callAIWithCascade(
            `Fix this error in ${backendFileName}: "${errMsg}". Return ONLY complete raw source code:\n\n${files[backendFileName].slice(0, 10000)}`,
            { temperature: 0.2, maxTokens: 4500, timeoutMs: 35000 }
          );
          if (repairRes) {
            files[backendFileName] = cleanCodeOutput(repairRes.content);
            repairedFiles.push(`${backendFileName} (AI repaired)`);
          }
        }
      }

      verification = await verifyProjectFiles(files);
      if (!verification.passed) {
        for (const stillFailed of verification.failedFiles) {
          if (stillFailed.endsWith('.html')) {
            files[stillFailed] = fallbackHtml;
            repairedFiles.push(`${stillFailed} (verified fallback)`);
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

    const deductResult = await deductUserCredits(user.id, 'softwareBuilder', tierCfg.credits);
    const remainingCredits = deductResult.success ? deductResult.remainingCredits : dbUser.credits;

    await autoArchiveProject({
      userId: user.id,
      toolId: 'software-builder',
      title: cleanTopic,
      course,
      institution: 'Turnkey Software Prototype',
      summary: `${blueprint.systemName} (${tierCfg.label}, ${effectiveStack})`,
      fileType: 'zip',
      metadata: {
        techStack: effectiveStack,
        pageTier: resolvedTier,
        pageCount: plannedPages.length,
        aiGenerated: aiCodeUsed,
        aiProvider: aiProviderUsed,
        verificationPassed: verification.passed,
      },
    }).catch(() => {});

    return NextResponse.json({
      success: true,
      topic: cleanTopic,
      techStack: effectiveStack,
      pageTier: resolvedTier,
      pageCount: plannedPages.length,
      pages: plannedPages,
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
