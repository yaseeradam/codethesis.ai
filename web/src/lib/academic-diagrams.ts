// web/src/lib/academic-diagrams.ts
// Programmatic SVG & High-Resolution Vector Diagram Generator for Chapter 3 & Chapter 4
// Generates domain-specific UML diagrams and software UI previews tailored to each student's topic

import sharp from 'sharp';
import { detectDomainBlueprint, DomainBlueprint } from './domainSoftwareGenerator';

function esc(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getContext(topic: string, course?: string): {
  bp: DomainBlueprint;
  safeTopic: string;
  systemShort: string;
  primaryTable: string;
  secondaryTable: string;
  actorRole: string;
} {
  const bp = detectDomainBlueprint(topic || 'Automated System', course);
  const safeTopic = esc((topic || bp.systemName).slice(0, 52));
  const systemShort = esc(bp.systemName.slice(0, 38));
  const primaryTable = bp.primaryEntityPlural
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '') || 'records';
  const secondaryTable = bp.secondaryEntity
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '') || 'transactions';
  const actorRole = bp.category.split('&')[0].trim().split(' ')[0] || 'System';
  return { bp, safeTopic, systemShort, primaryTable, secondaryTable, actorRole };
}

// 1. High-Level Three-Tier System Architecture (Figure 3.1)
export function getArchitectureSvg(topic: string, course = ''): string {
  const { bp, safeTopic, primaryTable, secondaryTable } = getContext(topic, course);
  const action1 = esc((bp.workflowActions[0] || 'Core Processing').slice(0, 26));
  return `
  <svg width="800" height="460" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="blueGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#2563eb" />
        <stop offset="100%" stop-color="#1d4ed8" />
      </linearGradient>
      <linearGradient id="emeraldGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#059669" />
        <stop offset="100%" stop-color="#047857" />
      </linearGradient>
      <linearGradient id="purpleGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#7c3aed" />
        <stop offset="100%" stop-color="#6d28d9" />
      </linearGradient>
      <filter id="shadow" x="-5%" y="-5%" width="110%" height="110%">
        <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#000000" flood-opacity="0.22"/>
      </filter>
    </defs>

    <rect width="800" height="460" fill="#f8fafc" rx="16" />
    <rect x="15" y="15" width="770" height="430" fill="none" stroke="#cbd5e1" stroke-width="1.5" rx="12" stroke-dasharray="4 4"/>

    <text x="400" y="45" font-family="'Times New Roman', serif" font-size="16" font-weight="bold" fill="#0f172a" text-anchor="middle">
      FIGURE 3.1: SYSTEM ARCHITECTURE &amp; THREE-TIER PIPELINE
    </text>
    <text x="400" y="65" font-family="Arial, sans-serif" font-size="11" fill="#64748b" text-anchor="middle">
      ${safeTopic} (${esc(bp.category)})
    </text>

    <!-- TIER 1: CLIENT PRESENTATION TIER -->
    <g transform="translate(40, 90)">
      <rect width="210" height="300" rx="12" fill="#ffffff" stroke="#93c5fd" stroke-width="2" filter="url(#shadow)" />
      <rect width="210" height="38" rx="12" fill="url(#blueGrad)" />
      <text x="105" y="24" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">
        PRESENTATION TIER
      </text>

      <g transform="translate(15, 55)">
        <rect width="180" height="65" rx="8" fill="#eff6ff" stroke="#bfdbfe" />
        <text x="90" y="24" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#1e40af" text-anchor="middle">${esc(bp.primaryEntity.slice(0, 18))} Portal UI</text>
        <text x="90" y="42" font-family="Arial, sans-serif" font-size="9" fill="#3b82f6" text-anchor="middle">HTML5 / Responsive CSS</text>
        <text x="90" y="55" font-family="Arial, sans-serif" font-size="8" fill="#64748b" text-anchor="middle">Cross-Platform Viewport</text>
      </g>

      <g transform="translate(15, 135)">
        <rect width="180" height="65" rx="8" fill="#eff6ff" stroke="#bfdbfe" />
        <text x="90" y="24" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#1e40af" text-anchor="middle">Input Validation Layer</text>
        <text x="90" y="42" font-family="Arial, sans-serif" font-size="9" fill="#3b82f6" text-anchor="middle">Client State Controller</text>
        <text x="90" y="55" font-family="Arial, sans-serif" font-size="8" fill="#64748b" text-anchor="middle">Form Sanitization &amp; Auth</text>
      </g>

      <g transform="translate(15, 215)">
        <rect width="180" height="65" rx="8" fill="#eff6ff" stroke="#bfdbfe" />
        <text x="90" y="24" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#1e40af" text-anchor="middle">Async REST Client</text>
        <text x="90" y="42" font-family="Arial, sans-serif" font-size="9" fill="#3b82f6" text-anchor="middle">Fetch API / JSON Payload</text>
        <text x="90" y="55" font-family="Arial, sans-serif" font-size="8" fill="#64748b" text-anchor="middle">Session Token Handling</text>
      </g>
    </g>

    <!-- ARROW 1: Tier 1 to Tier 2 -->
    <path d="M 250 240 L 295 240" stroke="#0284c7" stroke-width="2.5" stroke-dasharray="4 2" />
    <polygon points="295,235 305,240 295,245" fill="#0284c7" />
    <path d="M 305 255 L 260 255" stroke="#64748b" stroke-width="2" stroke-dasharray="3 3" />
    <polygon points="260,250 250,255 260,260" fill="#64748b" />
    <text x="278" y="230" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#0369a1" text-anchor="middle">HTTP POST</text>
    <text x="278" y="270" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#64748b" text-anchor="middle">JSON (200)</text>

    <!-- TIER 2: APPLICATION LOGIC TIER -->
    <g transform="translate(305, 90)">
      <rect width="210" height="300" rx="12" fill="#ffffff" stroke="#c084fc" stroke-width="2" filter="url(#shadow)" />
      <rect width="210" height="38" rx="12" fill="url(#purpleGrad)" />
      <text x="105" y="24" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">
        APPLICATION TIER
      </text>

      <g transform="translate(15, 55)">
        <rect width="180" height="65" rx="8" fill="#faf5ff" stroke="#e9d5ff" />
        <text x="90" y="24" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#6b21a8" text-anchor="middle">REST API Router</text>
        <text x="90" y="42" font-family="Arial, sans-serif" font-size="9" fill="#7e22ce" text-anchor="middle">Python / Web Server</text>
        <text x="90" y="55" font-family="Arial, sans-serif" font-size="8" fill="#64748b" text-anchor="middle">${esc(bp.primaryEntityPlural.slice(0, 22))} Endpoints</text>
      </g>

      <g transform="translate(15, 135)">
        <rect width="180" height="65" rx="8" fill="#faf5ff" stroke="#e9d5ff" />
        <text x="90" y="24" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#6b21a8" text-anchor="middle">Auth &amp; RBAC Controller</text>
        <text x="90" y="42" font-family="Arial, sans-serif" font-size="9" fill="#7e22ce" text-anchor="middle">Role-Based Access Control</text>
        <text x="90" y="55" font-family="Arial, sans-serif" font-size="8" fill="#64748b" text-anchor="middle">PBKDF2 Password Hashing</text>
      </g>

      <g transform="translate(15, 215)">
        <rect width="180" height="65" rx="8" fill="#faf5ff" stroke="#e9d5ff" />
        <text x="90" y="24" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#6b21a8" text-anchor="middle">${action1}</text>
        <text x="90" y="42" font-family="Arial, sans-serif" font-size="9" fill="#7e22ce" text-anchor="middle">Domain Business Logic</text>
        <text x="90" y="55" font-family="Arial, sans-serif" font-size="8" fill="#64748b" text-anchor="middle">Audit Trail Logger (ACID)</text>
      </g>
    </g>

    <!-- ARROW 2: Tier 2 to Tier 3 -->
    <path d="M 515 240 L 560 240" stroke="#059669" stroke-width="2.5" />
    <polygon points="560,235 570,240 560,245" fill="#059669" />
    <path d="M 570 255 L 525 255" stroke="#64748b" stroke-width="2" stroke-dasharray="3 3" />
    <polygon points="525,250 515,255 525,260" fill="#64748b" />
    <text x="542" y="230" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#047857" text-anchor="middle">SQL Query</text>
    <text x="542" y="270" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#64748b" text-anchor="middle">Cursor Set</text>

    <!-- TIER 3: DATA STORAGE TIER -->
    <g transform="translate(570, 90)">
      <rect width="190" height="300" rx="12" fill="#ffffff" stroke="#6ee7b7" stroke-width="2" filter="url(#shadow)" />
      <rect width="190" height="38" rx="12" fill="url(#emeraldGrad)" />
      <text x="95" y="24" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">
        DATABASE TIER
      </text>

      <g transform="translate(15, 55)">
        <rect width="160" height="65" rx="8" fill="#ecfdf5" stroke="#a7f3d0" />
        <text x="80" y="24" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#065f46" text-anchor="middle">SQLite 3.x Engine</text>
        <text x="80" y="42" font-family="Arial, sans-serif" font-size="9" fill="#047857" text-anchor="middle">Embedded Relational DB</text>
        <text x="80" y="55" font-family="Arial, sans-serif" font-size="8" fill="#64748b" text-anchor="middle">WAL Mode Persistence</text>
      </g>

      <g transform="translate(15, 135)">
        <rect width="160" height="65" rx="8" fill="#ecfdf5" stroke="#a7f3d0" />
        <text x="80" y="24" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#065f46" text-anchor="middle">${esc(primaryTable.toUpperCase().slice(0, 16))}</text>
        <text x="80" y="42" font-family="Arial, sans-serif" font-size="9" fill="#047857" text-anchor="middle">Primary Domain Table</text>
        <text x="80" y="55" font-family="Arial, sans-serif" font-size="8" fill="#64748b" text-anchor="middle">Indexed Primary Keys</text>
      </g>

      <g transform="translate(15, 215)">
        <rect width="160" height="65" rx="8" fill="#ecfdf5" stroke="#a7f3d0" />
        <text x="80" y="24" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#065f46" text-anchor="middle">${esc(secondaryTable.toUpperCase().slice(0, 16))}</text>
        <text x="80" y="42" font-family="Arial, sans-serif" font-size="9" fill="#047857" text-anchor="middle">&amp; AUDIT_LOGS (3NF)</text>
        <text x="80" y="55" font-family="Arial, sans-serif" font-size="8" fill="#64748b" text-anchor="middle">Foreign Key Integrity</text>
      </g>
    </g>

    <text x="400" y="420" font-family="'Times New Roman', serif" font-size="11" font-style="italic" fill="#475569" text-anchor="middle">
      Source: System Architecture Design (2026)
    </text>
  </svg>`;
}

