import React, { useState } from 'react';
import PersonForm from './components/PersonForm';
import PersonList from './components/PersonList';

function App() {
  const [editing, setEditing] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const onSaved = () => {
    setRefreshKey(k => k + 1);
  };

  return (
    <div className="container py-4">
      <h3>Formulario - Registro de Personas</h3>
      <div className="row">
        <div className="col-md-5">
          <PersonForm onSaved={onSaved} personToEdit={editing} clearEdit={() => setEditing(null)} />
        </div>
        <div className="col-md-7">
          <PersonList key={refreshKey} editPerson={(p) => setEditing(p)} />
        </div>
      </div>
    </div>
  );
}

export default App;
