import { Webhook } from 'lucide-react'
import type { PlatformId } from '../lib/business'

/* Símbolos das plataformas, desenhados em SVG para não depender de arquivos externos. */
const sq = (bg: string, inner: React.ReactNode) => <><rect width="24" height="24" rx="5.5" fill={bg} />{inner}</>
const word = (t: string, size = 13, fill = '#fff') => <text x="12" y="12.6" textAnchor="middle" dominantBaseline="central" fontFamily="var(--display)" fontWeight="800" fontSize={size} fill={fill}>{t}</text>

const ART: Partial<Record<PlatformId, React.ReactNode>> = {
  slack: <>
    <g fill="#36C5F0"><rect x="8" y="1" width="4" height="8.5" rx="2" /><rect x="1" y="7" width="4" height="4" rx="2" /></g>
    <g fill="#2EB67D"><rect x="14.5" y="8" width="8.5" height="4" rx="2" /><rect x="13" y="1" width="4" height="4" rx="2" /></g>
    <g fill="#ECB22E"><rect x="12" y="14.5" width="4" height="8.5" rx="2" /><rect x="19" y="13" width="4" height="4" rx="2" /></g>
    <g fill="#E01E5A"><rect x="1" y="12" width="8.5" height="4" rx="2" /><rect x="7" y="19" width="4" height="4" rx="2" /></g>
  </>,
  sheets: <><path d="M5 1h9l6 6v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2z" fill="#0F9D58" /><path d="M14 1l6 6h-6z" fill="#87CEAC" /><path d="M7 11h9.5v8H7zM7 15h9.5M11.75 11v8" fill="none" stroke="#fff" strokeWidth="1.4" /></>,
  excel: <><rect x="7" y="2" width="16" height="20" rx="2" fill="#21A366" /><path d="M15 2h6a2 2 0 0 1 2 2v3h-8zM15 12h8v5h-8z" fill="#33C481" /><rect x="1" y="6" width="12" height="12" rx="1.6" fill="#107C41" /><path d="M4.6 9l4.8 6M9.4 9l-4.8 6" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" /></>,
  calendar: <><rect x="1.5" y="1.5" width="21" height="21" rx="3.5" fill="#4285F4" /><path d="M17.5 17.5h5l-5 5z" fill="#EA4335" /><path d="M17.5 5h5v12.5h-5z" fill="#FBBC04" /><path d="M5 17.5h12.5v5H5a3.5 3.5 0 0 1-3.5-3.5v-1.5z" fill="#34A853" /><rect x="5.5" y="5.5" width="12" height="12" fill="#fff" /><text x="11.5" y="11.9" textAnchor="middle" dominantBaseline="central" fontFamily="var(--display)" fontWeight="700" fontSize="8" fill="#4285F4">31</text></>,
  teams: <><circle cx="18.5" cy="7" r="2.7" fill="#7B83EB" /><circle cx="12.5" cy="5" r="3.5" fill="#7B83EB" /><path d="M9 9.5h13.5V16a4 4 0 0 1-4 4H9z" fill="#5059C9" /><rect x="1" y="7" width="12" height="12" rx="1.6" fill="#4B53BC" /><path d="M4.4 10.2h5.2M7 10.2v6" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" /></>,
  zoom: sq('#0B5CFF', <><rect x="4" y="8" width="10.5" height="8" rx="2.2" fill="#fff" /><path d="M15.6 11l4.4-2.8v7.6L15.6 13z" fill="#fff" /></>),
  powerbi: <><rect x="14" y="2" width="7" height="20" rx="1.6" fill="#E6AD10" /><rect x="8.5" y="7" width="7" height="15" rx="1.6" fill="#F2C811" /><rect x="3" y="12" width="7" height="10" rx="1.6" fill="#F9E589" /></>,
  hubspot: <g fill="none" stroke="#FF7A59" strokeWidth="2.2"><circle cx="15" cy="14.5" r="4.6" /><path d="M15 9.6V5.5M11.2 11.8L4.6 6.2M11.6 17.8l-2.8 2.8" strokeLinecap="round" /><g fill="#FF7A59" stroke="none"><circle cx="15" cy="4" r="2.2" /><circle cx="4" cy="5.6" r="2.4" /><circle cx="8.2" cy="21" r="1.7" /></g></g>,
  salesforce: <path d="M10 6.2a4.6 4.6 0 0 1 7.3 1.1 4.7 4.7 0 1 1 .9 9.2c-.8 1.700-2.900 2.500-4.700 1.700a4.700 4.700 0 0 1-8.200-.300A4.100 4.100 0 0 1 3.500 10 4.600 4.600 0 0 1 10 6.200z" fill="#00A1E0" />,
  copilot: sq('#1b1b2f', <path d="M7 15.500c-2.500 0-3-1.700-2.400-3.800l.9-3C6.100 6.700 7.200 6 9 6h3.500M17 8.500c2.500 0 3 1.700 2.400 3.800l-.9 3c-.600 2-1.700 2.700-3.500 2.700h-3.500M9.500 16l3-8.500" fill="none" stroke="#7FD6FF" strokeWidth="2.200" strokeLinecap="round" />),
  n8n: <g fill="none" stroke="#EA4B71" strokeWidth="2"><circle cx="4" cy="12" r="2.400" /><circle cx="11" cy="12" r="2.400" /><circle cx="20" cy="6.500" r="2.400" /><circle cx="20" cy="17.500" r="2.400" /><path d="M6.400 12h2.200M13.200 11c2-1 1.600-4.500 4.400-4.500M13.200 13c2 1 1.600 4.500 4.400 4.500" /></g>,
  make: sq('#6D00CC', <path d="M6.500 16.500l2.600-9M11.200 16.500l2.600-9M17 7.500v9" stroke="#fff" strokeWidth="2.600" strokeLinecap="round" />),
  zapier: <g stroke="#FF4F00" strokeWidth="3" strokeLinecap="round"><path d="M12 2.500v19M2.500 12h19M5.300 5.300l13.400 13.400M18.700 5.300L5.300 18.700" /></g>,
  notion: <><rect x="2" y="2" width="20" height="20" rx="4" fill="#fff" stroke="#111" strokeWidth="1.800" />{word('N', 13, '#111')}</>,
}

export default function PlatformLogo({ id, size = 30 }: { id: PlatformId; size?: number }) {
  if (id === 'erp') return <Webhook size={size} style={{ color: 'var(--brand)', flex: 'none' }} aria-hidden />
  if (id === 'assistants') return <img src="/ai/claude.png" alt="" width={size} height={size} style={{ flex: 'none', objectFit: 'contain' }} />
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden style={{ flex: 'none' }}>{ART[id]}</svg>
}
