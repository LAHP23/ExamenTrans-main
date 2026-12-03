import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { sucursalService, vehiculoService } from '../api/entidadService';
import VehiculosPage from '../pages/VehiculosPage';

vi.mock('../api/entidadService', () => ({
  sucursalService: { listar: vi.fn() },
  vehiculoService: { listar: vi.fn(), crear: vi.fn() },
}));

describe('VehiculosPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lista la flota y crea un vehículo asociado a la sucursal elegida', async () => {
    const user = userEvent.setup();
    sucursalService.listar.mockResolvedValue([{ id: 3, nombre: 'Sucursal Centro', ciudad: 'Santiago' }]);
    vehiculoService.listar
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{
        id: 10,
        patente: 'RT-XY-89',
        marca: 'Toyota',
        modelo: 'RAV4',
        anio: 2025,
        tarifaDiaria: 55000,
        estado: 'DISPONIBLE',
        sucursal: { id: 3, nombre: 'Sucursal Centro' },
      }]);
    vehiculoService.crear.mockResolvedValue({ id: 10 });

    render(<VehiculosPage />);

    await user.type(await screen.findByLabelText('Patente'), 'RT-XY-89');
    await user.type(screen.getByLabelText('Marca'), 'Toyota');
    await user.type(screen.getByLabelText('Modelo'), 'RAV4');
    await user.type(screen.getByLabelText('Año'), '2025');
    await user.type(screen.getByLabelText(/Tarifa diaria/i), '55000');
    await user.selectOptions(screen.getByLabelText('Sucursal'), '3');
    await user.click(screen.getByRole('button', { name: 'Registrar vehículo' }));

    await waitFor(() => expect(vehiculoService.crear).toHaveBeenCalledWith({
      patente: 'RT-XY-89',
      marca: 'Toyota',
      modelo: 'RAV4',
      anio: 2025,
      tarifaDiaria: 55000,
      sucursal: { id: 3 },
    }));
    expect(await screen.findByText('RT-XY-89')).toBeInTheDocument();
    expect(screen.getByText('Sucursal Centro')).toBeInTheDocument();
  });
});