import { useEffect, useState } from 'react';
import { Button, Card, Col, Form, Row, Spinner, Table } from 'react-bootstrap';
import { sucursalService, vehiculoService } from '../api/entidadService';
import AlertaError from '../components/AlertaError';

const formularioInicial = {
  patente: '',
  marca: '',
  modelo: '',
  anio: '',
  tarifaDiaria: '',
  sucursalId: '',
};

const formatoMoneda = (monto) =>
  new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(monto || 0);

export default function VehiculosPage() {
  const [vehiculos, setVehiculos] = useState([]);
  const [sucursales, setSucursales] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [formulario, setFormulario] = useState(formularioInicial);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setError('');
      const [listaVehiculos, listaSucursales] = await Promise.all([
        vehiculoService.listar(),
        sucursalService.listar(),
      ]);
      setVehiculos(listaVehiculos);
      setSucursales(listaSucursales);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const handleChange = (event) => {
    setFormulario({ ...formulario, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setGuardando(true);
      setError('');
      await vehiculoService.crear({
        patente: formulario.patente.trim(),
        marca: formulario.marca.trim(),
        modelo: formulario.modelo.trim(),
        anio: Number(formulario.anio),
        tarifaDiaria: Number(formulario.tarifaDiaria),
        sucursal: { id: Number(formulario.sucursalId) },
      });
      setFormulario(formularioInicial);
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div>
      <h2 className="mb-3">Gestión de Flota</h2>
      <p className="text-muted mb-3">Registra vehículos y asígnalos a una sucursal.</p>
      <AlertaError mensaje={error} onClose={() => setError('')} />

      <Row className="g-4">
        <Col lg={4}>
          <Card className="shadow-sm">
            <Card.Header as="h5">Nuevo vehículo</Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-2">
                  <Form.Label htmlFor="patente">Patente</Form.Label>
                  <Form.Control id="patente" name="patente" value={formulario.patente} onChange={handleChange} required />
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label htmlFor="marca">Marca</Form.Label>
                  <Form.Control id="marca" name="marca" value={formulario.marca} onChange={handleChange} required />
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label htmlFor="modelo">Modelo</Form.Label>
                  <Form.Control id="modelo" name="modelo" value={formulario.modelo} onChange={handleChange} required />
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label htmlFor="anio">Año</Form.Label>
                  <Form.Control id="anio" name="anio" type="number" min="2018" step="1" value={formulario.anio} onChange={handleChange} required />
                  <Form.Text className="text-muted">El backend acepta vehículos desde el año 2018.</Form.Text>
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label htmlFor="tarifaDiaria">Tarifa diaria (CLP)</Form.Label>
                  <Form.Control id="tarifaDiaria" name="tarifaDiaria" type="number" min="10000" step="1000" value={formulario.tarifaDiaria} onChange={handleChange} required />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label htmlFor="sucursalId">Sucursal</Form.Label>
                  <Form.Select id="sucursalId" name="sucursalId" value={formulario.sucursalId} onChange={handleChange} required>
                    <option value="">Selecciona una sucursal</option>
                    {sucursales.map((sucursal) => (
                      <option key={sucursal.id} value={sucursal.id}>
                        {sucursal.nombre} — {sucursal.ciudad}
                      </option>
                    ))}
                  </Form.Select>
                  {sucursales.length === 0 && !cargando && (
                    <Form.Text className="text-muted">Registra primero una sucursal para asignar el vehículo.</Form.Text>
                  )}
                </Form.Group>
                <Button type="submit" variant="success" className="w-100" disabled={guardando || sucursales.length === 0}>
                  {guardando ? 'Guardando…' : 'Registrar vehículo'}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={8}>
          <Card className="shadow-sm">
            <Card.Header as="h5">Vehículos registrados</Card.Header>
            <Card.Body>
              {cargando ? (
                <div className="text-center py-4"><Spinner animation="border" role="status" /></div>
              ) : (
                <Table striped bordered hover responsive>
                  <thead>
                    <tr><th>Patente</th><th>Vehículo</th><th>Año</th><th>Tarifa diaria</th><th>Sucursal</th><th>Estado</th></tr>
                  </thead>
                  <tbody>
                    {vehiculos.length === 0 ? (
                      <tr><td colSpan="6" className="text-center text-muted">No hay vehículos registrados.</td></tr>
                    ) : vehiculos.map((vehiculo) => (
                      <tr key={vehiculo.id}>
                        <td>{vehiculo.patente}</td>
                        <td>{vehiculo.marca} {vehiculo.modelo}</td>
                        <td>{vehiculo.anio}</td>
                        <td>{formatoMoneda(vehiculo.tarifaDiaria)}</td>
                        <td>{vehiculo.sucursal?.nombre || '—'}</td>
                        <td>{vehiculo.estado || 'DISPONIBLE'}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
}