'use client'
import { useState } from 'react'
import { getSupabaseClient } from '@/lib/supabaseClient'
import { getCurrentUser } from '@/lib/auth'
import QRCode from 'qrcode'
import Link from 'next/link'

const initial = {
  email: '',
  full_name: '',
  passport_number: '',
  nationality: '',
  gender: '',
  date_of_birth: '',
  travel_date: '',
  airline: '',
  purpose: '',
  length_of_stay: '',
  contact_in_png: '',
}

export default function RegisterPage() {
  const [form, setForm] = useState(initial)
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [qrCode, setQrCode] = useState<string>('')
  const [visitorId, setVisitorId] = useState<string>('')
  const [error, setError] = useState<string>('')

  function update<K extends keyof typeof initial>(key: K, value: string) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (f) setFile(f)
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const supabase = getSupabaseClient()

      // Upload file to storage if provided
      let passport_url = ''
      if (file) {
        const fileExt = file.name.split('.').pop()
        const fileName = `${Date.now()}.${fileExt}`
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('passport-docs')
          .upload(fileName, file)

        if (uploadError) throw new Error(`Upload failed: ${uploadError.message}`)
        passport_url = uploadData.path
      }

      // Create visitor record
      const visitorData = {
        ...form,
        passport_url,
        status: 'registered'
      }

      const { data: visitor, error: insertError } = await supabase
        .from('visitors')
        .insert(visitorData)
        .select()
        .single()

      if (insertError) throw new Error(`Registration failed: ${insertError.message}`)

      // Generate QR code
      const qrPayload = JSON.stringify({
        visitor_id: visitor.id,
        passport: form.passport_number,
        name: form.full_name
      })

      const qrDataUrl = await QRCode.toDataURL(qrPayload, {
        width: 256,
        margin: 2,
        color: {
          dark: '#1f2937',
          light: '#ffffff'
        }
      })

      // Update visitor with QR code
      await supabase
        .from('visitors')
        .update({ qr_code: qrPayload })
        .eq('id', visitor.id)

      setQrCode(qrDataUrl)
      setVisitorId(visitor.id)
      setSuccess(true)

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <main className="min-h-dvh p-4 md:p-8 bg-zinc-50">
        <div className="max-w-2xl mx-auto bg-white border rounded-xl p-6 text-center space-y-4">
          <div className="h-12 w-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
            <svg className="h-6 w-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-2xl font-semibold text-emerald-900">Registration Successful!</h1>
          <p className="text-zinc-600">Your pre-arrival registration has been completed. Present this QR code at immigration.</p>

          <div className="bg-zinc-50 rounded-lg p-6">
            <img src={qrCode} alt="Visitor QR Code" className="mx-auto" />
            <p className="text-xs text-zinc-500 mt-2">Visitor ID: {visitorId}</p>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <h3 className="font-medium text-amber-900 mb-2">📱 Tourism Spotlight</h3>
            <p className="text-sm text-amber-800 mb-3">Celebrating PNG's 50th Anniversary of Independence</p>
            <a href="https://papuanewguinea.travel/corporate-site/" target="_blank" rel="noopener noreferrer"
               className="inline-flex items-center gap-2 text-amber-700 hover:text-amber-900 text-sm font-medium">
              Explore PNG Tourism →
            </a>
          </div>

          <div className="flex gap-3 justify-center">
            <Link href="/my/qr" className="rounded-md bg-amber-600 text-white px-4 py-2 hover:bg-amber-700">
              View My QR
            </Link>
            <Link href="/" className="rounded-md border px-4 py-2 hover:bg-zinc-50">
              Back to Home
            </Link>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-dvh p-4 md:p-8 bg-zinc-50">
      <div className="max-w-3xl mx-auto bg-white border rounded-xl p-6">
        <h1 className="text-2xl font-semibold">Visitor Pre-Arrival Registration</h1>
        <p className="text-sm text-zinc-600 mt-1">Fill this form before travel. Upload passport bio-page and receive a QR confirmation.</p>

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <form onSubmit={submit} className="grid sm:grid-cols-2 gap-4 mt-6">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium">Email Address</label>
            <input type="email" className="mt-1 w-full border rounded-md px-3 py-2" value={form.email} onChange={e=>update('email', e.target.value)} required />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium">Full Name</label>
            <input className="mt-1 w-full border rounded-md px-3 py-2" value={form.full_name} onChange={e=>update('full_name', e.target.value)} required />
          </div>
          <div>
            <label className="block text-sm font-medium">Passport Number</label>
            <input className="mt-1 w-full border rounded-md px-3 py-2" value={form.passport_number} onChange={e=>update('passport_number', e.target.value)} required />
          </div>
          <div>
            <label className="block text-sm font-medium">Nationality</label>
            <input className="mt-1 w-full border rounded-md px-3 py-2" value={form.nationality} onChange={e=>update('nationality', e.target.value)} required />
          </div>
          <div>
            <label className="block text-sm font-medium">Gender</label>
            <select className="mt-1 w-full border rounded-md px-3 py-2" value={form.gender} onChange={e=>update('gender', e.target.value)} required>
              <option value="">Select</option>
              <option>Female</option>
              <option>Male</option>
              <option>Other</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium">Date of Birth</label>
            <input type="date" className="mt-1 w-full border rounded-md px-3 py-2" value={form.date_of_birth} onChange={e=>update('date_of_birth', e.target.value)} required />
          </div>
          <div>
            <label className="block text-sm font-medium">Travel Date</label>
            <input type="date" className="mt-1 w-full border rounded-md px-3 py-2" value={form.travel_date} onChange={e=>update('travel_date', e.target.value)} required />
          </div>
          <div>
            <label className="block text-sm font-medium">Airline / Flight No.</label>
            <input className="mt-1 w-full border rounded-md px-3 py-2" value={form.airline} onChange={e=>update('airline', e.target.value)} required />
          </div>
          <div>
            <label className="block text-sm font-medium">Purpose of Visit</label>
            <select className="mt-1 w-full border rounded-md px-3 py-2" value={form.purpose} onChange={e=>update('purpose', e.target.value)} required>
              <option value="">Select</option>
              <option>Tourism</option>
              <option>Business</option>
              <option>Transit</option>
              <option>Family</option>
              <option>Other</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium">Length of Stay (days)</label>
            <input type="number" min={1} className="mt-1 w-full border rounded-md px-3 py-2" value={form.length_of_stay} onChange={e=>update('length_of_stay', e.target.value)} required />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium">Contact in PNG</label>
            <input className="mt-1 w-full border rounded-md px-3 py-2" value={form.contact_in_png} onChange={e=>update('contact_in_png', e.target.value)} required />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium">Passport bio-page (PDF/JPEG)</label>
            <input type="file" accept=".pdf,image/*" className="mt-1 w-full" onChange={onFile} />
            {file && <p className="text-xs text-zinc-600 mt-1">Selected: {file.name}</p>}
          </div>
          <div className="sm:col-span-2 flex justify-end gap-3 mt-2">
            <button type="reset" onClick={()=>{setForm(initial); setFile(null)}} className="rounded-md border px-4 py-2" disabled={loading}>
              Reset
            </button>
            <button type="submit" className="rounded-md bg-zinc-900 text-white px-4 py-2 hover:bg-zinc-800 disabled:opacity-50" disabled={loading}>
              {loading ? 'Submitting...' : 'Submit Registration'}
            </button>
          </div>
        </form>
      </div>
    </main>
  )
}
