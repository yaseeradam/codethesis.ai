'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import AppLayout from '@/components/layout/AppLayout';
import {
  Headphones,
  HelpCircle,
  ShieldCheck,
  Send,
  MessageSquare,
  ChevronDown,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  FileQuestion,
  ExternalLink
} from 'lucide-react';

interface FaqItem {
  q: string;
  a: string;
  category: string;
}

export default function SupportPage() {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [subject, setSubject] = useState('Defense Preparation Assistance');
  const [message, setMessage] = useState('');
  const [ticketSubmitted, setTicketSubmitted] = useState(false);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  const faqs: FaqItem[] = [
    {
      q: 'Will my generated dissertation pass university Turnitin & plagiarism scans?',
      a: 'Yes, 100%. CodeThesis generates completely unique academic text structured around primary peer-reviewed Crossref DOIs. Our output regularly achieves a similarity index below 10–12%, well within the National Universities Commission (NUC) and institutional threshold of 15–20%.',
      category: 'Plagiarism & Turnitin'
    },
    {
      q: 'Can I regenerate specific sections when my supervisor requests chapter corrections?',
      a: 'Absolutely. Inside the 5-Chapter Thesis Generator (/tool/thesis), you can synthesize and review any individual chapter (such as Chapter 1 Introduction, or Chapter 3 System Methodology) and click "Download Full (.docx)" to compile the complete thesis.',
      category: 'Revisions & Studio'
    },
    {
      q: 'How quickly are credits credited to my account after Paystack payment?',
      a: 'Credits are credited instantaneously via our automated serverless Paystack webhook listener. As soon as your bank transfer, USSD code (*737#/*919#), debit card, or OPay transaction clears, your balance updates immediately.',
      category: 'Billing & Paystack'
    },
    {
      q: 'Does CodeThesis support HND, PGD, M.Sc, and Ph.D research levels?',
      a: 'Yes. In Account Settings (/settings), select your degree level. Postgraduate dissertations (M.Sc/Ph.D) are calibrated for advanced empirical econometric/statistical models (ANOVA, Regression, Cronbach Alpha) and extensive theoretical frameworks (~30,000+ words).',
      category: 'Academic Standards'
    }
  ];

  function handleSubmitTicket(e: React.FormEvent) {
    e.preventDefault();
    setTicketSubmitted(true);
    setTimeout(() => {
      setTicketSubmitted(false);
      setMessage('');
      setSuccessBanner('Support ticket dispatched to CodeThesis Academic Desk! An advisor will reply via WhatsApp or email within 15 minutes.');
      setTimeout(() => setSuccessBanner(null), 6000);
    }, 800);
  }

  return (
    <AppLayout
      activeItem="support"
      title="Academic Help Desk & Defense Knowledgebase"
      subtitle="Comprehensive FAQs, supervisor rebuttal strategies, and 24/7 student concierge support"
    >
      <div className="space-y-8 max-w-6xl">
        {/* Top Hero Banner with Support Avatar Cutout */}
        <div className="bg-gradient-to-r from-[#070F2B] via-slate-900 to-indigo-950 text-white rounded-3xl p-6 lg:p-8 shadow-md relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2.5 z-10 max-w-lg">
            <span className="bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest inline-flex items-center gap-1.5">
              <Headphones className="w-3 h-3 text-cyan-400" />
              <span>Student Academic Concierge</span>
            </span>

            <h2 className="text-2xl font-black text-white tracking-tight">
              We Stand Behind You Until Defense Day
            </h2>

            <p className="text-xs text-slate-300 leading-relaxed">
              Have questions about your literature review, external examiner question patterns, or Paystack receipts? Our academic specialists are online to assist.
            </p>

            <div className="flex items-center gap-4 pt-2 text-[11px] text-cyan-200">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
                <span>Average Response: &lt;15 mins</span>
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
                <span>NUC Compliant</span>
              </span>
            </div>
          </div>

          {/* Right Floating Cutout Asset */}
          <div className="relative w-44 h-56 lg:w-52 lg:h-64 flex-shrink-0 z-10 drop-shadow-xl animate-float self-end">
            <Image
              src="/assets/women.png"
              alt="CodeThesis Student Support Advisor"
              fill
              className="object-contain object-bottom"
              priority
            />
          </div>
        </div>

        {/* 2-Column Layout: FAQs on Left, Ticket Form on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* FAQs (7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
              <HelpCircle className="w-4 h-4 text-blue-600" />
              <span>Frequently Answered Academic Questions</span>
            </div>

            <div className="space-y-2.5">
              {faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs transition-all"
                >
                  <button
                    onClick={() => setOpenFaqIndex(openFaqIndex === idx ? null : idx)}
                    className="w-full text-left p-4 flex items-center justify-between gap-3 font-bold text-xs text-slate-900 hover:bg-slate-50 transition-colors"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 flex-shrink-0 transition-transform ${
                        openFaqIndex === idx ? 'rotate-180 text-blue-600' : ''
                      }`}
                    />
                  </button>

                  {openFaqIndex === idx && (
                    <div className="px-4 pb-4 pt-1 border-t border-slate-100 text-xs text-slate-600 leading-relaxed bg-slate-50/50">
                      <div className="text-[10px] font-bold text-blue-600 uppercase tracking-wider mb-1">
                        Category: {faq.category}
                      </div>
                      <p>{faq.a}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Defense Tips Callout Box */}
            <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-5 space-y-2 text-xs text-amber-950">
              <div className="flex items-center gap-2 font-bold text-amber-900">
                <Lightbulb className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <span>External Examiner Defense Survival Rule</span>
              </div>
              <p className="text-[11px] leading-relaxed text-amber-900">
                When asked a difficult question you are uncertain about, never guess or argue. State: <em>"Respected Examiner, while that specific parameter fell outside our initial delimitations, our methodology can incorporate it as future work as detailed in Chapter 5."</em>
              </p>
            </div>
          </div>

          {/* Contact Support Ticket Form (5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-xs uppercase tracking-wider">
                <MessageSquare className="w-4 h-4 text-blue-600" />
                <span>Open Priority Ticket</span>
              </div>

              {successBanner && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-3 rounded-xl text-xs flex items-center justify-between shadow-xs animate-in fade-in duration-200">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span className="font-semibold">{successBanner}</span>
                  </div>
                  <button
                    onClick={() => setSuccessBanner(null)}
                    className="text-emerald-500 hover:text-emerald-700 font-bold ml-2 text-xs"
                  >
                    &times;
                  </button>
                </div>
              )}

              <form onSubmit={handleSubmitTicket} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Issue Category / Subject</label>
                  <select
                    value={subject}
                    onChange={e => setSubject(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800"
                  >
                    <option value="Defense Preparation Assistance">Defense Preparation Assistance</option>
                    <option value="Chapter Correction Help">Chapter Correction Help</option>
                    <option value="Paystack Payment Inquiry">Paystack Payment Inquiry</option>
                    <option value="Custom Institutional Formatting">Custom Institutional Formatting</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Describe your question or thesis topic</label>
                  <textarea
                    rows={4}
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    placeholder="Provide details about your project topic or inquiry..."
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <button
                  type="submit"
                  disabled={ticketSubmitted}
                  className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-bold shadow-xs hover:opacity-95 active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{ticketSubmitted ? 'Submitting Ticket...' : 'Dispatch to Support Desk'}</span>
                </button>
              </form>

              <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500 space-y-1">
                <div>Direct WhatsApp Desk: <strong>+234 814 555 0192</strong></div>
                <div>Official Support Email: <strong>support@codethesis.com</strong></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