// 2. UML Use Case Diagram (Figure 3.3)
export function getUseCaseSvg(topic: string, course = ''): string {
  const { bp, safeTopic, systemShort, actorRole } = getContext(topic, course);
  const uc2 = esc(`UC2: Manage ${bp.primaryEntity}`.slice(0, 34));
  const uc3 = esc(`UC3: Search ${bp.primaryEntityPlural}`.slice(0, 34));
  const uc4 = esc(`UC4: ${bp.workflowActions[0] || 'Approve Records'}`.slice(0, 34));
  const uc5 = esc(`UC5: ${bp.workflowActions[1] || 'Audit & Reports'}`.slice(0, 34));

  return `
  <svg width="800" height="480" xmlns="http://www.w3.org/2000/svg">
    <rect width="800" height="480" fill="#ffffff" rx="16" />
    <rect x="15" y="15" width="770" height="450" fill="none" stroke="#cbd5e1" stroke-width="1.5" rx="12" />

    <text x="400" y="42" font-family="'Times New Roman', serif" font-size="16" font-weight="bold" fill="#0f172a" text-anchor="middle">
      FIGURE 3.3: UML USE CASE DIAGRAM OF PROPOSED SYSTEM
    </text>
    <text x="400" y="62" font-family="Arial, sans-serif" font-size="11" fill="#64748b" text-anchor="middle">
      Application Context: ${safeTopic}
    </text>

    <rect x="220" y="80" width="360" height="350" rx="10" fill="#f8fafc" stroke="#2563eb" stroke-width="2" stroke-dasharray="6 3" />
    <text x="400" y="105" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#1e40af" text-anchor="middle">
      [${systemShort}]
    </text>

    <!-- Left Actor -->
    <g transform="translate(60, 160)">
      <circle cx="40" cy="30" r="16" fill="#eff6ff" stroke="#2563eb" stroke-width="2" />
      <line x1="40" y1="46" x2="40" y2="90" stroke="#2563eb" stroke-width="2.5" />
      <line x1="15" y1="62" x2="65" y2="62" stroke="#2563eb" stroke-width="2.5" />
      <line x1="40" y1="90" x2="20" y2="135" stroke="#2563eb" stroke-width="2.5" />
      <line x1="40" y1="90" x2="60" y2="135" stroke="#2563eb" stroke-width="2.5" />
      <text x="40" y="155" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#1e293b" text-anchor="middle">${esc(bp.primaryEntity.slice(0, 16))} / User</text>
    </g>

    <!-- Right Actor -->
    <g transform="translate(660, 160)">
      <circle cx="40" cy="30" r="16" fill="#fdf2f8" stroke="#db2777" stroke-width="2" />
      <line x1="40" y1="46" x2="40" y2="90" stroke="#db2777" stroke-width="2.5" />
      <line x1="15" y1="62" x2="65" y2="62" stroke="#db2777" stroke-width="2.5" />
      <line x1="40" y1="90" x2="20" y2="135" stroke="#db2777" stroke-width="2.5" />
      <line x1="40" y1="90" x2="60" y2="135" stroke="#db2777" stroke-width="2.5" />
      <text x="40" y="155" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#1e293b" text-anchor="middle">${esc(actorRole)} Admin</text>
    </g>

    <g transform="translate(260, 125)">
      <ellipse cx="140" cy="22" rx="125" ry="20" fill="#ffffff" stroke="#0284c7" stroke-width="1.8" />
      <text x="140" y="27" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="middle">
        UC1: Role-Based Authentication
      </text>
    </g>

    <g transform="translate(260, 185)">
      <ellipse cx="140" cy="22" rx="125" ry="20" fill="#ffffff" stroke="#0284c7" stroke-width="1.8" />
      <text x="140" y="27" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="middle">
        ${uc2}
      </text>
    </g>

    <g transform="translate(260, 245)">
      <ellipse cx="140" cy="22" rx="125" ry="20" fill="#ffffff" stroke="#0284c7" stroke-width="1.8" />
      <text x="140" y="27" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#0369a1" text-anchor="middle">
        ${uc3}
      </text>
    </g>

    <g transform="translate(260, 305)">
      <ellipse cx="140" cy="22" rx="125" ry="20" fill="#ffffff" stroke="#db2777" stroke-width="1.8" />
      <text x="140" y="27" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#9d174d" text-anchor="middle">
        ${uc4}
      </text>
    </g>

    <g transform="translate(260, 365)">
      <ellipse cx="140" cy="22" rx="125" ry="20" fill="#ffffff" stroke="#db2777" stroke-width="1.8" />
      <text x="140" y="27" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#9d174d" text-anchor="middle">
        ${uc5}
      </text>
    </g>

    <line x1="130" y1="210" x2="260" y2="147" stroke="#2563eb" stroke-width="1.5" />
    <line x1="130" y1="220" x2="260" y2="207" stroke="#2563eb" stroke-width="1.5" />
    <line x1="130" y1="230" x2="260" y2="267" stroke="#2563eb" stroke-width="1.5" />

    <line x1="670" y1="210" x2="540" y2="147" stroke="#db2777" stroke-width="1.5" />
    <line x1="670" y1="220" x2="540" y2="267" stroke="#db2777" stroke-width="1.5" />
    <line x1="670" y1="230" x2="540" y2="327" stroke="#db2777" stroke-width="1.5" />
    <line x1="670" y1="240" x2="540" y2="387" stroke="#db2777" stroke-width="1.5" />

    <text x="400" y="455" font-family="'Times New Roman', serif" font-size="11" font-style="italic" fill="#475569" text-anchor="middle">
      Figure 3.3: UML Actor-Boundary Functional Modeling (2026)
    </text>
  </svg>`;
}

