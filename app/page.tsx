import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-background p-8">
      <h1 className="text-4xl font-bold mb-4 text-foreground">Sistema de Feedback</h1>
      <p className="text-muted-foreground mb-12 text-lg">Selecciona el tipo de feedback que deseas enviar</p>

      <div className="flex flex-col sm:flex-row gap-6">
        <Link href="/forms/client-feedback"
          className="bg-primary text-primary-foreground px-10 py-6 rounded-xl text-xl font-semibold hover:bg-primary/80 text-center">
          Soy Cliente
        </Link>

        <Link href="/forms/contractor-feedback"
          className="bg-primary text-primary-foreground px-10 py-6 rounded-xl text-xl font-semibold hover:bg-primary/80 text-center">
          Soy Contratista
        </Link>
      </div>
    </main>
  )
}