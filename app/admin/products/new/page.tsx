'use client';

import { useEffect, useState } from 'react';
import { Loader2, ArrowLeft, Save, Send } from 'lucide-react';
import Link from 'next/link';
import CreateProductForm from './CreateProductForm';
import styles from './CreateProductPage.module.css';

export default function CreateProductPage() {
  const [hydrated, setHydrated] = useState(false);
  const [submitting, setSubmitting] = useState<'draft' | 'publish' | false>(false);
  const [submitResult, setSubmitResult] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    setHydrated(true);
  }, []);

  const handleSaveDraft = async (data: any) => {
    setSubmitting('draft');
    setSubmitResult(null);
    try {
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, isActive: false }),
      });
      const result = await res.json();
      if (result.success) {
        setSubmitResult({ success: true, message: 'Product saved as draft' });
      } else {
        setSubmitResult({ success: false, message: result.error || 'Failed to save draft' });
      }
    } catch {
      setSubmitResult({ success: false, message: 'Network error. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handlePublish = async (data: any) => {
    setSubmitting('publish');
    setSubmitResult(null);
    try {
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, isActive: true }),
      });
      const result = await res.json();
      if (result.success) {
        setSubmitResult({ success: true, message: 'Product published successfully' });
      } else {
        setSubmitResult({ success: false, message: result.error || 'Failed to publish product' });
      }
    } catch {
      setSubmitResult({ success: false, message: 'Network error. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  if (!hydrated) {
    return (
      <div className={styles.skeleton}>
        <div className={styles.skeletonHeader}>
          <div className={styles.skeletonTitle} />
          <div className={styles.skeletonSubtitle} />
        </div>
        <div className={styles.skeletonForm}>
          {[...Array(6)].map((_, i) => (
            <div key={i} className={styles.skeletonRow} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <header className={styles.header}>
        <Link href="/admin/products" className={styles.backLink}>
          <ArrowLeft size={18} />
          <span>Back to Products</span>
        </Link>
        <div className={styles.headerRight}>
          <h1 className={styles.pageTitle}>Create Product</h1>
          <p className={styles.pageSubtitle}>
            Add a new product to your catalog. Save as draft or publish immediately.
          </p>
        </div>
      </header>

      {/* Single Form with Two-Column Layout */}
      <main className={styles.main}>
        <CreateProductForm
          onSaveDraft={handleSaveDraft}
          onPublish={handlePublish}
          submitting={submitting}
          submitResult={submitResult}
          setSubmitResult={setSubmitResult}
        />
      </main>

      {/* Bottom Action Bar */}
      <footer className={styles.actionBar}>
        <div className={styles.actionBarLeft}>
          <Link href="/admin/products" className={styles.btnSecondary}>
            <ArrowLeft size={18} />
            <span>Cancel</span>
          </Link>
        </div>
        <div className={styles.actionBarRight}>
          <button
            type="button"
            className={styles.btnDraft}
            onClick={() => document.querySelector('form')?.requestSubmit()}
            disabled={submitting !== false}
          >
            {submitting === 'draft' && <Loader2 size={18} className={styles.spinner} />}
            <Save size={18} />
            <span>Save Draft</span>
          </button>
          <button
            type="button"
            className={styles.btnPublish}
            onClick={() => {
              const form = document.querySelector('form');
              if (form) {
                const publishBtn = form.querySelector('button[name="_submitType"][value="publish"]');
                if (publishBtn) (publishBtn as HTMLButtonElement).click();
              }
            }}
            disabled={submitting !== false}
          >
            {submitting === 'publish' && <Loader2 size={18} className={styles.spinner} />}
            <Send size={18} />
            <span>Publish Product</span>
          </button>
        </div>
      </footer>
    </div>
  );
}