// 3. Relational Entity-Relationship Diagram (ERD) (Figure 3.4)
export function getErdSvg(topic: string, course = ''): string {
  const { bp, primaryTable, secondaryTable } = getContext(topic, course);
  const fields = bp.schemaFields.slice(0, 4);
  const f0 = fields[0] ? `${fields[0].name} : ${fields[0].type}` : 'title : TEXT';
  const f1 = fields[1] ? `${fields[1].name} : ${fields[1].type}` : 'category : TEXT';
  const f2 = fields[2] ? `${fields[2].name} : ${fields[2].type}` : 'reference_no : TEXT';
  const f3 = fields[3] ? `${fields[3].name} : ${fields[3].type}` : 'status : TEXT';

  return `
  <svg width="800" height="460" xmlns="http://www.w3.org/2000/svg">
    <rect width="800" height="460" fill="#ffffff" rx="16" />
    <rect x="15" y="15" width="770" height="430" fill="none" stroke="#cbd5e1" stroke-width="1.5" rx="12" />

    <text x="400" y="42" font-family="'Times New Roman', serif" font-size="16" font-weight="bold" fill="#0f172a" text-anchor="middle">
      FIGURE 3.4: RELATIONAL DATABASE ENTITY-RELATIONSHIP DIAGRAM (3NF)
    </text>

    <!-- ENTITY 1: USERS TABLE -->
    <g transform="translate(45, 90)">
      <rect width="180" height="180" rx="8" fill="#ffffff" stroke="#2563eb" stroke-width="2" />
      <rect width="180" height="30" rx="8" fill="#2563eb" />
      <text x="90" y="20" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">USERS</text>
      <text x="15" y="55" font-family="monospace" font-size="10" fill="#0f172a">PK  id : INTEGER</text>
      <text x="15" y="80" font-family="monospace" font-size="10" fill="#475569">    full_name : TEXT</text>
      <text x="15" y="105" font-family="monospace" font-size="10" fill="#475569">    email : VARCHAR</text>
      <text x="15" y="130" font-family="monospace" font-size="10" fill="#475569">    password_hash : TEXT</text>
      <text x="15" y="155" font-family="monospace" font-size="10" fill="#475569">    role : TEXT</text>
      <text x="15" y="175" font-family="monospace" font-size="9" fill="#94a3b8">    created_at : DATE</text>
    </g>

    <!-- ENTITY 2: PRIMARY DOMAIN TABLE -->
    <g transform="translate(295, 90)">
      <rect width="215" height="195" rx="8" fill="#ffffff" stroke="#059669" stroke-width="2" />
      <rect width="215" height="30" rx="8" fill="#059669" />
      <text x="107" y="20" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#ffffff" text-anchor="middle">${esc(primaryTable.toUpperCase().slice(0, 22))}</text>
      <text x="12" y="55" font-family="monospace" font-size="10" fill="#0f172a">PK  id : INTEGER</text>
      <text x="12" y="80" font-family="monospace" font-size="10" fill="#059669">FK  user_id : INTEGER</text>
      <text x="12" y="105" font-family="monospace" font-size="9" fill="#475569">    ${esc(f0.slice(0, 24))}</text>
      <text x="12" y="130" font-family="monospace" font-size="9" fill="#475569">    ${esc(f1.slice(0, 24))}</text>
      <text x="12" y="155" font-family="monospace" font-size="9" fill="#475569">    ${esc(f2.slice(0, 24))}</text>
      <text x="12" y="175" font-family="monospace" font-size="9" fill="#475569">    ${esc(f3.slice(0, 24))}</text>
      <text x="12" y="190" font-family="monospace" font-size="9" fill="#94a3b8">    created_at : DATE</text>
    </g>

    <!-- ENTITY 3: SECONDARY DOMAIN TABLE -->
    <g transform="translate(570, 90)">
      <rect width="185" height="180" rx="8" fill="#ffffff" stroke="#7c3aed" stroke-width="2" />
      <rect width="185" height="30" rx="8" fill="#7c3aed" />
      <text x="92" y="20" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#ffffff" text-anchor="middle">${esc(secondaryTable.toUpperCase().slice(0, 18))}</text>
      <text x="12" y="55" font-family="monospace" font-size="10" fill="#0f172a">PK  id : INTEGER</text>
      <text x="12" y="80" font-family="monospace" font-size="9" fill="#7c3aed">FK  ${esc(primaryTable.slice(0, 10))}_id : INT</text>
      <text x="12" y="105" font-family="monospace" font-size="10" fill="#475569">    summary : TEXT</text>
      <text x="12" y="130" font-family="monospace" font-size="10" fill="#475569">    reference : VARCHAR</text>
      <text x="12" y="155" font-family="monospace" font-size="10" fill="#475569">    verified_by : TEXT</text>
      <text x="12" y="175" font-family="monospace" font-size="9" fill="#94a3b8">    status : TEXT</text>
    </g>

    <!-- ENTITY 4: AUDIT LOGS TABLE -->
    <g transform="translate(180, 310)">
      <rect width="440" height="100" rx="8" fill="#ffffff" stroke="#d97706" stroke-width="2" />
      <rect width="440" height="28" rx="8" fill="#d97706" />
      <text x="220" y="19" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#ffffff" text-anchor="middle">AUDIT_LOGS (SECURITY &amp; COMPLIANCE)</text>
      <text x="25" y="52" font-family="monospace" font-size="10" fill="#0f172a">PK  id : INTEGER</text>
      <text x="145" y="52" font-family="monospace" font-size="10" fill="#d97706">FK  user_id : INTEGER</text>
      <text x="275" y="52" font-family="monospace" font-size="10" fill="#475569">action : VARCHAR(64)</text>
      <text x="25" y="80" font-family="monospace" font-size="10" fill="#475569">details : TEXT</text>
      <text x="175" y="80" font-family="monospace" font-size="10" fill="#475569">entity_ref : VARCHAR(45)</text>
      <text x="330" y="80" font-family="monospace" font-size="9" fill="#94a3b8">created_at : TIMESTAMP</text>
    </g>

    <path d="M 225 170 L 295 170" stroke="#0284c7" stroke-width="2" />
    <circle cx="230" cy="170" r="3" fill="#0284c7" />
    <path d="M 290 165 L 295 170 L 290 175" fill="none" stroke="#0284c7" stroke-width="2" />
    <text x="260" y="160" font-family="Arial" font-size="9" font-weight="bold" fill="#0369a1" text-anchor="middle">1 : N</text>

    <path d="M 510 170 L 570 170" stroke="#7c3aed" stroke-width="2" />
    <circle cx="515" cy="170" r="3" fill="#7c3aed" />
    <path d="M 565 165 L 570 170 L 565 175" fill="none" stroke="#7c3aed" stroke-width="2" />
    <text x="540" y="160" font-family="Arial" font-size="9" font-weight="bold" fill="#6d28d9" text-anchor="middle">1 : N</text>

    <path d="M 135 270 L 135 340 L 180 340" stroke="#d97706" stroke-width="2" />
    <circle cx="135" cy="275" r="3" fill="#d97706" />
    <path d="M 175 335 L 180 340 L 175 345" fill="none" stroke="#d97706" stroke-width="2" />
    <text x="145" y="325" font-family="Arial" font-size="9" font-weight="bold" fill="#b45309">1 : N</text>

    <text x="400" y="440" font-family="'Times New Roman', serif" font-size="11" font-style="italic" fill="#475569" text-anchor="middle">
      Figure 3.4: Third Normal Form (3NF) Relational Data Model (${esc(bp.category)})
    </text>
  </svg>`;
}

