import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-8">
      <h1 className="text-4xl font-bold mb-4 text-gray-800">Sistema de Feedback</h1>
      <p className="text-gray-500 mb-12 text-lg">Selecciona el tipo de feedback que deseas enviar</p>

      <div className="flex flex-col sm:flex-row gap-6">
        <Link href="/forms/client-feedback"
          className="bg-blue-600 text-white px-10 py-6 rounded-xl text-xl font-semibold hover:bg-blue-700 text-center">
          Soy Cliente
        </Link>

        <Link href="/forms/contractor-feedback"
          className="bg-green-600 text-white px-10 py-6 rounded-xl text-xl font-semibold hover:bg-green-700 text-center">
          Soy Contratista
        </Link>
      </div>
    </main>
  )
}