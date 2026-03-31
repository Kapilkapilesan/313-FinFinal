'use client';

import React, { useState, useMemo } from 'react';
import {
    X,
    Building2,
    Users,
    UserCircle,
    MapPin,
    Phone,
    Mail,
    Activity,
    Users2,
    Briefcase,
    ChevronRight,
    TrendingUp,
    Shield,
    Calendar,
    ArrowUpRight,
    Info,
    LayoutDashboard,
    Search
} from 'lucide-react';
import { Branch } from '../../types/branch.types';
import { Staff } from '../../types/staff.types';
import { Customer } from '../../types/customer.types';
import { Loan } from '../../types/loan.types';
import { colors } from '@/themes/colors';
import { Pagination } from '../common/Pagination';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    branch: Branch | null;
}

type TabType = 'overview' | 'staff' | 'customers' | 'loans';

export function BranchDetailModal({ isOpen, onClose, branch }: Props) {
    const [activeTab, setActiveTab] = useState<TabType>('overview');
    const [staffSearch, setStaffSearch] = useState('');
    const [customerSearch, setCustomerSearch] = useState('');
    const [loanSearch, setLoanSearch] = useState('');

    const [staffPage, setStaffPage] = useState(1);
    const [staffPerPage, setStaffPerPage] = useState(5);
    const [customerPage, setCustomerPage] = useState(1);
    const [customerPerPage, setCustomerPerPage] = useState(5);
    const [loanPage, setLoanPage] = useState(1);
    const [loanPerPage, setLoanPerPage] = useState(5);

    const filteredStaff = useMemo(() => {
        if (!branch?.staffs) return [];
        if (!staffSearch.trim()) return branch.staffs;
        const q = staffSearch.toLowerCase().trim();
        return branch.staffs.filter(s =>
            s.full_name?.toLowerCase().includes(q) ||
            s.staff_id?.toLowerCase().includes(q) ||
            s.contact_no?.toLowerCase().includes(q)
        );
    }, [branch?.staffs, staffSearch]);

    const filteredCustomers = useMemo(() => {
        if (!branch?.customers) return [];
        if (!customerSearch.trim()) return branch.customers;
        const q = customerSearch.toLowerCase().trim();
        return branch.customers.filter(c =>
            c.full_name?.toLowerCase().includes(q) ||
            c.customer_code?.toLowerCase().includes(q) ||
            c.mobile_no_1?.toLowerCase().includes(q)
        );
    }, [branch?.customers, customerSearch]);

    const customerMap = useMemo(() => {
        const map: Record<string, Customer> = {};
        branch?.customers?.forEach((c: Customer) => {
            if (c.id) {
                map[c.id.toString()] = c;
            }
        });
        return map;
    }, [branch?.customers]);

    const filteredLoans = useMemo(() => {
        if (!branch?.loans) return [];
        if (!loanSearch.trim()) return branch.loans;
        const q = loanSearch.toLowerCase().trim();
        return branch.loans.filter(l => {
            const customer = l.customer || customerMap[l.customer_id?.toString() || ''];
            return l.loan_id?.toLowerCase().includes(q) ||
                customer?.full_name?.toLowerCase().includes(q) ||
                customer?.customer_code?.toLowerCase().includes(q) ||
                l.status?.toString().toLowerCase().includes(q);
        });
    }, [branch?.loans, loanSearch, customerMap]);

    const paginatedStaff = useMemo(() => {
        return filteredStaff.slice((staffPage - 1) * staffPerPage, staffPage * staffPerPage);
    }, [filteredStaff, staffPage, staffPerPage]);

    const paginatedCustomers = useMemo(() => {
        return filteredCustomers.slice((customerPage - 1) * customerPerPage, customerPage * customerPerPage);
    }, [filteredCustomers, customerPage, customerPerPage]);

    const paginatedLoans = useMemo(() => {
        return filteredLoans.slice((loanPage - 1) * loanPerPage, loanPage * loanPerPage);
    }, [filteredLoans, loanPage, loanPerPage]);

    if (!isOpen || !branch) return null;

    const stats = [
        { label: 'Total Staff', value: branch.staffs?.length || 0, icon: Users2, color: { color: colors.primary[600] }, bg: { backgroundColor: colors.primary[50] } },
        { label: 'Total Customers', value: branch.customers?.length || 0, icon: Users, color: { color: colors.primary[600] }, bg: { backgroundColor: colors.primary[50] } },
        { label: 'Active Loans', value: branch.loans?.filter(l => l.status.toLowerCase() === 'active').length || 0, icon: Activity, color: 'text-primary-600 dark:text-primary-400', bg: 'bg-primary-50 dark:bg-primary-900/30' },
    ];

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
            <div className="bg-card rounded-3xl max-w-5xl w-full h-[85vh] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in duration-200">
                {/* Header Section */}
                <div className="relative p-6" style={{ background: `linear-gradient(to bottom right, ${colors.primary[600]}, ${colors.primary[800]})` }}>
                    <button
                        onClick={onClose}
                        className="absolute right-6 top-6 p-2 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-all group z-10"
                    >
                        <X className="w-5 h-5 group-hover:rotate-90 transition-transform" />
                    </button>

                    <div className="flex items-start gap-6">
                        <div className="p-4 bg-white/15 backdrop-blur-xl rounded-2xl border border-white/20 shadow-xl">
                            <Building2 className="w-8 h-8 text-white" />
                        </div>
                        <div className="flex-1 space-y-1">
                            <div className="flex items-center gap-3">
                                <span className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-lg text-white text-[10px] font-black tracking-widest uppercase font-mono border border-white/10">
                                    {branch.branch_id}
                                </span>
                                <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm ${branch.status.toLowerCase() === 'active'
                                    ? 'bg-primary-500 text-white'
                                    : 'bg-red-500 text-white'
                                    }`}>
                                    <Activity className="w-3 h-3" />
                                    {branch.status}
                                </div>
                            </div>
                            <h2 className="text-3xl font-black text-white tracking-tight leading-none uppercase">
                                {branch.branch_name}
                            </h2>
                            <div className="flex items-center gap-4 text-white/80">
                                {/* <div className="flex items-center gap-1.5">
                                    <MapPin className="w-4 h-4" style={{ color: colors.primary[200] }} />
                                    <span className="text-xs font-bold uppercase tracking-wider">{branch.location || 'N/A'}</span>
                                </div> */}
                                <div className="h-3 w-px bg-white/20" />
                                <div className="flex items-center gap-1.5">
                                    <UserCircle className="w-4 h-4" style={{ color: colors.primary[200] }} />
                                    <span className="text-xs font-bold uppercase tracking-wider">Manager: {branch.manager_name || 'Not Assigned'}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Navigation Tabs */}
                    <div className="flex gap-1 mt-6">
                        {(['overview', 'staff', 'customers', 'loans'] as TabType[]).map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === tab
                                    ? 'bg-white shadow-lg'
                                    : 'text-white/70 hover:text-white hover:bg-white/10'
                                    }`}
                                style={activeTab === tab ? { color: colors.primary[600] } : {}}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto bg-app-background p-6">
                    {activeTab === 'overview' && (
                        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
                            {/* Stats Grid */}
                            <div className="grid grid-cols-4 gap-4">
                                {stats.map((stat, idx) => (
                                    <div key={idx} className="bg-card p-4 rounded-3xl shadow-sm border border-border-default flex items-center gap-4 group hover:shadow-md transition-all">
                                        <div className={`p-3 rounded-2xl transition-colors group-hover:scale-110 duration-300 ${!stat.label.includes('Total') ? stat.bg : ''}`} style={stat.label.includes('Total') ? (stat.bg as React.CSSProperties) : {}}>
                                            <stat.icon className={`w-5 h-5 ${!stat.label.includes('Total') ? stat.color : ''}`} style={stat.label.includes('Total') ? (stat.color as React.CSSProperties) : {}} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">{stat.label}</p>
                                            <p className="text-2xl font-black text-text-primary leading-none">{stat.value}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="grid grid-cols-3 gap-8">
                                {/* Contact & Location Info */}
                                <div className="col-span-2 space-y-4">
                                    <div className="bg-card p-6 rounded-3xl shadow-sm border border-border-default">
                                        <div className="flex items-center gap-3 mb-6">
                                            <div className="p-2 rounded-lg bg-primary-50 dark:bg-primary-900/20">
                                                <Info className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                                            </div>
                                            <h3 className="text-sm font-black text-text-primary uppercase tracking-widest">Branch Information</h3>
                                        </div>

                                        <div className="grid grid-cols-2 gap-x-12 gap-y-6">
                                            {[
                                                { label: 'Full Address', value: branch.address || 'N/A', icon: MapPin },
                                                { label: 'Region', value: `${branch.province || ''}, ${branch.district || ''}`, icon: MapPin },
                                                { label: 'Primary Phone', value: branch.phone || 'N/A', icon: Phone },
                                                { label: 'Email Address', value: branch.email || 'N/A', icon: Mail },
                                                { label: 'Postal Code', value: branch.postal_code || 'N/A', icon: Shield },
                                                { label: 'Creation Date', value: branch.created_at ? new Date(branch.created_at).toLocaleDateString() : 'N/A', icon: Calendar },
                                            ].map((item, i) => (
                                                <div key={i} className="flex gap-3">
                                                    <div className="p-2 bg-input rounded-xl h-fit">
                                                        <item.icon className="w-3.5 h-3.5 text-text-muted" />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-[10px] font-black text-text-muted uppercase tracking-tighter mb-0.5">{item.label}</p>
                                                        <p className="text-sm font-black text-text-primary leading-tight break-words uppercase">{item.value}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Quick Actions / Current Manager */}
                                <div className="space-y-4">
                                    <div className="p-6 rounded-3xl text-white shadow-xl shadow-blue-100" style={{ backgroundColor: colors.primary[600] }}>
                                        <div className="flex items-center justify-between mb-6">
                                            <h3 className="text-xs font-black uppercase tracking-widest opacity-70">Current Management</h3>
                                            <button className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-all">
                                                <Briefcase className="w-4 h-4" />
                                            </button>
                                        </div>
                                        <div className="flex items-center gap-4 mb-4">
                                            <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-2xl font-black uppercase">
                                                {branch.manager_name?.[0] || 'M'}
                                            </div>
                                            <div>
                                                <p className="font-black text-lg leading-tight uppercase">{branch.manager_name || 'Not Assigned'}</p>
                                                <p className="text-xs font-bold text-white/60 uppercase tracking-wider mt-1">Branch Manager</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'staff' && (
                        <div className="space-y-4 animate-in slide-in-from-bottom-4 duration-500">
                            {/* Staff Search Bar */}
                            <div className="relative max-w-sm">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                                <input
                                    type="text"
                                    placeholder="Search staff by name or ID..."
                                    value={staffSearch}
                                    onChange={(e) => setStaffSearch(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 bg-card border border-border-default rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary-500/20 transition-all"
                                />
                            </div>

                            <div className="bg-card rounded-3xl shadow-sm border border-border-default overflow-hidden">
                                <table className="w-full">
                                    <thead>
                                        <tr className="bg-table-header border-b border-border-divider">
                                            <th className="px-8 py-5 text-left text-[10px] font-black text-text-muted uppercase tracking-widest">Employee</th>
                                            <th className="px-8 py-5 text-left text-[10px] font-black text-text-muted uppercase tracking-widest">Designation</th>
                                            <th className="px-8 py-5 text-left text-[10px] font-black text-text-muted uppercase tracking-widest">Contact</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border-divider">
                                        {paginatedStaff.map((staff: Staff) => (
                                            <tr key={staff.staff_id} className="hover:bg-table-row-hover transition-colors">
                                                <td className="px-8 py-4">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-10 h-10 bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 rounded-xl flex items-center justify-center font-black text-sm uppercase">
                                                            {staff.full_name[0]}
                                                        </div>
                                                        <div>
                                                            <p className="font-black text-text-primary text-sm uppercase">{staff.full_name}</p>
                                                            <p className="text-[10px] font-bold text-text-muted font-mono uppercase tracking-tighter">{staff.staff_id}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-4">
                                                    <span className="px-3 py-1 bg-input text-text-muted rounded-lg text-[10px] font-bold uppercase tracking-wider">
                                                        {staff.work_info?.designation || 'Staff'}
                                                    </span>
                                                </td>
                                                <td className="px-8 py-4 text-xs font-bold text-text-secondary">
                                                    {staff.contact_no}
                                                </td>
                                            </tr>
                                        ))}
                                        {filteredStaff.length === 0 && (
                                            <tr>
                                                <td colSpan={3} className="px-8 py-20 text-center">
                                                    <Users2 className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                                                    <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">No staff members found</p>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {filteredStaff.length > 0 && (
                                <Pagination
                                    currentPage={staffPage}
                                    totalItems={filteredStaff.length}
                                    itemsPerPage={staffPerPage}
                                    onPageChange={setStaffPage}
                                    onItemsPerPageChange={(size) => { setStaffPerPage(size); setStaffPage(1); }}
                                    itemName="staff members"
                                />
                            )}
                        </div>
                    )}

                    {activeTab === 'customers' && (
                        <div className="space-y-4 animate-in slide-in-from-bottom-4 duration-500">
                            {/* Customer Search Bar */}
                            <div className="relative max-w-sm">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                                <input
                                    type="text"
                                    placeholder="Search customers by name or NIC..."
                                    value={customerSearch}
                                    onChange={(e) => setCustomerSearch(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 bg-card border border-border-default rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary-500/20 transition-all"
                                />
                            </div>

                            <div className="bg-card rounded-3xl shadow-sm border border-border-default overflow-hidden">
                                <table className="w-full">
                                    <thead>
                                        <tr className="bg-table-header border-b border-border-divider">
                                            <th className="px-8 py-5 text-left text-[10px] font-black text-text-muted uppercase tracking-widest">Customer</th>
                                            <th className="px-8 py-5 text-left text-[10px] font-black text-text-muted uppercase tracking-widest">NIC</th>
                                            <th className="px-8 py-5 text-left text-[10px] font-black text-text-muted uppercase tracking-widest">Location</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border-divider">
                                        {paginatedCustomers.map((customer: Customer) => (
                                            <tr key={customer.id} className="hover:bg-table-row-hover transition-colors">
                                                <td className="px-8 py-4">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-10 h-10 bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 rounded-xl flex items-center justify-center font-black text-sm uppercase">
                                                            {customer.full_name[0]}
                                                        </div>
                                                        <div>
                                                            <p className="font-black text-text-primary text-sm uppercase">{customer.full_name}</p>
                                                            <p className="text-[10px] font-bold text-text-muted uppercase tracking-tighter">{customer.mobile_no_1}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-4 text-xs font-bold text-gray-600 font-mono">
                                                    {customer.customer_code}
                                                </td>
                                                <td className="px-8 py-4 text-xs font-bold text-gray-600 uppercase truncate max-w-[200px]">
                                                    {customer.city}
                                                </td>
                                            </tr>
                                        ))}
                                        {filteredCustomers.length === 0 && (
                                            <tr>
                                                <td colSpan={3} className="px-8 py-20 text-center">
                                                    <Users className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                                                    <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">No customers found</p>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {filteredCustomers.length > 0 && (
                                <Pagination
                                    currentPage={customerPage}
                                    totalItems={filteredCustomers.length}
                                    itemsPerPage={customerPerPage}
                                    onPageChange={setCustomerPage}
                                    onItemsPerPageChange={(size) => { setCustomerPerPage(size); setCustomerPage(1); }}
                                    itemName="customers"
                                />
                            )}
                        </div>
                    )}

                    {activeTab === 'loans' && (
                        <div className="space-y-4 animate-in slide-in-from-bottom-4 duration-500">
                            {/* Loan Search Bar */}
                            <div className="relative max-w-sm">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                                <input
                                    type="text"
                                    placeholder="Search loans by ID, customer, or status..."
                                    value={loanSearch}
                                    onChange={(e) => { setLoanSearch(e.target.value); setLoanPage(1); }}
                                    className="w-full pl-10 pr-4 py-2 bg-card border border-border-default rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary-500/20 transition-all"
                                />
                            </div>

                            <div className="bg-card rounded-3xl shadow-sm border border-border-default overflow-hidden">
                                <table className="w-full">
                                    <thead>
                                        <tr className="bg-table-header border-b border-border-divider">
                                            <th className="px-8 py-5 text-left text-[10px] font-black text-text-muted uppercase tracking-widest">Loan ID</th>
                                            <th className="px-8 py-5 text-left text-[10px] font-black text-text-muted uppercase tracking-widest">Customer</th>
                                            <th className="px-8 py-5 text-left text-[10px] font-black text-text-muted uppercase tracking-widest">Amount</th>
                                            <th className="px-8 py-5 text-left text-[10px] font-black text-text-muted uppercase tracking-widest">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border-divider">
                                        {paginatedLoans.map((loan: Loan) => {
                                            const customer = loan.customer || customerMap[loan.customer_id?.toString() || ''];
                                            return (
                                                <tr key={loan.id} className="hover:bg-table-row-hover transition-colors">
                                                    <td className="px-8 py-4">
                                                        <span className="font-black text-text-primary text-sm">{loan.loan_id}</span>
                                                    </td>
                                                    <td className="px-8 py-4">
                                                        <div className="flex flex-col">
                                                            <span className="font-black text-text-primary text-sm uppercase">{customer?.full_name || 'N/A'}</span>
                                                            <span className="text-[10px] font-bold text-text-muted uppercase tracking-tighter">{customer?.customer_code || 'N/A'}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-8 py-4">
                                                        <p className="font-black text-text-primary text-sm">LKR {Number(loan.approved_amount).toLocaleString()}</p>
                                                    </td>
                                                    <td className="px-8 py-4">
                                                        <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${loan.status.toString().toLowerCase() === 'active'
                                                            ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400'
                                                            : 'bg-input text-text-muted'
                                                            }`}>
                                                            {loan.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                        {filteredLoans.length === 0 && (
                                            <tr>
                                                <td colSpan={4} className="px-8 py-20 text-center">
                                                    <TrendingUp className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                                                    <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">No matching loans found</p>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {filteredLoans.length > 0 && (
                                <Pagination
                                    currentPage={loanPage}
                                    totalItems={filteredLoans.length}
                                    itemsPerPage={loanPerPage}
                                    onPageChange={setLoanPage}
                                    onItemsPerPageChange={(size) => { setLoanPerPage(size); setLoanPage(1); }}
                                    itemName="loans"
                                />
                            )}
                        </div>
                    )}
                </div>

                {/* Footer Section */}
                <div className="p-6 bg-card border-t border-border-divider flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-primary-50 dark:bg-primary-900/20">
                            <LayoutDashboard className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                        </div>
                        <p className="text-[11px] font-black text-text-muted uppercase tracking-widest">
                            Official Branch System Record of  {new Date().toLocaleDateString()}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