// 4. Chapter 4 Software UI Screenshot: Login Interface (Figure 4.1)
export function getLoginScreenshotSvg(topic: string, course = ''): string {
  const { bp, systemShort } = getContext(topic, course);
  return `
  <svg width="800" height="480" xmlns="http://www.w3.org/2000/svg">
    <rect width="800" height="480" rx="14" fill="#0f172a" />
    <rect width="800" height="40" rx="14" fill="#1e293b" />
    <rect y="26" width="800" height="14" fill="#1e293b" />
    <circle cx="22" cy="20" r="5.5" fill="#ef4444" />
    <circle cx="38" cy="20" r="5.5" fill="#f59e0b" />
    <circle cx="54" cy="20" r="5.5" fill="#10b981" />

    <rect x="180" y="8" width="440" height="24" rx="6" fill="#0f172a" />
    <text x="400" y="24" font-family="monospace" font-size="10" fill="#38bdf8" text-anchor="middle">
      http://localhost:8000/login
    </text>

    <rect x="0" y="40" width="800" height="440" fill="#f8fafc" />

    <g transform="translate(240, 75)">
      <rect width="320" height="350" rx="16" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.5" />
      <circle cx="160" cy="45" r="22" fill="#2563eb" />
      <text x="160" y="52" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#ffffff" text-anchor="middle">CT</text>

      <text x="160" y="90" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="#0f172a" text-anchor="middle">
        ${systemShort}
      </text>
      <text x="160" y="108" font-family="Arial, sans-serif" font-size="10" fill="#64748b" text-anchor="middle">
        ${esc(bp.category)} Portal
      </text>

      <text x="25" y="140" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#334155">Institutional Email</text>
      <rect x="25" y="148" width="270" height="36" rx="8" fill="#f8fafc" stroke="#cbd5e1" />
      <text x="38" y="171" font-family="monospace" font-size="11" fill="#0f172a">admin@${esc(bp.domainKey)}.edu.ng</text>

      <text x="25" y="208" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#334155">Password</text>
      <rect x="25" y="216" width="270" height="36" rx="8" fill="#f8fafc" stroke="#cbd5e1" />
      <text x="38" y="239" font-family="monospace" font-size="12" fill="#0f172a">••••••••••••</text>

      <rect x="25" y="275" width="270" height="38" rx="8" fill="#2563eb" />
      <text x="160" y="299" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#ffffff" text-anchor="middle">
        Sign In to ${esc(bp.primaryEntity)} Portal
      </text>

      <text x="160" y="332" font-family="Arial, sans-serif" font-size="9" fill="#94a3b8" text-anchor="middle">
        Protected by PBKDF2 Password Hashing &amp; SQLite Row Locking
      </text>
    </g>
  </svg>`;
}

