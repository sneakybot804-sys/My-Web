'use client';

import { useCallback, useEffect, useState, useRef } from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Save,
  Send,
  Loader2,
  AlertCircle,
  CheckCircle,
  Image,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Star,
  Tag,
  DollarSign,
  Globe,
  Search,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  AlertTriangle,
  ArrowLeft,
  Upload,
  X,
  CheckCircle2,
  AlertCircle as AlertCircleIcon,
} from 'lucide-react';
import DOMPurify from 'dompurify';
import { createProductSchema, type CreateProductInput, type VariantInput, type ProductImageInput } from '@/lib/validators/product';
import { CATEGORIES, GENDERS, BADGES, SIZES, COLORS } from '@/lib/validators/product';
import styles from './CreateProductForm.module.css';

type FormData = CreateProductInput;

const DEFAULT_VARIANT: VariantInput = {
  size: 'M',
  color: 'Black',
  stock: 0,
  isActive: true,
};

const DEFAULT_IMAGE: ProductImageInput = {
  url: '',
  alt: '',
  isPrimary: false,
};

interface CreateProductFormProps {
  onSaveDraft: (data: FormData) => Promise<void>;
  onPublish: (data: FormData) => Promise<void>;
  submitting: 'draft' | 'publish' | false;
  submitResult: { success: boolean; message: string } | null;
  setSubmitResult: (result: { success: boolean; message: string } | null) => void;
}

