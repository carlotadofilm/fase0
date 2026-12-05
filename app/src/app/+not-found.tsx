// Cualquier ruta desconocida (p. ej. al abrir la vista previa web desde otra URL) vuelve al inicio.
import { Redirect } from 'expo-router';

export default function NotFound() {
  return <Redirect href="/" />;
}