// 5. Chapter 4 Software UI Screenshot: Central Telemetry Dashboard (Figure 4.2)
export function getDashboardScreenshotSvg(topic: string, course = ''): string {
  const { bp, systemShort } = getContext(topic, course);
  const kpi0 = bp.kpis[0] || { label: `Total ${bp.primaryEntityPlural}`, value: '142', change: '+12% MoM' };
  const kpi1 = bp.kpis[1] || { label: bp.secondaryEntity, value: '385', change: 'Active' };
  const kpi2 = bp.kpis[2] || { label: 'System Health', value: '100% OK', change: 'Verified' };

  const fKey = bp.schemaFields[0]?.name || 'id';
  const catKey = bp.schemaFields[1]?.name || 'category';
  const statusKey = bp.schemaFields[bp.schemaFields.length - 1]?.name || 'status';

  const r0 = bp.seedRecords[0] || {};
  const r1 = bp.seedRecords[1] || {};
  const r2 = bp.seedRecords[2] || {};

  const rowText = (r: Record<string, any>, fallback: string) =>
    esc(String(r[fKey] || Object.values(r)[1] || fallback).slice(0, 32));
  const rowCat = (r: Record<string, any>, idx: number) =>
    esc(String(r[catKey] || bp.categories[idx] || 'General').slice(0, 16));
  const rowStatus = (r: Record<string, any>, idx: number) =>
    esc(String(r[statusKey] || bp.statuses[idx] || 'ACTIVE').slice(0, 12).toUpperCase());

  return `
  <svg width="800" height="480" xmlns="http://www.w3.org/2000/svg">
    <rect width="800" height="480" rx="14" fill="#0f172a" />
    <rect width="800" height="40" rx="14" fill="#1e293b" />
    <rect y="26" width="800" height="14" fill="#1e293b" />
    <circle cx="22" cy="20" r="5.5" fill="#ef4444" />
    <circle cx="38" cy="20" r="5.5" fill="#f59e0b" />
    <circle cx="54" cy="20" r="5.5" fill="#10b981" />

    <rect x="180" y="8" width="440" height="24" rx="6" fill="#0f172a" />
    <text x="400" y="24" font-family="monospace" font-size="10" fill="#38bdf8" text-anchor="middle">
      http://localhost:8000/dashboard
    </text>

    <rect x="0" y="40" width="800" height="440" fill="#f1f5f9" />

    <g transform="translate(30, 55)">
      <rect width="740" height="50" rx="10" fill="#ffffff" stroke="#e2e8f0" />
      <text x="20" y="26" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#0f172a">
        ${systemShort} — Control Center
      </text>
      <text x="20" y="40" font-family="Arial, sans-serif" font-size="9" fill="#059669" font-weight="bold">
        SQLite Connection: ACTIVE (${esc(bp.category)})
      </text>

      <rect x="595" y="10" width="130" height="30" rx="6" fill="#2563eb" />
      <text x="660" y="29" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#ffffff" text-anchor="middle">
        + Add ${esc(bp.primaryEntity.slice(0, 12))}
      </text>
    </g>

    <g transform="translate(30, 115)">
      <rect x="0" y="0" width="230" height="70" rx="10" fill="#ffffff" stroke="#e2e8f0" />
      <text x="18" y="24" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#64748b">${esc(kpi0.label.toUpperCase().slice(0, 24))}</text>
      <text x="18" y="52" font-family="Arial, sans-serif" font-size="20" font-weight="bold" fill="#0f172a">${esc(kpi0.value)}</text>

      <rect x="255" y="0" width="230" height="70" rx="10" fill="#ffffff" stroke="#e2e8f0" />
      <text x="273" y="24" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#64748b">${esc(kpi1.label.toUpperCase().slice(0, 24))}</text>
      <text x="273" y="52" font-family="Arial, sans-serif" font-size="20" font-weight="bold" fill="#2563eb">${esc(kpi1.value)}</text>

      <rect x="510" y="0" width="230" height="70" rx="10" fill="#ffffff" stroke="#e2e8f0" />
      <text x="528" y="24" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#64748b">${esc(kpi2.label.toUpperCase().slice(0, 24))}</text>
      <text x="528" y="52" font-family="Arial, sans-serif" font-size="20" font-weight="bold" fill="#059669">${esc(kpi2.value)}</text>
    </g>

    <g transform="translate(30, 200)">
      <rect width="740" height="240" rx="10" fill="#ffffff" stroke="#e2e8f0" />
      <rect width="740" height="35" rx="10" fill="#f8fafc" />
      <text x="20" y="22" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#475569">ID</text>
      <text x="90" y="22" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#475569">${esc(bp.primaryEntity.toUpperCase())} RECORD</text>
      <text x="410" y="22" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#475569">CATEGORY</text>
      <text x="550" y="22" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#475569">STATUS</text>
      <text x="665" y="22" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#475569">ACTION</text>

      <line x1="0" y1="75" x2="740" y2="75" stroke="#f1f5f9" />
      <text x="20" y="60" font-family="monospace" font-size="11" fill="#0f172a">#101</text>
      <text x="90" y="60" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#0f172a">${rowText(r0, 'Record 101')}</text>
      <text x="410" y="60" font-family="Arial, sans-serif" font-size="10" fill="#64748b">${rowCat(r0, 0)}</text>
      <rect x="545" y="47" width="85" height="18" rx="4" fill="#dcfce7" />
      <text x="587" y="60" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#166534" text-anchor="middle">${rowStatus(r0, 0)}</text>
      <text x="665" y="60" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#2563eb">Manage</text>

      <line x1="0" y1="115" x2="740" y2="115" stroke="#f1f5f9" />
      <text x="20" y="100" font-family="monospace" font-size="11" fill="#0f172a">#102</text>
      <text x="90" y="100" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#0f172a">${rowText(r1, 'Record 102')}</text>
      <text x="410" y="100" font-family="Arial, sans-serif" font-size="10" fill="#64748b">${rowCat(r1, 1)}</text>
      <rect x="545" y="87" width="85" height="18" rx="4" fill="#dcfce7" />
      <text x="587" y="100" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#166534" text-anchor="middle">${rowStatus(r1, 1)}</text>
      <text x="665" y="100" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#2563eb">Manage</text>

      <line x1="0" y1="155" x2="740" y2="155" stroke="#f1f5f9" />
      <text x="20" y="140" font-family="monospace" font-size="11" fill="#0f172a">#103</text>
      <text x="90" y="140" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#0f172a">${rowText(r2, 'Record 103')}</text>
      <text x="410" y="140" font-family="Arial, sans-serif" font-size="10" fill="#64748b">${rowCat(r2, 2)}</text>
      <rect x="545" y="127" width="85" height="18" rx="4" fill="#e0f2fe" />
      <text x="587" y="140" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#075985" text-anchor="middle">${rowStatus(r2, 2)}</text>
      <text x="665" y="140" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#2563eb">Verify</text>
    </g>
  </svg>`;
}

