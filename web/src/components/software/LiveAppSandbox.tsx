'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Globe,
  RotateCw,
  Smartphone,
  Tablet,
  Monitor,
  ExternalLink,
  Maximize2,
  Minimize2,
  CheckCircle2,
  Sparkles
} from 'lucide-react';

interface LiveAppSandboxProps {
  htmlCode: string;
  allFiles?: Record<string, string>;
  topic: string;
  techStack?: string;
  onRunAutomatedTests?: () => void;
}

export default function LiveAppSandbox({
  htmlCode,
  allFiles,
  topic,
  onRunAutomatedTests,
}: LiveAppSandboxProps) {
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);
  const [activePage, setActivePage] = useState<string>('public/index.html');
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const htmlPages = useMemo(() => {
    if (!allFiles) return ['public/index.html'];
    const pages = Object.keys(allFiles).filter((k) => k.endsWith('.html'));
    return pages.length > 0 ? pages : ['public/index.html'];
  }, [allFiles]);

  useEffect(() => {
    if (!htmlPages.includes(activePage)) {
      setActivePage(htmlPages[0] || 'public/index.html');
    }
  }, [htmlPages, activePage]);

  // Listen for postMessage navigation from inside the iframe when user clicks relative .html links
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'CT_NAVIGATE_PAGE' && typeof event.data.href === 'string') {
        const cleanHref = event.data.href.replace(/^\/+/, '').split('?')[0].split('#')[0];
        const candidate = cleanHref.startsWith('public/') ? cleanHref : `public/${cleanHref}`;
        if (allFiles && allFiles[candidate]) {
          setActivePage(candidate);
          setKey((p) => p + 1);
        }
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [allFiles]);

  const rawPageHtml = (allFiles && allFiles[activePage]) || htmlCode || '';

  // Inject lightweight link interceptor so relative *.html links switch pages inside the sandbox
  const enhancedHtml = useMemo(() => {
    if (!rawPageHtml) return '';
    const interceptor = `<script>
document.addEventListener('click', function(e) {
  var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
  if (!a) return;
  var href = a.getAttribute('href') || '';
  if (href.endsWith('.html') && !href.startsWith('http')) {
    e.preventDefault();
    window.parent.postMessage({ type: 'CT_NAVIGATE_PAGE', href: href }, '*');
  }
});
</script>`;
    if (/<\/body>/i.test(rawPageHtml)) {
      return rawPageHtml.replace(/<\/body>/i, interceptor + '\n</body>');
    }
    return rawPageHtml + interceptor;
  }, [rawPageHtml]);

  const handleReload = () => setKey((prev) => prev + 1);

  const handleOpenNewWindow = () => {
    const blob = new Blob([rawPageHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
  };

  const getContainerWidth = () => {
    if (viewport === 'mobile') return 'max-w-[375px]';
    if (viewport === 'tablet') return 'max-w-[768px]';
    return 'w-full';
  };

  return (
    <div className={`bg-[#0D1117] border border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col ${isFullscreen ? 'fixed inset-4 z-50 shadow-[0_0_80px_rgba(0,0,0,0.9)] border-cyan-500/50' : 'h-[720px]'}`}>
      {/* Browser Chrome Header */}
      <div className="bg-[#161B22] border-b border-slate-800 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 select-none">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
            <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
            <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
          </div>
          <button
            onClick={handleReload}
            title="Reload App"
            className="p-1 rounded text-slate-400 hover:bg-slate-700/60 hover:text-white transition"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Address Bar with Page Switcher */}
        <div className="flex-1 max-w-lg min-w-[200px] flex items-center gap-2 bg-[#0D1117] border border-slate-700/80 rounded-lg px-3 py-1 text-xs text-slate-300">
          <Globe className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span className="text-slate-500 font-mono text-[11px]">http://localhost:8000/</span>
          <select
            value={activePage}
            onChange={(e) => {
              setActivePage(e.target.value);
              setKey((p) => p + 1);
            }}
            className="bg-transparent text-cyan-300 font-mono text-[11px] outline-none cursor-pointer truncate flex-1"
          >
            {htmlPages.map((p) => (
              <option key={p} value={p} className="bg-slate-900 text-white">
                {p.replace(/^public\//, '')}
              </option>
            ))}
          </select>
          <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800/50">
            {htmlPages.length} Pages
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[#0D1117] border border-slate-700/80 rounded-lg p-0.5">
            <button
              onClick={() => setViewport('desktop')}
              title="Desktop View (100%)"
              className={`p-1.5 rounded text-xs transition ${viewport === 'desktop' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'}`}
            >
              <Monitor className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewport('tablet')}
              title="Tablet View (768px)"
              className={`p-1.5 rounded text-xs transition ${viewport === 'tablet' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'}`}
            >
              <Tablet className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewport('mobile')}
              title="Mobile View (375px)"
              className={`p-1.5 rounded text-xs transition ${viewport === 'mobile' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'}`}
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
          </div>

          {onRunAutomatedTests && (
            <button
              onClick={onRunAutomatedTests}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-950 text-indigo-300 hover:bg-indigo-900 border border-indigo-700/60 text-xs font-semibold transition"
              title="Run Automated DOM & Button Verification"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden sm:inline">Run QA Tests</span>
            </button>
          )}

          <button
            onClick={handleOpenNewWindow}
            title="Open in Full Browser Window"
            className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-slate-700/60 transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Sandbox'}
            className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-slate-700/60 transition"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Live Viewport Area */}
      <div className="flex-1 bg-slate-950 flex items-center justify-center p-2 sm:p-4 overflow-auto">
        <div className={`h-full transition-all duration-300 shadow-2xl rounded-xl overflow-hidden border border-slate-800 ${getContainerWidth()} w-full bg-[#090D16]`}>
          <iframe
            key={key}
            ref={iframeRef}
            srcDoc={enhancedHtml}
            title={`Live Interactive Sandbox — ${topic}`}
            className="w-full h-full border-0 bg-[#090D16]"
            sandbox="allow-scripts allow-modals allow-forms allow-same-origin allow-popups"
          />
        </div>
      </div>

      <div className="bg-[#161B22] border-t border-slate-800 px-4 py-2 flex items-center justify-between text-[11px] text-slate-400">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          <span>Multi-page interactive preview. Click navigation links or use the address bar switcher above.</span>
        </div>
        <div className="font-mono text-cyan-400 hidden sm:block">
          Viewport: {viewport === 'desktop' ? 'Responsive 100%' : viewport === 'tablet' ? '768px (iPad)' : '375px (iPhone)'}
        </div>
      </div>
    </div>
  );
}
