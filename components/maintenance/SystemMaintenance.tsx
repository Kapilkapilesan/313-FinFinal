'use client';

import React from 'react';
import { Settings, LogOut, ShieldAlert, Clock, AlertTriangle } from 'lucide-react';
import { authService } from '../../services/auth.service';

interface SystemMaintenanceProps {
    message?: string;
    endTime?: string;
}

export default function SystemMaintenance({ message, endTime }: SystemMaintenanceProps) {
    const handleLogout = () => {
        authService.logout();
        window.location.href = '/login';
    };

    const formatEndTime = (time?: string) => {
        if (!time) return 'TBA';
        return new Date(time).toLocaleString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
            day: '2-digit',
            month: 'short'
        });
    };

    return (
        <div className="fixed inset-0 z-[99999] bg-[#020617] flex items-center justify-center p-6 overflow-hidden">
            {/* Dynamic Background Elements */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-600/10 blur-[120px] rounded-full animate-pulse" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full animate-pulse [animation-delay:2s]" />
            
            <div className="relative w-full max-w-lg">
                {/* Main Card */}
                <div className="bg-card/40 backdrop-blur-2xl border border-white/5 rounded-[2rem] p-8 md:p-10 shadow-2xl relative overflow-hidden group">
                    {/* Animated Border */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-primary-500/20 via-transparent to-blue-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />

                    <div className="relative z-10 flex flex-col items-center text-center">
                        {/* Icon Animation */}
                        <div className="relative mb-8">
                            <div className="absolute inset-0 bg-primary-500/20 blur-xl rounded-full scale-150 animate-pulse" />
                            <div className="w-20 h-20 bg-gradient-to-tr from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center shadow-xl shadow-primary-500/40 relative">
                                <Settings className="w-10 h-10 text-white animate-[spin_8s_linear_infinite]" />
                                <div className="absolute -top-2 -right-2 w-7 h-7 bg-blue-500 rounded-full flex items-center justify-center border-4 border-card">
                                    <AlertTriangle className="w-3.5 h-3.5 text-white" />
                                </div>
                            </div>
                        </div>

                        {/* Text Content */}
                        <h1 className="text-3xl md:text-4xl font-black text-white mb-4 tracking-tight leading-tight">
                            SYSTEM UNDER<br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-blue-400">MAINTENANCE</span>
                        </h1>
                        
                        <p className="text-gray-400 text-base md:text-lg font-medium max-w-sm mx-auto mb-8 leading-relaxed">
                            {message || "System is currently in Maintenance mode. Access to most features is restricted."}
                        </p>

                        {/* Status Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full mb-8">
                            <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col items-start gap-1.5">
                                <div className="flex items-center gap-2 text-primary-400">
                                    <Clock className="w-4 h-4" />
                                    <span className="text-[10px] font-black uppercase tracking-widest">Expected Completion</span>
                                </div>
                                <span className="text-white font-bold text-base">{formatEndTime(endTime)}</span>
                            </div>
                            <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col items-start gap-1.5">
                                <div className="flex items-center gap-2 text-blue-400">
                                    <ShieldAlert className="w-4 h-4" />
                                    <span className="text-[10px] font-black uppercase tracking-widest">Access Support</span>
                                </div>
                                <span className="text-white font-bold text-base">Administrators Only</span>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-3 w-full">
                            <button 
                                onClick={() => window.location.reload()}
                                className="flex-1 bg-primary-600 text-white py-4 rounded-xl font-black text-sm uppercase tracking-widest hover:bg-primary-700 active:scale-95 transition-all shadow-lg"
                            >
                                Check Status
                            </button>
                            <button 
                                onClick={handleLogout}
                                className="flex-1 bg-white/5 border border-white/10 text-white py-4 rounded-xl font-black text-sm uppercase tracking-widest hover:bg-white/10 active:scale-95 transition-all flex items-center justify-center gap-2"
                            >
                                <LogOut className="w-4 h-4" />
                                Secure Logout
                            </button>
                        </div>
                    </div>
                </div>

                {/* Footer Quote */}
                <div className="mt-8 text-center text-gray-500 font-bold text-xs uppercase tracking-[0.3em] opacity-50">
                    BMS CAPITAL • INFRASTRUCTURE UNIT
                </div>
            </div>
        </div>
    );
}
