'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { supabase } from '@/lib/supabase/client'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const schema = z.object({
  client_id: z.string().min(1, 'Requerido'),
  contractor_id: z.string().min(1, 'Requerido'),
  communication_rating: z.number().min(1).max(5),
  quality_rating: z.number().min(1).max(5),
  timeliness_rating: z.number().min(1).max(5),
  comments: z.string().optional(),
  strengths: z.string().optional(),
  areas_for_improvement: z.string().optional(),
})

type FormData = z.infer<typeof schema>

export default function ClientFeedbackForm() {
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    setError('')
    const { error } = await supabase.from('client_feedback_on_contractor').insert([data])
    if (error) {
      setError('Hubo un error al enviar. Intenta de nuevo.')
    } else {
      setSubmitted(true)
    }
    setLoading(false)
  }

  if (submitted) return (
    <div className="min-h-screen flex items-center justify-center">
      <Card className="w-full max-w-md text-center p-8">
        <p className="text-2xl text-green-600 font-semibold">¡Gracias por tu feedback!</p>
      </Card>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <Card className="max-w-lg mx-auto">
        <CardHeader>
          <CardTitle className="text-2xl">Feedback del Cliente</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

            <div className="space-y-1">
              <Label>ID del Cliente</Label>
              <Input {...register('client_id')} />
              {errors.client_id && <p className="text-red-500 text-sm">{errors.client_id.message}</p>}
            </div>

            <div className="space-y-1">
              <Label>ID del Contratista</Label>
              <Input {...register('contractor_id')} />
              {errors.contractor_id && <p className="text-red-500 text-sm">{errors.contractor_id.message}</p>}
            </div>

            <div className="space-y-1">
              <Label>Comunicación (1-5)</Label>
              <Input type="number" min={1} max={5} {...register('communication_rating', { valueAsNumber: true })} />
            </div>

            <div className="space-y-1">
              <Label>Calidad (1-5)</Label>
              <Input type="number" min={1} max={5} {...register('quality_rating', { valueAsNumber: true })} />
            </div>

            <div className="space-y-1">
              <Label>Puntualidad (1-5)</Label>
              <Input type="number" min={1} max={5} {...register('timeliness_rating', { valueAsNumber: true })} />
            </div>

            <div className="space-y-1">
              <Label>Comentarios</Label>
              <Textarea {...register('comments')} rows={3} />
            </div>

            <div className="space-y-1">
              <Label>Fortalezas</Label>
              <Textarea {...register('strengths')} rows={3} />
            </div>

            <div className="space-y-1">
              <Label>Áreas de mejora</Label>
              <Textarea {...register('areas_for_improvement')} rows={3} />
            </div>

            {error && <p className="text-red-500">{error}</p>}

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Enviando...' : 'Enviar Feedback'}
            </Button>

          </form>
        </CardContent>
      </Card>
    </div>
  )
}