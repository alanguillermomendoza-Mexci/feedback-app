'use client'

import { useState, useEffect } from 'react'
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
  email: string
  is_active: boolean
}

export default function UserManagement() {
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([])
  const [newUserFirstName, setNewUserFirstName] = useState('')
  const [newUserLastName, setNewUserLastName] = useState('')
  const [newUserEmail, setNewUserEmail] = useState('')
  const [userFormError, setUserFormError] = useState('')
  const [userFormSuccess, setUserFormSuccess] = useState(false)
  const [createdUsername, setCreatedUsername] = useState('')
  const [createdPassword, setCreatedPassword] = useState('')
  const [creatingUser, setCreatingUser] = useState(false)

  useEffect(() => {
    loadAdminUsers()
  }, [])

  async function loadAdminUsers() {
    const { data } = await supabase
      .from('admin_users')
      .select('*')
      .order('created_at', { ascending: true })

    if (data) setAdminUsers(data)
  }

  async function handleCreateUser() {
    setUserFormError('')
    setUserFormSuccess(false)
    setCreatingUser(true)

    if (!newUserFirstName.trim() || !newUserLastName.trim() || !newUserEmail.trim()) {
      setUserFormError('Todos los campos son obligatorios.')
      setCreatingUser(false)
      return
    }

    const { data: { user } } = await supabase.auth.getUser()

    const res = await fetch('/api/admin/create-user', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        first_name: newUserFirstName.trim(),
        last_name: newUserLastName.trim(),
        email: newUserEmail.trim(),
        calling_user_id: user?.id
      })
    })

    const result = await res.json()

    if (!res.ok) {
      setUserFormError(result.error || 'Error al crear usuario')
      setCreatingUser(false)
      return
    }

    setCreatedUsername(result.username)
    setCreatedPassword(result.tempPassword)
    setUserFormSuccess(true)
    setNewUserFirstName('')
    setNewUserLastName('')
    setNewUserEmail('')
    setCreatingUser(false)
    await loadAdminUsers()
  }

  async function handleResetPassword(userId: string, name: string) {
    if (!confirm(`Resetear la contrasena de "${name}"?`)) return

    const { error } = await supabase
      .from('admin_users')
      .update({ password_reset_required: true })
      .eq('id', userId)

    if (error) {
      alert('Error: ' + error.message)
      return
    }

    alert('Password reset marcado. El usuario debera cambiar su contrasena en el proximo inicio de sesion.')
    await loadAdminUsers()
  }

  async function handleDeleteUser(userId: string, name: string) {
    if (!confirm(`Estas seguro de que quieres eliminar a "${name}"?`)) return

    const { error } = await supabase
      .from('admin_users')
      .delete()
      .eq('id', userId)

    if (error) {
      alert('Error: ' + error.message)
      return
    }

    await loadAdminUsers()
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Crear Nuevo Administrador</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Nombre *</label>
              <Input
                value={newUserFirstName}
                onChange={(e) => setNewUserFirstName(e.target.value)}
                placeholder="Nombre"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Apellido *</label>
              <Input
                value={newUserLastName}
                onChange={(e) => setNewUserLastName(e.target.value)}
                placeholder="Apellido"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">Email *</label>
              <Input
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
                placeholder="correo@ejemplo.com"
                type="email"
              />
            </div>
          </div>
          <Button onClick={handleCreateUser} className="mt-4" disabled={creatingUser}>
            {creatingUser ? 'Creando...' : 'Crear Administrador'}
          </Button>
          {userFormError && <p className="text-red-500 text-sm mt-2">{userFormError}</p>}
          {userFormSuccess && (
            <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded">
              <p className="text-green-800 font-medium">Usuario creado correctamente</p>
              <p className="text-sm mt-1">Usuario: <strong>{createdUsername}</strong></p>
              <p className="text-sm">Contrasena temporal: <strong>{createdPassword}</strong></p>
              <p className="text-sm text-gray-500 mt-2">Guarda estas credenciales. El usuario debera cambiar su contrasena en el primer inicio de sesion.</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Administradores ({adminUsers.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {adminUsers.length === 0 ? (
            <p className="text-gray-500">No hay administradores registrados.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b bg-green-900/40">
                    <th className="text-left p-3">Nombre</th>
                    <th className="text-left p-3">Usuario</th>
                    <th className="text-left p-3">Email</th>
                    <th className="text-left p-3">Rol</th>
                    <th className="text-left p-3">Estado</th>
                    <th className="text-left p-3">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {adminUsers.map((u) => (
                    <tr key={u.id} className="border-b hover:bg-green-900/40">
                      <td className="p-3">{u.first_name} {u.last_name}</td>
                      <td className="p-3">{u.username}</td>
                      <td className="p-3">{u.email}</td>
                      <td className="p-3">{u.role === 'main_admin' ? 'Principal' : 'Regular'}</td>
                      <td className="p-3">{u.is_active ? 'Activo' : 'Inactivo'}</td>
                      <td className="p-3">
                        {u.role !== 'main_admin' && (
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleResetPassword(u.id, u.first_name)}
                            >
                              Reset Password
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDeleteUser(u.id, u.first_name)}
                            >
                              Eliminar
                            </Button>
                          </div>
                        )}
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
  )
}