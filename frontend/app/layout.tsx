import './globals.css';
import { AuthProvider } from '@/lib/auth';
import AppBar from '@/components/AppBar';
import { EntityModalProvider } from '@/components/EntityDetailModal';
import TweaksPanel from '@/components/TweaksPanel';
import { ShortcutsHost } from '@/lib/shortcuts';

export const metadata = { title: 'Concord PD — Single Pane' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-density="comfortable">
      <body>
        <AuthProvider>
          <EntityModalProvider>
            <div className="page">
              <AppBar />
              <main className="workspace">{children}</main>
            </div>
            <TweaksPanel />
            <ShortcutsHost />
          </EntityModalProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
