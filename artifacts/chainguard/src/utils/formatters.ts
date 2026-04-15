export const formatUSD = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(n || 0)

export const formatCompact = (n: number): string => {
  if (n == null || isNaN(n)) return '—';
  if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
  if (n >= 1e9)  return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6)  return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3)  return `$${(n / 1e3).toFixed(1)}K`;
  return `$${n.toFixed(2)}`;
}
export const shortAddress = (addr: string) => addr ? `${addr.slice(0, 6)}...${addr.slice(-4)}` : ''
export const formatDate = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
export const walletAge = (txns: any[]) => {
  if (!txns?.length) return 'Unknown'
  const first = new Date(txns[txns.length - 1].block_signed_at)
  const days = Math.floor((Date.now() - first.getTime()) / 86400000)
  if (days > 365) return `${Math.floor(days/365)}y ${Math.floor((days%365)/30)}m`
  if (days > 30) return `${Math.floor(days/30)}mo`
  return `${days}d`
}

export const classifyTx = (tx: any, walletAddress?: string): { label: string; color: string } => {
  const logEvents: any[] = tx?.log_events || []
  const wallet = walletAddress?.toLowerCase()
  const fromMe = wallet && tx.from_address?.toLowerCase() === wallet
  const valueBig = BigInt(tx.value || '0')

  const eventNames = logEvents.map((e: any) => (e?.decoded?.name || '').toLowerCase())

  if (eventNames.some(n => ['swap','exactinput','exactoutput','swaptokens'].some(k => n.includes(k))))
    return { label: 'DEX Swap', color: '#8b5cf6' }

  if (eventNames.some(n => ['bridge','messagepassedtol2','deposit','withdrawal'].some(k => n.includes(k))))
    return { label: 'Bridge', color: '#f59e0b' }

  if (eventNames.some(n => n === 'approval'))
    return { label: 'Approval', color: '#ff9900' }

  const transfers = logEvents.filter((e: any) => e?.decoded?.name === 'Transfer')
  if (transfers.length > 0) {
    if (fromMe) {
      return { label: 'Token Sent', color: '#ff3366' }
    }
    const toMe = transfers.some((e: any) =>
      e?.decoded?.params?.find((p: any) => p.name === 'to' && p.value?.toLowerCase() === wallet)
    )
    return { label: toMe ? 'Token Received' : 'Token Transfer', color: '#00ff88' }
  }

  if (valueBig > 0n) {
    return fromMe
      ? { label: 'ETH Sent', color: '#ff3366' }
      : { label: 'ETH Received', color: '#00ff88' }
  }

  return { label: 'Contract Call', color: '#00f5ff' }
}

export const explorerUrl = (chain: string, hash: string) => {
  const map: Record<string, string> = {
    'eth-mainnet': `https://etherscan.io/tx/${hash}`,
    'matic-mainnet': `https://polygonscan.com/tx/${hash}`,
    'bsc-mainnet': `https://bscscan.com/tx/${hash}`,
    'avalanche-mainnet': `https://snowtrace.io/tx/${hash}`,
    'optimism-mainnet': `https://optimistic.etherscan.io/tx/${hash}`,
    'arbitrum-mainnet': `https://arbiscan.io/tx/${hash}`,
    'base-mainnet': `https://basescan.org/tx/${hash}`,
    'solana-mainnet': `https://solscan.io/tx/${hash}`,
    'fantom-mainnet': `https://ftmscan.com/tx/${hash}`,
    'moonbeam-mainnet': `https://moonscan.io/tx/${hash}`,
  }
  return map[chain] || '#'
}

export const addressExplorerUrl = (chain: string, address: string) => {
  const map: Record<string, string> = {
    'eth-mainnet': `https://etherscan.io/address/${address}`,
    'matic-mainnet': `https://polygonscan.com/address/${address}`,
    'bsc-mainnet': `https://bscscan.com/address/${address}`,
    'avalanche-mainnet': `https://snowtrace.io/address/${address}`,
    'optimism-mainnet': `https://optimistic.etherscan.io/address/${address}`,
    'arbitrum-mainnet': `https://arbiscan.io/address/${address}`,
    'base-mainnet': `https://basescan.org/address/${address}`,
    'solana-mainnet': `https://solscan.io/account/${address}`,
    'fantom-mainnet': `https://ftmscan.com/address/${address}`,
    'moonbeam-mainnet': `https://moonscan.io/address/${address}`,
    'linea-mainnet': `https://lineascan.build/address/${address}`,
    'scroll-mainnet': `https://scrollscan.com/address/${address}`,
    'zksync-mainnet': `https://explorer.zksync.io/address/${address}`,
    'mantle-mainnet': `https://explorer.mantle.xyz/address/${address}`,
    'blast-mainnet': `https://blastscan.io/address/${address}`,
    'gnosis-mainnet': `https://gnosisscan.io/address/${address}`,
    'celo-mainnet': `https://celoscan.io/address/${address}`,
    'moonriver-mainnet': `https://moonriver.moonscan.io/address/${address}`,
    'cronos-mainnet': `https://cronoscan.com/address/${address}`,
  }
  return map[chain] || `https://etherscan.io/address/${address}`
}
