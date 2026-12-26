import React from 'react';

// Ícone vetorial original inspirado na carta O Louco (Arcano 0).
export default function FoolTarotIcon({ size = 28, className = '' }) {
  return <svg className={className} width={size} height={size} viewBox="0 0 64 88" role="img" aria-label="Carta O Louco, Arcano 0" xmlns="http://www.w3.org/2000/svg">
    <rect x="2" y="2" width="60" height="84" rx="7" fill="#f8edda" stroke="#b58b55" strokeWidth="2"/>
    <rect x="6" y="6" width="52" height="76" rx="4" fill="none" stroke="#b58b55" strokeWidth=".8"/>
    <text x="32" y="15" textAnchor="middle" fontSize="8" fontFamily="Georgia,serif" fill="#5b3b36">0</text>
    <circle cx="32" cy="29" r="7" fill="#d8a56a" stroke="#5b3b36" strokeWidth="1.2"/>
    <path d="M25 28q7-12 14 0l-2-7h-10z" fill="#6c526f" stroke="#5b3b36" strokeWidth=".8"/>
    <path d="M26 37l-8 19 13 8 10-9-6-18z" fill="#a65d65" stroke="#5b3b36" strokeWidth="1.2"/>
    <path d="M26 40l-8 9-5-3M38 40l9 9 4-4" fill="none" stroke="#5b3b36" strokeWidth="2" strokeLinecap="round"/>
    <path d="M29 62l-5 10m13-10 5 10" stroke="#5b3b36" strokeWidth="2.5" strokeLinecap="round"/>
    <path d="M14 69q18-8 36 0" fill="none" stroke="#6d8057" strokeWidth="1.4"/>
    <path d="M45 30l5-6m-4 8 7-1M15 29l-4-5m4 8-6 1" stroke="#c49a55" strokeWidth="1.2" strokeLinecap="round"/>
    <text x="32" y="79" textAnchor="middle" fontSize="5.5" fontFamily="Georgia,serif" letterSpacing=".5" fill="#5b3b36">O LOUCO</text>
  </svg>;
}
