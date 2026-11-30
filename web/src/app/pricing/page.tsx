'use client';

import React, { useState, useEffect } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import { useAuth } from '@/context/AuthContext';
import {
  CreditCard,
  Check,
  Sparkles,
  ShieldCheck,
  Zap,
  Building,
  HelpCircle,
  ArrowRight,
  Plus,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Send,
  School,
  Users,
  FileText
} from 'lucide-react';

export default function PricingPage() {
  const { user } = useAuth();
  const [currency, setCurrency] = useState<'NGN' | 'USD'>('NGN');
  const [selectedPlan, setSelectedPlan] = useState<string>('scholar');
  const [customCredits, setCustomCredits] = useState<number>(50);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [banner, setBanner] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  // Return from Paystack Redirect: Verify payment with Paystack secure API
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const reference = params.get('reference') || params.get('trxref');
    const payment = params.get('payment');

    if (reference && (payment === 'return' || payment === 'success')) {
      setBanner({
        type: 'info',
        message: 'Verifying payment confirmation with Paystack secure network...',
      });
      fetch(`/api/payments/paystack/verify?reference=${encodeURIComponent(reference)}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            setBanner({
              type: 'success',
              message: `🎉 Payment Confirmed! Reference: ${reference}. ${data.creditsAdded} Academic Credits deposited to your account balance.`,
            });
            window.dispatchEvent(new CustomEvent('credits-updated'));
          } else {
            setBanner({
              type: 'error',
              message: data.error || 'Payment verification was unsuccessful. No credits were added to your account.',
            });
          }
          const cleanUrl = new URL(window.location.href);
          cleanUrl.searchParams.delete('reference');
          cleanUrl.searchParams.delete('trxref');
          cleanUrl.searchParams.delete('payment');
          window.history.replaceState({}, '', cleanUrl.pathname);
        })
        .catch((err) => {
          setBanner({
            type: 'error',
            message: `Verification network error: ${err.message}`,
          });
        });
    }
  }, []);

  // Institutional Quote Modal State
  const [showInstitutionalModal, setShowInstitutionalModal] = useState(false);
  const [instForm, setInstForm] = useState({
    institutionName: '',
    facultyName: '',
    departmentName: '',
    contactName: '',
    contactEmail: '',
    contactPhone: '',
    estimatedStudents: 150,
    tier: 'departmental',
    customRequirements: '',
  });
  const [quoteSubmitting, setQuoteSubmitting] = useState(false);
  const [quoteSuccessMsg, setQuoteSuccessMsg] = useState<string | null>(null);

  async function handleSubmitQuote(e: React.FormEvent) {
    e.preventDefault();
    if (!instForm.institutionName.trim() || !instForm.departmentName.trim() || !instForm.contactName.trim() || !instForm.contactEmail.trim()) {
      alert('Please fill in University name, Department, Coordinator Name, and official Email.');
      return;
    }
    setQuoteSubmitting(true);
    try {
      const res = await fetch('/api/institutional/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(instForm),
      });
      const data = await res.json();
      if (data.success) {
        setQuoteSuccessMsg(data.message);
        setTimeout(() => {
          setShowInstitutionalModal(false);
          setQuoteSuccessMsg(null);
        }, 4000);
      } else {
        alert(data.error || 'Failed to submit quote.');
      }
    } catch (err: any) {
      alert(err.message || 'Error submitting quote request.');
    } finally {
      setQuoteSubmitting(false);
    }
  }

  const tiers = [
    {
      id: 'defense-bundle',
      name: 'Full Defense Bundle',
      badge: 'Best Value • All-In-One',
      priceNGN: 12000,
      priceUSD: 16,
      credits: 20,
      popular: true,
      features: [
        'Complete 5-Chapter Thesis (.docx)',
        'Full Vector UML & ERD Diagrams',
        '15-Slide Viva Defense Deck (.pptx)',
        'AI Viva Defense Simulator Access',
        '20 Academic Generation Credits',
        'School-Specific Formatting & Supervisor Revisions'
      ]
    },
    {
      id: 'bulk-10',
      name: 'Cyber Café Bulk Pack',
      badge: '10 Complete Projects • Resellers',
      priceNGN: 50000,
      priceUSD: 65,
      credits: 200,
      popular: false,
      features: [
        '200 Academic AI Generation Credits',
        'Sufficient for 10+ Full Project Bundles',
        'Priority Multi-Provider AI Synthesis',
        'All Nigerian University & Poly Presets',
        'Full Viva Decks, UMLs & Defense Guides',
        'Dedicated Reseller WhatsApp Support'
      ]
    },
    {
      id: 'starter',
      name: 'Student Starter',
      badge: 'Single Assignment / Viva',
      priceNGN: 3500,
      priceUSD: 5,
      credits: 25,
      popular: false,
      features: [
        '25 Academic AI Generation Credits',
        '1 Complete SIWES 12-Week Logbook',
        '2 UML Diagrams (Use Case & ERD)',
        '15-Slide Viva Defense Presentation Deck',
        'Standard Turnitin-safe Heuristic Engine',
        'Email Support & DOCX Exports'
      ]
    },
    {
      id: 'scholar',
      name: 'Final Year Scholar',
      badge: 'Most Popular for Finalists',
      priceNGN: 8500,
      priceUSD: 12,
      credits: 100,
      popular: false,
      features: [
        '100 Academic AI Generation Credits',
        'Complete 5-Chapter Thesis (~18,000+ words)',
        'Supervisor Correction Rewrite Loop',
        'Full Vector UML Studio (All 4 Diagrams)',
        'Unlimited Mock Viva Defense Drills',
        '30–50 Pages ITF Defense Report',
        'Priority AI Reasoning Engine'
      ]
    },
    {
      id: 'postgrad',
      name: 'Postgraduate & Pro',
      badge: 'M.Sc & Ph.D Level',
      priceNGN: 18000,
      priceUSD: 25,
      credits: 300,
      popular: false,
      features: [
        '300 Academic AI Generation Credits',
        'M.Sc & Ph.D Dissertation Architecture',
        'Advanced Empirical & Methodology Synthesis',
        'Custom Crossref Academic DOIs Indexing',
        'Unlimited Viva Simulator Voice Interrogations',
        'Full Chapter-by-Chapter Supervisor Revisions',
        'Dedicated VIP WhatsApp Support'
      ]
    }
  ];

  async function handlePay(planId: string, requestedCredits?: number) {
    if (!user?.email) {
      window.location.href = '/auth/login?returnTo=/pricing';
      return;
    }

    try {
      setIsProcessing(true);
      setBanner(null);
      const res = await fetch('/api/payments/paystack/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId,
          requestedCredits,
          callbackUrl: `${window.location.origin}/pricing?payment=return`,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Payment gateway initialization failed');
      }

      if (data.authorization_url) {
        window.location.href = data.authorization_url;
        return;
      }

      throw new Error('Payment authorization URL was not provided by Paystack.');
    } catch (err: any) {
      setIsProcessing(false);
      setBanner({
        type: 'error',
        message: err.message || 'Payment initialization error',
      });
    }
  }

  function handleCustomTopup() {
    handlePay('custom', customCredits);
  }

  return (
    <AppLayout
      activeItem="pricing"
      title="Credits & Transparent Pricing"
      subtitle="Fair student-friendly credit bundles tailored for Nigerian universities and global scholars"
    >
      <div className="space-y-8 max-w-6xl mx-auto">
        {/* Currency Switch & Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>Paystack Automated Instant Activation</span>
          </div>

          <h2 className="text-2xl lg:text-3xl font-black text-slate-900 tracking-tight">
            Simple, Honest Academic Credit Plans
          </h2>
          <p className="text-slate-600 text-xs lg:text-sm max-w-xl mx-auto leading-relaxed">
            Credits never expire. Top up anytime. First-time registration includes 15 free credits to test all features.
          </p>

          {/* Toggle */}
          <div className="inline-flex bg-slate-200/80 p-1 rounded-xl text-xs font-bold">
            <button
              onClick={() => setCurrency('NGN')}
              className={`px-4 py-1.5 rounded-lg transition-all ${
                currency === 'NGN' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Nigerian Naira (₦ NGN)
            </button>
            <button
              onClick={() => setCurrency('USD')}
              className={`px-4 py-1.5 rounded-lg transition-all ${
                currency === 'USD' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              US Dollar ($ USD)
            </button>
          </div>
        </div>

        {/* Dynamic Payment Alert Banner */}
        {banner && (
          <div
            className={`p-4 rounded-2xl text-xs flex items-center justify-between shadow-xs animate-in fade-in duration-200 ${
              banner.type === 'success'
                ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                : banner.type === 'info'
                ? 'bg-blue-50 border border-blue-200 text-blue-900'
                : 'bg-rose-50 border border-rose-200 text-rose-900'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {banner.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              ) : banner.type === 'info' ? (
                <Loader2 className="w-5 h-5 text-blue-600 animate-spin flex-shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
              )}
              <span className="font-semibold">{banner.message}</span>
            </div>
            <button
              onClick={() => setBanner(null)}
              className="text-slate-400 hover:text-slate-700 font-bold ml-2 text-xs"
            >
              &times;
            </button>
          </div>
        )}

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {tiers.map(tier => (
            <div
              key={tier.id}
              className={`bg-white rounded-3xl p-6 flex flex-col justify-between transition-all relative ${
                tier.popular
                  ? 'border-2 border-blue-600 shadow-xl shadow-blue-500/10 ring-4 ring-blue-500/10'
                  : 'border border-slate-200 shadow-xs hover:shadow-md'
              }`}
            >
              {tier.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-[11px] font-black px-3.5 py-1 rounded-full shadow-md uppercase tracking-wider">
                  Recommended Choice
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">{tier.name}</div>
                  <div className="text-[11px] text-blue-600 font-bold mt-0.5">{tier.badge}</div>
                </div>

                <div className="flex items-baseline gap-1">
                  <span className="text-3xl lg:text-4xl font-black text-slate-900">
                    {currency === 'NGN' ? `₦${tier.priceNGN.toLocaleString()}` : `$${tier.priceUSD}`}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">/ one-time</span>
                </div>

                <div className="p-2.5 bg-blue-50/70 rounded-xl border border-blue-100 flex items-center justify-between text-xs">
                  <span className="font-bold text-blue-950">Credits Included:</span>
                  <span className="font-black text-blue-600 bg-white px-2 py-0.5 rounded-lg shadow-2xs">
                    {tier.credits} Credits
                  </span>
                </div>

                <div className="space-y-2.5 pt-2">
                  <div className="text-xs font-bold text-slate-800">What you can generate:</div>
                  {tier.features.map((feat, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-slate-600 leading-relaxed">
                      <Check className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-100">
                <button
                  onClick={() => handlePay(tier.id, tier.credits)}
                  disabled={isProcessing}
                  className={`w-full py-3 px-4 rounded-xl text-xs font-black shadow-xs active:scale-95 transition-all flex items-center justify-center gap-2 ${
                    tier.popular
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:opacity-95'
                      : 'bg-slate-900 hover:bg-slate-800 text-white'
                  }`}
                >
                  <Zap className="w-4 h-4 text-amber-400" />
                  <span>{isProcessing ? 'Connecting Paystack...' : `Get ${tier.credits} Credits`}</span>
                </button>
                <p className="text-[10px] text-center text-slate-400 mt-2">
                  Instant activation • Pay with Card, Transfer, USSD, OPay
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Custom Credit Topup Slider Widget */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 lg:p-8 shadow-xs flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 max-w-md">
            <div className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 uppercase tracking-wider">
              <CreditCard className="w-3.5 h-3.5" />
              <span>Custom Credit Top-up</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900">Need specific extra credits?</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Slide to pick the exact number of credits you need. Standard rate is ₦95 per credit with no hidden surcharges.
            </p>
          </div>

          <div className="w-full md:w-auto flex-1 max-w-sm space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-slate-800">
              <span>Credits: <strong className="text-blue-600">{customCredits}</strong></span>
              <span>Total: <strong className="text-slate-900">₦{(customCredits * 95).toLocaleString()}</strong></span>
            </div>

            <input
              type="range"
              min="10"
              max="200"
              step="5"
              value={customCredits}
              onChange={e => setCustomCredits(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />

            <button
              onClick={handleCustomTopup}
              disabled={isProcessing}
              className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-2"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Purchase {customCredits} Credits (₦{(customCredits * 95).toLocaleString()})</span>
            </button>
          </div>
        </div>

        {/* Institutional & Departmental Licensing Banner */}
        <div className="bg-gradient-to-r from-[#070F2B] to-slate-900 text-white rounded-3xl p-6 lg:p-8 shadow-md flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-widest">
              Institutional Departmental License
            </span>
            <h3 className="text-xl font-black text-white">
              Are you an HOD, Dean, or Project Coordinator?
            </h3>
            <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
              We offer campus-wide site licenses with custom supervisor portals, batch student logbook management, and Turnitin similarity pre-screening.
            </p>
          </div>

          <button
            onClick={() => setShowInstitutionalModal(true)}
            className="px-5 py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black rounded-xl text-xs transition-all flex items-center gap-2 flex-shrink-0 cursor-pointer shadow-md hover:shadow-cyan-500/20 active:scale-95"
          >
            <Building className="w-4 h-4" />
            <span>Request Institutional Quote</span>
          </button>
        </div>

        {/* Institutional Departmental License Quotation Modal */}
        {showInstitutionalModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative max-h-[90vh] overflow-y-auto">
              <button
                onClick={() => {
                  setShowInstitutionalModal(false);
                  setQuoteSuccessMsg(null);
                }}
                className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="space-y-2 mb-6">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-100 text-cyan-800 text-[11px] font-bold">
                  <Building className="w-3.5 h-3.5 text-cyan-700" />
                  <span>Campus Site & Departmental Licensing</span>
                </div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">
                  Request Official Departmental Quotation
                </h3>
                <p className="text-xs text-slate-500">
                  Provide your academic faculty and departmental requirements. An institutional account executive will generate your formal invoice and provision your departmental license key.
                </p>
              </div>

              {quoteSuccessMsg ? (
                <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                  <h4 className="text-base font-bold text-emerald-900">Quotation Request Dispatched</h4>
                  <p className="text-xs text-emerald-700 max-w-md mx-auto">{quoteSuccessMsg}</p>
                </div>
              ) : (
                <form onSubmit={handleSubmitQuote} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-700">Institution / University Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Federal University of Technology, Akure"
                        value={instForm.institutionName}
                        onChange={e => setInstForm(prev => ({ ...prev, institutionName: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-700">Faculty / School</label>
                      <input
                        type="text"
                        placeholder="e.g. School of Computing"
                        value={instForm.facultyName}
                        onChange={e => setInstForm(prev => ({ ...prev, facultyName: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-700">Department Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Department of Computer Science"
                        value={instForm.departmentName}
                        onChange={e => setInstForm(prev => ({ ...prev, departmentName: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-700">Coordinator / HOD Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Prof. B. O. Akindele (HOD)"
                        value={instForm.contactName}
                        onChange={e => setInstForm(prev => ({ ...prev, contactName: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-700">Official Institutional Email *</label>
                      <input
                        type="email"
                        required
                        placeholder="e.g. hod.csc@futa.edu.ng"
                        value={instForm.contactEmail}
                        onChange={e => setInstForm(prev => ({ ...prev, contactEmail: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-700">Phone / WhatsApp Number</label>
                      <input
                        type="tel"
                        placeholder="e.g. +234 803 123 4567"
                        value={instForm.contactPhone}
                        onChange={e => setInstForm(prev => ({ ...prev, contactPhone: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-700">License Tier</label>
                      <select
                        value={instForm.tier}
                        onChange={e => setInstForm(prev => ({ ...prev, tier: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                      >
                        <option value="departmental">Departmental Site License (₦2,000 / student)</option>
                        <option value="faculty">Faculty Wide License (₦2,500 / student with VIP API)</option>
                        <option value="campus_wide">Full University Campus License (Custom)</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-700">
                        Estimated Final-Year Students ({instForm.estimatedStudents})
                      </label>
                      <input
                        type="number"
                        min="25"
                        max="2000"
                        step="10"
                        value={instForm.estimatedStudents}
                        onChange={e => setInstForm(prev => ({ ...prev, estimatedStudents: Number(e.target.value) }))}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                      />
                    </div>
                  </div>

                  <div className="p-3.5 bg-blue-50/70 border border-blue-200/80 rounded-2xl flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-blue-900">Estimated Annual Department Investment</p>
                      <p className="text-[11px] text-blue-700">
                        {instForm.estimatedStudents} student seats &bull; 50 credits/student &bull; Turnitin pre-screening
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-base font-black text-blue-900">
                        ₦{((instForm.tier === 'faculty' ? 2500 : 2000) * instForm.estimatedStudents).toLocaleString()}
                      </p>
                      <p className="text-[10px] text-blue-600 font-semibold">Per Academic Session</p>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">Special Formatting or Custom SIWES Requirements</label>
                    <textarea
                      rows={2}
                      placeholder="e.g. FUTA School of Computing thesis chapter format, custom supervisor grading sheets, specific lab report schemas..."
                      value={instForm.customRequirements}
                      onChange={e => setInstForm(prev => ({ ...prev, customRequirements: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                    />
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setShowInstitutionalModal(false)}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={quoteSubmitting}
                      className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white font-bold rounded-xl text-xs transition-all shadow-md shadow-cyan-600/20 flex items-center gap-2 active:scale-95 disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{quoteSubmitting ? 'Submitting...' : 'Submit Institutional Request'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
