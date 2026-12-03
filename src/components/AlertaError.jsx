import { Alert } from 'react-bootstrap';

export default function AlertaError({ mensaje, onClose }) {
  if (!mensaje) return null;

  return (
    <Alert variant="danger" dismissible onClose={onClose} role="alert">
      <strong>Atención:</strong> {mensaje}
    </Alert>
  );
}