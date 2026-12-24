import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { scrollToId } from './scroll'

interface EnquiryState {
  summary: string
  segment: string
  /** Bumps on every prefill so the form can react even when the text is unchanged. */
  nonce: number
}

interface EnquiryApi extends EnquiryState {
  /** Prefills the enquiry form and scrolls to it. */
  openEnquiry: (summary: string, segment?: string) => void
  setSummary: (summary: string) => void
}

const Context = createContext<EnquiryApi | null>(null)

export function EnquiryProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<EnquiryState>({ summary: '', segment: '', nonce: 0 })

  const openEnquiry = useCallback((summary: string, segment = '') => {
    setState((s) => ({ summary, segment, nonce: s.nonce + 1 }))
    scrollToId('enquiry')
  }, [])
  const setSummary = useCallback((summary: string) => setState((s) => ({ ...s, summary })), [])

  const value = useMemo(() => ({ ...state, openEnquiry, setSummary }), [state, openEnquiry, setSummary])
  return <Context.Provider value={value}>{children}</Context.Provider>
}

export function useEnquiry() {
  const value = useContext(Context)
  if (!value) throw new Error('useEnquiry must be used inside EnquiryProvider')
  return value
}
