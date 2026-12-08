'use client';

import Modal from '@/components/ui/Modal';

interface ConfirmDialogProps {
  title: string;
  message: string;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export default function ConfirmDialog({ title, message, confirmLabel, danger, onConfirm, onClose }: ConfirmDialogProps) {
  return (
    <Modal open onClose={onClose} title={title}>
      <p className='ac-confirm-text'>{message}</p>
      <div className='ac-dialog-actions'>
        <button type='button' className='btn btn-outline' onClick={onClose}>CANCEL</button>
        <button type='button' className={`btn ${danger ? 'ac-btn-danger' : 'btn-dark'}`} onClick={onConfirm}>{confirmLabel}</button>
      </div>
    </Modal>
  );
}
