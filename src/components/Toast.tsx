import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  text: string;
  tone?: 'success' | 'info' | 'warn';
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  const Icon =
    toast.tone === 'warn' ? AlertCircle : toast.tone === 'info' ? Info : CheckCircle2;

  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-toast fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border border-strong-token surface-card px-4 py-2.5 text-sm shadow-lg"
    >
      <Icon className="h-4 w-4 shrink-0 accent-text" aria-hidden="true" />
      <span className="text-primary-token">{toast.text}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="ml-1 rounded-md p-0.5 text-muted-token hover-surface"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