// 6. Chapter 3 Context Analysis Diagram (DFD Level-0) (Figure 3.2)
export function getContextDiagramSvg(topic: string, course = ''): string {
  const { bp, safeTopic, systemShort, actorRole } = getContext(topic, course);
  const action1 = esc((bp.workflowActions[0] || 'Process Write').slice(0, 18));
  const action2 = esc((bp.workflowActions[1] || 'Sync Status').slice(0, 18));

  return `
  <svg width="800" height="480" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="processGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1e3a8a" />
        <stop offset="100%" stop-color="#2563eb" />
      </linearGradient>
      <filter id="shadow" x="-5%" y="-5%" width="110%" height="110%">
        <feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#000000" flood-opacity="0.15"/>
      </filter>
    </defs>

    <rect width="800" height="480" fill="#ffffff" rx="16" />
    <rect x="15" y="15" width="770" height="450" fill="none" stroke="#cbd5e1" stroke-width="1.5" rx="12" />

    <text x="400" y="42" font-family="'Times New Roman', serif" font-size="16" font-weight="bold" fill="#0f172a" text-anchor="middle">
      FIGURE 3.2: TOP-LEVEL CONTEXT ANALYSIS DIAGRAM (DFD LEVEL-0)
    </text>
    <text x="400" y="62" font-family="Arial, sans-serif" font-size="11" fill="#64748b" text-anchor="middle">
      Context Boundary for: ${safeTopic}
    </text>

    <!-- LEFT EXTERNAL ENTITY -->
    <g transform="translate(40, 160)">
      <rect width="170" height="130" rx="8" fill="#f8fafc" stroke="#3b82f6" stroke-width="2" filter="url(#shadow)" />
      <rect width="170" height="28" rx="8" fill="#3b82f6" />
      <text x="85" y="19" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#ffffff" text-anchor="middle">
        EXTERNAL ENTITY 1
      </text>
      <text x="85" y="55" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="#1e293b" text-anchor="middle">
        ${esc(bp.primaryEntity.slice(0, 18))} / User
      </text>
      <text x="85" y="75" font-family="Arial, sans-serif" font-size="9" fill="#64748b" text-anchor="middle">
        Primary Portal Actor
      </text>
      <text x="85" y="95" font-family="Arial, sans-serif" font-size="8" fill="#94a3b8" text-anchor="middle">
        Credentials &amp;
      </text>
      <text x="85" y="110" font-family="Arial, sans-serif" font-size="8" fill="#94a3b8" text-anchor="middle">
        ${esc(bp.primaryEntity.slice(0, 16))} Submissions
      </text>
    </g>

    <!-- CENTRAL CIRCLE: Process 0.0 -->
    <g transform="translate(400, 225)">
      <circle cx="0" cy="0" r="105" fill="url(#processGrad)" stroke="#1d4ed8" stroke-width="3" filter="url(#shadow)" />
      <circle cx="0" cy="0" r="95" fill="none" stroke="#93c5fd" stroke-width="1.2" stroke-dasharray="4 2" />
      <text x="0" y="-42" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="#93c5fd" text-anchor="middle">
        PROCESS 0.0
      </text>
      <text x="0" y="-18" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">
        CENTRAL ENGINE
      </text>
      <text x="0" y="6" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#ffffff" text-anchor="middle">
        ${systemShort.slice(0, 28)}
      </text>
      <text x="0" y="28" font-family="Arial, sans-serif" font-size="9" fill="#bfdbfe" text-anchor="middle">
        Validation, Workflow,
      </text>
      <text x="0" y="44" font-family="Arial, sans-serif" font-size="9" fill="#bfdbfe" text-anchor="middle">
        Persistence &amp; Reporting
      </text>
    </g>

    <!-- RIGHT EXTERNAL ENTITY -->
    <g transform="translate(590, 160)">
      <rect width="170" height="130" rx="8" fill="#f8fafc" stroke="#8b5cf6" stroke-width="2" filter="url(#shadow)" />
      <rect width="170" height="28" rx="8" fill="#8b5cf6" />
      <text x="85" y="19" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#ffffff" text-anchor="middle">
        EXTERNAL ENTITY 2
      </text>
      <text x="85" y="55" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="#1e293b" text-anchor="middle">
        ${esc(actorRole)} Admin
      </text>
      <text x="85" y="75" font-family="Arial, sans-serif" font-size="9" fill="#64748b" text-anchor="middle">
        Supervisory Unit
      </text>
      <text x="85" y="95" font-family="Arial, sans-serif" font-size="8" fill="#94a3b8" text-anchor="middle">
        Approvals, Policies &amp;
      </text>
      <text x="85" y="110" font-family="Arial, sans-serif" font-size="8" fill="#94a3b8" text-anchor="middle">
        Audit Review
      </text>
    </g>

    <!-- BOTTOM EXTERNAL ENTITY: Secondary Store / Subsystem -->
    <g transform="translate(295, 365)">
      <rect width="210" height="85" rx="8" fill="#f8fafc" stroke="#059669" stroke-width="2" filter="url(#shadow)" />
      <rect width="210" height="24" rx="8" fill="#059669" />
      <text x="105" y="16" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#ffffff" text-anchor="middle">
        EXTERNAL STORE / SUBSYSTEM
      </text>
      <text x="105" y="45" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#1e293b" text-anchor="middle">
        ${esc(bp.secondaryEntity.slice(0, 26))}
      </text>
      <text x="105" y="65" font-family="Arial, sans-serif" font-size="8" fill="#64748b" text-anchor="middle">
        SQLite 3NF Storage &amp; Audit Ledger
      </text>
    </g>

    <path d="M 210 205 L 295 205" stroke="#2563eb" stroke-width="2" />
    <polygon points="295,200 305,205 295,210" fill="#2563eb" />
    <text x="252" y="195" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#1e40af" text-anchor="middle">
      1: ${esc(bp.primaryEntity.slice(0, 12))} Input
    </text>

    <path d="M 305 235 L 220 235" stroke="#059669" stroke-width="2" stroke-dasharray="3 2" />
    <polygon points="220,230 210,235 220,240" fill="#059669" />
    <text x="258" y="250" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#047857" text-anchor="middle">
      2: Status Response
    </text>

    <path d="M 590 205 L 505 205" stroke="#8b5cf6" stroke-width="2" />
    <polygon points="505,200 495,205 505,210" fill="#8b5cf6" />
    <text x="548" y="195" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#6d28d9" text-anchor="middle">
      3: Rules &amp; Approval
    </text>

    <path d="M 495 235 L 580 235" stroke="#d97706" stroke-width="2" stroke-dasharray="3 2" />
    <polygon points="580,230 590,235 580,240" fill="#d97706" />
    <text x="542" y="250" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#b45309" text-anchor="middle">
      4: Reports &amp; Logs
    </text>

    <path d="M 385 330 L 385 365" stroke="#059669" stroke-width="2" />
    <polygon points="380,360 385,370 390,360" fill="#059669" />
    <text x="338" y="352" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#047857" text-anchor="middle">
      5: ${action1}
    </text>

    <path d="M 415 365 L 415 330" stroke="#0284c7" stroke-width="2" stroke-dasharray="3 2" />
    <polygon points="410,335 415,325 420,335" fill="#0284c7" />
    <text x="462" y="352" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#0369a1" text-anchor="middle">
      6: ${action2}
    </text>

    <text x="400" y="468" font-family="'Times New Roman', serif" font-size="10" font-style="italic" fill="#64748b" text-anchor="middle">
      Source: System Context Analysis (${esc(bp.category)}, 2026)
    </text>
  </svg>`;
}

