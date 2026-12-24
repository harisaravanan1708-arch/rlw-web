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

const KEY = 'rlw.enquiry'

function load(): Pick<EnquiryState, 'summary' | 'segment'> {
  try {
    const raw = window.localStorage.getItem(KEY)
    const v = raw ? JSON.parse(raw) : null
    return { summary: typeof v?.summary === 'string' ? v.summary : '', segment: typeof v?.segment === 'string' ? v.segment : '' }
  } catch {
    return { summary: '', segment: '' }
  }
}
function save(summary: string, segment: string) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ summary, segment }))
  } catch {
    /* private mode or full storage: the in-memory value still works */
  }
}

const Context = createContext<EnquiryApi | null>(null)

export function EnquiryProvider({ children }: { children: ReactNode }) {
  // A pick made earlier (before a reload or a return visit) is restored, so the form keeps the exact job.
  const [state, setState] = useState<EnquiryState>(() => ({ ...load(), nonce: 0 }))

  const openEnquiry = useCallback((summary: string, segment = '') => {
    save(summary, segment)
    setState((s) => ({ summary, segment, nonce: s.nonce + 1 }))
    scrollToId('enquiry')
  }, [])
  const setSummary = useCallback((summary: string) => {
    setState((s) => {
      save(summary, s.segment)
      return { ...s, summary }
    })
  }, [])

  const value = useMemo(() => ({ ...state, openEnquiry, setSummary }), [state, openEnquiry, setSummary])
  return <Context.Provider value={value}>{children}</Context.Provider>
}

export function useEnquiry() {
  const value = useContext(Context)
  if (!value) throw new Error('useEnquiry must be used inside EnquiryProvider')
  return value
}
