'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function Home() {
  const [origin, setOrigin] = useState('')
  const [destination, setDestination] = useState('')
  const [rate, setRate] = useState('')
  const [equipment, setEquipment] = useState('')
  const [loads, setLoads] = useState<any[]>([])

  const fetchLoads = async () => {
    const { data, error } = await supabase.from('loads').select('*')
    if (data) setLoads(data)
  }

  useEffect(() => {
    fetchLoads()
  }, [])

  const postLoad = async (e: any) => {
    e.preventDefault()
    const { error } = await supabase.from('loads').insert([
      { origin, destination, rate, equipment }
    ])
    if (!error) {
      setOrigin(''); setDestination(''); setRate(''); setEquipment('');
      fetchLoads()
    }
  }

  const deleteLoad = async (id: any) => {
    await supabase.from('loads').delete().eq('id', id)
    fetchLoads()
  }

  return (
    <main className="p-6 bg-slate-50 min-h-screen text-slate-900 font-sans">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8 border-b pb-6">
          <div>
            <h1 className="text-4xl font-black text-blue-900 tracking-tighter">FLEET-SYNC AI</h1>
            <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">Broker-Free Carrier Marketplace</p>
          </div>
          <div className="text-right">
            <span className="bg-green-500 w-2 h-2 rounded-full inline-block mr-2 animate-pulse"></span>
            <span className="text-xs font-mono font-bold text-slate-400">DB_CONNECTED: TRUE</span>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* POSTING FORM */}
          <div className="lg:col-span-1 bg-white p-6 rounded-2xl shadow-sm border border-slate-200 h-fit">
            <h2 className="text-xs font-bold uppercase text-slate-400 mb-6 tracking-widest">Dispatch New Freight</h2>
            <form onSubmit={postLoad} className="flex flex-col gap-4">
              <input placeholder="Origin (City, ST)" className="border p-3 rounded-xl bg-slate-50 focus:bg-white outline-blue-500 transition" value={origin} onChange={(e) => setOrigin(e.target.value)} required />
              <input placeholder="Destination (City, ST)" className="border p-3 rounded-xl bg-slate-50 focus:bg-white outline-blue-500 transition" value={destination} onChange={(e) => setDestination(e.target.value)} required />
              <input placeholder="Rate ($)" className="border p-3 rounded-xl bg-slate-50 focus:bg-white outline-blue-500 transition font-bold text-green-600" value={rate} onChange={(e) => setRate(e.target.value)} />
              
              <select 
                className="border p-3 rounded-xl bg-slate-50 outline-blue-500 text-sm font-semibold text-slate-600"
                value={equipment} 
                onChange={(e) => setEquipment(e.target.value)}
              >
                <option value="">Trailer Type</option>
                <option value="Dry Van">Dry Van</option>
                <option value="Reefer">Reefer</option>
                <option value="Flatbed">Flatbed</option>
                <option value="Step Deck">Step Deck</option>
                <option value="Box Truck">Box Truck</option>
              </select>

              <button className="bg-blue-600 text-white font-black py-4 rounded-xl hover:bg-blue-700 transition shadow-lg shadow-blue-100 mt-2">
                POST TO BOARD
              </button>
            </form>
          </div>

          {/* LIVE BOARD */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="bg-slate-50 p-4 border-b border-slate-200 grid grid-cols-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <div className="col-span-2">Origin / Destination</div>
                <div>Equipment</div>
                <div>Rate</div>
                <div className="text-right">Manage</div>
              </div>
              
              <div className="divide-y divide-slate-100">
                {loads.length === 0 && <div className="p-10 text-center text-slate-300 italic">No active loads found in database.</div>}
                {loads.map((load) => (
                  <div key={`load-${load.id}`} className="p-5 grid grid-cols-5 items-center hover:bg-blue-50/40 transition group">
                    <div className="col-span-2">
                      <p className="font-bold text-slate-900 text-lg">{load.origin} <span className="text-blue-300 mx-2">→</span> {load.destination}</p>
                    </div>
                    <div>
                      <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-lg text-[10px] font-black border border-blue-100 uppercase">
                        {load.equipment || 'ANY'}
                      </span>
                    </div>
                    <div>
                      <p className="font-black text-green-600 text-xl tracking-tighter">${load.rate || '0'}</p>
                    </div>
                    <div className="text-right">
                      <button 
                        onClick={() => deleteLoad(load.id)} 
                        className="opacity-0 group-hover:opacity-100 transition text-[10px] font-bold text-red-400 hover:text-red-600 uppercase border border-red-100 px-3 py-1 rounded-md"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}