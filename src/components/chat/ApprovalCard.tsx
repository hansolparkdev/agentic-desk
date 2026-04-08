import React from 'react'
import type { ApprovalRequest, RiskLevel } from '../../types/agent'
import { AGENT_INFO } from '../../types/agent'
import type { AgentId } from '../../types/agent'

interface Props {
  request: ApprovalRequest
  onApprove: () => void
  onReject: () => void
}

const RISK_STYLES: Record<RiskLevel, { card: string; badge: string; label: string }> = {
  low: {
    card: 'bg-slate-800/50 border-slate-600',
    badge: 'bg-slate-600 text-slate-200',
    label: '낮음',
  },
  medium: {
    card: 'bg-amber-500/10 border-amber-500',
    badge: 'bg-amber-500 text-white',
    label: '중간',
  },
  high: {
    card: 'bg-red-500/10 border-red-500',
    badge: 'bg-red-500 text-white',
    label: '높음',
  },
}

export default function ApprovalCard({ request, onApprove, onReject }: Props): React.ReactElement {
  const styles = RISK_STYLES[request.riskLevel] ?? RISK_STYLES.medium
  const agentInfo = AGENT_INFO[request.agentId as AgentId]

  return (
    <div className={`border rounded-xl p-4 mb-3 ${styles.card}`}>
      <div className="flex items-center gap-2 mb-2">
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${styles.badge}`}>
          위험도: {styles.label}
        </span>
        <span className="text-xs text-slate-400">{agentInfo?.name ?? request.agentId}</span>
      </div>
      <p className="text-slate-100 text-sm font-medium mb-1">{request.description}</p>
      <code className="block text-xs text-slate-300 bg-slate-900 rounded px-2 py-1 mb-3 font-mono break-all">
        {request.command}
      </code>
      <div className="flex gap-2">
        <button
          onClick={onApprove}
          className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium py-1.5 rounded-lg transition-colors"
        >
          승인
        </button>
        <button
          onClick={onReject}
          className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-200 text-sm font-medium py-1.5 rounded-lg transition-colors"
        >
          거부
        </button>
      </div>
    </div>
  )
}
