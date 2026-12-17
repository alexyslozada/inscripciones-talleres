import { useEffect, useRef, useState, type FormEvent } from "react";

type Taller = {
  id: number;
  titulo: string;
  descripcion: string;
  fecha: string;
  cupo: number;
  inscritos: number;
};

const formatoFecha = new Intl.DateTimeFormat("es", {
  dateStyle: "full",
  timeStyle: "short",
});

// Minúsculas y sin tildes, para que "diseno" encuentre "Diseño".
function normalizar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

export default function App() {
  const [talleres, setTalleres] = useState<Taller[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [seleccionado, setSeleccionado] = useState<Taller | null>(null);
  const [busqueda, setBusqueda] = useState("");

  const termino = normalizar(busqueda.trim());
  const talleresFiltrados = termino
    ? talleres.filter((t) => normalizar(t.titulo).includes(termino))
    : talleres;

  async function cargarTalleres() {
    try {
      const res = await fetch("/api/talleres");
      if (!res.ok) throw new Error();
      setTalleres(await res.json());
      setError("");
    } catch {
      setError("No se pudieron cargar los talleres.");
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarTalleres();
  }, []);

  return (
    <main>
      <h1>Talleres</h1>
      {cargando && <p>Cargando talleres…</p>}
      {error && <p className="error">{error}</p>}
      <input
        type="search"
        className="buscador"
        placeholder="Buscar por título…"
        aria-label="Buscar talleres por título"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />
      {!cargando && termino && talleresFiltrados.length === 0 && (
        <p>No hay talleres que coincidan con «{busqueda.trim()}».</p>
      )}
      <ul className="talleres">
        {talleresFiltrados.map((t) => (
          <li key={t.id} className="tarjeta">
            <h2>{t.titulo}</h2>
            <p>{t.descripcion}</p>
            <p className="fecha">{formatoFecha.format(new Date(t.fecha))}</p>
            <div className="pie">
              <div className="cupo">
                <div
                  className="barra"
                  role="progressbar"
                  aria-label={`Cupo de ${t.titulo}`}
                  aria-valuemin={0}
                  aria-valuemax={t.cupo}
                  aria-valuenow={t.inscritos}
                >
                  <div
                    className="relleno"
                    style={{
                      width: `${Math.min(100, (t.inscritos / t.cupo) * 100)}%`,
                    }}
                  />
                </div>
                <span>
                  {t.inscritos} / {t.cupo} inscritos
                </span>
              </div>
              <button
                className="inscribir"
                disabled={t.inscritos >= t.cupo}
                onClick={() => setSeleccionado(t)}
              >
                {t.inscritos >= t.cupo ? "Cupo lleno" : "Inscribirme ahora"}
              </button>
            </div>
          </li>
        ))}
      </ul>
      {seleccionado && (
        <ModalInscripcion
          taller={seleccionado}
          onCerrar={() => setSeleccionado(null)}
          onInscrito={() => {
            setSeleccionado(null);
            cargarTalleres();
          }}
        />
      )}
    </main>
  );
}

type ModalProps = {
  taller: Taller;
  onCerrar: () => void;
  onInscrito: () => void;
};

function ModalInscripcion({ taller, onCerrar, onInscrito }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setError("");
    try {
      const res = await fetch(`/api/talleres/${taller.id}/inscripciones`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre, email }),
      });
      if (!res.ok) {
        const datos = await res.json().catch(() => null);
        throw new Error(datos?.error ?? "No se pudo completar la inscripción.");
      }
      onInscrito();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo completar la inscripción.");
      setEnviando(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      // Esc dispara "close" en el <dialog> nativo.
      onClose={onCerrar}
      // Un clic en el fondo llega al propio <dialog>, no a su contenido.
      onClick={(e) => e.target === e.currentTarget && onCerrar()}
    >
      <form onSubmit={enviar}>
        <h2>Inscribirme en «{taller.titulo}»</h2>
        <label>
          Nombre
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} required autoFocus />
        </label>
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        {error && <p className="error">{error}</p>}
        <div className="acciones">
          <button type="button" className="secundario" onClick={onCerrar}>
            Cancelar
          </button>
          <button type="submit" disabled={enviando}>
            {enviando ? "Enviando…" : "Inscribirme"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
