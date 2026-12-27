import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Nieoczekiwany błąd aplikacji.' };
  }

  componentDidCatch(error: Error) {
    console.error('UI ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0d0f14] text-[#f2efe9] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#141821] border border-[#2a3142] rounded-xl p-6 space-y-4">
            <h1 className="font-display text-xl text-[#d9b468]">Coś poszło nie tak</h1>
            <p className="text-sm text-[#a6aec0] leading-relaxed">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-sm font-medium bg-[#d9b468] text-[#0d0f14] rounded-lg hover:bg-[#e5c680] transition-colors cursor-pointer"
            >
              Odśwież stronę
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