export default function CreateProductForm({
  onSaveDraft,
  onPublish,
  submitting,
  submitResult,
  setSubmitResult,
}: CreateProductFormProps) {
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [uploadingImages, setUploadingImages] = useState<Record<number, boolean>>({});
  const [uploadErrors, setUploadErrors] = useState<Record<number, string>>({});
  const [uploadProgress, setUploadProgress] = useState<Record<number, number>>({});
  const fileInputRefs = useRef<Record<string | number, HTMLInputElement | null>>({});

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors },
    reset,
    trigger,
  } = useForm<FormData>({
    resolver: zodResolver(createProductSchema),
    defaultValues: {
      name: '',
      description: '',
      category: CATEGORIES[0],
      gender: GENDERS[0],
      price: 0,
      originalPrice: 0,
      discount: 0,
      images: [DEFAULT_IMAGE],
      variants: [DEFAULT_VARIANT],
      badge: undefined,
      isActive: false,
      seo: {
        title: '',
        description: '',
        ogTitle: '',
        ogDescription: '',
        ogImage: '',
        twitterCard: 'summary_large_image',
        twitterTitle: '',
        twitterDescription: '',
        twitterImage: '',
        canonicalUrl: '',
        noIndex: false,
        noFollow: false,
      },
    },
    mode: 'onChange',
  });

  const { fields: imageFields, append: appendImage, remove: removeImage, move: moveImage } = useFieldArray({
    control,
    name: 'images',
  });

  const { fields: variantFields, append: appendVariant, remove: removeVariant } = useFieldArray({
    control,
    name: 'variants',
  });

  // Watch for price changes to auto-calculate discount
  const price = watch('price');
  const originalPrice = watch('originalPrice');

  useEffect(() => {
    if (originalPrice > 0 && price > 0 && originalPrice >= price) {
      const discount = Math.round((1 - price / originalPrice) * 100);
      setValue('discount', discount, { shouldDirty: true });
    }
  }, [price, originalPrice, setValue]);

  useEffect(() => {
    if (originalPrice > 0 && price > 0 && originalPrice >= price) {
      const discount = Math.round((1 - price / originalPrice) * 100);
      setValue('discount', discount, { shouldDirty: true });
    }
  }, [originalPrice, price, setValue]);

  // Update image previews when images change
  const images = watch('images');
  useEffect(() => {
    setImagePreviews(images.map((img) => img.url).filter(Boolean));
  }, [images]);

  // Ensure at least one primary image
  useEffect(() => {
    const hasPrimary = images.some((img) => img.isPrimary);
    if (!hasPrimary && images.length > 0) {
      setValue('images.0.isPrimary', true, { shouldDirty: true });
    }
  }, [images, setValue]);

  const handleImageUrlChange = useCallback((index: number, url: string) => {
    setValue(`images.${index}.url`, url, { shouldDirty: true });
  }, [setValue]);

  const handleImageAltChange = useCallback((index: number, alt: string) => {
    setValue(`images.${index}.alt`, alt, { shouldDirty: true });
  }, [setValue]);

  const handlePrimaryImageChange = useCallback((index: number) => {
    const newImages = images.map((img, i) => ({
      ...img,
      isPrimary: i === index,
    }));
    setValue('images', newImages, { shouldDirty: true });
  }, [images, setValue]);

  const handleAddImage = useCallback(() => {
    const currentImages = getValues('images');
    if (currentImages.length >= 10) return;
    appendImage({ ...DEFAULT_IMAGE, isPrimary: currentImages.length === 0 });
  }, [getValues, appendImage]);

  const handleRemoveImage = useCallback((index: number) => {
    const currentImages = getValues('images');
    if (currentImages.length <= 1) return;
    removeImage(index);
    // If we removed the primary, make the first one primary
    const remaining = currentImages.filter((_, i) => i !== index);
    if (remaining.length > 0 && !remaining.some((img) => img.isPrimary)) {
      setValue('images.0.isPrimary', true, { shouldDirty: true });
    }
  }, [getValues, removeImage, setValue]);

  // Handle drag and drop for multiple files
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      // Create a mock FileList-like object
      const mockFileList = {
        ...files,
        item: (index: number) => files[index],
        length: files.length,
      } as unknown as FileList;
      handleFileSelect({ target: { files: mockFileList } } as unknown as React.ChangeEvent<HTMLInputElement>);
    }
  }, []);

  // Handle file selection from dropzone (multiple files)
  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const currentImages = getValues('images');
    const availableSlots = 10 - currentImages.length;
    const filesToUpload = files.slice(0, availableSlots);

    if (filesToUpload.length === 0) {
      return;
    }

    // Add placeholder image entries for each file
    const placeholders = filesToUpload.map(() => ({ ...DEFAULT_IMAGE, isPrimary: false }));
    for (const placeholder of placeholders) {
      appendImage(placeholder);
    }

    // Get the indices of the newly added images
    const newIndices = Array.from({ length: filesToUpload.length }, (_, i) => currentImages.length + i);

    // Upload each file
    for (let i = 0; i < filesToUpload.length; i++) {
      await uploadSingleFile(filesToUpload[i], newIndices[i]);
    }

    // Clear the input
    e.target.value = '';
  }, [getValues, appendImage]);

  // Handle file upload for individual image card
  const handleFileUpload = useCallback(async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await uploadSingleFile(file, index);
    e.target.value = '';
  }, []);

  // Upload a single file to Supabase Storage
  const uploadSingleFile = useCallback(async (file: File, index: number) => {
    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setUploadErrors(prev => ({ ...prev, [index]: `Invalid file type: ${file.type}. Only JPEG, PNG, and WebP are allowed.` }));
      return;
    }

    // Validate file size (5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      setUploadErrors(prev => ({ ...prev, [index]: `File too large: ${file.name}. Maximum size is 5MB.` }));
      return;
    }

    // Set uploading state
    setUploadingImages(prev => ({ ...prev, [index]: true }));
    setUploadProgress(prev => ({ ...prev, [index]: 0 }));
    setUploadErrors(prev => ({ ...prev, [index]: '' }));

    try {
      const formData = new FormData();
      formData.append('files', file);

      const response = await fetch('/api/admin/images', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to upload image');
      }

      if (data.success && data.images && data.images.length > 0) {
        const uploadedImage = data.images[0];
        // Update the form with the uploaded image URL
        setValue(`images.${index}.url`, uploadedImage.url, { shouldDirty: true });
        setValue(`images.${index}.alt`, uploadedImage.originalName || '', { shouldDirty: true });
        setUploadProgress(prev => ({ ...prev, [index]: 100 }));
      } else {
        throw new Error('No image returned from upload');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to upload image';
      setUploadErrors(prev => ({ ...prev, [index]: errorMessage }));
    } finally {
      setUploadingImages(prev => ({ ...prev, [index]: false }));
      setUploadProgress(prev => ({ ...prev, [index]: 0 }));
    }
  }, [setValue]);

  const handleAddVariant = useCallback(() => {
    appendVariant(DEFAULT_VARIANT);
  }, [appendVariant]);

  const handleRemoveVariant = useCallback((index: number) => {
    const currentVariants = getValues('variants');
    if (currentVariants.length <= 1) return;
    removeVariant(index);
  }, [getValues, removeVariant]);

  const handleVariantChange = useCallback((index: number, field: keyof VariantInput, value: any) => {
    setValue(`variants.${index}.${field}`, value, { shouldDirty: true });
  }, [setValue]);

  const handleDraftSubmit = handleSubmit(async (data: FormData) => {
    await onSaveDraft(data);
  });

  const handlePublishSubmit = handleSubmit(async (data: FormData) => {
    await onPublish(data);
  });

  // Unified submit handler that checks the submit type
  const handleUnifiedSubmit = handleSubmit(async (data: FormData & { _submitType?: 'draft' | 'publish' }) => {
    if (data._submitType === 'publish') {
      await onPublish(data);
    } else {
      await onSaveDraft(data);
    }
  });

  // Sanitize description for preview
  const sanitizedDescription = DOMPurify.sanitize(watch('description') || '', {
    ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'u', 'ul', 'ol', 'li', 'b', 'i'],
    ALLOWED_ATTR: [],
  });

  return (
    <form onSubmit={handleUnifiedSubmit} className={styles.form} noValidate>
      {/* Hidden submit buttons for form submission from action bar */}
      <button type="submit" name="_submitType" value="draft" style={{ display: 'none' }} />
      <button type="submit" name="_submitType" value="publish" data-publish="true" style={{ display: 'none' }} />
      {/* Submit Result Toast */}
      {submitResult && (
        <div className={`${styles.toast} ${submitResult.success ? styles.toastSuccess : styles.toastError}`} role="alert">
          <div className={styles.toastIcon}>
            {submitResult.success ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
          </div>
          <p className={styles.toastMessage}>{submitResult.message}</p>
          {submitResult.success && (
            <button type="button" className={styles.toastDismiss} onClick={() => setSubmitResult(null)}>
              ×
            </button>
          )}
        </div>
      )}

      {/* LEFT COLUMN SECTIONS */}
      <div className={styles.leftColumn}>
        {/* Section: Basic Information */}
        <section className={`${styles.section} ${styles.formCard}`}>
          <header className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Basic Information</h2>
            <p className={styles.sectionDescription}>Essential product details shown across your store</p>
          </header>

          <div className={styles.fieldGroup}>
            <div className={styles.field}>
              <label htmlFor="name" className={styles.label}>
                Product Name <span className={styles.required}>*</span>
              </label>
              <input
                {...register('name')}
                id="name"
                type="text"
                className={`${styles.input} ${errors.name ? styles.inputError : ''}`}
                placeholder="e.g., VYRO Oversized Essential Tee"
                autoComplete="off"
              />
              {errors.name && <p className={styles.errorText} role="alert">{errors.name.message}</p>}
            </div>

            <div className={styles.field}>
              <label htmlFor="category" className={styles.label}>
                Category <span className={styles.required}>*</span>
              </label>
              <select
                {...register('category')}
                id="category"
                className={`${styles.select} ${errors.category ? styles.inputError : ''}`}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              {errors.category && <p className={styles.errorText} role="alert">{errors.category.message}</p>}
            </div>
          </div>

          <div className={styles.fieldGroup}>
            <div className={styles.field}>
              <label htmlFor="gender" className={styles.label}>
                Gender <span className={styles.required}>*</span>
              </label>
              <select
                {...register('gender')}
                id="gender"
                className={`${styles.select} ${errors.gender ? styles.inputError : ''}`}
              >
                {GENDERS.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
              {errors.gender && <p className={styles.errorText} role="alert">{errors.gender.message}</p>}
            </div>

            <div className={styles.field}>
              <label htmlFor="badge" className={styles.label}>Badge</label>
              <select
                {...register('badge')}
                id="badge"
                className={styles.select}
              >
                <option value="">None</option>
                {BADGES.map((badge) => (
                  <option key={badge} value={badge}>{badge}</option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor="description" className={styles.label}>
              Description <span className={styles.required}>*</span>
            </label>
            <div className={styles.editorWrapper}>
              <div className={styles.editorToolbar}>
                <button type="button" className={styles.toolbarBtn} data-format="bold" title="Bold (Ctrl+B)">
                  <strong>B</strong>
                </button>
                <button type="button" className={styles.toolbarBtn} data-format="italic" title="Italic (Ctrl+I)">
                  <em>I</em>
                </button>
                <button type="button" className={styles.toolbarBtn} data-format="underline" title="Underline (Ctrl+U)">
                  <u>U</u>
                </button>
                <div className={styles.toolbarDivider} />
                <button type="button" className={styles.toolbarBtn} data-format="insertUnorderedList" title="Bullet List">
                  <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                    <line x1="9" y1="6" x2="20" y2="6" />
                    <line x1="9" y1="12" x2="20" y2="12" />
                    <line x1="9" y1="18" x2="20" y2="18" />
                    <line x1="3" y1="6" x2="3.01" y2="6" />
                    <line x1="3" y1="12" x2="3.01" y2="12" />
                    <line x1="3" y1="18" x2="3.01" y2="18" />
                  </svg>
                </button>
                <button type="button" className={styles.toolbarBtn} data-format="insertOrderedList" title="Numbered List">
                  <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                    <line x1="10" y1="6" x2="21" y2="6" />
                    <line x1="10" y1="12" x2="21" y2="12" />
                    <line x1="10" y1="18" x2="21" y2="18" />
                    <path d="M4 6h1v4" />
                    <path d="M4 12h2v4" />
                    <path d="M6 18H4c0-1 2-2 2-3s-2-2-2-3" />
                    <path d="M4 12h2v4" />
                  </svg>
                </button>
              </div>
              <Controller
                name="description"
                control={control}
                render={({ field: { value, onChange } }) => (
                  <div
                    className={`${styles.editor} ${errors.description ? styles.editorError : ''}`}
                    contentEditable
                    suppressContentEditableWarning
                    onInput={(e) => onChange(e.currentTarget.innerText)}
                    dangerouslySetInnerHTML={{ __html: value || '' }}
                    data-placeholder="Describe your product... (supports basic formatting)"
                    role="textbox"
                    aria-multiline="true"
                    aria-label="Product description"
                  />
                )}
              />
              {errors.description && <p className={styles.errorText} role="alert">{errors.description.message}</p>}
              <div className={styles.editorPreview}>
                <span className={styles.previewLabel}>Preview:</span>
                <div className={styles.previewContent} dangerouslySetInnerHTML={{ __html: sanitizedDescription }} />
              </div>
            </div>
          </div>
        </section>

        {/* Section: Pricing */}
        <section className={`${styles.section} ${styles.formCard}`}>
          <header className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Pricing</h2>
            <p className={styles.sectionDescription}>Set prices in Indian Rupees (₹)</p>
          </header>

          <div className={styles.fieldGroup}>
            <div className={styles.field}>
              <label htmlFor="originalPrice" className={styles.label}>
                Original Price (₹) <span className={styles.required}>*</span>
              </label>
              <div className={styles.inputWithIcon}>
                <DollarSign size={18} className={styles.inputIcon} />
                <input
                  {...register('originalPrice', { valueAsNumber: true })}
                  id="originalPrice"
                  type="number"
                  min="1"
                  step="1"
                  className={`${styles.input} ${errors.originalPrice ? styles.inputError : ''}`}
                  placeholder="1499"
                />
              </div>
              {errors.originalPrice && <p className={styles.errorText} role="alert">{errors.originalPrice.message}</p>}
            </div>

            <div className={styles.field}>
              <label htmlFor="price" className={styles.label}>
                Sale Price (₹) <span className={styles.required}>*</span>
              </label>
              <div className={styles.inputWithIcon}>
                <DollarSign size={18} className={styles.inputIcon} />
                <input
                  {...register('price', { valueAsNumber: true })}
                  id="price"
                  type="number"
                  min="1"
                  step="1"
                  className={`${styles.input} ${errors.price ? styles.inputError : ''}`}
                  placeholder="999"
                />
              </div>
              {errors.price && <p className={styles.errorText} role="alert">{errors.price.message}</p>}
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Discount</label>
            <div className={styles.discountDisplay}>
              <span className={styles.discountValue}>{watch('discount') || 0}%</span>
              <span className={styles.discountLabel}>automatically calculated</span>
            </div>
          </div>

          {errors.price && errors.price.message === 'Original price must be greater than or equal to sale price' && (
            <p className={styles.errorText} role="alert">Sale price cannot exceed original price</p>
          )}
        </section>

        {/* Section: Variants & Inventory */}
        <section className={`${styles.section} ${styles.formCard}`}>
          <header className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Variants & Inventory</h2>
              <p className={styles.sectionDescription}>Each size/color combination is a separate variant with its own SKU and stock.</p>
            </div>
            <button type="button" className={styles.addBtn} onClick={handleAddVariant}>
              <Plus size={18} /> Add Variant
            </button>
          </header>

          <div className={styles.variantsTable}>
            <table>
              <thead>
                <tr>
                  <th>Size</th>
                  <th>Color</th>
                  <th>Stock</th>
                  <th>Price Override (₹)</th>
                  <th>Active</th>
                  <th style={{ width: '50px' }}></th>
                </tr>
              </thead>
              <tbody>
                {variantFields.map((field, index) => {
                  const variant = getValues(`variants.${index}`);
                  const sku = `VYRO-${getValues('category').slice(0,3).toUpperCase()}-${variant?.color?.slice(0,3).toUpperCase()}-${variant?.size}-${(index + 1).toString().padStart(3, '0')}`;
                  return (
                    <tr key={field.id}>
                      <td>
                        <Controller
                          name={`variants.${index}.size`}
                          control={control}
                          render={({ field }) => (
                            <select {...field} className={styles.select}>
                              {SIZES.map((size) => (
                                <option key={size} value={size}>{size}</option>
                              ))}
                            </select>
                          )}
                        />
                      </td>
                      <td>
                        <Controller
                          name={`variants.${index}.color`}
                          control={control}
                          render={({ field }) => (
                            <select {...field} className={styles.select}>
                              {COLORS.map((color) => (
                                <option key={color} value={color} style={{ backgroundColor: color, color: color === 'White' ? '#000' : '#fff' }}>
                                  {color}
                                </option>
                              ))}
                            </select>
                          )}
                        />
                      </td>
                      <td>
                        <Controller
                          name={`variants.${index}.stock`}
                          control={control}
                          render={({ field }) => (
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={field.value ?? ''}
                              onChange={(e) => field.onChange(e.target.valueAsNumber)}
                              onBlur={field.onBlur}
                              className={styles.input}
                              style={{ width: '80px' }}
                            />
                          )}
                        />
                      </td>
                      <td>
                        <Controller
                          name={`variants.${index}.price`}
                          control={control}
                          render={({ field }) => (
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={field.value ?? ''}
                              onChange={(e) => field.onChange(e.target.valueAsNumber || undefined)}
                              onBlur={field.onBlur}
                              className={styles.input}
                              style={{ width: '120px' }}
                              placeholder="Optional"
                            />
                          )}
                        />
                      </td>
                      <td>
                        <Controller
                          name={`variants.${index}.isActive`}
                          control={control}
                          render={({ field }) => (
                            <label className={styles.toggle}>
                              <input
                                type="checkbox"
                                checked={field.value}
                                onChange={(e) => field.onChange(e.target.checked)}
                                onBlur={field.onBlur}
                              />
                              <span className={styles.toggleSlider} />
                            </label>
                          )}
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          className={styles.removeVariantBtn}
                          onClick={() => handleRemoveVariant(index)}
                          disabled={variantFields.length <= 1}
                          aria-label="Remove variant"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {variantFields.length > 0 && (
            <div className={styles.skuPreview}>
              <strong>Generated SKUs:</strong>
              <div className={styles.skuList}>
                {variantFields.map((field, index) => {
                  const variant = getValues(`variants.${index}`);
                  const sku = `VYRO-${getValues('category').slice(0,3).toUpperCase()}-${variant?.color?.slice(0,3).toUpperCase()}-${variant?.size}-${(index + 1).toString().padStart(3, '0')}`;
                  return <code key={field.id} className={styles.skuCode}>{sku}</code>;
                })}
              </div>
            </div>
          )}

          {errors.variants && (
            <p className={styles.errorText} role="alert">{(errors.variants as any)._errors?.[0] || 'Variant validation error'}</p>
          )}
        </section>
      </div>

      {/* RIGHT COLUMN SECTIONS */}
      <div className={styles.rightColumn}>
        {/* Section: Product Images */}
        <section className={`${styles.section} ${styles.formCard}`}>
          <header className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Product Images</h2>
              <p className={styles.sectionDescription}>Add up to 10 images. First image marked as primary will be the main product image.</p>
            </div>
            <button type="button" className={styles.addBtn} onClick={handleAddImage} disabled={images.length >= 10}>
              <Plus size={18} /> Add Image
            </button>
          </header>

          {/* File Upload Dropzone */}
          <div className={styles.uploadDropzone} onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }} onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); }} onDrop={handleDrop}>
            <input
              type="file"
              id="image-file-upload"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              multiple
              onChange={handleFileSelect}
              style={{ display: 'none' }}
              ref={(el) => { fileInputRefs.current['dropzone'] = el; }}
            />
            <label htmlFor="image-file-upload" className={styles.dropzoneLabel}>
              <Upload size={32} className={styles.dropzoneIcon} />
              <span className={styles.dropzoneText}>Drag & drop images here, or click to browse</span>
              <span className={styles.dropzoneHint}>JPG, PNG, WebP up to 5MB each. Max 10 images total.</span>
            </label>
          </div>

          <div className={styles.imagesGrid}>
            {imageFields.map((field, index) => (
              <div key={field.id} className={styles.imageCard}>
                <div className={styles.imagePreview}>
                  {images[index]?.url ? (
                    <>
                      <img src={images[index].url} alt={images[index].alt || `Product image ${index + 1}`} />
                      {uploadingImages[index] && (
                        <div className={styles.uploadOverlay}>
                          <div className={styles.progressBar}>
                            <div className={styles.progressFill} style={{ width: `${uploadProgress[index] || 0}%` }} />
                          </div>
                          <span className={styles.progressText}>Uploading... {uploadProgress[index] || 0}%</span>
                        </div>
                      )}
                      {uploadErrors[index] && (
                        <div className={styles.uploadError}>
                          <AlertCircleIcon size={16} />
                          <span>{uploadErrors[index]}</span>
                        </div>
                      )}
                      <button
                        type="button"
                        className={styles.removeImageBtn}
                        onClick={() => handleRemoveImage(index)}
                        aria-label="Remove image"
                        disabled={uploadingImages[index]}
                      >
                        <Trash2 size={16} />
                      </button>
                    </>
                  ) : (
                    <div className={styles.imagePlaceholder}>
                      <Image size={32} />
                      <span>No image</span>
                    </div>
                  )}
                  {images[index]?.isPrimary && (
                    <span className={styles.primaryBadge}>Primary</span>
                  )}
                </div>

                <div className={styles.imageControls}>
                  <div className={styles.field}>
                    <label htmlFor={`image-url-${index}`} className={styles.smallLabel}>Image URL</label>
                    <div className={styles.inputWithButton}>
                      <input
                        id={`image-url-${index}`}
                        type="url"
                        value={images[index]?.url || ''}
                        onChange={(e) => handleImageUrlChange(index, e.target.value)}
                        className={`${styles.input} ${errors.images?.[index]?.url ? styles.inputError : ''}`}
                        placeholder="https://example.com/image.jpg"
                        disabled={uploadingImages[index]}
                      />
                      {!images[index]?.url && (
                        <button
                          type="button"
                          className={styles.uploadBtn}
                          onClick={() => fileInputRefs.current[index]?.click()}
                          disabled={uploadingImages[index]}
                          aria-label="Upload image"
                        >
                          <Upload size={16} />
                        </button>
                      )}
                    </div>
                    {images[index]?.url && !uploadingImages[index] && (
                      <input
                        type="file"
                        id={`image-file-${index}`}
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        onChange={(e) => handleFileUpload(index, e)}
                        style={{ display: 'none' }}
                        ref={(el) => { fileInputRefs.current[index] = el; }}
                      />
                    )}
                  </div>

                  <div className={styles.field}>
                    <label htmlFor={`image-alt-${index}`} className={styles.smallLabel}>Alt Text</label>
                    <input
                      id={`image-alt-${index}`}
                      type="text"
                      value={images[index]?.alt || ''}
                      onChange={(e) => handleImageAltChange(index, e.target.value)}
                      className={styles.input}
                      placeholder="Product alt text"
                    />
                  </div>

                  <label className={styles.primaryCheckbox}>
                    <input
                      type="radio"
                      name="primary-image"
                      checked={images[index]?.isPrimary}
                      onChange={() => handlePrimaryImageChange(index)}
                      disabled={uploadingImages[index]}
                    />
                    <span className={styles.checkboxLabel}>
                      <Check size={14} /> Set as primary
                    </span>
                  </label>
                </div>
              </div>
            ))}
          </div>

          {errors.images && (
            <p className={styles.errorText} role="alert">{(errors.images as any)._errors?.[0] || 'Image validation error'}</p>
          )}
        </section>

        {/* Section: SEO Settings */}
        <section className={`${styles.section} ${styles.formCard}`}>
          <header className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>SEO Settings</h2>
            <p className={styles.sectionDescription}>Optimize how your product appears in search results</p>
          </header>

          <div className={styles.fieldGroup}>
            <div className={styles.field}>
              <label htmlFor="seo-title" className={styles.label}>SEO Title</label>
              <Controller
                name="seo.title"
                control={control}
                render={({ field }) => (
                  <input
                    {...field}
                    id="seo-title"
                    type="text"
                    maxLength={60}
                    className={styles.input}
                    placeholder="Auto-generated from product name"
                  />
                )}
              />
              <p className={styles.hint}>Max 60 characters. Leave empty to use product name.</p>
            </div>

            <div className={styles.field}>
              <label htmlFor="seo-description" className={styles.label}>SEO Description</label>
              <Controller
                name="seo.description"
                control={control}
                render={({ field }) => (
                  <textarea
                    {...field}
                    id="seo-description"
                    maxLength={160}
                    rows={2}
                    className={styles.textarea}
                    placeholder="Auto-generated from product description"
                  />
                )}
              />
              <p className={styles.hint}>Max 160 characters. Leave empty to use product description.</p>
            </div>
          </div>

          <details className={styles.seoDetails}>
            <summary className={styles.seoSummary}>Advanced SEO <ChevronDown size={16} className={styles.chevron} /></summary>
            <div className={styles.seoFields}>
              <div className={styles.fieldGroup}>
                <div className={styles.field}>
                  <label htmlFor="seo-og-title" className={styles.label}>Open Graph Title</label>
                  <Controller
                    name="seo.ogTitle"
                    control={control}
                    render={({ field }) => (
                      <input {...field} id="seo-og-title" type="text" className={styles.input} placeholder="Open Graph title" />
                    )}
                  />
                </div>
                <div className={styles.field}>
                  <label htmlFor="seo-og-description" className={styles.label}>Open Graph Description</label>
                  <Controller
                    name="seo.ogDescription"
                    control={control}
                    render={({ field }) => (
                      <textarea {...field} id="seo-og-description" rows={2} className={styles.textarea} placeholder="Open Graph description" />
                    )}
                  />
                </div>
              </div>

              <div className={styles.fieldGroup}>
                <div className={styles.field}>
                  <label htmlFor="seo-og-image" className={styles.label}>Open Graph Image URL</label>
                  <Controller
                    name="seo.ogImage"
                    control={control}
                    render={({ field }) => (
                      <input {...field} id="seo-og-image" type="url" className={styles.input} placeholder="https://example.com/og-image.jpg" />
                    )}
                  />
                </div>
                <div className={styles.field}>
                  <label htmlFor="seo-twitter-card" className={styles.label}>Twitter Card</label>
                  <Controller
                    name="seo.twitterCard"
                    control={control}
                    render={({ field }) => (
                      <select {...field} id="seo-twitter-card" className={styles.select}>
                        <option value="summary">Summary</option>
                        <option value="summary_large_image">Summary Large Image</option>
                      </select>
                    )}
                  />
                </div>
              </div>

              <div className={styles.fieldGroup}>
                <div className={styles.field}>
                  <label htmlFor="seo-canonical" className={styles.label}>Canonical URL</label>
                  <Controller
                    name="seo.canonicalUrl"
                    control={control}
                    render={({ field }) => (
                      <input {...field} id="seo-canonical" type="url" className={styles.input} placeholder="https://vyro.com/product/slug" />
                    )}
                  />
                </div>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.checkboxLabel}>
                  <Controller
                    name="seo.noIndex"
                    control={control}
                    render={({ field }) => (
                      <input
                        type="checkbox"
                        checked={field.value}
                        onChange={(e) => field.onChange(e.target.checked)}
                        onBlur={field.onBlur}
                        className={styles.checkbox}
                      />
                    )}
                  />
                  <span>No Index</span>
                </label>
                <label className={styles.checkboxLabel}>
                  <Controller
                    name="seo.noFollow"
                    control={control}
                    render={({ field }) => (
                      <input
                        type="checkbox"
                        checked={field.value}
                        onChange={(e) => field.onChange(e.target.checked)}
                        onBlur={field.onBlur}
                        className={styles.checkbox}
                      />
                    )}
                  />
                  <span>No Follow</span>
                </label>
              </div>
            </div>
          </details>
        </section>

        {/* Section: Publish Settings (formerly Status & Actions) */}
        <section className={`${styles.section} ${styles.formCard} ${styles.publishSettings}`}>
          <header className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Publish Settings</h2>
            <p className={styles.sectionDescription}>Control product visibility and publication status</p>
          </header>

          <div className={styles.statusToggle}>
            <label className={styles.statusOption}>
              <input
                type="radio"
                name="status"
                value="draft"
                checked={!watch('isActive')}
                onChange={() => setValue('isActive', false)}
              />
              <div className={styles.statusCard}>
                <div className={styles.statusIcon}>
                  <Tag size={24} />
                </div>
                <div className={styles.statusInfo}>
                  <h4>Save as Draft</h4>
                  <p>Product is hidden from store. Edit and publish later.</p>
                </div>
              </div>
            </label>

            <label className={styles.statusOption}>
              <input
                type="radio"
                name="status"
                value="publish"
                checked={watch('isActive')}
                onChange={() => setValue('isActive', true)}
              />
              <div className={styles.statusCardPublish}>
                <div className={styles.statusIcon}>
                  <Globe size={24} />
                </div>
                <div className={styles.statusInfo}>
                  <h4>Publish Now</h4>
                  <p>Product goes live immediately on the storefront.</p>
                </div>
              </div>
            </label>
          </div>
        </section>
      </div>
    </form>
  );
}