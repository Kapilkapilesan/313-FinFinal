'use client';

import React, { useState, useCallback } from 'react';
import { ShieldCheck, RefreshCw, Check, Search, Printer, Receipt } from 'lucide-react';
import { Loan } from '@/types/loan.types';
import { loanService } from '@/services/loan.service';
import { LoanDetailModal } from '@/components/loan/list/LoanDetailModal';
import { toast } from 'react-toastify';
import BMSLoader from '@/components/common/BMSLoader';
import { colors } from '@/themes/colors';
import { usePendingReprints } from '@/hooks/useLoans';
import { useQueryClient } from '@tanstack/react-query';

export default function LoanCardReprintApprovalPage() {
    const queryClient = useQueryClient();
    const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
    const [approvingId, setApprovingId] = useState<number | null>(null);
    
    // Filters
    const [searchTerm, setSearchTerm] = useState('');

    const filters = React.useMemo(() => ({
        search: searchTerm,
        per_page: 50
    }), [searchTerm]);

    const { data: response, isLoading: loading } = usePendingReprints(filters);
    const loans = response?.data || [];

    const handleApproveReprint = async (loanId: number) => {
        try {
            setApprovingId(loanId);
            await loanService.approveReprint(loanId);
            toast.success('Reprint request approved.');
            queryClient.invalidateQueries({ queryKey: ['reprintApprovals'] });
        } catch (error: any) {
            toast.error(error.message || 'Failed to approve reprint');
        } finally {
            setApprovingId(null);
        }
    };

    return (
        <div className="p-8 space-y-8 animate-in fade-in duration-500 max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-text-primary tracking-tight flex items-center gap-3 uppercase font-outfit">
                        Reprint Approvals
                        <span className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-500 text-sm font-black border border-amber-500/20 shadow-inner">
                            {loans.length}
                        </span>
                    </h1>
                    <p className="text-text-muted font-bold mt-2 uppercase tracking-widest text-[10px] opacity-60 font-outfit">
                        Review and approve loan card reprint requests.
                    </p>
                </div>

                <div className="flex gap-2 font-outfit">
                    <button
                        onClick={() => queryClient.invalidateQueries({ queryKey: ['reprintApprovals'] })}
                        className="flex w-full md:w-auto items-center justify-center gap-3 px-8 py-3 bg-muted border border-border-divider text-text-primary font-black rounded-2xl hover:bg-hover transition-all shadow-sm active:scale-95 text-[10px] uppercase tracking-widest h-[46px]"
                    >
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''} text-primary-500`} />
                        Refresh List
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-card rounded-3xl p-6 border border-border-default shadow-sm grid grid-cols-1 md:grid-cols-12 gap-6 items-end font-outfit">
                <div className="col-span-1 md:col-span-6 relative">
                    <label className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-2 block">Search Requests</label>
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                        <input
                            type="text"
                            placeholder="Search by Contract ID, Customer Name..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-11 pr-4 py-3 bg-muted border border-border-divider rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all text-sm font-bold text-text-primary placeholder:font-medium placeholder:uppercase placeholder:text-[10px] placeholder:tracking-widest"
                        />
                    </div>
                </div>
            </div>

            {/* List */}
            <div className="bg-card rounded-[2.5rem] border border-border-default/50 shadow-2xl overflow-hidden min-h-[400px] font-outfit">
                {loading ? (
                    <div className="flex flex-col items-center justify-center h-[400px] gap-4">
                        <BMSLoader message="Fetching pending requests..." size="xsmall" />
                    </div>
                ) : loans.length > 0 ? (
                    <div className="divide-y divide-border-divider">
                        <div className="bg-table-header px-6 py-4">
                            <div className="grid grid-cols-12 gap-4 text-[10px] font-black text-text-muted uppercase tracking-widest">
                                <div className="col-span-2">Contract ID</div>
                                <div className="col-span-3">Customer Info</div>
                                <div className="col-span-3">Reason</div>
                                <div className="col-span-2">Branch / Center</div>
                                <div className="col-span-2 text-right">Actions</div>
                            </div>
                        </div>
                        {loans.map(loan => (
                            <div key={loan.id} className="grid grid-cols-12 gap-4 items-center px-6 py-4 hover:bg-hover transition-colors group">
                                <div className="col-span-2">
                                    <p className="font-bold text-text-primary text-sm">{loan.contract_number}</p>
                                    <p className="text-[10px] font-black text-text-muted mt-0.5 tracking-widest uppercase opacity-70">
                                        ID: {loan.loan_id}
                                    </p>
                                </div>
                                <div className="col-span-3">
                                    <p className="text-sm font-bold text-text-primary truncate">{loan.customer?.full_name}</p>
                                    <p className="text-[10px] font-black text-text-muted uppercase tracking-widest opacity-60">NIC: {loan.customer?.customer_code}</p>
                                </div>
                                <div className="col-span-3">
                                    {loan.front_reprint_status === 'pending' && (
                                        <div className="mb-1">
                                            <span className="text-[9px] px-1.5 py-0.5 rounded uppercase tracking-widest bg-blue-500/10 text-blue-600 font-black mr-1 border border-blue-500/20">Front</span>
                                            <span className="text-xs font-bold text-rose-500 truncate line-clamp-1 block mt-0.5" title={loan.front_reprint_reason || 'No reason provided'}>
                                                {loan.front_reprint_reason || 'N/A'}
                                            </span>
                                        </div>
                                    )}
                                    {loan.back_reprint_status === 'pending' && (
                                        <div>
                                            <span className="text-[9px] px-1.5 py-0.5 rounded uppercase tracking-widest bg-indigo-500/10 text-indigo-600 font-black mr-1 border border-indigo-500/20">Back</span>
                                            <span className="text-xs font-bold text-rose-500 truncate line-clamp-1 block mt-0.5" title={loan.back_reprint_reason || 'No reason provided'}>
                                                {loan.back_reprint_reason || 'N/A'}
                                            </span>
                                        </div>
                                    )}
                                    <p className="text-[10px] font-black text-primary-500 uppercase tracking-widest mt-1">FO: {loan.staff?.full_name}</p>
                                </div>
                                <div className="col-span-2">
                                    <p className="text-xs font-bold text-text-primary">{loan.center?.branch?.branch_name}</p>
                                    <p className="text-[10px] font-black text-text-muted uppercase tracking-widest opacity-60">Center: {loan.center?.center_name}</p>
                                </div>
                                <div className="col-span-2 flex items-center justify-end gap-2">
                                    <button
                                        onClick={() => setSelectedLoan(loan)}
                                        className="px-4 py-2 rounded-xl bg-muted hover:bg-primary-500/10 transition-all border border-border-divider text-primary-600 text-[10px] font-black uppercase tracking-widest"
                                    >
                                        Inspect
                                    </button>
                                    <button
                                        onClick={() => handleApproveReprint(loan.id)}
                                        disabled={approvingId === loan.id}
                                        className="px-4 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 transition-all border border-emerald-500/20 text-emerald-600 text-[10px] font-black uppercase tracking-widest flex items-center gap-2 disabled:opacity-50"
                                    >
                                        {approvingId === loan.id ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
                                        Approve
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-[400px]">
                        <div className="flex flex-col items-center animate-in zoom-in-95 duration-500">
                            <div className="w-24 h-24 bg-blue-500/10 rounded-[2rem] flex items-center justify-center text-blue-500 border border-blue-500/20 mb-8 shadow-2xl shadow-blue-500/10">
                                <ShieldCheck className="w-12 h-12" />
                            </div>
                            <div className="text-center space-y-2">
                                <h3 className="text-2xl font-black text-text-primary uppercase tracking-tight">Zero Requests</h3>
                                <p className="text-text-muted font-bold uppercase tracking-[0.2em] text-[10px] opacity-60">
                                    All reprint requests have been processed.
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Inspection Modal */}
            {selectedLoan && (
                <LoanDetailModal
                    loan={selectedLoan}
                    onClose={() => setSelectedLoan(null)}
                    initialTab="card"
                />
            )}
        </div>
    );
}
