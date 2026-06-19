import { useState, useEffect, useRef } from 'react'
import type { Item } from '../types'
import { searchItems } from '../services/mockApi'

export interface UseSearchReturn {
  query: string
  setQuery: (q: string) => void
  results: Item[]
  isLoading: boolean
  error: string | null
}

export function useSearch(): UseSearchReturn {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Item[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const requestIdRef = useRef(0)
  const isMountedRef = useRef(true)

  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
      requestIdRef.current += 1
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const requestId = ++requestIdRef.current
      setIsLoading(true)
      setError(null)

      searchItems(query)
        .then(items => {
          if (!isMountedRef.current || requestId !== requestIdRef.current) return
          setIsLoading(false)
          setResults(items)
        })
        .catch((err: unknown) => {
          if (!isMountedRef.current || requestId !== requestIdRef.current) return
          setIsLoading(false)
          setError(err instanceof Error ? err.message : 'Something went wrong')
        })
    }, 300)

    return () => {
      clearTimeout(timer)
    }
  }, [query])

  return { query, setQuery, results, isLoading, error }
}