// 7. Chapter 3 Operational Process Flowchart (Figure 3.5)
export function getFlowchartSvg(topic: string, course = ''): string {
  const { bp, safeTopic } = getContext(topic, course);
  const inputFields = bp.schemaFields.slice(0, 2).map((f) => f.label).join(' & ') || 'Record Details';
  const action1 = esc((bp.workflowActions[0] || `Save ${bp.primaryEntity}`).slice(0, 32));

  return `
  <svg width="800" height="520" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <filter id="boxShadow" x="-5%" y="-5%" width="110%" height="110%">
        <feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#000000" flood-opacity="0.12"/>
      </filter>
    </defs>

    <rect width="800" height="520" fill="#ffffff" rx="16" />
    <rect x="15" y="15" width="770" height="490" fill="none" stroke="#cbd5e1" stroke-width="1.5" rx="12" />

    <text x="400" y="42" font-family="'Times New Roman', serif" font-size="16" font-weight="bold" fill="#0f172a" text-anchor="middle">
      FIGURE 3.5: OPERATIONAL PROCESS &amp; DECISION FLOWCHART
    </text>
    <text x="400" y="60" font-family="Arial, sans-serif" font-size="11" fill="#64748b" text-anchor="middle">
      Execution Pipeline for: ${safeTopic}
    </text>

    <g transform="translate(325, 75)">
      <rect width="150" height="38" rx="19" fill="#059669" filter="url(#boxShadow)" />
      <text x="75" y="24" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">
        START
      </text>
    </g>

    <line x1="400" y1="113" x2="400" y2="135" stroke="#334155" stroke-width="2" />
    <polygon points="396,135 400,143 404,135" fill="#334155" />

    <g transform="translate(285, 143)">
      <rect width="230" height="45" rx="8" fill="#f8fafc" stroke="#0284c7" stroke-width="1.8" filter="url(#boxShadow)" />
      <text x="115" y="20" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#0f172a" text-anchor="middle">
        Initialize ${esc(bp.primaryEntity.slice(0, 16))} Services
      </text>
      <text x="115" y="35" font-family="Arial, sans-serif" font-size="9" fill="#64748b" text-anchor="middle">
        Establish SQLite WAL Mode Connection
      </text>
    </g>

    <line x1="400" y1="188" x2="400" y2="208" stroke="#334155" stroke-width="2" />
    <polygon points="396,208 400,216 404,208" fill="#334155" />

    <g transform="translate(270, 216)">
      <polygon points="20,0 260,0 240,45 0,45" fill="#eff6ff" stroke="#2563eb" stroke-width="1.8" filter="url(#boxShadow)" />
      <text x="130" y="20" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#1e40af" text-anchor="middle">
        Capture ${esc(bp.primaryEntity.slice(0, 16))} Input
      </text>
      <text x="130" y="35" font-family="Arial, sans-serif" font-size="8.5" fill="#3b82f6" text-anchor="middle">
        ${esc(inputFields.slice(0, 34))}
      </text>
    </g>

    <line x1="400" y1="261" x2="400" y2="283" stroke="#334155" stroke-width="2" />
    <polygon points="396,283 400,291 404,283" fill="#334155" />

    <g transform="translate(400, 335)">
      <polygon points="0,-44 115,0 0,44 -115,0" fill="#fef3c7" stroke="#d97706" stroke-width="2" filter="url(#boxShadow)" />
      <text x="0" y="-8" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#92400e" text-anchor="middle">
        Input Valid &amp;
      </text>
      <text x="0" y="8" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#92400e" text-anchor="middle">
        User Authorized?
      </text>
    </g>

    <line x1="285" y1="335" x2="160" y2="335" stroke="#ef4444" stroke-width="2" />
    <polygon points="160,331 152,335 160,339" fill="#ef4444" />
    <text x="220" y="325" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#dc2626" text-anchor="middle">
      [NO / INVALID]
    </text>

    <g transform="translate(36, 312)">
      <rect width="116" height="48" rx="8" fill="#fef2f2" stroke="#ef4444" stroke-width="1.8" filter="url(#boxShadow)" />
      <text x="58" y="20" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#991b1b" text-anchor="middle">
        Log Audit Alert
      </text>
      <text x="58" y="35" font-family="Arial, sans-serif" font-size="8" fill="#b91c1c" text-anchor="middle">
        Return Error Prompt
      </text>
    </g>

    <path d="M 94 312 L 94 238 L 260 238" stroke="#ef4444" stroke-width="1.5" stroke-dasharray="3 3" />
    <polygon points="260,234 268,238 260,242" fill="#ef4444" />
    <text x="175" y="230" font-family="Arial, sans-serif" font-size="8" fill="#dc2626" text-anchor="middle">
      Retry Input
    </text>

    <line x1="400" y1="379" x2="400" y2="405" stroke="#059669" stroke-width="2" />
    <polygon points="396,405 400,413 404,405" fill="#059669" />
    <text x="430" y="398" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#059669" text-anchor="start">
      [YES / VALID]
    </text>

    <g transform="translate(265, 413)">
      <rect width="270" height="44" rx="8" fill="#ecfdf5" stroke="#059669" stroke-width="1.8" filter="url(#boxShadow)" />
      <text x="135" y="18" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#065f46" text-anchor="middle">
        ${action1}
      </text>
      <text x="135" y="33" font-family="Arial, sans-serif" font-size="8" fill="#047857" text-anchor="middle">
        Commit ${esc(bp.primaryEntity)} + Insert ACID Audit Row
      </text>
    </g>

    <line x1="535" y1="435" x2="630" y2="435" stroke="#334155" stroke-width="2" />
    <polygon points="630,431 638,435 630,439" fill="#334155" />

    <g transform="translate(638, 416)">
      <rect width="110" height="38" rx="19" fill="#1e293b" filter="url(#boxShadow)" />
      <text x="55" y="24" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#ffffff" text-anchor="middle">
        END
      </text>
    </g>

    <text x="400" y="495" font-family="'Times New Roman', serif" font-size="10" font-style="italic" fill="#64748b" text-anchor="middle">
      Source: Algorithmic Process Flow (${esc(bp.category)}, 2026)
    </text>
  </svg>`;
}

// 8. Chapter 4 Software UI Screenshot: Administrator Audit Log & Telemetry (Figure 4.3)
export function getAdminAuditScreenshotSvg(topic: string, course = ''): string {
  const { bp, systemShort, primaryTable } = getContext(topic, course);
  const w0 = esc((bp.workflowActions[0] || `Create ${bp.primaryEntity}`).slice(0, 26));
  const w1 = esc((bp.workflowActions[1] || `Update ${bp.primaryEntity}`).slice(0, 26));
  const w2 = esc((bp.workflowActions[2] || `Verify ${bp.secondaryEntity}`).slice(0, 26));

  return `
  <svg width="800" height="480" xmlns="http://www.w3.org/2000/svg">
    <rect width="800" height="480" rx="14" fill="#0f172a" />
    <rect width="800" height="40" rx="14" fill="#1e293b" />
    <rect y="26" width="800" height="14" fill="#1e293b" />
    <circle cx="22" cy="20" r="5.5" fill="#ef4444" />
    <circle cx="38" cy="20" r="5.5" fill="#f59e0b" />
    <circle cx="54" cy="20" r="5.5" fill="#10b981" />

    <rect x="180" y="8" width="440" height="24" rx="6" fill="#0f172a" />
    <text x="400" y="24" font-family="monospace" font-size="10" fill="#38bdf8" text-anchor="middle">
      http://localhost:8000/admin/audit-logs
    </text>

    <rect x="0" y="40" width="800" height="440" fill="#f8fafc" />

    <g transform="translate(25, 55)">
      <rect width="750" height="52" rx="10" fill="#ffffff" stroke="#e2e8f0" />
      <text x="20" y="24" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#0f172a">
        ${systemShort} — Audit Trail
      </text>
      <text x="20" y="41" font-family="Arial, sans-serif" font-size="9" fill="#64748b">
        Immutable SQLite Ledger • ${esc(bp.category)} Compliance
      </text>

      <rect x="580" y="11" width="150" height="30" rx="6" fill="#059669" />
      <text x="655" y="30" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#ffffff" text-anchor="middle">
        Export Audit (.CSV)
      </text>
    </g>

    <g transform="translate(25, 118)">
      <rect x="0" y="0" width="235" height="55" rx="8" fill="#ffffff" stroke="#e2e8f0" />
      <text x="15" y="22" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#64748b">LOGGED EVENTS (24H)</text>
      <text x="15" y="44" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#0f172a">1,489 Entries</text>

      <rect x="257" y="0" width="235" height="55" rx="8" fill="#ffffff" stroke="#e2e8f0" />
      <text x="272" y="22" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#64748b">VALIDATION REJECTIONS</text>
      <text x="272" y="44" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#dc2626">2 Blocked (0 Breach)</text>

      <rect x="515" y="0" width="235" height="55" rx="8" fill="#ffffff" stroke="#e2e8f0" />
      <text x="530" y="22" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#64748b">SYSTEM INTEGRITY</text>
      <text x="530" y="44" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#059669">100% OPERATIONAL</text>
    </g>

    <g transform="translate(25, 185)">
      <rect width="750" height="280" rx="10" fill="#ffffff" stroke="#e2e8f0" />
      <rect width="750" height="34" rx="10" fill="#f1f5f9" />
      <text x="15" y="22" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#475569">TIMESTAMP</text>
      <text x="150" y="22" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#475569">OPERATOR</text>
      <text x="310" y="22" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#475569">WORKFLOW EVENT</text>
      <text x="495" y="22" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#475569">TARGET TABLE</text>
      <text x="630" y="22" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#475569">VERDICT</text>

      <line x1="0" y1="75" x2="750" y2="75" stroke="#f1f5f9" />
      <text x="15" y="58" font-family="monospace" font-size="10" fill="#0f172a">2026-11-22 10:14:02</text>
      <text x="150" y="58" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#0f172a">Admin Supervisor</text>
      <text x="310" y="58" font-family="Arial, sans-serif" font-size="10" fill="#334155">${w0}</text>
      <text x="495" y="58" font-family="monospace" font-size="10" fill="#64748b">${esc(primaryTable.slice(0, 14))}</text>
      <rect x="625" y="44" width="75" height="18" rx="4" fill="#dcfce7" />
      <text x="662" y="57" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#166534" text-anchor="middle">GRANTED</text>

      <line x1="0" y1="120" x2="750" y2="120" stroke="#f1f5f9" />
      <text x="15" y="103" font-family="monospace" font-size="10" fill="#0f172a">2026-11-22 10:18:45</text>
      <text x="150" y="103" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#0f172a">Portal Operator</text>
      <text x="310" y="103" font-family="Arial, sans-serif" font-size="10" fill="#334155">${w1}</text>
      <text x="495" y="103" font-family="monospace" font-size="10" fill="#64748b">${esc(primaryTable.slice(0, 14))}</text>
      <rect x="625" y="89" width="75" height="18" rx="4" fill="#dcfce7" />
      <text x="662" y="102" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#166534" text-anchor="middle">SUCCESS</text>

      <line x1="0" y1="165" x2="750" y2="165" stroke="#f1f5f9" />
      <text x="15" y="148" font-family="monospace" font-size="10" fill="#dc2626">2026-11-22 10:22:19</text>
      <text x="150" y="148" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#dc2626">Unauthenticated Client</text>
      <text x="310" y="148" font-family="Arial, sans-serif" font-size="10" fill="#dc2626">Unauthorized Mutation</text>
      <text x="495" y="148" font-family="monospace" font-size="10" fill="#64748b">audit_logs</text>
      <rect x="625" y="134" width="75" height="18" rx="4" fill="#fee2e2" />
      <text x="662" y="147" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#991b1b" text-anchor="middle">DENIED</text>

      <line x1="0" y1="210" x2="750" y2="210" stroke="#f1f5f9" />
      <text x="15" y="193" font-family="monospace" font-size="10" fill="#0f172a">2026-11-22 10:25:30</text>
      <text x="150" y="193" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#0f172a">System Scheduler</text>
      <text x="310" y="193" font-family="Arial, sans-serif" font-size="10" fill="#334155">${w2}</text>
      <text x="495" y="193" font-family="monospace" font-size="10" fill="#64748b">sqlite_wal</text>
      <rect x="625" y="179" width="75" height="18" rx="4" fill="#e0f2fe" />
      <text x="662" y="192" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#0369a1" text-anchor="middle">VERIFIED</text>
    </g>
  </svg>`;
}

