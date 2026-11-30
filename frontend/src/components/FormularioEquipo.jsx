import { useState } from 'react';

export default function FormularioEquipo({
  equipo,
  laboratorios,
  onGuardar,
  onCancelar,
  enviando,
  error
}) {
  const [datos, setDatos] = useState({
    codigo: equipo?.codigo || '',
    tipo: equipo?.tipo || '',
    laboratorio_id: equipo?.laboratorio_id || '',
    estado: equipo?.estado || 'OPERATIVO'
  });

  function cambiar(e) {
    const { name, value } = e.target;

    setDatos(anterior => ({
      ...anterior,
      [name]: value
    }));
  }

  function guardar(e) {
    e.preventDefault();

    onGuardar({
      codigo: datos.codigo.trim(),
      tipo: datos.tipo.trim(),
      laboratorio_id: Number(datos.laboratorio_id),
      estado: datos.estado
    });
  }

  return (
    <div className="labs-fondo">
      <div
        className="labs-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="equipo-titulo"
      >
        <h2 id="equipo-titulo">
          {equipo ? 'Editar equipo' : 'Registrar equipo'}
        </h2>

        <form onSubmit={guardar}>
          <fieldset disabled={enviando} className="equipos-campos">

            <div className="labs-campo">
              <label htmlFor="equipo-codigo">Código del equipo</label>
              <input
                id="equipo-codigo"
                name="codigo"
                value={datos.codigo}
                onChange={cambiar}
                placeholder="Ejemplo: PC-L1-06"
                required
              />
            </div>

            <div className="labs-campo">
              <label htmlFor="equipo-tipo">Tipo de equipo</label>
              <input
                id="equipo-tipo"
                name="tipo"
                value={datos.tipo}
                onChange={cambiar}
                placeholder="Ejemplo: Computador"
                required
              />
            </div>

            <div className="labs-campo">
              <label htmlFor="equipo-laboratorio">Laboratorio</label>

              <select
                id="equipo-laboratorio"
                name="laboratorio_id"
                value={datos.laboratorio_id}
                onChange={cambiar}
                required
              >
                <option value="">Seleccione un laboratorio</option>

                {laboratorios.map(laboratorio => (
                  <option
                    key={laboratorio.id}
                    value={laboratorio.id}
                  >
                    {laboratorio.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="labs-campo">
              <label htmlFor="equipo-estado">Estado</label>

              <select
                id="equipo-estado"
                name="estado"
                value={datos.estado}
                onChange={cambiar}
                required
              >
                <option value="OPERATIVO">Operativo</option>
                <option value="DANADO">Dañado</option>
                <option value="EN_REPARACION">En reparación</option>
              </select>
            </div>

          </fieldset>

          {error && (
            <p className="labs-error-servidor" role="alert">
              {error}
            </p>
          )}

          <div className="labs-modal-acciones">
            <button
              type="button"
              className="labs-boton labs-boton-claro"
              onClick={onCancelar}
              disabled={enviando}
            >
              Cancelar
            </button>

            <button
              type="submit"
              className="labs-boton labs-boton-primario"
              disabled={enviando}
            >
              {enviando ? 'Guardando...' : 'Guardar equipo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}