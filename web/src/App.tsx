import { useEffect, useState } from 'react'
import './App.css'

type Taller = {
  id: number
  titulo: string
  descripcion: string
  fecha: string
  cupo: number
  inscritos: number
}

function App() {
  const [talleres, setTalleres] = useState<Taller[]>([])
  const [elegido, setElegido] = useState<Taller | null>(null)
  const [busqueda, setBusqueda] = useState('')

  const cargar = () =>
    fetch('/api/talleres')
      .then((r) => r.json())
      .then(setTalleres)

  useEffect(() => {
    cargar()
  }, [])

  const visibles = talleres.filter((t) =>
    t.titulo.toLowerCase().includes(busqueda.trim().toLowerCase()),
  )

  return (
    <main>
      <h1>Talleres</h1>
      <input
        className="buscador"
        type="search"
        placeholder="Buscar taller por título"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />
      {visibles.length === 0 && <p>No hay talleres que coincidan con «{busqueda}».</p>}
      <ul className="talleres">
        {visibles.map((t) => (
          <li key={t.id} className="taller">
            <h2>{t.titulo}</h2>
            <p>{t.descripcion}</p>
            <p className="fecha">{new Date(t.fecha).toLocaleString()}</p>
            <div className="cupo">
              <div className="barra">
                <div
                  className="relleno"
                  style={{ width: `${Math.min(100, (t.inscritos / t.cupo) * 100)}%` }}
                />
              </div>
              <span>
                {t.inscritos} / {t.cupo} inscritos
              </span>
            </div>
            <button className="inscribirme" onClick={() => setElegido(t)}>
              Inscribirme ahora
            </button>
          </li>
        ))}
      </ul>

      {elegido && (
        <FormularioInscripcion
          taller={elegido}
          onCerrar={() => setElegido(null)}
          onInscrito={() => {
            setElegido(null)
            cargar()
          }}
        />
      )}
    </main>
  )
}

function FormularioInscripcion({
  taller,
  onCerrar,
  onInscrito,
}: {
  taller: Taller
  onCerrar: () => void
  onInscrito: () => void
}) {
  const [nombre, setNombre] = useState('')
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')

  // Esc cierra el modal
  useEffect(() => {
    const alPresionar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCerrar()
    }
    window.addEventListener('keydown', alPresionar)
    return () => window.removeEventListener('keydown', alPresionar)
  }, [onCerrar])

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault()
    const r = await fetch(`/api/talleres/${taller.id}/inscripciones`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre, email }),
    })
    if (!r.ok) {
      setError((await r.json()).error)
      return
    }
    onInscrito()
  }

  return (
    // Clic en el fondo oscuro cierra el modal; clic dentro del formulario no
    <div className="fondo-modal" onClick={(e) => e.target === e.currentTarget && onCerrar()}>
      <form
        className="inscripcion"
        role="dialog"
        aria-modal="true"
        aria-label={`Inscripción: ${taller.titulo}`}
        onSubmit={enviar}
      >
        <h2>Inscripción: {taller.titulo}</h2>
        <input
          autoFocus
          placeholder="Nombre"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />
        <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        {error && <p className="error">{error}</p>}
        <div className="acciones">
          <button type="submit">Confirmar</button>
          <button type="button" onClick={onCerrar}>
            Cancelar
          </button>
        </div>
      </form>
    </div>
  )
}

export default App
