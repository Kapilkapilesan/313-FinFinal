"use client";

import React, { useState, useEffect } from "react";
import {
    CheckCircle,
    XCircle,
    Clock,
    User,
    Calendar,
    MessageCircle,
    Loader2,
    Search,
    Filter,
} from "lucide-react";
import { dinoService } from "@/services/dino.service";
import { toast } from "react-toastify";

export default function DinoRequestsPage() {
    const [requests, setRequests] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState<number | null>(null);
    const [rejectionModalOpen, setRejectionModalOpen] = useState(false);
    const [selectedRequestId, setSelectedRequestId] = useState<number | null>(null);
    const [rejectionReason, setRejectionReason] = useState("");

    const loadRequests = async () => {
        setLoading(true);
        try {
            const data = await dinoService.getPendingRequests();
            setRequests(data);
        } catch (error) {
            toast.error("Failed to load requests");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadRequests();
    }, []);

    const handleApprove = async (id: number) => {
        setProcessingId(id);
        try {
            await dinoService.updateRequestStatus(id, 'approved');
            toast.success("Request approved successfully");
            setRequests(prev => prev.filter(r => r.id !== id));
        } catch (error: any) {
            toast.error(error.message || "Failed to approve request");
        } finally {
            setProcessingId(null);
        }
    };

    const handleReject = async () => {
        if (!selectedRequestId || !rejectionReason.trim()) return;
        setProcessingId(selectedRequestId);
        try {
            await dinoService.updateRequestStatus(selectedRequestId, 'rejected', rejectionReason);
            toast.success("Request rejected");
            setRequests(prev => prev.filter(r => r.id !== selectedRequestId));
            setRejectionModalOpen(false);
            setRejectionReason("");
            setSelectedRequestId(null);
        } catch (error: any) {
            toast.error(error.message || "Failed to reject request");
        } finally {
            setProcessingId(null);
        }
    };

    return (
        <div className="p-8 max-w-7xl mx-auto min-h-screen">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
                <div>
                    <h1 className="text-4xl font-black text-text-primary mb-2 flex items-center gap-4">
                        Dino Print Requests
                        <span className="text-xs bg-amber-500 text-white px-3 py-1 rounded-full uppercase tracking-widest font-black animate-pulse">
                            {requests.length} Pending
                        </span>
                    </h1>
                    <p className="text-text-muted font-medium">Review and approve past-date Dino print requests from field officers.</p>
                </div>
            </div>

            {loading ? (
                <div className="flex flex-col items-center justify-center py-40 bg-card rounded-3xl border border-border-default shadow-sm text-center">
                    <Loader2 className="w-12 h-12 text-primary-500 animate-spin mb-6" />
                    <h3 className="text-xl font-bold text-text-primary">Loading Requests</h3>
                    <p className="text-text-muted">Fetching pending dino print requests...</p>
                </div>
            ) : requests.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-32 bg-card rounded-3xl border border-border-default shadow-sm text-center">
                    <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mb-6">
                        <CheckCircle className="w-10 h-10 text-green-600" />
                    </div>
                    <h3 className="text-2xl font-black text-text-primary mb-2">Up to Date!</h3>
                    <p className="text-text-secondary max-w-sm mx-auto">There are no pending dino print requests at the moment. Good job!</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                    {requests.map((request) => (
                        <div key={request.id} className="bg-card w-full rounded-3xl border border-border-default shadow-sm hover:shadow-xl hover:shadow-primary-500/5 transition-all duration-300 overflow-hidden group">
                            <div className="p-8">
                                {/* Header Section */}
                                <div className="flex justify-between items-start mb-8 pb-6 border-b border-border-default">
                                    <div className="flex items-center gap-4">
                                        <div className="relative">
                                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                                                <User className="w-8 h-8 text-white" />
                                            </div>
                                            <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-amber-500 border-2 border-card flex items-center justify-center">
                                                <Clock className="w-3.5 h-3.5 text-white" />
                                            </div>
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-black text-text-primary uppercase tracking-tight">{request.field_officer?.name || "Unknown Officer"}</h3>
                                            <p className="text-sm font-bold text-text-muted flex items-center gap-1.5 mt-1">
                                                <span className="w-2 h-2 rounded-full bg-primary-500"></span>
                                                STAFF ID: {request.field_officer?.staff_id || "N/A"}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 text-amber-700 font-bold text-xs uppercase tracking-wider mb-2 border border-amber-100">
                                            <Calendar className="w-3.5 h-3.5" />
                                            Target: {new Date(request.requested_date).toLocaleDateString()}
                                        </div>
                                        <p className="text-[10px] text-text-muted font-black uppercase tracking-widest leading-none">
                                            Requested {new Date(request.created_at).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>

                                {/* Content Section */}
                                <div className="space-y-6 mb-8">
                                    <div className="bg-primary-50 rounded-2xl p-5 border border-primary-100">
                                        <p className="text-[10px] font-black text-primary-800 uppercase tracking-widest mb-2 opacity-60 flex items-center gap-2 font-mono">
                                            <MessageCircle className="w-3 h-3" />
                                            Reason Provided
                                        </p>
                                        <p className="text-primary-950 font-bold leading-relaxed text-base italic">
                                            "{request.reason}"
                                        </p>
                                    </div>
                                </div>

                                {/* Actions Section */}
                                <div className="flex gap-4">
                                    <button
                                        onClick={() => {
                                            setSelectedRequestId(request.id);
                                            setRejectionModalOpen(true);
                                        }}
                                        disabled={processingId === request.id}
                                        className="flex-1 py-4 px-6 rounded-2xl font-black text-red-600 bg-red-50 border-2 border-red-100 hover:bg-red-100 transition-all flex items-center justify-center gap-2 uppercase tracking-wider text-sm disabled:opacity-50"
                                    >
                                        <XCircle className="w-5 h-5" />
                                        Reject
                                    </button>
                                    <button
                                        onClick={() => handleApprove(request.id)}
                                        disabled={processingId === request.id}
                                        className="flex-[2] py-4 px-6 rounded-2xl font-black text-white bg-primary-600 shadow-lg shadow-primary-500/20 hover:bg-primary-700 hover:shadow-primary-500/40 hover:-translate-y-1 transition-all flex items-center justify-center gap-2 uppercase tracking-wider text-sm disabled:opacity-50"
                                    >
                                        {processingId === request.id ? (
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                        ) : (
                                            <>
                                                <CheckCircle className="w-5 h-5" />
                                                Approve Request
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Rejection Modal */}
            {rejectionModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 backdrop-blur-md bg-black/40 animate-in fade-in duration-300">
                    <div className="bg-card w-full max-w-lg rounded-3xl shadow-2xl border border-border-default overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="px-8 py-6 border-b border-border-default flex justify-between items-center bg-red-50/30">
                            <h3 className="text-lg font-black text-red-900 uppercase tracking-tight flex items-center gap-3">
                                <XCircle className="w-5 h-5 text-red-500" />
                                Reject Print Request
                            </h3>
                            <button onClick={() => setRejectionModalOpen(false)} className="text-text-muted hover:text-red-500 transition-colors p-1 rounded-lg hover:bg-red-50">
                                <XCircle className="w-6 h-6" />
                            </button>
                        </div>
                        <div className="p-8">
                            <label className="block text-xs font-black text-text-muted uppercase tracking-widest mb-3 ml-1">
                                Rejection Reason <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                value={rejectionReason}
                                onChange={(e) => setRejectionReason(e.target.value)}
                                className="w-full p-5 rounded-2xl bg-background border border-border-default focus:border-red-500 focus:ring-4 focus:ring-red-500/10 transition-all min-h-[160px] text-text-primary text-base placeholder:text-text-muted/40 font-medium"
                                placeholder="Explain why this request is being rejected..."
                                required
                            />

                            <div className="mt-8 flex gap-4">
                                <button
                                    onClick={() => setRejectionModalOpen(false)}
                                    className="flex-1 px-6 py-4 rounded-xl font-bold border border-border-default text-text-secondary hover:bg-muted-bg transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleReject}
                                    disabled={processingId !== null || !rejectionReason.trim()}
                                    className="flex-1 px-6 py-4 rounded-xl font-black text-white bg-red-600 hover:bg-red-700 shadow-xl shadow-red-500/25 transition-all text-sm uppercase tracking-wider disabled:opacity-50"
                                >
                                    {processingId !== null ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        "Reject Request"
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
