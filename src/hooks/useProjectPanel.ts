import { useCallback } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { isFeaturedSlug, type FeaturedSlug } from '@/data/projects'

/** Featured work panels are overlays synced to ?project=<slug>: linkable, and Back closes them. */
export function useProjectPanel() {
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const raw = params.get('project')
  const current: FeaturedSlug | null = isFeaturedSlug(raw) ? raw : null

  const open = useCallback(
    (slug: FeaturedSlug) => {
      const p = new URLSearchParams(params)
      p.set('project', slug)
      // replace when switching between projects so Back still closes the panel in one step
      setParams(p, { state: { panel: true }, preventScrollReset: true, replace: !!current })
    },
    [params, setParams, current],
  )
  const close = useCallback(() => {
    if ((location.state as { panel?: boolean } | null)?.panel) navigate(-1)
    else {
      const p = new URLSearchParams(params)
      p.delete('project')
      setParams(p, { replace: true, preventScrollReset: true })
    }
  }, [location.state, navigate, params, setParams])

  return { current, open, close }
}
