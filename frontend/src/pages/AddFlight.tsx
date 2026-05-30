import FlightForm from '../components/flights/FlightForm'
import { PlusCircle } from 'lucide-react'

export default function AddFlightPage() {
  return (
    <div className="space-y-6 fade-in">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-sky-500/15 flex items-center justify-center">
          <PlusCircle className="w-5 h-5 text-sky-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Nuevo Vuelo</h1>
          <p className="text-sm text-slate-500 mt-0.5">Registra un vuelo en tu diario</p>
        </div>
      </div>
      <FlightForm />
    </div>
  )
}