// 9. Chapter 4 Automated Test Execution Runner & Pass Matrix (Figure 4.4)
export function getTestingResultsSvg(topic: string, course = ''): string {
  const { bp, primaryTable } = getContext(topic, course);
  const slug = esc((topic || bp.domainKey).replace(/\s+/g, '_').toLowerCase().slice(0, 32));
  const tbl = esc(primaryTable.slice(0, 18));

  return `
  <svg width="800" height="480" xmlns="http://www.w3.org/2000/svg">
    <rect width="800" height="480" rx="14" fill="#090d16" />
    <rect width="800" height="38" rx="14" fill="#131b2e" />
    <rect y="24" width="800" height="14" fill="#131b2e" />
    <circle cx="20" cy="19" r="5" fill="#ef4444" />
    <circle cx="36" cy="19" r="5" fill="#f59e0b" />
    <circle cx="52" cy="19" r="5" fill="#10b981" />
    <text x="400" y="24" font-family="monospace" font-size="11" font-weight="bold" fill="#94a3b8" text-anchor="middle">
      Terminal — Automated Test Bench Execution Runner (PyTest / Unit Verification)
    </text>

    <g transform="translate(30, 65)">
      <text x="0" y="20" font-family="monospace" font-size="11" fill="#38bdf8">
        developer@codethesis-bench:~$ python -m pytest tests/ -v --tb=short
      </text>
      <text x="0" y="45" font-family="monospace" font-size="10" fill="#64748b">
        ============================= test session starts ==============================
      </text>
      <text x="0" y="65" font-family="monospace" font-size="10" fill="#94a3b8">
        platform linux -- Python 3.11.8, pytest-8.1.1, pluggy-1.4.0 -- /usr/bin/python3
      </text>
      <text x="0" y="85" font-family="monospace" font-size="10" fill="#94a3b8">
        rootdir: /opt/codethesis/prototype/${slug}
      </text>
      <text x="0" y="105" font-family="monospace" font-size="10" fill="#94a3b8">
        collected 8 items
      </text>

      <text x="0" y="135" font-family="monospace" font-size="11" fill="#e2e8f0">
        tests/test_auth.py::test_pbkdf2_password_hashing
      </text>
      <text x="560" y="135" font-family="monospace" font-size="11" font-weight="bold" fill="#4ade80">PASSED [ 12% ]</text>

      <text x="0" y="160" font-family="monospace" font-size="11" fill="#e2e8f0">
        tests/test_auth.py::test_role_based_access_control_matrix
      </text>
      <text x="560" y="160" font-family="monospace" font-size="11" font-weight="bold" fill="#4ade80">PASSED [ 25% ]</text>

      <text x="0" y="185" font-family="monospace" font-size="11" fill="#e2e8f0">
        tests/test_${esc(bp.domainKey.slice(0, 14))}.py::test_create_${tbl}
      </text>
      <text x="560" y="185" font-family="monospace" font-size="11" font-weight="bold" fill="#4ade80">PASSED [ 37% ]</text>

      <text x="0" y="210" font-family="monospace" font-size="11" fill="#e2e8f0">
        tests/test_${esc(bp.domainKey.slice(0, 14))}.py::test_validate_${tbl}_schema
      </text>
      <text x="560" y="210" font-family="monospace" font-size="11" font-weight="bold" fill="#4ade80">PASSED [ 50% ]</text>

      <text x="0" y="235" font-family="monospace" font-size="11" fill="#e2e8f0">
        tests/test_db.py::test_sqlite_wal_acid_transaction_locking
      </text>
      <text x="560" y="235" font-family="monospace" font-size="11" font-weight="bold" fill="#4ade80">PASSED [ 62% ]</text>

      <text x="0" y="260" font-family="monospace" font-size="11" fill="#e2e8f0">
        tests/test_db.py::test_foreign_key_referential_integrity
      </text>
      <text x="560" y="260" font-family="monospace" font-size="11" font-weight="bold" fill="#4ade80">PASSED [ 75% ]</text>

      <text x="0" y="285" font-family="monospace" font-size="11" fill="#e2e8f0">
        tests/test_audit.py::test_immutable_audit_log_persisted
      </text>
      <text x="560" y="285" font-family="monospace" font-size="11" font-weight="bold" fill="#4ade80">PASSED [ 87% ]</text>

      <text x="0" y="310" font-family="monospace" font-size="11" fill="#e2e8f0">
        tests/test_load.py::test_50_concurrent_requests_latency
      </text>
      <text x="560" y="310" font-family="monospace" font-size="11" font-weight="bold" fill="#4ade80">PASSED [ 100% ]</text>

      <g transform="translate(0, 335)">
        <rect width="740" height="42" rx="6" fill="#14532d" stroke="#22c55e" stroke-width="1.5" />
        <text x="370" y="26" font-family="monospace" font-size="12" font-weight="bold" fill="#f0fdf4" text-anchor="middle">
          ====== 8 passed, 0 failed, 0 warnings in 0.318s (100% PASS RATE) ======
        </text>
      </g>
    </g>
  </svg>`;
}

// Convert SVG strings to high-resolution PNG buffers via Sharp
export async function renderSvgToPngBuffer(svgString: string): Promise<Buffer> {
  return await sharp(Buffer.from(svgString)).png().toBuffer();
}
