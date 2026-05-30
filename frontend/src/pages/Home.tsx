import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plane, Globe, BarChart2, PlusCircle, ArrowRight } from 'lucide-react'
import Button from '../components/ui/Button'

export default function Home() {
  const navigate = useNavigate()
  const globeRef = useRef<HTMLDivElement>(null)
  const [GlobeComponent, setGlobeComponent] = useState<any>(null)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    import('react-globe.gl').then((m) => setGlobeComponent(() => m.default))
  }, [])

  useEffect(() => {
    if (!globeRef.current) return
    const ro = new ResizeObserver((e) => setWidth(e[0].contentRect.width))
    ro.observe(globeRef.current)
    setWidth(globeRef.current.offsetWidth)
    return () => ro.disconnect()
  }, [])

  const DEMO_ARCS = [
    { startLat: -33.39, startLng: -70.78, endLat: -23.43, endLng: -46.47, color: '#38bdf8' },
    { startLat: 40.64, startLng: -73.77, endLat: 51.47, endLng: -0.46, color: '#818cf8' },
    { startLat: 25.25, startLng: 55.36, endLat: 1.36, endLng: 103.99, color: '#38bdf8' },
    { startLat: 35.76, startLng: 140.38, endLat: 37.46, endLng: 126.44, color: '#818cf8' },
    { startLat: -33.94, startLng: 151.17, endLat: -27.38, endLng: 153.11, color: '#38bdf8' },
    { startLat: 48.35, startLng: 11.77, endLat: 40.47, endLng: -3.56, color: '#818cf8' },
    { startLat: 19.43, startLng: -99.07, endLat: 9.07, endLng: -79.38, color: '#38bdf8' },
  ]

  return (
    <div className="min-h-screen bg-navy-900 flex flex-col">
      {/* Navbar */}
      <header className="glass border-b border-white/5 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-sky-500/20 flex items-center justify-center">
            <Plane className="w-4 h-4 text-sky-400" />
          </div>
          <span className="font-bold text-base gradient-text">Flight Diary 3D</span>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')}>Panel</Button>
          <Button size="sm" onClick={() => navigate('/flights/add')}>
            <PlusCircle className="w-3.5 h-3.5" />
            Agregar Vuelo
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section className="flex-1 relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-radial from-sky-500/5 via-transparent to-transparent" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] rounded-full bg-sky-500/3 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 py-16 flex flex-col lg:flex-row items-center gap-16">
          {/* Text */}
          <div className="flex-1 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass border border-sky-400/20 text-sky-400 text-xs font-medium mb-6">
              <Globe className="w-3.5 h-3.5" />
              Tus vuelos en un mapa mundial 3D
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-6">
              Tu historial de viajes
              <br />
              <span className="gradient-text">visualizado en 3D</span>
            </h1>
            <p className="text-lg text-slate-400 max-w-xl mb-8 leading-relaxed">
              Registra cada vuelo, observa tus rutas como arcos sobre un globo y descubre tus patrones de viaje.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
              <Button size="lg" onClick={() => navigate('/flights/add')}>
                <PlusCircle className="w-5 h-5" />
                Registrar mi primer vuelo
              </Button>
              <Button variant="secondary" size="lg" onClick={() => navigate('/dashboard')}>
                Abrir Panel
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>

            {/* Mini stats */}
            <div className="mt-12 grid grid-cols-3 gap-6 max-w-sm mx-auto lg:mx-0">
              {[
                { icon: Plane, label: 'Vuelos registrados' },
                { icon: Globe, label: 'Países' },
                { icon: BarChart2, label: 'Km volados' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="text-center lg:text-left">
                  <Icon className="w-5 h-5 text-sky-400 mb-1 mx-auto lg:mx-0" />
                  <p className="text-xs text-slate-500">{label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Globe */}
          <div ref={globeRef} className="flex-1 w-full max-w-[520px] min-h-[420px] relative">
            {GlobeComponent && width > 0 ? (
              <div className="rounded-2xl overflow-hidden">
                <GlobeComponent
                  width={Math.min(width, 520)}
                  height={460}
                  globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
                  backgroundColor="rgba(0,0,0,0)"
                  atmosphereColor="rgba(56,189,248,0.25)"
                  atmosphereAltitude={0.15}
                  arcsData={DEMO_ARCS}
                  arcStartLat={(d: any) => d.startLat}
                  arcStartLng={(d: any) => d.startLng}
                  arcEndLat={(d: any) => d.endLat}
                  arcEndLng={(d: any) => d.endLng}
                  arcColor={(d: any) => [d.color, d.color]}
                  arcAltitude={0.3}
                  arcStroke={0.8}
                  arcDashLength={0.5}
                  arcDashGap={0.5}
                  arcDashInitialGap={() => Math.random()}
                  arcDashAnimateTime={2500}
                  onGlobeReady={(globe: any) => {
                    globe.controls().autoRotate = true
                    globe.controls().autoRotateSpeed = 0.5
                    globe.pointOfView({ lat: -10, lng: -40, altitude: 2.5 }, 1000)
                  }}
                />
              </div>
            ) : (
              <div className="w-full min-h-[420px] rounded-2xl glass border border-white/5 flex items-center justify-center">
                <div className="w-16 h-16 rounded-full border-2 border-sky-400/30 border-t-sky-400 animate-spin" />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-white/5 py-16 px-6">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: Plane, title: 'Registra vuelos', desc: 'Agrega cualquier vuelo con número, fecha, asiento y notas.' },
            { icon: Globe, title: 'Mapa Mundial 3D', desc: 'Ve todas tus rutas como arcos animados en un globo giratorio.' },
            { icon: BarChart2, title: 'Estadísticas', desc: 'Km volados, países visitados, aerolíneas y mucho más.' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="glass rounded-xl p-6 border border-white/5 text-center">
              <div className="w-10 h-10 rounded-xl bg-sky-500/15 flex items-center justify-center mx-auto mb-4">
                <Icon className="w-5 h-5 text-sky-400" />
              </div>
              <h3 className="font-semibold text-white mb-2">{title}</h3>
              <p className="text-sm text-slate-500">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
