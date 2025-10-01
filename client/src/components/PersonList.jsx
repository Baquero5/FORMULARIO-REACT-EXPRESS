import React, { useEffect, useState } from 'react';
import api from '../api';

export default function PersonList({ editPerson }) {
  const [list, setList] = useState([]);
  const load = async () => {
    const res = await api.get('/personas');
    setList(res.data);
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Eliminar registro?')) return;
    await api.delete(`/personas/${id}`);
    load();
  };

  return (
    <div className="card p-3">
      <h5>Registros</h5>
      <table className="table table-sm">
        <thead>
          <tr>
            <th>DNI</th><th>Nombres</th><th>Apellidos</th><th>Fecha Nac.</th><th>Género</th><th>Ciudad</th><th></th>
          </tr>
        </thead>
        <tbody>
          {list.map(p => (
            <tr key={p.id}>
              <td>{p.dni}</td>
              <td>{p.nombres}</td>
              <td>{p.apellidos}</td>
              <td>{p.fecha_nac}</td>
              <td>{p.genero}</td>
              <td>{p.ciudad}</td>
              <td>
                <button className="btn btn-sm btn-outline-primary me-1" onClick={() => editPerson(p)}>Editar</button>
                <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(p.id)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
