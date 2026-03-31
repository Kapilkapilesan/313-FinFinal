'use client';

import React, { useRef, useEffect, useCallback } from 'react';
import { Investment } from '../../types/investment.types';
import { numberToWords, formatDateToOrdinal, formatCurrency } from '../../utils/document.utils';

interface Props {
    investment: Investment;
    witnesses: {
        name: string;
        nic: string;
        address: string;
    }[];
    showStencil?: boolean;
}

// Page layout constants (mm) — measured from stencil image at 300 DPI
const PAGE_HEIGHT = 297;
const HEADER_ZONE = 50;     // Header design ends at ~50mm
const FOOTER_ZONE = 20;     // Footer design starts at ~277mm (297-20)

export function InvestmentAgreementDocument({ investment, witnesses, showStencil = false }: Props) {
    const customer = investment.customer;
    const contentRef = useRef<HTMLDivElement>(null);
    const address = customer ? [
        customer.address_line_1,
        customer.address_line_2,
        customer.address_line_3,
        customer.city
    ].filter(Boolean).join(', ') : '';

    const interestRate = investment.snapshot_payout_type === 'MONTHLY'
        ? investment.snapshot_interest_rate_monthly
        : investment.snapshot_interest_rate_maturity;

    // Lightweight page-boundary fix: push elements that cross into footer zone
    const fixPageOverlaps = useCallback(() => {
        const container = contentRef.current;
        if (!container) return;

        // Use offsetWidth (unaffected by CSS transforms like scale) for mm-to-px ratio
        const docEl = container.closest('.agreement-document') as HTMLElement;
        if (!docEl) return;
        const mmToPx = docEl.offsetWidth / 210;

        const pageH = PAGE_HEIGHT * mmToPx;
        const headerH = HEADER_ZONE * mmToPx;
        const footerH = FOOTER_ZONE * mmToPx;

        // Reset any previously applied fixes
        const children = Array.from(container.children) as HTMLElement[];
        children.forEach(el => {
            el.style.marginTop = '';
            delete el.dataset.pageFixed;
        });

        // Track a cumulative shift to avoid multiple reflow checks
        let totalShift = 0;
        
        for (const child of children) {
            // Unshifted position from content container top
            // child.offsetTop is not reliable if we change marginTop in the same loop
            // without a reflow. Instead, we use a manual accumulator.
            
            const baseTop = child.offsetTop; // Relative to padded content container
            const currentTop = baseTop + totalShift;
            const currentBottom = currentTop + child.offsetHeight;

            // Which page does the bottom of this element fall on?
            const pageIndex = Math.floor(currentBottom / pageH);
            // Footer zone starts here on that page (measured from content container top)
            const footerStart = pageIndex * pageH + (pageH - footerH);

            // If element crosses into the footer zone
            if (currentBottom > footerStart && currentTop < footerStart) {
                // How much to push to reach next page's "safe area" start
                const nextPageSafeStart = (pageIndex + 1) * pageH + headerH;
                const pushAmount = nextPageSafeStart - currentTop;
                
                child.style.marginTop = `${pushAmount}px`;
                child.dataset.pageFixed = 'true';
                totalShift += pushAmount;
            }
        }
    }, []);

    useEffect(() => {
        const timer = setTimeout(fixPageOverlaps, 200);
        return () => clearTimeout(timer);
    }, [investment, witnesses, fixPageOverlaps]);

    return (
        <div className="agreement-document relative bg-white text-black" 
             style={{ 
                 width: '210mm', 
                 margin: '0 auto',
                 position: 'relative',
                 fontFamily: "'Times New Roman', 'Cambria', serif",
                 fontSize: '11pt',
                 lineHeight: '1.4'
             }}>
            
            {/* Page Separators & Indicators (Preview Only) */}
            <div className="page-markers print:hidden" style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                zIndex: 20,
                pointerEvents: 'none'
            }}>
                {/* Visual Dashed Lines every 297mm */}
                <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    backgroundImage: 'repeating-linear-gradient(to bottom, transparent, transparent 296mm, rgba(239, 68, 68, 0.4) 296mm, rgba(239, 68, 68, 0.4) 297mm)',
                    backgroundSize: '100% 297mm'
                }} />
                
                {/* Page Labels */}
                {[...Array(10)].map((_, i) => (
                    <div key={i} style={{
                        position: 'absolute',
                        top: `${(i + 1) * 297 - 5}mm`,
                        right: '-60px',
                        color: '#ef4444',
                        fontSize: '10px',
                        fontWeight: 'bold',
                        opacity: 0.6
                    }}>
                        PAGE {i + 1} END
                    </div>
                ))}
            </div>

            {/* Stencil Background - repeats every A4 page (preview only) */}
            {showStencil && (
                <div className="stencil-overlay print:hidden" style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '210mm',
                    height: '100%',
                    zIndex: 0,
                    opacity: 0.35,
                    pointerEvents: 'none',
                    backgroundImage: 'url(/stencils/investment_agreement_stencil.png)',
                    backgroundSize: '210mm 297mm',
                    backgroundRepeat: 'repeat-y',
                    backgroundPosition: 'top left'
                }} />
            )}

            {/* Content */}
            <div className="relative z-10" ref={contentRef} style={{ padding: '50mm 22mm 20mm 22mm' }}>

                <h1 style={{ textAlign: 'center', fontSize: '14pt', fontWeight: 'bold', textDecoration: 'underline', textTransform: 'uppercase', margin: '0 0 12px 0' }}>
                    LOAN AGREEMENT
                </h1>

                <p style={{ margin: '0 0 2px 0' }}><strong>AGREEMENT NO:</strong> <u><strong>BMS-{investment.transaction_id}</strong></u></p>
                <p style={{ margin: '0 0 16px 0' }}><strong>Made this</strong> <u><strong>{formatDateToOrdinal(investment.start_date)}</strong></u></p>

                <p style={{ margin: '0 0 4px 0', fontWeight: 'bold' }}>BETWEEN</p>
                <p style={{ margin: '0', fontWeight: 'bold', textTransform: 'uppercase' }}>{customer?.full_name}</p>
                <p style={{ margin: '0', fontWeight: 'bold' }}>{customer?.customer_code}</p>
                <p style={{ margin: '0', fontWeight: 'bold', textTransform: 'uppercase' }}>{address}</p>
                <p style={{ margin: '0 0 12px 0', fontStyle: 'italic' }}>(hereinafter referred to as the &apos;Lender&apos;)</p>

                <p style={{ margin: '0 0 12px 0', textAlign: 'center', fontWeight: 'bold' }}>AND</p>

                <p style={{ margin: '0', fontWeight: 'bold', textTransform: 'uppercase' }}>BMS CAPITAL SOLUTIONS (PVT) LTD</p>
                <p style={{ margin: '0', fontWeight: 'bold', fontSize: '10pt' }}>No. 6, 1st Floor, Main Street, Chankanai,</p>
                <p style={{ margin: '0', fontWeight: 'bold', fontSize: '10pt' }}>Democratic Socialist Republic of Sri Lanka.</p>
                <p style={{ margin: '0 0 16px 0', fontStyle: 'italic' }}>(hereinafter referred to as the &apos;Borrower&apos;)</p>

                <p style={{ margin: '0 0 8px 0', fontWeight: 'bold', textDecoration: 'underline', textTransform: 'uppercase' }}>TERMS AND CONDITIONS</p>

                <p style={{ margin: '0 0 6px 0', textAlign: 'justify' }}>
                    <strong>1. AUTHORITY OF DIRECTOR:</strong> Both parties admit that <u><strong>Gunabalasingam Mathivarman</strong></u> is the current DIRECTOR of BMS Capital Solutions (Pvt) Ltd, and both parties acknowledge that the said DIRECTOR is empowered to enter into this transaction and sign relevant documents on behalf of the company.
                </p>

                <p style={{ margin: '0 0 6px 0', textAlign: 'justify' }}>
                    <strong>2. LOAN AMOUNT:</strong> The Borrower admits that a sum of Sri Lankan <u><strong>Rupees {numberToWords(investment.amount)} Only (Rs. {formatCurrency(investment.amount)})</strong></u> has been received from the Lender as a loan, and the Borrower acknowledges the receipt of the said amount in full.
                </p>

                <p style={{ margin: '0 0 6px 0', textAlign: 'justify' }}>
                    <strong>3. LOAN TERM:</strong> The loan tenure is limited to <u><strong>{numberToWords(investment.snapshot_policy_term).toUpperCase()} ({investment.snapshot_policy_term})</strong></u> months, commencing from <u><strong>{formatDateToOrdinal(investment.start_date)}</strong></u> to <u><strong>{formatDateToOrdinal(investment.maturity_date)}</strong></u>.
                </p>

                <p style={{ margin: '0 0 6px 0', textAlign: 'justify' }}>
                    <strong>4. INTEREST RATE:</strong> Both parties agree that the interest rate for the entire loan amount is per <u><strong>{Number(interestRate).toFixed(2)}%</strong></u> annum.
                </p>

                <p style={{ margin: '0 0 6px 0', textAlign: 'justify' }}>
                    <strong>5. PAYMENT TERMS:</strong><br />
                    {investment.snapshot_payout_type === 'MATURITY' ? (
                        <>
                            <strong>i) Deferred Payment (No Monthly Payments)</strong><br />
                            The Borrower shall not be required to make monthly payments. Instead, the total amount, including interest, shall be paid in full at the end of the loan term,
                        </>
                    ) : (
                        <>
                            <strong>ii) Monthly Interest Payments</strong><br />
                            The Borrower shall be required to make monthly interest payments, The total loan amount shall be paid in full at the end of the loan term,
                        </>
                    )}
                </p>

                <p style={{ margin: '0 0 6px 0', textAlign: 'justify' }}>
                    <strong>6. EARLY REPAYMENT OPTION:</strong> The Borrower has the right to repay the loan in full at any time before the end of the loan tenure. If the Borrower chooses to repay early, they shall only be required to pay interest accrued from the agreement date until the repayment date.
                </p>

                <p style={{ margin: '0 0 6px 0', textAlign: 'justify' }}>
                    <strong>7. STIPULATED INTEREST:</strong> The Lender shall not be entitled to charge any interest other than what is stipulated in this agreement.
                </p>

                <p style={{ margin: '0 0 6px 0', textAlign: 'justify' }}>
                    <strong>8. PRIORITY IN CASE OF LIQUIDATION:</strong> The Borrower assures that if, for any reason, BMS Capital Solutions (Pvt) Ltd is liquidated, priority shall be given to settle the loan before <u><strong>{formatDateToOrdinal(investment.maturity_date)}</strong></u>. The Lender is not entitled to demand the loaned money in full or in part before this date. However, in the event that the Lender requests the repayment of the loan, an annual interest rate of 7% shall be provided on the loan. If the monthly interest method is applied, this rate shall be calculated proportionately for the actual duration the funds were held, and any interest already paid shall be adjusted against the final settlement.
                </p>

                <p style={{ margin: '0 0 6px 0', textAlign: 'justify' }}>
                    <strong>9. EXTENSION OF LOAN:</strong> The Lender has the right to consider an extension of the principal loan amount of Sri Lankan <u><strong>Rupees {numberToWords(investment.amount)} Only (Rs. {formatCurrency(investment.amount)})</strong></u> upon the request of the Borrower.
                </p>

                <p style={{ margin: '0 0 6px 0', textAlign: 'justify' }}>
                    <strong>10. DEFAULT IN PAYMENT:</strong> The Borrower admits that in case of failure to pay the full loan amount and interest by <u><strong>{formatDateToOrdinal(investment.maturity_date)}</strong></u>, the Lender shall be entitled to enforce the terms of this agreement and take legal action to recover the full amount.
                </p>

                <p style={{ margin: '0 0 16px 0', textAlign: 'justify' }}>
                    <strong>11. BINDING AGREEMENT:</strong> Both parties agree that they, along with their successors, heirs, executors, and liquidators, are bound by this agreement.
                </p>

                <p style={{ margin: '24px 0 4px 0', textAlign: 'center', fontWeight: 'bold', textTransform: 'uppercase' }}>SIGNATURES</p>
                <p style={{ margin: '0 0 20px 0', fontStyle: 'italic', fontSize: '9pt' }}>The parties hereby covenant with each other, for themselves and their heirs, executors, administrators, and assigns, to perform and observe all the covenants herein contained.</p>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '40px', marginBottom: '8px' }}>
                    <p style={{ margin: 0, fontWeight: 'bold', flex: 1 }}>Lender : <u><strong>{customer?.full_name}</strong></u> (<u><strong>{customer?.customer_code}</strong></u>)</p>
                    <div style={{ borderBottom: '1px solid black', width: '250px', flexShrink: 0 }}></div>
                </div>
                <div style={{ height: '30px' }}></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '40px', marginBottom: '24px' }}>
                    <p style={{ margin: 0, fontWeight: 'bold', flex: 1 }}>Borrower: <u><strong>Gunabalasingam Mathivarman</strong></u>, Director of BMS Capital Solutions (Pvt) Ltd</p>
                    <div style={{ borderBottom: '1px solid black', width: '250px', flexShrink: 0 }}></div>
                </div>

                <p style={{ margin: '24px 0 12px 0', fontWeight: 'bold', textTransform: 'uppercase' }}>WITNESSES:</p>
                {witnesses.map((w, i) => (
                    <div key={i} style={{ marginBottom: '16px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2px' }}>
                            <p style={{ margin: 0 }}><strong>{i + 1}. Name:</strong> <u><strong>{w.name || '__________________________'}</strong></u></p>
                            <div style={{ borderBottom: '1px solid black', width: '250px', flexShrink: 0 }}></div>
                        </div>
                        <p style={{ margin: '0 0 0 16px' }}><strong>NIC No:</strong> <u><strong>{w.nic || '__________________________'}</strong></u></p>
                        <p style={{ margin: '0 0 0 16px' }}><strong>Address:</strong> <u><strong>{w.address || '__________________________'}</strong></u></p>
                    </div>
                ))}

                <div style={{ marginTop: '32px', paddingTop: '12px', borderTop: '1px solid #eee', fontStyle: 'italic', fontSize: '10pt' }}>
                    <p style={{ margin: '0 0 2px 0', fontWeight: 'bold', fontStyle: 'normal', textDecoration: 'underline', textTransform: 'uppercase', fontSize: '11pt' }}>COMPANY DETAILS</p>
                    <p style={{ margin: 0 }}>Head Office: No. 6, 1st Floor, Main Street, Chankanai</p>
                    <p style={{ margin: 0 }}>Tel: 0212223556</p>
                    <p style={{ margin: 0 }}>Web: www.bmscapital.lk</p>
                    <p style={{ margin: 0 }}>Email: info@bmscapital.lk</p>
                </div>
            </div>
        </div>
    );
}
