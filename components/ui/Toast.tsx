'use client';

import './ui.css';

interface ToastProps {
  message: string;
  action?: { label: string; onClick: () => void };
  onDismiss: () => void;
}

export default function Toast({ message, action, onDismiss }: ToastProps) {
  return (
    <div className='toast' role='status' aria-live='polite'>
      <span>{message}</span>
      {action && (
        <button
          type='button'
          className='toast-action'
          onClick={() => {
            action.onClick();
            onDismiss();
          }}
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
