import { useEffect, useMemo, useState } from 'react';
import { Button, Card, Col, Form, Row, Spinner, Table } from 'react-bootstrap';
import { arriendoService, clienteService, vehiculoService } from '../api/entidadService';
import AlertaError from '../components/AlertaError';

const fechaLocal = () => {
  const hoy = new Date();
  return `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
};

const sumarDias = (fecha, dias) => {
  if (!fecha || Number(dias) < 1) return '';
  const resultado = new Date(`${fecha}T00:00:00`);
  resultado.setDate(resultado.getDate() + Number(dias));
  return `${resultado.getFullYear()}-${String(resultado.getMonth() + 1).padStart(2, '0')}-${String(resultado.getDate()).padStart(2, '0')}`;
};

const mostrarFecha = (fecha) => (fecha ? new Date(`${fecha}T00:00:00`).toLocaleDateString('es-CL') : '—');
const formatoMoneda = (monto) =>
  new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(monto || 0);

export default function ArriendosPage() {
  const [arriendos, setArriendos] = useState([]);
  const [vehiculos, setVehiculos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [fechaInicio, setFechaInicio] = useState(fechaLocal());
  const [diasArriendo, setDiasArriendo] = useState('1');
  const [vehiculoId, setVehiculoId] = useState('');
  const [clienteId, setClienteId] = useState('');
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setError('');
      const [listaArriendos, listaVehiculos, listaClientes] = await Promise.all([
        arriendoService.listar(),
        vehiculoService.listar(),
        clienteService.listar(),
      ]);
      setArriendos(listaArriendos);
      setVehiculos(listaVehiculos);
      setClientes(listaClientes);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const vehiculosDisponibles = useMemo(
    () => vehiculos.filter((vehiculo) => vehiculo.estado?.toUpperCase() === 'DISPONIBLE'),
    [vehiculos],
  );
  const vehiculoSeleccionado = vehiculosDisponibles.find((vehiculo) => String(vehiculo.id) === vehiculoId);
  const montoEstimado = vehiculoSeleccionado ? Number(vehiculoSeleccionado.tarifaDiaria) * Number(diasArriendo || 0) : 0;
  const fechaFin = sumarDias(fechaInicio, diasArriendo);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setGuardando(true);
      setError('');
      await arriendoService.crear({
        fechaInicio,
        fechaFin,
        diasArriendo: Number(diasArriendo),
        vehiculo: { id: Number(vehiculoId) },
        cliente: { id: Number(clienteId) },
      });
      setVehiculoId('');
      setClienteId('');
      setDiasArriendo('1');
      setFechaInicio(fechaLocal());
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div>
      <h2 className="mb-3">Contratos de Arriendo</h2>
      <p className="text-muted mb-3">Crea contratos para vehículos disponibles y consulta los montos calculados.</p>
      <AlertaError mensaje={error} onClose={() => setError('')} />

      <Row className="g-4">
        <Col lg={4}>
          <Card className="shadow-sm">
            <Card.Header as="h5">Nuevo arriendo</Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-2">
                  <Form.Label htmlFor="clienteId">Cliente / conductor</Form.Label>
                  <Form.Select id="clienteId" value={clienteId} onChange={(event) => setClienteId(event.target.value)} required>
                    <option value="">Selecciona un cliente</option>
                    {clientes.map((cliente) => (
                      <option key={cliente.id} value={cliente.id}>{cliente.nombreCompleto}</option>
                    ))}
                  </Form.Select>
                  {clientes.length === 0 && !cargando && <Form.Text className="text-muted">Registra primero un conductor.</Form.Text>}
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label htmlFor="vehiculoId">Vehículo disponible</Form.Label>
                  <Form.Select id="vehiculoId" value={vehiculoId} onChange={(event) => setVehiculoId(event.target.value)} required>
                    <option value="">Selecciona un vehículo</option>
                    {vehiculosDisponibles.map((vehiculo) => (
                      <option key={vehiculo.id} value={vehiculo.id}>
                        {vehiculo.patente} — {vehiculo.marca} {vehiculo.modelo}
                      </option>
                    ))}
                  </Form.Select>
                  {vehiculosDisponibles.length === 0 && !cargando && <Form.Text className="text-muted">No hay vehículos disponibles para arrendar.</Form.Text>}
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label htmlFor="fechaInicio">Fecha de inicio</Form.Label>
                  <Form.Control id="fechaInicio" type="date" value={fechaInicio} onChange={(event) => setFechaInicio(event.target.value)} required />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label htmlFor="diasArriendo">Días de arriendo</Form.Label>
                  <Form.Control id="diasArriendo" type="number" min="1" step="1" value={diasArriendo} onChange={(event) => setDiasArriendo(event.target.value)} required />
                </Form.Group>
                <div className="border rounded p-3 mb-3" aria-live="polite">
                  <div>Fecha estimada de devolución: <strong>{mostrarFecha(fechaFin)}</strong></div>
                  <div>Total estimado: <strong>{formatoMoneda(montoEstimado)}</strong></div>
                  <Form.Text className="text-muted">El backend confirma el total y cambia el vehículo a ARRENDADO al guardar.</Form.Text>
                </div>
                <Button type="submit" variant="success" className="w-100" disabled={guardando || clientes.length === 0 || vehiculosDisponibles.length === 0}>
                  {guardando ? 'Guardando…' : 'Crear contrato'}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={8}>
          <Card className="shadow-sm">
            <Card.Header as="h5">Arriendos registrados</Card.Header>
            <Card.Body>
              {cargando ? (
                <div className="text-center py-4"><Spinner animation="border" role="status" /></div>
              ) : (
                <Table striped bordered hover responsive>
                  <thead>
                    <tr><th>ID</th><th>Cliente</th><th>Vehículo</th><th>Inicio</th><th>Devolución</th><th>Días</th><th>Total</th><th>Estado</th></tr>
                  </thead>
                  <tbody>
                    {arriendos.length === 0 ? (
                      <tr><td colSpan="8" className="text-center text-muted">No hay arriendos registrados.</td></tr>
                    ) : arriendos.map((arriendo) => (
                      <tr key={arriendo.id}>
                        <td>{arriendo.id}</td>
                        <td>{arriendo.cliente?.nombreCompleto || `Cliente #${arriendo.cliente?.id ?? '—'}`}</td>
                        <td>{arriendo.vehiculo?.patente || `Vehículo #${arriendo.vehiculo?.id ?? '—'}`}</td>
                        <td>{mostrarFecha(arriendo.fechaInicio)}</td>
                        <td>{mostrarFecha(arriendo.fechaFin)}</td>
                        <td>{arriendo.diasArriendo}</td>
                        <td>{formatoMoneda(arriendo.montoTotal)}</td>
                        <td>{arriendo.estado}</td>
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