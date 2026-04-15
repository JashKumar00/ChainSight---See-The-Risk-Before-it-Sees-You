export interface RiskFactor {
  category: string
  reason: string
  points: number
  severity: 'critical' | 'high' | 'medium' | 'low' | 'positive'
}

export interface RiskResult {
  score: number
  tier: string
  color: string
  breakdown: RiskFactor[]
  summary: {
    criticalCount: number
    highCount: number
    positiveCount: number
  }
}

const MAX_UINT = "115792089237316195423570985008687907853269984665640564039457584007913129639935"

export function computeRiskScore(
  balancesData: any,
  transactionsData: any,
  approvalsData: any,
  firstTxDate?: string | null
): RiskResult {
  let score = 100
  const breakdown: RiskFactor[] = []

  const approvals: any[] = approvalsData?.data?.items || []
  const txns: any[] = transactionsData?.data?.items || []
  const tokens: any[] = balancesData?.data?.items || []

  // ── APPROVALS ──────────────────────────────────────────────────
  const unlimitedApprovals = approvals.filter(a => a.allowance === MAX_UINT)
  if (unlimitedApprovals.length > 0) {
    const pts = Math.min(unlimitedApprovals.length * 8, 40)
    score -= pts
    breakdown.push({
      category: 'Approvals',
      reason: `${unlimitedApprovals.length} unlimited token approval${unlimitedApprovals.length > 1 ? 's' : ''} (infinite spend risk)`,
      points: -pts,
      severity: unlimitedApprovals.length > 3 ? 'critical' : 'high',
    })
  }

  const oldApprovals = approvals.filter(a => {
    const days = (Date.now() - new Date(a.block_signed_at).getTime()) / 86400000
    return days > 180
  })
  if (oldApprovals.length > 0) {
    const pts = Math.min(oldApprovals.length * 4, 20)
    score -= pts
    breakdown.push({
      category: 'Approvals',
      reason: `${oldApprovals.length} stale approval${oldApprovals.length > 1 ? 's' : ''} older than 180 days`,
      points: -pts,
      severity: 'medium',
    })
  }

  if (approvals.length > 15) {
    score -= 10
    breakdown.push({
      category: 'Approvals',
      reason: `High approval count (${approvals.length} active approvals)`,
      points: -10,
      severity: 'medium',
    })
  }

  // ── TRANSACTION HISTORY ────────────────────────────────────────
  if (txns.length === 0) {
    score -= 25
    breakdown.push({
      category: 'Activity',
      reason: 'No transaction history found',
      points: -25,
      severity: 'critical',
    })
  } else {
    // Prefer the verified first-tx date from the dedicated endpoint over the last item on the current page
    const firstTxTimestamp = firstTxDate
      ? new Date(firstTxDate).getTime()
      : new Date(txns[txns.length - 1]?.block_signed_at).getTime()
    const walletAgeDays = (Date.now() - firstTxTimestamp) / 86400000

    if (walletAgeDays < 7) {
      score -= 20
      breakdown.push({ category: 'Age', reason: 'Wallet created less than 7 days ago', points: -20, severity: 'critical' })
    } else if (walletAgeDays < 30) {
      score -= 12
      breakdown.push({ category: 'Age', reason: 'Wallet less than 30 days old', points: -12, severity: 'high' })
    } else if (walletAgeDays > 365) {
      score += 8
      breakdown.push({ category: 'Age', reason: `Established wallet (${Math.floor(walletAgeDays / 365)}+ years old)`, points: +8, severity: 'positive' })
    } else if (walletAgeDays > 180) {
      score += 4
      breakdown.push({ category: 'Age', reason: 'Wallet older than 6 months', points: +4, severity: 'positive' })
    }

    const failed = txns.filter(t => !t.successful)
    const failRate = failed.length / txns.length
    if (failRate > 0.5) {
      score -= 15
      breakdown.push({ category: 'Transactions', reason: `High failure rate (${Math.round(failRate * 100)}% failed)`, points: -15, severity: 'high' })
    } else if (failRate > 0.2) {
      score -= 7
      breakdown.push({ category: 'Transactions', reason: `Elevated failure rate (${Math.round(failRate * 100)}% failed)`, points: -7, severity: 'medium' })
    }

    const uniqueContracts = new Set(txns.map(t => t.to_address?.toLowerCase()).filter(Boolean)).size
    if (uniqueContracts >= 20) {
      score += 8
      breakdown.push({ category: 'Transactions', reason: `Experienced user — ${uniqueContracts} unique contract interactions`, points: +8, severity: 'positive' })
    } else if (uniqueContracts >= 10) {
      score += 4
      breakdown.push({ category: 'Transactions', reason: `Active user — ${uniqueContracts} unique contract interactions`, points: +4, severity: 'positive' })
    }

    const now = Date.now()
    const recentTxns = txns.filter(t => (now - new Date(t.block_signed_at).getTime()) / 86400000 < 30)
    if (txns.length > 5 && recentTxns.length === 0) {
      score -= 5
      breakdown.push({ category: 'Activity', reason: 'No transactions in the last 30 days', points: -5, severity: 'low' })
    }

    if (txns.length >= 100) {
      score += 5
      breakdown.push({ category: 'Activity', reason: `High activity wallet (${txns.length}+ transactions)`, points: +5, severity: 'positive' })
    }
  }

  // ── TOKEN PORTFOLIO ────────────────────────────────────────────
  const totalValue = tokens.reduce((s: number, t: any) => s + (t.quote || 0), 0)

  if (totalValue === 0) {
    score -= 20
    breakdown.push({ category: 'Portfolio', reason: 'Portfolio value is $0', points: -20, severity: 'critical' })
  } else {
    if (totalValue >= 10000) {
      score += 5
      breakdown.push({ category: 'Portfolio', reason: `Portfolio value above $10k ($${totalValue.toLocaleString('en-US', { maximumFractionDigits: 0 })})`, points: +5, severity: 'positive' })
    }

    const tokensWithValue = tokens.filter(t => t.quote > 0)
    if (tokensWithValue.length === 1) {
      score -= 5
      breakdown.push({ category: 'Portfolio', reason: 'Only one token with value (no diversification)', points: -5, severity: 'medium' })
    } else if (tokensWithValue.length >= 5) {
      score += 4
      breakdown.push({ category: 'Portfolio', reason: `Diversified portfolio (${tokensWithValue.length} tokens with value)`, points: +4, severity: 'positive' })
    }

    // Concentration risk: top token > 80% of portfolio
    if (tokensWithValue.length > 0) {
      const topTokenValue = tokensWithValue[0]?.quote || 0
      const concentration = topTokenValue / totalValue
      if (concentration > 0.9 && totalValue > 1000) {
        score -= 10
        breakdown.push({
          category: 'Portfolio',
          reason: `Extreme concentration — ${(concentration * 100).toFixed(0)}% in single token (${tokensWithValue[0]?.contract_ticker_symbol})`,
          points: -10,
          severity: 'high',
        })
      } else if (concentration > 0.7 && totalValue > 1000) {
        score -= 5
        breakdown.push({
          category: 'Portfolio',
          reason: `High concentration — ${(concentration * 100).toFixed(0)}% in single token`,
          points: -5,
          severity: 'medium',
        })
      }
    }
  }

  // Spam token exposure
  const spamTokens = tokens.filter(t => t.quote === 0 || t.quote === null).length
  const spamRate = tokens.length > 0 ? spamTokens / tokens.length : 0
  if (spamTokens > 50) {
    score -= 8
    breakdown.push({
      category: 'Security',
      reason: `High spam/airdrop exposure (${spamTokens} zero-value tokens)`,
      points: -8,
      severity: 'medium',
    })
  } else if (spamTokens > 10) {
    score -= 3
    breakdown.push({
      category: 'Security',
      reason: `Moderate spam token exposure (${spamTokens} zero-value tokens)`,
      points: -3,
      severity: 'low',
    })
  }

  // ── FINAL SCORE ─────────────────────────────────────────────
  const finalScore = Math.max(0, Math.min(100, Math.round(score)))

  let tier = 'HIGH RISK'
  let color = '#ff3366'
  if (finalScore >= 80) { tier = 'TRUSTED'; color = '#00ff88' }
  else if (finalScore >= 65) { tier = 'LOW RISK'; color = '#00e676' }
  else if (finalScore >= 45) { tier = 'MEDIUM RISK'; color = '#ffaa00' }
  else if (finalScore >= 25) { tier = 'HIGH RISK'; color = '#ff6633' }
  else { tier = 'CRITICAL RISK'; color = '#ff3366' }

  const criticalCount = breakdown.filter(b => b.severity === 'critical').length
  const highCount = breakdown.filter(b => b.severity === 'high').length
  const positiveCount = breakdown.filter(b => b.severity === 'positive').length

  return { score: finalScore, tier, color, breakdown, summary: { criticalCount, highCount, positiveCount } }
}
