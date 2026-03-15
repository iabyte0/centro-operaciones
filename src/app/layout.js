import './globals.css';
import Sidebar from '@/components/Sidebar';

export const metadata = {
  title: 'Centro de Operaciones',
  description: 'Dashboard local de control y gestión de proyectos, tareas y documentos',
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <div className="app-layout">
          <Sidebar />
          <main className="main-content">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
