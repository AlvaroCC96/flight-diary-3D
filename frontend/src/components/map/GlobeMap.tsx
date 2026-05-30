import { useRef, useEffect, useCallback, useState } from 'react'
import type { GlobeArc, GlobePoint } from '../../types'

// Dynamic import to avoid SSR issues
let GlobeLib: any = null

interface GlobeMapProps {
  arcs: GlobeArc[]
  points: GlobePoint[]
  onArcClick?: (arc: GlobeArc) => void
  height?: number
  autoRotate?: boolean
}

export default function GlobeMap({
  arcs,
  points,
  onArcClick,
  height = 500,
  autoRotate = true,
}: GlobeMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const globeRef = useRef<any>(null)
  const [loaded, setLoaded] = useState(false)
  const [width, setWidth] = useState(0)

  // Load react-globe.gl dynamically
  useEffect(() => {
    import('react-globe.gl').then((mod) => {
      GlobeLib = mod.default
      setLoaded(true)
    })
  }, [])

  useEffect(() => {
    if (!containerRef.current) return
    const ro = new ResizeObserver((entries) => {
      setWidth(entries[0].contentRect.width)
    })
    ro.observe(containerRef.current)
    setWidth(containerRef.current.offsetWidth)
    return () => ro.disconnect()
  }, [])

  const handleRef = useCallback(
    (el: any) => {
      if (!el) return
      globeRef.current = el
      if (autoRotate) {
        el.controls().autoRotate = true
        el.controls().autoRotateSpeed = 0.4
        el.controls().enableDamping = true
      }
      el.pointOfView({ lat: 20, lng: 10, altitude: 2.2 }, 1000)
    },
    [autoRotate],
  )

  if (!loaded || !GlobeLib || width === 0) {
    return (
      <div ref={containerRef} style={{ height }} className="w-full flex items-center justify-center">
        <div className="w-16 h-16 rounded-full border-2 border-sky-400/30 border-t-sky-400 animate-spin" />
      </div>
    )
  }

  const Globe = GlobeLib

  return (
    <div ref={containerRef} style={{ height }} className="w-full overflow-hidden rounded-xl">
      <Globe
        ref={handleRef}
        width={width}
        height={height}
        globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
        bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
        backgroundColor="rgba(0,0,0,0)"
        atmosphereColor="rgba(56,189,248,0.2)"
        atmosphereAltitude={0.15}
        // Arcs (flight routes)
        arcsData={arcs}
        arcStartLat={(d: any) => d.startLat}
        arcStartLng={(d: any) => d.startLng}
        arcEndLat={(d: any) => d.endLat}
        arcEndLng={(d: any) => d.endLng}
        arcColor={(d: any) => [d.color, d.color]}
        arcAltitude={0.25}
        arcStroke={0.8}
        arcDashLength={0.5}
        arcDashGap={0.5}
        arcDashInitialGap={() => Math.random()}
        arcDashAnimateTime={2500}
        arcLabel={(d: any) => `<div class="bg-navy-800 text-white text-xs px-2 py-1 rounded shadow-xl border border-white/10">${d.label}</div>`}
        onArcClick={(d: any) => onArcClick?.(d)}
        // Points (airports)
        pointsData={points}
        pointLat={(d: any) => d.lat}
        pointLng={(d: any) => d.lng}
        pointColor={(d: any) => d.color}
        pointAltitude={0.005}
        pointRadius={0.4}
        pointLabel={(d: any) => `<div class="bg-navy-800 text-white text-xs px-2 py-1 rounded shadow-xl border border-white/10">${d.label}</div>`}
      />
    </div>
  )
}
