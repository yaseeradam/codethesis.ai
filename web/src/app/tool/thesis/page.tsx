'use client';

import React, { useState, useEffect } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import { downloadAcademicFile } from '@/lib/downloadHelper';
import { useAuth } from '@/context/AuthContext';
import {
  FileText,
  Download,
  Sparkles,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Layers,
  RotateCcw,
  Loader2,
  SlidersHorizontal,
} from 'lucide-react';
import CourseSelect from '@/components/ui/CourseSelect';
import InstitutionSelect from '@/components/ui/InstitutionSelect';
import AcademicTextRenderer from '@/components/ui/AcademicTextRenderer';
import {
  extractDomainFromTopic,
  stripTrailingReferences,
  isSystemDesignThesis,
} from '@/lib/thesisHelpers';

export default function ThesisToolPage() {
  const { user } = useAuth();
  const [topic, setTopic] = useState('');
  const [course, setCourse] = useState(user?.department || '');
  const [institution, setInstitution] = useState(user?.institution || '');
  const [caseStudy, setCaseStudy] = useState('');
  const [supervisor, setSupervisor] = useState('');
  const [studentName, setStudentName] = useState(user?.fullName?.toUpperCase() || '');
  const [matricNumber, setMatricNumber] = useState(user?.matricNumber || '');
  const [session, setSession] = useState('2025/2026');
  const [faculty, setFaculty] = useState('');
  const [researchType, setResearchType] = useState<'auto' | 'empirical' | 'software'>('auto');
  const [institutionPreset, setInstitutionPreset] = useState<string>('fubk');
  const [showMoreOptions, setShowMoreOptions] = useState(false);

  useEffect(() => {
    if (user) {
      if (user.fullName) setStudentName(user.fullName.toUpperCase());
      if (user.matricNumber) setMatricNumber(user.matricNumber);
      if (user.institution) setInstitution(user.institution);
      if (user.department) setCourse(user.department);
    }
  }, [user]);

  const [activeChapter, setActiveChapter] = useState(1);
  const [includeDiagrams, setIncludeDiagrams] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);
  const [aiCustomContent, setAiCustomContent] = useState<{ [ch: number]: string }>({});
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [freePreview, setFreePreview] = useState<{ toc: string[]; chapterOnePreview: string } | null>(null);
  const [supervisorFeedback, setSupervisorFeedback] = useState('');
  const [isRevising, setIsRevising] = useState(false);
  const [showVivaUpsell, setShowVivaUpsell] = useState(false);

  const effectiveTopic = topic.trim() || 'Academic Research Project';
  const effectiveCourse = course.trim() || 'Academic Studies';
  const effectiveInstitution = institution.trim() || 'Nigerian University';
  const effectiveCaseStudy = caseStudy.trim() || extractDomainFromTopic(effectiveTopic);
  const isSystemProject = isSystemDesignThesis(course, topic, researchType);

  const chapterTitles: Record<number, string> = isSystemProject
    ? {
        1: 'Chapter 1: Introduction',
        2: 'Chapter 2: Literature Review',
        3: 'Chapter 3: System Analysis & Design',
        4: 'Chapter 4: Implementation & Evaluation',
        5: 'Chapter 5: Summary & Recommendations',
      }
    : {
        1: 'Chapter 1: Introduction',
        2: 'Chapter 2: Literature Review',
        3: 'Chapter 3: Research Methodology',
        4: 'Chapter 4: Data Presentation & Analysis',
        5: 'Chapter 5: Summary, Conclusion & Recommendations',
      };

  async function handleDownloadDocx() {
    if (!topic.trim()) {
      setSuccessBanner('Please enter your project or thesis topic first.');
      setTimeout(() => setSuccessBanner(null), 3500);
      return;
    }
    setIsDownloading(true);
    await downloadAcademicFile(
      '/api/generate-thesis-docx',
      {
        topic: effectiveTopic,
        course: effectiveCourse,
        institution: effectiveInstitution,
        caseStudy: caseStudy.trim(),
        supervisor: supervisor.trim(),
        studentName,
        matricNumber,
        session,
        faculty: faculty.trim(),
        researchType,
        aiCustomContent,
        includeDiagrams: isSystemProject ? includeDiagrams : false,
        institutionPreset,
      },
      `5_Chapter_Thesis_${course ? course.replace(/\s+/g, '_') : 'Dissertation'}.docx`
    );
    setIsDownloading(false);
    setShowVivaUpsell(true);
    setSuccessBanner('Complete 5-Chapter Thesis (.docx) generated and downloaded!');
    setTimeout(() => setSuccessBanner(null), 5000);
  }

  async function handleFreePreview() {
    if (!topic.trim() || topic.trim().length < 8) {
      setSuccessBanner('Please enter your research project topic (at least 8 characters) to preview Chapter 1 free.');
      setTimeout(() => setSuccessBanner(null), 3500);
      return;
    }
    setIsPreviewing(true);
    try {
      const res = await fetch('/api/thesis/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: effectiveTopic,
          course: effectiveCourse,
          institution: effectiveInstitution,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setFreePreview({ toc: data.toc || [], chapterOnePreview: data.chapterOnePreview || '' });
        setSuccessBanner('Free Chapter 1 & Table of Contents preview ready!');
      } else {
        setSuccessBanner(data.error || 'Could not generate preview.');
      }
    } catch {
      setSuccessBanner('Network error while generating free preview.');
    } finally {
      setIsPreviewing(false);
      setTimeout(() => setSuccessBanner(null), 4000);
    }
  }

  async function handleSupervisorRevision() {
    if (!supervisorFeedback.trim() || !aiCustomContent[activeChapter]) return;
    setIsRevising(true);
    try {
      const res = await fetch('/api/ai/revise-chapter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chapterNumber: activeChapter,
          chapterContent: aiCustomContent[activeChapter],
          supervisorFeedback: supervisorFeedback.trim(),
          topic: effectiveTopic,
          course: effectiveCourse,
          institution: effectiveInstitution,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.revisedContent) {
        setAiCustomContent((prev) => ({ ...prev, [activeChapter]: data.revisedContent }));
        setSupervisorFeedback('');
        setSuccessBanner(`Chapter ${activeChapter} revised based on supervisor feedback!`);
        if (typeof data.remainingCredits === 'number' && typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('credits-updated', { detail: { credits: data.remainingCredits } }));
        }
      } else {
        setSuccessBanner(data.error || 'Revision failed. Please ensure you have at least 1 credit.');
      }
    } catch {
      setSuccessBanner('Network error during chapter revision.');
    } finally {
      setIsRevising(false);
      setTimeout(() => setSuccessBanner(null), 5000);
    }
  }

  async function handleStartGeneration() {
    if (!topic.trim()) {
      setSuccessBanner('Please enter your research project topic first.');
      setTimeout(() => setSuccessBanner(null), 3000);
      return;
    }

    setIsGenerating(true);
    const resolvedCaseStudy = effectiveCaseStudy;
    const methodologyDesc = isSystemProject
      ? 'System Analysis, Design, and Implementation'
      : 'Empirical Academic Research, Theoretical Framework, Survey/Data Methodology, and Statistical Analysis';

    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          toolId: 'thesis',
          type: 'thesis_chapter',
          chapterNumber: activeChapter,
          topic: effectiveTopic,
          course: effectiveCourse,
          institution: effectiveInstitution,
          caseStudy: resolvedCaseStudy,
          researchType,
          supervisor: supervisor.trim(),
          prompt: `Synthesize comprehensive academic research text for ${chapterTitles[activeChapter]} on "${effectiveTopic}" (Study focus: ${resolvedCaseStudy}), submitted to the Department of ${effectiveCourse}${faculty.trim() ? `, ${faculty.trim()}` : ''} at ${effectiveInstitution}. Academic Approach: ${methodologyDesc}. Follow canonical Nigerian university (NUC) standards and APA 7th citations without raw Markdown symbols (** or ##) or raw LaTeX.`,
        }),
      });
      const data = await res.json();
      if (data.success && data.content) {
        const displayContent = activeChapter < 5 ? stripTrailingReferences(data.content) : data.content;
        setAiCustomContent((prev) => ({
          ...prev,
          [activeChapter]: displayContent,
        }));
        setSuccessBanner(`${chapterTitles[activeChapter]} generated! Preview updated below.`);
        if (typeof data.remainingCredits === 'number' && typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('credits-updated', { detail: { credits: data.remainingCredits } }));
        }
      } else {
        setSuccessBanner(data.error || `Chapter ${activeChapter} generation updated.`);
      }
    } catch (err: any) {
      console.warn('AI preview synthesis warning:', err);
      setSuccessBanner('Could not connect to synthesis engine. Please try again.');
    } finally {
      setIsGenerating(false);
      setTimeout(() => setSuccessBanner(null), 5000);
    }
  }

  return (
    <AppLayout
      activeItem="thesis"
      title="5-Chapter Thesis & Project Generator"
      subtitle="Built for all university & polytechnic departments — Sciences, Management, Social Sciences, Arts, Health, Education, Law & Engineering"
    >
      {successBanner && (
        <div className="mb-4 bg-amber-50 border border-amber-200 text-amber-950 px-4 py-3 rounded-2xl text-xs flex items-center justify-between shadow-xs animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <span className="font-semibold">{successBanner}</span>
          </div>
          <button
            onClick={() => setSuccessBanner(null)}
            className="text-amber-500 hover:text-amber-700 font-bold ml-2 text-xs"
          >
            &times;
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Simplified Input Pane */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-xs uppercase tracking-wider">
                <FileText className="w-4 h-4 text-amber-500" />
                <span>Quick Project Setup</span>
              </div>
              <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                All Departments
              </span>
            </div>

            {/* 1. Project / Thesis Topic */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">
                1. Your Project / Thesis Topic <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={3}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Impact of Microfinance Banks on Small Businesses in Kano State, or Prevalence of Malaria Among Pregnant Women"
                className="w-full bg-white border border-slate-200 hover:border-slate-300 focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10 rounded-xl p-2.5 text-xs text-slate-800 font-medium outline-none transition-all shadow-xs"
              />
            </div>

            {/* 2. Course / Department */}
            <CourseSelect
              value={course}
              onChange={setCourse}
              label="2. Your Department / Course"
              placeholder="e.g. Business Admin, Economics, Nursing, Mass Comm..."
            />

            {/* 3. Institution */}
            <InstitutionSelect
              value={institution}
              onChange={setInstitution}
              label="3. Your University / Polytechnic"
              placeholder="Search or type your school..."
            />

            {/* Collapsible Optional Title Page & Formatting Drawer */}
            <div className="border border-slate-200/90 rounded-xl overflow-hidden bg-slate-50/60">
              <button
                type="button"
                onClick={() => setShowMoreOptions(!showMoreOptions)}
                className="w-full px-3.5 py-2.5 flex items-center justify-between text-left hover:bg-slate-100/80 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
                  <div>
                    <div className="text-xs font-bold text-slate-800">Title Page &amp; Formatting (Optional)</div>
                    <div className="text-[10px] text-slate-500">
                      Name, matric no, supervisor, case study &amp; school style
                    </div>
                  </div>
                </div>
                {showMoreOptions ? (
                  <ChevronUp className="w-4 h-4 text-slate-500 flex-shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-500 flex-shrink-0" />
                )}
              </button>

              {showMoreOptions && (
                <div className="p-3.5 pt-2 border-t border-slate-200/80 bg-white space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-slate-700">Student Name</label>
                      <input
                        type="text"
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value.toUpperCase())}
                        placeholder="SURNAME FIRSTNAME"
                        className="w-full h-9 bg-white border border-slate-200 rounded-lg px-2.5 text-xs font-bold uppercase text-slate-800 outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-slate-700">Matric / Reg No</label>
                      <input
                        type="text"
                        value={matricNumber}
                        onChange={(e) => setMatricNumber(e.target.value)}
                        placeholder="e.g. U20/ECO/1024"
                        className="w-full h-9 bg-white border border-slate-200 rounded-lg px-2.5 text-xs font-mono text-slate-800 outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-slate-700">Supervisor Name</label>
                      <input
                        type="text"
                        value={supervisor}
                        onChange={(e) => setSupervisor(e.target.value)}
                        placeholder="e.g. Dr. A. B. Ibrahim"
                        className="w-full h-9 bg-white border border-slate-200 rounded-lg px-2.5 text-xs text-slate-800 outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-slate-700">Academic Session</label>
                      <input
                        type="text"
                        value={session}
                        onChange={(e) => setSession(e.target.value)}
                        placeholder="2025/2026"
                        className="w-full h-9 bg-white border border-slate-200 rounded-lg px-2.5 text-xs font-mono text-slate-800 outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-slate-700">Faculty / School</label>
                      <input
                        type="text"
                        value={faculty}
                        onChange={(e) => setFaculty(e.target.value)}
                        placeholder="e.g. Social Sciences"
                        className="w-full h-9 bg-white border border-slate-200 rounded-lg px-2.5 text-xs text-slate-800 outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-slate-700">Case Study / Area</label>
                      <input
                        type="text"
                        value={caseStudy}
                        onChange={(e) => setCaseStudy(e.target.value)}
                        placeholder="Auto-detected if blank"
                        className="w-full h-9 bg-white border border-slate-200 rounded-lg px-2.5 text-xs text-slate-800 outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-slate-700">School Formatting Style</label>
                    <select
                      value={institutionPreset}
                      onChange={(e) => setInstitutionPreset(e.target.value)}
                      className="w-full h-9 bg-white border border-slate-200 rounded-lg px-2.5 text-xs text-slate-800 outline-none"
                    >
                      <option value="fubk">Standard B.Sc / B.A (1.5 Spacing, APA 7th)</option>
                      <option value="abu_zaria">ABU / UNILAG / UI (Double Spacing, APA 7th)</option>
                      <option value="futa">B.Tech / Engineering (Double Spacing, IEEE)</option>
                      <option value="poly_nd">Polytechnic ND (1.5 Spacing, Harvard)</option>
                      <option value="poly_hnd">Polytechnic HND (1.5 Spacing, Harvard)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-slate-700">Project Format</label>
                    <select
                      value={researchType}
                      onChange={(e) => setResearchType(e.target.value as any)}
                      className="w-full h-9 bg-white border border-slate-200 rounded-lg px-2.5 text-xs text-slate-800 outline-none"
                    >
                      <option value="auto">
                        Auto-Detect ({isSystemProject ? 'System / Design Project' : 'Research / Survey / Empirical'})
                      </option>
                      <option value="empirical">Research / Survey / Empirical (Ch 3: Methodology, Ch 4: Data Analysis)</option>
                      <option value="software">System / Software Design (Ch 3: System Design, Ch 4: Implementation)</option>
                    </select>
                  </div>

                  {isSystemProject && (
                    <label className="flex items-center justify-between pt-1 cursor-pointer select-none">
                      <span className="text-[11px] font-semibold text-slate-700 flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-amber-500" />
                        <span>Include System Diagrams</span>
                      </span>
                      <input
                        type="checkbox"
                        checked={includeDiagrams}
                        onChange={(e) => setIncludeDiagrams(e.target.checked)}
                        className="w-4 h-4 accent-amber-500 rounded"
                      />
                    </label>
                  )}
                </div>
              )}
            </div>

            {/* Primary Action Buttons */}
            <div className="space-y-2 pt-1">
              <button
                onClick={handleDownloadDocx}
                disabled={isDownloading}
                className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold py-2.5 px-4 rounded-xl text-xs shadow-md gold-shimmer flex items-center justify-center gap-2 transition-transform active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                {isDownloading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                    <span>Compiling Full 5-Chapter Word (.docx)...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Download Full 5-Chapter Thesis (.docx)</span>
                  </>
                )}
              </button>

              <button
                onClick={handleFreePreview}
                disabled={isPreviewing}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-2 px-4 rounded-xl text-xs border border-slate-200 flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
              >
                {isPreviewing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Generating Free Preview...</span>
                  </>
                ) : (
                  <>
                    <BookOpen className="w-3.5 h-3.5 text-amber-600" />
                    <span>Preview My Chapter 1 Free</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Chapter Selector */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs space-y-1.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1 pb-1">
              {isSystemProject ? 'System Design Structure' : 'Standard Research Structure'}
            </div>
            {[1, 2, 3, 4, 5].map((chNum) => (
              <button
                key={chNum}
                onClick={() => setActiveChapter(chNum)}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                  activeChapter === chNum
                    ? 'bg-amber-50 border border-amber-200 text-amber-900 font-bold'
                    : 'text-slate-600 hover:bg-slate-50 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2 text-left">
                  <div
                    className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] flex-shrink-0 ${
                      activeChapter === chNum ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {chNum}
                  </div>
                  <span>{chapterTitles[chNum]}</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 opacity-60 flex-shrink-0" />
              </button>
            ))}
          </div>
        </div>

        {/* Right Preview Pane */}
        <div className="lg:col-span-8 bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full uppercase tracking-wider">
                  NUC Standard &bull; {course || 'All Departments'}
                </span>
                {caseStudy && (
                  <span className="text-[10px] font-bold text-sky-700 bg-sky-50 border border-sky-200 px-2 py-0.5 rounded-full">
                    Study Focus: {caseStudy}
                  </span>
                )}
              </div>
              <h2 className="text-base font-bold text-slate-900 mt-1">{chapterTitles[activeChapter]}</h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleStartGeneration}
                disabled={isGenerating}
                className="py-2 px-3.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Writing Chapter {activeChapter}...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>Write Chapter {activeChapter}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Academic Content Preview Area */}
          <div className="font-serif text-slate-800 text-xs sm:text-sm leading-relaxed space-y-4 max-h-[600px] overflow-y-auto pr-2">
            {!aiCustomContent[activeChapter] ? (
              freePreview ? (
                <div className="p-6 rounded-2xl bg-amber-50/40 border border-amber-200 text-slate-800 font-sans space-y-4">
                  <div className="flex items-center justify-between border-b border-amber-200 pb-3 flex-wrap gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                        Free Preview
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 mt-1">Table of Contents &amp; Chapter 1 Sample</h4>
                    </div>
                    <button
                      onClick={() => {
                        if (!user) {
                          window.location.href = '/auth/register?ref=thesis-preview';
                        } else if ((user.credits ?? 0) < 3) {
                          window.location.href = '/pricing?bundle=defense';
                        } else {
                          handleDownloadDocx();
                        }
                      }}
                      className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Full 5-Chapter Thesis (.docx)</span>
                    </button>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-1">
                    <div className="text-[10px] font-bold uppercase text-slate-500">Full Dissertation Structure</div>
                    {freePreview.toc.map((item, i) => (
                      <div key={i} className="text-xs text-slate-700">
                        &bull; {item}
                      </div>
                    ))}
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-4 font-serif text-xs sm:text-sm leading-relaxed whitespace-pre-line">
                    {freePreview.chapterOnePreview}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 px-6 text-center bg-slate-50 border border-slate-200/80 rounded-2xl">
                  <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600 mb-3 shadow-inner">
                    <FileText className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-800 mb-1 font-sans">Ready to Write Your Project</h4>
                  <p className="text-xs text-slate-500 max-w-sm mb-4 leading-relaxed font-sans">
                    Just enter your <strong>Topic</strong>, <strong>Department</strong>, and <strong>School</strong> on the left—then click <strong>Download Full 5-Chapter Thesis (.docx)</strong> or preview any individual chapter right here.
                  </p>
                  <button
                    onClick={handleStartGeneration}
                    disabled={isGenerating || !topic.trim()}
                    className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-transform active:scale-95 disabled:opacity-50 cursor-pointer font-sans"
                  >
                    {isGenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                    <span>Write {chapterTitles[activeChapter]}</span>
                  </button>
                </div>
              )
            ) : (
              <div className="space-y-4">
                <div className="p-6 rounded-2xl bg-white border border-slate-200 text-slate-800 font-serif leading-relaxed text-xs sm:text-sm shadow-xs">
                  <div className="flex items-center gap-1.5 text-amber-800 font-bold text-xs mb-3 font-sans pb-2 border-b border-amber-100">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
                    <span>{chapterTitles[activeChapter]}</span>
                  </div>
                  <AcademicTextRenderer content={aiCustomContent[activeChapter]} chapterNumber={activeChapter} />
                </div>

                {/* Supervisor Correction Rewrite Loop */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 font-sans space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">Supervisor Correction Rewrite</span>
                    <span className="text-[10px] font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                      1 Credit
                    </span>
                  </div>
                  <textarea
                    rows={2}
                    value={supervisorFeedback}
                    onChange={(e) => setSupervisorFeedback(e.target.value)}
                    placeholder="Paste your supervisor's comment (e.g. 'Add recent 2024 CBN statistics to 1.1' or 'Include Taro Yamane sample size calculation in 3.5')..."
                    className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 outline-none focus:border-sky-500"
                  />
                  <button
                    onClick={handleSupervisorRevision}
                    disabled={isRevising || !supervisorFeedback.trim()}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    {isRevising ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
                    <span>Apply Supervisor Correction to Chapter {activeChapter}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Thesis-to-Viva Upsell Banner */}
          {showVivaUpsell && (
            <div className="bg-gradient-to-r from-indigo-900 to-blue-900 text-white rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md">
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-sky-300 uppercase tracking-wider">Next Step for Your Defense</div>
                <p className="text-xs sm:text-sm font-semibold">
                  Need a 15-Slide Viva PowerPoint Deck for this exact thesis? Generate your defense presentation in 1 minute.
                </p>
              </div>
              <a
                href="/tool/viva-presentation"
                className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl whitespace-nowrap flex items-center gap-1.5"
              >
                <span>Generate Viva Deck (1 credit)</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
