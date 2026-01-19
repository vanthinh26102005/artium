import { useMemo, useState, useCallback, useEffect, useRef } from 'react'

// @domains - editorial
import { EDITORIAL_ITEMS } from '@domains/editorial/data/editorials'
import type { EditorialItem } from '@domains/editorial/types'

type UseGetEditorialsReturn = {
  featured: EditorialItem
  heroItems: EditorialItem[]
  latestItems: EditorialItem[]
  popularItems: EditorialItem[]
  visibleAllItems: EditorialItem[]
  isLoadingMore: boolean
  canLoadMore: boolean
  handleLoadMore: () => void
  loadMoreRef: React.MutableRefObject<HTMLDivElement | null>
}

export const useGetEditorials = (): UseGetEditorialsReturn => {
  // -- derived data --
  const featured = useMemo(
    () => EDITORIAL_ITEMS.find((item) => item.featured) ?? EDITORIAL_ITEMS[0],
    []
  )

  const heroItems = useMemo(() => {
    const rest = EDITORIAL_ITEMS.filter((item) => item.id !== featured.id)
    return [featured, ...rest].slice(0, 5)
  }, [featured])

  const latestItems = useMemo(() => {
    return [...EDITORIAL_ITEMS]
      .sort(
        (a, b) =>
          new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      )
      .slice(0, 10)
  }, [])

  const popularItems = useMemo(() => {
    return EDITORIAL_ITEMS.filter((item) => item.id !== featured.id).slice(0, 8)
  }, [featured.id])

  const allItems = useMemo(() => {
    return EDITORIAL_ITEMS.filter((item) => item.id !== featured.id)
  }, [featured.id])

  // -- pagination state --
  const [visibleCount, setVisibleCount] = useState(20)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const loadMoreRef = useRef<HTMLDivElement | null>(null)
  const totalItems = allItems.length

  const visibleAllItems = useMemo(
    () => allItems.slice(0, visibleCount),
    [allItems, visibleCount]
  )

  const canLoadMore = visibleCount < totalItems

  // -- handlers --
  const handleLoadMore = useCallback(() => {
    if (!canLoadMore) return
    setIsLoadingMore(true)
    window.setTimeout(() => {
      setVisibleCount((prev) => Math.min(prev + 20, totalItems))
      setIsLoadingMore(false)
    }, 300)
  }, [canLoadMore, totalItems])

  // -- effects --
  useEffect(() => {
    const target = loadMoreRef.current
    if (!target || !canLoadMore) {
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            handleLoadMore()
          }
        })
      },
      {
        root: null,
        rootMargin: '0px',
        threshold: 1.0,
      }
    )

    observer.observe(target)
    return () => observer.disconnect()
  }, [canLoadMore, handleLoadMore])

  return {
    featured,
    heroItems,
    latestItems,
    popularItems,
    visibleAllItems,
    isLoadingMore,
    canLoadMore,
    handleLoadMore,
    loadMoreRef,
  }
}
