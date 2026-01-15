import { Inter } from 'next/font/google';
import '../styles/globals.css';
import { Toaster } from 'react-hot-toast';
import WalletConnect from '../components/WalletConnect';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Frame Wars - Social Photo Battles',
  description: 'Bet on photos. AI judges. Winner takes all. Built on Arbitrum.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="min-h-screen">
          {/* Header */}
          <header className="border-b border-slate-700/50 backdrop-blur-sm sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 py-4">
              <div className="flex items-center justify-between">
                <a href="/" className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                    <span className="text-2xl">📸</span>
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold gradient-text">
                      Frame Wars
                    </h1>
                    <p className="text-xs text-slate-400">
                      Powered by Arbitrum + x402
                    </p>
                  </div>
                </a>

                <div className="flex items-center gap-4">
                  <a
                    href="https://github.com/your-repo/frame-wars"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-400 hover:text-purple-400 transition"
                  >
                    GitHub
                  </a>
                  <WalletConnect />
                </div>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="max-w-7xl mx-auto px-4 py-8">
            {children}
          </main>

          {/* Footer */}
          <footer className="border-t border-slate-700/50 mt-16">
            <div className="max-w-7xl mx-auto px-4 py-8">
              <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <p className="text-slate-400 text-sm">
                  © 2025 Frame Wars. Built for Arbitrum Hackathon.
                </p>
                <div className="flex gap-6 text-sm">
                  <a href="#" className="text-slate-400 hover:text-purple-400">
                    Tech Stack
                  </a>
                  <a href="#" className="text-slate-400 hover:text-purple-400">
                    How It Works
                  </a>
                  <a href="#" className="text-slate-400 hover:text-purple-400">
                    Docs
                  </a>
                </div>
              </div>
            </div>
          </footer>
        </div>

        {/* Toast Notifications */}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#1e293b',
              color: '#fff',
              border: '1px solid #475569',
            },
          }}
        />
      </body>
    </html>
  );
}