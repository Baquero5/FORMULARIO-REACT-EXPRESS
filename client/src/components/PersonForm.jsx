import React, { useEffect, useState } from 'react';
import api from '../api';

export default function PersonForm({ onSaved, personToEdit, clearEdit }) {
  const defaultData = { dni: '', nombres: '', apellidos: '', fecha_nac: '', genero: '', ciudad: '' };
  const [form, setForm] = useState(defaultData);
  const [errors, setErrors] = useState({});
  const [checkingDni, setCheckingDni] = useState(false);

  useEffect(() => {
    if (personToEdit) setForm(personToEdit);
    else setForm(defaultData);
  }, [personToEdit]);

  // Debounce para chequear dni
  useEffect(() => {
    if (!form.dni) return setErrors(e => ({ ...e, dni: undefined }));
    const timer = setTimeout(async () => {
      try {
        setCheckingDni(true);
        const res = await api.get('/check-dni', { params: { dni: form.dni, ignoreId: form.id } });
        if (res.data.exists) {
          setErrors(e => ({ ...e, dni: 'DNI ya registrado' }));
        } else {
          setErrors(e => ({ ...e, dni: undefined }));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setCheckingDni(false);
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [form.dni, form.id]);

  const validateAll = () => {
    const e = {};
    if (!form.dni || !/^\d{7,10}$/.test(form.dni)) e.dni = 'DNI inválido (solo números 7-10 dígitos)';
    if (!form.nombres || form.nombres.trim().length < 2) e.nombres = 'Ingrese nombres válidos';
    if (!form.apellidos || form.apellidos.trim().length < 2) e.apellidos = 'Ingrese apellidos válidos';
    if (!form.fecha_nac || isNaN(Date.parse(form.fecha_nac))) e.fecha_nac = 'Fecha inválida';
    if (!form.genero) e.genero = 'Seleccione género';
    if (!form.ciudad) e.ciudad = 'Seleccione ciudad';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!validateAll()) return;
    try {
      if (form.id) {
        const res = await api.put(`/personas/${form.id}`, form);
        onSaved(res.data);
      } else {
        const res = await api.post('/personas', form);
        onSaved(res.data);
      }
      setForm(defaultData);
      clearEdit?.();
    } catch (err) {
      // manejar errores de validación desde backend
      if (err.response && err.response.data && err.response.data.errors) {
        setErrors(err.response.data.errors);
      } else {
        alert('Error en el servidor');
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card p-3 mb-3">
      <h5>{form.id ? 'Editar persona' : 'Registrar persona'}</h5>

      <div className="mb-2">
        <label className="form-label">DNI</label>
        <input name="dni" value={form.dni} onChange={handleChange}
               className={`form-control ${errors.dni ? 'is-invalid' : ''}`} />
        {checkingDni && <div className="form-text">Comprobando DNI...</div>}
        {errors.dni && <div className="invalid-feedback">{errors.dni}</div>}
      </div>

      <div className="mb-2">
        <label className="form-label">Nombres</label>
        <input name="nombres" value={form.nombres} onChange={handleChange}
               className={`form-control ${errors.nombres ? 'is-invalid' : ''}`} />
        {errors.nombres && <div className="invalid-feedback">{errors.nombres}</div>}
      </div>

      <div className="mb-2">
        <label className="form-label">Apellidos</label>
        <input name="apellidos" value={form.apellidos} onChange={handleChange}
               className={`form-control ${errors.apellidos ? 'is-invalid' : ''}`} />
        {errors.apellidos && <div className="invalid-feedback">{errors.apellidos}</div>}
      </div>

      <div className="mb-2">
        <label className="form-label">Fecha de nacimiento</label>
        <input type="date" name="fecha_nac" value={form.fecha_nac} onChange={handleChange}
               className={`form-control ${errors.fecha_nac ? 'is-invalid' : ''}`} />
        {errors.fecha_nac && <div className="invalid-feedback">{errors.fecha_nac}</div>}
      </div>

      <div className="mb-2">
        <label className="form-label d-block">Género</label>
        {['Masculino','Femenino','Otro'].map(g => (
          <div key={g} className="form-check form-check-inline">
            <input className="form-check-input" type="radio" name="genero" value={g}
                   checked={form.genero === g} onChange={handleChange} />
            <label className="form-check-label">{g}</label>
          </div>
        ))}
        {errors.genero && <div className="text-danger small">{errors.genero}</div>}
      </div>

      <div className="mb-3">
        <label className="form-label">Ciudad</label>
        <select name="ciudad" value={form.ciudad} onChange={handleChange}
                className={`form-select ${errors.ciudad ? 'is-invalid' : ''}`}>
          <option value="">-- seleccionar --</option>
          <option>Quito</option>
          <option>Guayaquil</option>
          <option>Cuenca</option>
          <option>Loja</option>
          <option>Otra</option>
        </select>
        {errors.ciudad && <div className="invalid-feedback">{errors.ciudad}</div>}
      </div>

      <div>
        <button className="btn btn-primary me-2" type="submit">{form.id ? 'Guardar' : 'Registrar'}</button>
        <button type="button" className="btn btn-secondary" onClick={() => { setForm(defaultData); clearEdit?.(); }}>Limpiar</button>
      </div>
    </form>
  );
}
