'use client';

import React, { useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, Printer, UserPlus, FileText, Eye, EyeOff, Maximize2 } from 'lucide-react';
import { Investment } from '../../types/investment.types';
import { InvestmentAgreementDocument } from './InvestmentAgreementDocument';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    investment: Investment;
    onPrint?: () => void;
}

export function DocumentPreviewModal({ isOpen, onClose, investment, onPrint }: Props) {
    const [witnesses, setWitnesses] = useState(investment.witnesses && investment.witnesses.length >= 2 ? investment.witnesses : [
        { name: '', nic: '', address: '' },
        { name: '', nic: '', address: '' }
    ]);
    const [showStencil, setShowStencil] = useState(true);
    const [showFullPreview, setShowFullPreview] = useState(false);
    const printRef = useRef<HTMLDivElement>(null);

    if (!isOpen) return null;

    const handlePrint = () => {
        const printContent = printRef.current;
        if (!printContent) return;

        // Clone and strip stencil + padding for clean print output
        const clone = printContent.cloneNode(true) as HTMLElement;
        
        // Remove stencil overlay & page markers
        clone.querySelectorAll('.stencil-overlay, .page-markers').forEach(el => el.remove());
        
        // Remove inline padding (let @page margins handle it)
        const contentWrapper = clone.querySelector('.relative.z-10') as HTMLElement;
        if (contentWrapper) {
            contentWrapper.style.padding = '0';
        }

        // Remove any JS-applied margin fixes (page-boundary spacers)
        clone.querySelectorAll('[data-page-fixed]').forEach(el => {
            (el as HTMLElement).style.marginTop = '';
        });

        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            alert('Popup blocked. Please allow popups for printing.');
            return;
        }

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Loan Agreement - BMS-${investment.transaction_id}</title>
                <style>
                    @page {
                        size: A4 portrait;
                        margin: 50mm 22mm 20mm 22mm;
                    }
                    * {
                        margin: 0;
                        padding: 0;
                        box-sizing: border-box;
                    }
                    body {
                        font-family: 'Times New Roman', 'Cambria', serif;
                        font-size: 11pt;
                        line-height: 1.4;
                        -webkit-print-color-adjust: exact;
                        print-color-adjust: exact;
                    }
                    .agreement-document {
                        width: auto !important;
                        min-height: auto !important;
                    }
                    p {
                        orphans: 3;
                        widows: 3;
                    }
                </style>
            </head>
            <body>
                ${clone.innerHTML}
                <script>
                    window.onload = function() {
                        setTimeout(function() {
                            window.print();
                            window.close();
                        }, 300);
                    };
                <\/script>
            </body>
            </html>
        `);
        printWindow.document.close();
        
        // Call onPrint callback if provided
        if (onPrint) onPrint();
    };

    const updateWitness = (index: number, field: string, value: string) => {
        const newWitnesses = [...witnesses];
        newWitnesses[index] = { ...newWitnesses[index], [field]: value };
        setWitnesses(newWitnesses);
    };

    const modalContent = (
        <div className="fixed inset-0 z-[99999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-hidden">
            <div className="bg-white w-full max-w-[95vw] h-[95vh] rounded-[2.5rem] flex flex-col shadow-2xl animate-in zoom-in duration-300 overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-100 flex-shrink-0 bg-white">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-primary-50 rounded-2xl">
                            <FileText className="w-6 h-6 text-primary-600" />
                        </div>
                        <div>
                            <h2 className="text-xl font-black text-gray-900 uppercase tracking-tight">Investment Agreement</h2>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">Precise Stencil Alignment Preview</p>
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setShowStencil(!showStencil)}
                            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${
                                showStencil 
                                ? 'bg-primary-500/10 text-primary-600 border-primary-500/20' 
                                : 'bg-gray-50 text-gray-400 border-gray-100'
                            }`}
                        >
                            {showStencil ? <EyeOff size={14} /> : <Eye size={14} />}
                            {showStencil ? 'Hide Stencil' : 'Show Stencil'}
                        </button>

                        <button
                            onClick={() => setShowFullPreview(true)}
                            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 hover:bg-emerald-500/20 transition-all font-outfit"
                        >
                            <Maximize2 size={14} />
                            Full Size
                        </button>

                        <div className="w-px h-8 bg-gray-100 mx-2" />

                        <button onClick={onClose} className="p-2 hover:bg-gray-50 rounded-full transition-colors">
                            <X className="w-6 h-6 text-gray-400" />
                        </button>
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
                    {/* Controls Sidebar */}
                    <div className="w-full lg:w-80 border-r border-gray-100 p-6 flex flex-col gap-6 bg-gray-50/30 overflow-y-auto">
                        <div className="space-y-4">
                            <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                <UserPlus className="w-3.5 h-3.5" /> Witness Registry
                            </h3>
                            {witnesses.map((w, i) => (
                                <div key={i} className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-3">
                                    <p className="text-[9px] font-black text-primary-600 uppercase tracking-widest">Witness {i + 1}</p>
                                    <input
                                        type="text"
                                        placeholder="Full Name"
                                        className="w-full text-[11px] font-bold p-2.5 bg-gray-50 border-none rounded-lg outline-none focus:ring-2 focus:ring-primary-500/20 transition-all"
                                        value={w.name}
                                        onChange={(e) => updateWitness(i, 'name', e.target.value)}
                                    />
                                    <input
                                        type="text"
                                        placeholder="NIC / Identifier"
                                        className="w-full text-[11px] font-bold p-2.5 bg-gray-50 border-none rounded-lg outline-none focus:ring-2 focus:ring-primary-500/20 transition-all"
                                        value={w.nic}
                                        onChange={(e) => updateWitness(i, 'nic', e.target.value)}
                                    />
                                    <textarea
                                        placeholder="Address"
                                        rows={2}
                                        className="w-full text-[11px] font-bold p-2.5 bg-gray-50 border-none rounded-lg outline-none focus:ring-2 focus:ring-primary-500/20 transition-all resize-none"
                                        value={w.address}
                                        onChange={(e) => updateWitness(i, 'address', e.target.value)}
                                    />
                                </div>
                            ))}
                        </div>

                        <div className="mt-auto pt-6 border-t border-gray-100">
                            <button
                                onClick={handlePrint}
                                className="w-full py-4 bg-primary-600 text-white rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-primary-700 transition-all shadow-xl shadow-primary-600/20 flex items-center justify-center gap-3 active:scale-95"
                            >
                                <Printer className="w-5 h-5" />
                                Initiate Print
                            </button>
                            <p className="text-[9px] text-center text-gray-400 font-bold uppercase mt-4 leading-relaxed">
                                Print preview will show exact<br />page-by-page layout on A4 letterhead.
                            </p>
                        </div>
                    </div>

                    {/* Document Viewport */}
                    <div className="flex-1 bg-gray-100/50 p-8 overflow-y-auto custom-scrollbar flex justify-center">
                        <div 
                            className="bg-white shadow-2xl origin-top transition-transform duration-300" 
                            style={{ 
                                width: '210mm',
                                transform: 'scale(0.8)',
                                transformOrigin: 'top center'
                            }} 
                            ref={printRef}
                        >
                            <InvestmentAgreementDocument 
                                investment={investment} 
                                witnesses={witnesses} 
                                showStencil={showStencil} 
                            />
                        </div>
                    </div>
                </div>

                {/* Full Size Preview Modal Overlay */}
                {showFullPreview && (
                    <div className="fixed inset-0 z-[100000] bg-[#1a1a2e] flex flex-col">
                        <div className="flex items-center justify-between px-8 py-4 bg-black/40 backdrop-blur-md border-b border-white/10">
                            <div className="flex items-center gap-4">
                                <h3 className="text-white text-sm font-black tracking-tight flex items-center gap-2">
                                    <Maximize2 size={16} /> FULL SIZE PREVIEW (A4 PORTRAIT)
                                </h3>
                                <div className="w-px h-4 bg-white/10" />
                                <span className="text-white/40 text-[10px] font-bold">210mm × 297mm</span>
                            </div>

                            <div className="flex items-center gap-4">
                                <button
                                    onClick={() => setShowStencil(!showStencil)}
                                    className={`flex items-center gap-2 px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                                        showStencil 
                                        ? 'bg-primary-500 text-white' 
                                        : 'bg-white/10 text-white/60 hover:text-white'
                                    }`}
                                >
                                    {showStencil ? 'Stencil ON' : 'Stencil OFF'}
                                </button>
                                <button
                                    onClick={() => setShowFullPreview(false)}
                                    className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 text-white hover:bg-rose-500 transition-all"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-auto p-12 flex justify-center bg-gray-900">
                            <div 
                                className="bg-white shadow-[0_0_100px_rgba(0,0,0,0.5)] flex-shrink-0"
                                style={{ width: '210mm' }}
                            >
                                <InvestmentAgreementDocument 
                                    investment={investment} 
                                    witnesses={witnesses} 
                                    showStencil={showStencil} 
                                />
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );

    return createPortal(modalContent, document.body);
}
