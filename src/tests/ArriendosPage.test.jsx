import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { arriendoService, clienteService, vehiculoService } from '../api/entidadService';
import ArriendosPage from '../pages/ArriendosPage';

vi.mock('../api/entidadService', () => ({
  arriendoService: { listar: vi.fn(), crear: vi.fn() },
  clienteService: { listar: vi.fn() },
  vehiculoService: { listar: vi.fn() },
}));

describe('ArriendosPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('estima el monto y crea el arriendo con las relaciones anidadas', async () => {
    const user = userEvent.setup();
    arriendoService.listar.mockResolvedValueOnce([]).mockResolvedValueOnce([
      {
        id: 20,
        fechaInicio: '2026-12-03',
        fechaFin: '2026-12-06',
        diasArriendo: 3,
        montoTotal: 165000,
        estado: 'ACTIVO',
        cliente: { id: 4, nombreCompleto: 'Ana Conductora' },
        vehiculo: { id: 8, patente: 'AB-CD-12' },
      },
    ]);
    clienteService.listar.mockResolvedValue([{ id: 4, nombreCompleto: 'Ana Conductora' }]);
    vehiculoService.listar.mockResolvedValue([{
      id: 8,
      patente: 'AB-CD-12',
      marca: 'Toyota',
      modelo: 'Yaris',
      tarifaDiaria: 55000,
      estado: 'DISPONIBLE',
    }]);
    arriendoService.crear.mockResolvedValue({ id: 20 });

    render(<ArriendosPage />);

    await user.selectOptions(await screen.findByLabelText('Cliente / conductor'), '4');
    await user.selectOptions(screen.getByLabelText('Vehículo disponible'), '8');
    await user.clear(screen.getByLabelText('Días de arriendo'));
    await user.type(screen.getByLabelText('Días de arriendo'), '3');
    expect(screen.getByText(/Total estimado:/).parentElement).toHaveTextContent('165.000');
    await user.click(screen.getByRole('button', { name: 'Crear contrato' }));

    await waitFor(() => expect(arriendoService.crear).toHaveBeenCalledWith({
      fechaInicio: expect.any(String),
      fechaFin: expect.any(String),
      diasArriendo: 3,
      vehiculo: { id: 8 },
      cliente: { id: 4 },
    }));
    expect(await screen.findByText(/\$165\.000/)).toBeInTheDocument();
    expect(screen.getByText('ACTIVO')).toBeInTheDocument();
  });

  it('muestra la alerta si el backend rechaza un vehículo ocupado con HTTP 400', async () => {
    const user = userEvent.setup();
    arriendoService.listar.mockResolvedValue([]);
    clienteService.listar.mockResolvedValue([{ id: 4, nombreCompleto: 'Ana Conductora' }]);
    vehiculoService.listar.mockResolvedValue([{
      id: 8,
      patente: 'AB-CD-12',
      marca: 'Toyota',
      modelo: 'Yaris',
      tarifaDiaria: 55000,
      estado: 'DISPONIBLE',
    }]);
    arriendoService.crear.mockRejectedValue(new Error('El vehículo con patente AB-CD-12 no está disponible para arriendo'));

    render(<ArriendosPage />);

    await user.selectOptions(await screen.findByLabelText('Cliente / conductor'), '4');
    await user.selectOptions(screen.getByLabelText('Vehículo disponible'), '8');
    await user.click(screen.getByRole('button', { name: 'Crear contrato' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('no está disponible para arriendo');
  });
});