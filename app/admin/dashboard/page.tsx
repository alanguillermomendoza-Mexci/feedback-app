'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

type AdminUser = {
  id: string
  username: string
  role: string
  first_name: string
  last_name: string
}

type ClientFeedback = {
  id: string
  communication_rating: number
  quality_rating: number
  timeliness_rating: number
  comments: string
  strengths: string
  areas_for_improvement: string
  created_at: string
  clients: { name: string }
  contractors: { name: string }
}

type ContractorFeedback = {
  id: string
  communication_rating: number
  clarity_of_requirements: number
  payment_timeliness: number
  comments: string
  positive_aspects: string
  challenges: string
  created_at: string
  clients: { name: string }
  contractors: { name: string }
}

type Client = {
  id: string
  name: string
  email: string
  created_at: string
}

type Contractor = {
  id: string
  name: string
  email: string
  created_at: string
}

export default function DashboardPage() {
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null)
  const [activeSection, setActiveSection] = useState('feedback')
  const [clientFeedback, setClientFeedback] = useState<ClientFeedback[]>([])
  const [contractorFeedback, setContractorFeedback] = useState<ContractorFeedback[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [contractors, setContractors] = useState<Contractor[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  // Client form state
  const [newClientName, setNewClientName] = useState('')
  const [newClientEmail, setNewClientEmail] = useState('')
  const [clientFormError, setClientFormError] = useState('')
  const [clientFormSuccess, setClientFormSuccess] = useState('')

  // Contractor form state
  const [newContractorName, setNewContractorName] = useState('')
  const [newContractorEmail, setNewContractorEmail] = useState('')
  const [contractorFormError, setContractorFormError] = useState('')
  const [contractorFormSuccess, setContractorFormSuccess] = useState('')

  useEffect(() => {
    async function checkAuth() {
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        router.push('/admin/login')
        return
      }

      const { data: admin } = await supabase
        .from('admin_users')
        .select('*')
        .eq('id', user.id)
        .single()

      if (!admin || !admin.is_active) {
        await supabase.auth.signOut()
        router.push('/admin/login')
        return
      }

      if (admin.must_change_password || admin.password_reset_required) {
        router.push('/admin/change-password')
        return
      }

      setAdminUser(admin)
      await loadFeedback()
      await loadClients()
      await loadContractors()
      setLoading(false)
    }

    checkAuth()
  }, [router])

  async function loadFeedback() {
    const { data: cf } = await supabase
      .from('client_feedback_on_contractor')
      .select('*, clients(name), contractors(name)')
      .order('created_at', { ascending: false })

    const { data: ctf } = await supabase
      .from('contractor_feedback_on_client')
      .select('*, clients(name), contractors(name)')
      .order('created_at', { ascending: false })

    if (cf) setClientFeedback(cf)
    if (ctf) setContractorFeedback(ctf)
  }

  async function loadClients() {
    const { data } = await supabase
      .from('clients')
      .select('*')
      .order('name', { ascending: true })

    if (data) setClients(data)
  }

  async function loadContractors() {
    const { data } = await supabase
      .from('contractors')
      .select('*')
      .order('name', { ascending: true })

    if (data) setContractors(data)
  }

  async function handleAddClient() {
    setClientFormError('')
    setClientFormSuccess('')

    if (!newClientName.trim()) {
      setClientFormError('El nombre es obligatorio.')
      return
    }

    const { error } = await supabase
      .from('clients')
      .insert({ name: newClientName.trim(), email: newClientEmail.trim() || null })

    if (error) {
      setClientFormError('Error al agregar cliente: ' + error.message)
      return
    }

    setNewClientName('')
    setNewClientEmail('')
    setClientFormSuccess('Cliente agregado correctamente.')
    await loadClients()
  }

  async function handleDeleteClient(id: string, name: string) {
    if (!confirm(`Estas seguro de que quieres eliminar a "${name}"? Esto no eliminara el feedback existente.`)) {
      return
    }

    const { error } = await supabase
      .from('clients')
      .delete()
      .eq('id', id)

    if (error) {
      alert('Error al eliminar cliente: ' + error.message)
      return
    }

    await loadClients()
  }

  async function handleAddContractor() {
    setContractorFormError('')
    setContractorFormSuccess('')

    if (!newContractorName.trim()) {
      setContractorFormError('El nombre es obligatorio.')
      return
    }

    const { error } = await supabase
      .from('contractors')
      .insert({ name: newContractorName.trim(), email: newContractorEmail.trim() || null })

    if (error) {
      setContractorFormError('Error al agregar contratista: ' + error.message)
      return
    }

    setNewContractorName('')
    setNewContractorEmail('')
    setContractorFormSuccess('Contratista agregado correctamente.')
    await loadContractors()
  }

  async function handleDeleteContractor(id: string, name: string) {
    if (!confirm(`Estas seguro de que quieres eliminar a "${name}"? Esto no eliminara el feedback existente.`)) {
      return
    }

    const { error } = await supabase
      .from('contractors')
      .delete()
      .eq('id', id)

    if (error) {
      alert('Error al eliminar contratista: ' + error.message)
      return
    }

    await loadContractors()
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/admin/login')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg">Cargando...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-md flex flex-col">
        <div className="p-4 border-b">
          <p className="font-bold text-lg">Panel Admin</p>
          <p className="text-sm text-gray-500">{adminUser?.first_name} {adminUser?.last_name}</p>
          <p className="text-xs text-gray-400">{adminUser?.role === 'main_admin' ? 'Administrador Principal' : 'Administrador'}</p>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <button
            onClick={() => setActiveSection('feedback')}
            className={`w-full text-left px-4 py-2 rounded ${activeSection === 'feedback' ? 'bg-gray-200 font-semibold' : 'hover:bg-gray-100'}`}
          >
            Feedback
          </button>
          <button
            onClick={() => setActiveSection('clients')}
            className={`w-full text-left px-4 py-2 rounded ${activeSection === 'clients' ? 'bg-gray-200 font-semibold' : 'hover:bg-gray-100'}`}
          >
            Clientes
          </button>
          <button
            onClick={() => setActiveSection('contractors')}
            className={`w-full text-left px-4 py-2 rounded ${activeSection === 'contractors' ? 'bg-gray-200 font-semibold' : 'hover:bg-gray-100'}`}
          >
            Contratistas
          </button>
          {adminUser?.role === 'main_admin' && (
            <button
              onClick={() => setActiveSection('users')}
              className={`w-full text-left px-4 py-2 rounded ${activeSection === 'users' ? 'bg-gray-200 font-semibold' : 'hover:bg-gray-100'}`}
            >
              Gestion de Usuarios
            </button>
          )}
        </nav>
        <div className="p-4 border-t">
          <Button onClick={handleLogout} variant="outline" className="w-full">
            Cerrar Sesion
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8 overflow-auto">
        {/* FEEDBACK SECTION */}
        {activeSection === 'feedback' && (
          <div className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>Feedback de Clientes sobre Contratistas</CardTitle>
              </CardHeader>
              <CardContent>
                {clientFeedback.length === 0 ? (
                  <p className="text-gray-500">No hay feedback todavia.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm border-collapse">
                      <thead>
                        <tr className="border-b bg-gray-50">
                          <th className="text-left p-3">Cliente</th>
                          <th className="text-left p-3">Contratista</th>
                          <th className="text-left p-3">Comunicacion</th>
                          <th className="text-left p-3">Calidad</th>
                          <th className="text-left p-3">Puntualidad</th>
                          <th className="text-left p-3">Comentarios</th>
                          <th className="text-left p-3">Fortalezas</th>
                          <th className="text-left p-3">Areas de Mejora</th>
                          <th className="text-left p-3">Fecha</th>
                        </tr>
                      </thead>
                      <tbody>
                        {clientFeedback.map((f) => (
                          <tr key={f.id} className="border-b hover:bg-gray-50">
                            <td className="p-3">{f.clients?.name}</td>
                            <td className="p-3">{f.contractors?.name}</td>
                            <td className="p-3">{f.communication_rating}</td>
                            <td className="p-3">{f.quality_rating}</td>
                            <td className="p-3">{f.timeliness_rating}</td>
                            <td className="p-3">{f.comments}</td>
                            <td className="p-3">{f.strengths}</td>
                            <td className="p-3">{f.areas_for_improvement}</td>
                            <td className="p-3">{new Date(f.created_at).toLocaleDateString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Feedback de Contratistas sobre Clientes</CardTitle>
              </CardHeader>
              <CardContent>
                {contractorFeedback.length === 0 ? (
                  <p className="text-gray-500">No hay feedback todavia.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm border-collapse">
                      <thead>
                        <tr className="border-b bg-gray-50">
                          <th className="text-left p-3">Contratista</th>
                          <th className="text-left p-3">Cliente</th>
                          <th className="text-left p-3">Comunicacion</th>
                          <th className="text-left p-3">Claridad</th>
                          <th className="text-left p-3">Puntualidad Pago</th>
                          <th className="text-left p-3">Comentarios</th>
                          <th className="text-left p-3">Aspectos Positivos</th>
                          <th className="text-left p-3">Retos</th>
                          <th className="text-left p-3">Fecha</th>
                        </tr>
                      </thead>
                      <tbody>
                        {contractorFeedback.map((f) => (
                          <tr key={f.id} className="border-b hover:bg-gray-50">
                            <td className="p-3">{f.contractors?.name}</td>
                            <td className="p-3">{f.clients?.name}</td>
                            <td className="p-3">{f.communication_rating}</td>
                            <td className="p-3">{f.clarity_of_requirements}</td>
                            <td className="p-3">{f.payment_timeliness}</td>
                            <td className="p-3">{f.comments}</td>
                            <td className="p-3">{f.positive_aspects}</td>
                            <td className="p-3">{f.challenges}</td>
                            <td className="p-3">{new Date(f.created_at).toLocaleDateString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* CLIENTES SECTION */}
        {activeSection === 'clients' && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Agregar Cliente</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4 items-end">
                  <div className="flex-1">
                    <label className="block text-sm font-medium mb-1">Nombre *</label>
                    <Input
                      value={newClientName}
                      onChange={(e) => setNewClientName(e.target.value)}
                      placeholder="Nombre del cliente"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-sm font-medium mb-1">Email (opcional)</label>
                    <Input
                      value={newClientEmail}
                      onChange={(e) => setNewClientEmail(e.target.value)}
                      placeholder="correo@ejemplo.com"
                      type="email"
                    />
                  </div>
                  <Button onClick={handleAddClient}>Agregar</Button>
                </div>
                {clientFormError && <p className="text-red-500 text-sm mt-2">{clientFormError}</p>}
                {clientFormSuccess && <p className="text-green-600 text-sm mt-2">{clientFormSuccess}</p>}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Clientes ({clients.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {clients.length === 0 ? (
                  <p className="text-gray-500">No hay clientes registrados.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm border-collapse">
                      <thead>
                        <tr className="border-b bg-gray-50">
                          <th className="text-left p-3">Nombre</th>
                          <th className="text-left p-3">Email</th>
                          <th className="text-left p-3">Fecha de Registro</th>
                          <th className="text-left p-3">Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {clients.map((c) => (
                          <tr key={c.id} className="border-b hover:bg-gray-50">
                            <td className="p-3">{c.name}</td>
                            <td className="p-3">{c.email || '-'}</td>
                            <td className="p-3">{new Date(c.created_at).toLocaleDateString()}</td>
                            <td className="p-3">
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleDeleteClient(c.id, c.name)}
                              >
                                Eliminar
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* CONTRATISTAS SECTION */}
        {activeSection === 'contractors' && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Agregar Contratista</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4 items-end">
                  <div className="flex-1">
                    <label className="block text-sm font-medium mb-1">Nombre *</label>
                    <Input
                      value={newContractorName}
                      onChange={(e) => setNewContractorName(e.target.value)}
                      placeholder="Nombre del contratista"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-sm font-medium mb-1">Email (opcional)</label>
                    <Input
                      value={newContractorEmail}
                      onChange={(e) => setNewContractorEmail(e.target.value)}
                      placeholder="correo@ejemplo.com"
                      type="email"
                    />
                  </div>
                  <Button onClick={handleAddContractor}>Agregar</Button>
                </div>
                {contractorFormError && <p className="text-red-500 text-sm mt-2">{contractorFormError}</p>}
                {contractorFormSuccess && <p className="text-green-600 text-sm mt-2">{contractorFormSuccess}</p>}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Contratistas ({contractors.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {contractors.length
                 === 0 ? (
                  <p className="text-gray-500">No hay contratistas registrados.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm border-collapse">
                      <thead>
                        <tr className="border-b bg-gray-50">
                          <th className="text-left p-3">Nombre</th>
                          <th className="text-left p-3">Email</th>
                          <th className="text-left p-3">Fecha de Registro</th>
                          <th className="text-left p-3">Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {contractors.map((c) => (
                          <tr key={c.id} className="border-b hover:bg-gray-50">
                            <td className="p-3">{c.name}</td>
                            <td className="p-3">{c.email || '-'}</td>
                            <td className="p-3">{new Date(c.created_at).toLocaleDateString()}</td>
                            <td className="p-3">
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleDeleteContractor(c.id, c.name)}
                              >
                                Eliminar
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* GESTION DE USUARIOS SECTION */}
        {activeSection === 'users' && adminUser?.role === 'main_admin' && (
          <Card>
            <CardHeader>
              <CardTitle>Gestion de Usuarios</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-500">Seccion de usuarios - proximamente</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}