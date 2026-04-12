'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { supabase } from '@/lib/supabase/client'
import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getLanguage, translations } from '@/lib/translations'

export default function ContractorFeedbackForm() {
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [contractors, setContractors] = useState<{ id: string; name: string }[]>([])
  const [clients, setClients] = useState<{ id: string; name: string }[]>([])
  const [lang, setLang] = useState<'en' | 'es'>('en')

  useEffect(() => {
    setLang(getLanguage())
    async function fetchData() {
      const { data: contractorData } = await supabase.from('contractors').select('id, name')
      const { data: clientData } = await supabase.from('clients').select('id, name')
      if (contractorData) setContractors(contractorData)
      if (clientData) setClients(clientData)
    }
    fetchData()
  }, [])

  const t = translations[lang]

  const schema = z.object({
    contractor_id: z.string().min(1, t.validationSelectContractor),
    client_id: z.string().min(1, t.validationSelectClient),
    communication_rating: z.number().min(1).max(5),
    clarity_of_requirements: z.number().min(1).max(5),
    payment_timeliness: z.number().min(1).max(5),
    comments: z.string().optional(),
    positive_aspects: z.string().optional(),
    challenges: z.string().optional(),
  })

  type FormData = z.infer<typeof schema>

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    setError('')
    const { error } = await supabase.from('contractor_feedback_on_client').insert([data])
    if (error) {
      setError(t.submitError)
    } else {
      setSubmitted(true)
    }
    setLoading(false)
  }

  if (submitted) return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Card className="w-full max-w-md text-center p-8">
        <p className="text-2xl text-green-400 font-semibold">{t.thankYou}</p>
      </Card>
    </div>
  )

  return (
    <div className="min-h-screen bg-background py-10 px-4">
      <Card className="max-w-lg mx-auto">
        <CardHeader>
          <CardTitle className="text-2xl">{t.contractorFormTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

            <div className="space-y-1">
              <Label>{t.contractor}</Label>
              <select {...register('contractor_id')} className="w-full border border-border rounded-md p-2 bg-background text-foreground">
                <option value="">{t.selectContractor}</option>
                {contractors.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              {errors.contractor_id && <p className="text-red-500 text-sm">{errors.contractor_id.message}</p>}
            </div>

            <div className="space-y-1">
              <Label>{t.client}</Label>
              <select {...register('client_id')} className="w-full border border-border rounded-md p-2 bg-background text-foreground">
                <option value="">{t.selectClient}</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              {errors.client_id && <p className="text-red-500 text-sm">{errors.client_id.message}</p>}
            </div>

            <div className="space-y-1">
              <Label>{t.communication}</Label>
              <select {...register('communication_rating', { valueAsNumber: true })} className="w-full border border-border rounded-md p-2 bg-background text-foreground">
                <option value="">{t.select}</option>
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <Label>{t.clarityOfRequirements}</Label>
              <select {...register('clarity_of_requirements', { valueAsNumber: true })} className="w-full border border-border rounded-md p-2 bg-background text-foreground">
                <option value="">{t.select}</option>
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <Label>{t.paymentTimeliness}</Label>
              <select {...register('payment_timeliness', { valueAsNumber: true })} className="w-full border border-border rounded-md p-2 bg-background text-foreground">
                <option value="">{t.select}</option>
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <Label>{t.comments}</Label>
              <Textarea {...register('comments')} rows={3} />
            </div>

            <div className="space-y-1">
              <Label>{t.positiveAspects}</Label>
              <Textarea {...register('positive_aspects')} rows={3} />
            </div>

            <div className="space-y-1">
              <Label>{t.challenges}</Label>
              <Textarea {...register('challenges')} rows={3} />
            </div>

            {error && <p className="text-red-500">{error}</p>}

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? t.submitting : t.submitFeedback}
            </Button>

          </form>
        </CardContent>
      </Card>
    </div>
  )
}