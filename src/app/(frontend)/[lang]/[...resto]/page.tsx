import { notFound } from 'next/navigation'

// Cualquier ruta que no exista bajo /es o /en cae aquí y se muestra el 404 localizado.
export default function NoEncontrada() {
  notFound()
}
