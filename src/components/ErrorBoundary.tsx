import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Terjadi kendala saat memuat data portal.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FBF9F5] text-[#1C1917] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-stone-200 rounded-lg p-8 space-y-4">
            <p className="text-xs font-mono uppercase tracking-widest text-stone-500">
              Pemulihan Sistem
            </p>
            <h1 className="text-2xl font-serif font-semibold text-stone-900">
              Terjadi Gangguan Saat Memuat Data
            </h1>
            <p className="text-sm text-stone-600 leading-relaxed">
              Portal mengalami kendala akses database atau izin pengguna. Silakan muat ulang halaman
              untuk mencoba kembali.
            </p>
            <pre className="text-xs font-mono bg-stone-50 border border-stone-200 rounded p-3 overflow-x-auto text-stone-700">
              {this.state.message}
            </pre>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-sm font-medium bg-[#1E3A8A] text-white rounded-md hover:bg-[#172E6E] transition-colors cursor-pointer"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
