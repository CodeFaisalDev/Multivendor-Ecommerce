'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  ArrowLeft,
  Upload,
  Loader2,
  AlertTriangle,
  CheckCircle,
  Save,
  X,
  Sparkles
} from 'lucide-react';

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const productId = params?.id ? String(params.id) : '';

  // Loading states
  const [productLoading, setProductLoading] = useState(true);

  // Form fields
  const [pName, setPName] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pPrice, setPPrice] = useState('');
  const [pCompareAtPrice, setPCompareAtPrice] = useState('');
  const [pCostPrice, setPCostPrice] = useState('');
  const [pDiscountPercent, setPDiscountPercent] = useState('0');
  const [pBadge, setPBadge] = useState('');
  const [pBrand, setPBrand] = useState('');
  const [pStock, setPStock] = useState('10');
  const [pCategory, setPCategory] = useState('');
  const [pCustomCategory, setPCustomCategory] = useState('');
  const [pImages, setPImages] = useState('');
  const [pColors, setPColors] = useState('');
  const [pFeatured, setPFeatured] = useState(false);
  const [pSupportsCod, setPSupportsCod] = useState(true);

  // Dynamic variants properties state (key-value options list)
  const [properties, setProperties] = useState<{ key: string; values: string }[]>([]);

  // UI state
  const [pError, setPError] = useState('');
  const [pSuccess, setPSuccess] = useState('');
  const [pLoading, setPLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [categories, setCategories] = useState<string[]>([
    'Headphones',
    'Earbuds',
    'Mobile',
    'Smartwatch',
    'VR Gear',
    'Smart Wearables',
    'Accessories',
    'Audio'
  ]);

  // Fetch product data and categories list on mount
  useEffect(() => {
    if (productId) {
      setProductLoading(true);

      // Fetch all unique categories from all products first
      fetch('/api/products')
        .then(res => res.json())
        .then(data => {
          if (data.products && Array.isArray(data.products)) {
            const dbCategories = data.products
              .map((p: any) => p.category)
              .filter(Boolean);

            const merged = Array.from(new Set([...categories, ...dbCategories]));
            setCategories(merged);
          }
        })
        .catch(err => console.error('Failed to load categories:', err));

      // Fetch product detail to edit
      fetch(`/api/products/${productId}`)
        .then(async (res) => {
          if (!res.ok) {
            const data = await res.json();
            throw new Error(data.error || 'Failed to load product');
          }
          return res.json();
        })
        .then((data) => {
          if (data.product) {
            const prod = data.product;
            setPName(prod.name);
            setPDesc(prod.description);
            setPPrice(prod.price);
            setPCostPrice(prod.costPrice || '0.00');
            setPCompareAtPrice(prod.compareAtPrice || '');
            setPDiscountPercent(prod.discountPercent?.toString() || '0');
            setPBadge(prod.badge || '');
            setPBrand(prod.brand || '');
            setPStock(prod.stock?.toString() || '0');
            setPCategory(prod.category);
            setPImages(prod.images?.join(', ') || '');
            setPColors(prod.colors?.join(', ') || '');
            setPFeatured(!!prod.isFeatured);
            setPSupportsCod(prod.supportsCod !== false);

            // Parse and format dynamic properties
            if (prod.properties && typeof prod.properties === 'object') {
              const loadedProperties = Object.entries(prod.properties).map(([key, val]) => ({
                key,
                values: Array.isArray(val) ? val.join(', ') : String(val)
              }));
              setProperties(loadedProperties);
            } else {
              setProperties([]);
            }
          }
          setProductLoading(false);
        })
        .catch((err: any) => {
          setPError(err.message || 'Product failed to fetch');
          setProductLoading(false);
        });
    }
  }, [productId]);

  // Handle Multi-image upload
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setUploadProgress(0);
    setPError('');
    try {
      const uploadedUrls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const formData = new FormData();
        formData.append('file', file);

        const url = await new Promise<string>((resolve, reject) => {
          const xhr = new XMLHttpRequest();
          xhr.open('POST', '/api/upload');

          xhr.upload.onprogress = (event) => {
            if (event.lengthComputable) {
              const percent = Math.round((event.loaded / event.total) * 100);
              setUploadProgress(percent);
            }
          };

          xhr.onload = () => {
            if (xhr.status === 200) {
              try {
                const data = JSON.parse(xhr.responseText);
                resolve(data.url);
              } catch {
                reject(new Error('Invalid upload response'));
              }
            } else {
              try {
                const data = JSON.parse(xhr.responseText);
                reject(new Error(data.error || 'Upload failed'));
              } catch {
                reject(new Error('Upload failed'));
              }
            }
          };

          xhr.onerror = () => reject(new Error('Network error during upload'));
          xhr.send(formData);
        });

        uploadedUrls.push(url);
      }

      const currentImages = pImages.split(',').map((img) => img.trim()).filter(Boolean);
      setPImages([...currentImages, ...uploadedUrls].join(', '));
    } catch (err: any) {
      setPError(err.message || 'Failed to upload image');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const removeImage = (indexToRemove: number) => {
    const currentImages = pImages.split(',').map((img) => img.trim()).filter(Boolean);
    const updatedImages = currentImages.filter((_, idx) => idx !== indexToRemove);
    setPImages(updatedImages.join(', '));
  };

  // Submit product update
  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPError('');
    setPSuccess('');
    setPLoading(true);

    const finalCategory = pCategory === 'custom' ? pCustomCategory.trim() : pCategory;
    if (!finalCategory) {
      setPError('Please specify a product category');
      setPLoading(false);
      return;
    }

    const imagesArray = pImages.split(',').map((img) => img.trim()).filter(Boolean);
    if (imagesArray.length === 0) {
      setPError('Please supply at least one product image');
      setPLoading(false);
      return;
    }

    const colorsArray = pColors.split(',').map((color) => color.trim()).filter(Boolean);

    // Format dynamic properties as key-value JSON
    const propertiesPayload: Record<string, string[]> = {};
    properties.forEach(prop => {
      if (prop.key.trim()) {
        propertiesPayload[prop.key.trim()] = prop.values
          .split(',')
          .map(val => val.trim())
          .filter(Boolean);
      }
    });

    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: pName,
          description: pDesc,
          price: pPrice,
          compareAtPrice: pCompareAtPrice ? pCompareAtPrice : null,
          costPrice: pCostPrice ? pCostPrice : '0.00',
          discountPercent: parseInt(pDiscountPercent, 10) || 0,
          badge: pBadge || null,
          brand: pBrand || null,
          stock: parseInt(pStock, 10) || 0,
          category: finalCategory,
          images: imagesArray,
          colors: colorsArray,
          properties: propertiesPayload,
          isFeatured: pFeatured,
          supportsCod: pSupportsCod,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to save product edits');
      }

      setPSuccess('Product details updated successfully in the catalog!');
      setTimeout(() => {
        router.push('/admin');
      }, 1500);

    } catch (err: any) {
      setPError(err.message);
      setPLoading(false);
    }
  };

  if (productLoading) {
    return (
      <div className="flex flex-col items-center justify-center space-y-4 py-20">
        <Loader2 className="w-10 h-10 animate-spin text-gray-800 dark:text-white" />
        <p className="text-gray-500 dark:text-gray-450 text-sm font-semibold">Loading product configuration...</p>
      </div>
    );
  }

  const currentImagesList = pImages.split(',').map((img) => img.trim()).filter(Boolean);
  const colorsList = pColors.split(',').map((color) => color.trim()).filter(Boolean);

  return (
    <div className="space-y-6">

      {/* Header navigation bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.push('/admin')}
          className="flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-gray-900 dark:hover:text-white transition duration-200"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Inventory
        </button>

        <div className="flex items-center space-x-1.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 px-3 py-1 rounded-full border border-blue-500/10">
          <Sparkles className="w-3.5 h-3.5" />
          <span className="text-[10px] font-black uppercase tracking-wider">Catalog Panel</span>
        </div>
      </div>

      {/* Form Container Card */}
      <div className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800 rounded-3xl p-8 shadow-sm transition-colors duration-300">
        <div className="border-b dark:border-zinc-800 pb-5 mb-6 text-left">
          <h1 className="text-2xl font-black tracking-tight text-gray-950 dark:text-white">Edit Catalog Product</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-semibold">
            Modify product variables, category parameters, retail prices, and inventory details inside the database catalog.
          </p>
        </div>

        <form onSubmit={handleProductSubmit} className="space-y-6 text-left">
          {pError && (
            <div className="bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 text-xs font-semibold p-4 rounded-2xl border border-red-100 dark:border-red-900/30 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{pError}</span>
            </div>
          )}

          {pSuccess && (
            <div className="bg-green-50 dark:bg-green-950/20 text-green-700 dark:text-green-400 text-xs font-bold p-4 rounded-2xl border border-green-100 dark:border-green-900/30 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>{pSuccess}</span>
            </div>
          )}

          {/* Base Product Information */}
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-wider text-gray-500 dark:text-gray-400">Product Name *</label>
              <Input
                placeholder="e.g. Sequoia Premium ANC Headphones"
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                required
                className="rounded-xl border-gray-200 dark:border-zinc-800 text-xs py-5"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-wider text-gray-500 dark:text-gray-400">Marketing Description *</label>
              <Textarea
                placeholder="Tell customers about the sound quality, performance, battery life, design aesthetics..."
                value={pDesc}
                onChange={(e) => setPDesc(e.target.value)}
                required
                className="rounded-xl border-gray-200 dark:border-zinc-800 min-h-[120px] text-xs font-medium leading-relaxed"
              />
            </div>
          </div>

          {/* Price and Cost sections */}
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-wider text-gray-500 dark:text-gray-400">Retail Price ($) *</label>
              <Input
                type="number"
                step="0.01"
                placeholder="199.99"
                value={pPrice}
                onChange={(e) => setPPrice(e.target.value)}
                required
                className="rounded-xl border-gray-200 dark:border-zinc-800 text-xs"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-wider text-gray-500 dark:text-gray-400">Cost Price ($) *</label>
              <Input
                type="number"
                step="0.01"
                placeholder="120.00"
                value={pCostPrice}
                onChange={(e) => setPCostPrice(e.target.value)}
                required
                className="rounded-xl border-gray-200 dark:border-zinc-800 text-xs"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-wider text-gray-500 dark:text-gray-400">Strikethrough Price</label>
              <Input
                type="number"
                step="0.01"
                placeholder="249.99"
                value={pCompareAtPrice}
                onChange={(e) => setPCompareAtPrice(e.target.value)}
                className="rounded-xl border-gray-200 dark:border-zinc-800 text-xs"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-wider text-gray-500 dark:text-gray-400">Discount %</label>
              <Input
                type="number"
                min="0"
                max="100"
                placeholder="20"
                value={pDiscountPercent}
                onChange={(e) => setPDiscountPercent(e.target.value)}
                className="rounded-xl border-gray-200 dark:border-zinc-800 text-xs"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-wider text-gray-500 dark:text-gray-400">Stock Qty *</label>
              <Input
                type="number"
                value={pStock}
                onChange={(e) => setPStock(e.target.value)}
                required
                className="rounded-xl border-gray-200 dark:border-zinc-800 text-xs"
              />
            </div>
          </div>

          {/* Badges and Brand */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-wider text-gray-500 dark:text-gray-400">Label Badge</label>
              <Input
                placeholder="e.g. Sale, Trending, New Release"
                value={pBadge}
                onChange={(e) => setPBadge(e.target.value)}
                className="rounded-xl border-gray-200 dark:border-zinc-800 text-xs"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-wider text-gray-500 dark:text-gray-400">Brand Name</label>
              <Input
                placeholder="e.g. Sequoia, Nitec, Apple"
                value={pBrand}
                onChange={(e) => setPBrand(e.target.value)}
                className="rounded-xl border-gray-200 dark:border-zinc-800 text-xs"
              />
            </div>
          </div>

          {/* Dynamic Category Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-wider text-gray-500 dark:text-gray-400">Catalog Category *</label>
              <Select value={pCategory} onValueChange={setPCategory}>
                <SelectTrigger className="rounded-xl border-gray-200 dark:border-zinc-800 text-xs h-10 bg-transparent">
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 text-xs">
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat} className="text-xs py-2.5 cursor-pointer">
                      {cat}
                    </SelectItem>
                  ))}
                  <SelectItem value="custom" className="text-xs py-2.5 cursor-pointer font-bold text-blue-600 dark:text-blue-400">
                    + Create New Category...
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {pCategory === 'custom' && (
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-wider text-gray-500 dark:text-gray-400">Custom Category Name *</label>
                <Input
                  placeholder="Enter new category name"
                  value={pCustomCategory}
                  onChange={(e) => setPCustomCategory(e.target.value)}
                  required
                  className="rounded-xl border-gray-200 dark:border-zinc-800 text-xs"
                />
              </div>
            )}
          </div>

          {/* Dynamic Custom Product Variables */}
          <div className="space-y-4 p-5 bg-gray-50 dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800">
            <div className="flex justify-between items-center">
              <div className="space-y-0.5">
                <label className="text-[10px] font-black uppercase tracking-wider text-gray-500 dark:text-gray-400 block">Dynamic Product Properties / Variables *</label>
                <p className="text-[9px] text-gray-400 font-semibold">Define custom product properties (e.g. Size, Storage, RAM, etc.) with values</p>
              </div>
              <button
                type="button"
                onClick={() => setProperties([...properties, { key: '', values: '' }])}
                className="rounded-xl text-[10px] font-bold px-3 py-1 bg-white dark:bg-zinc-900 border border-blue-500/20 dark:border-blue-500/30 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/30 transition duration-150 h-8 cursor-pointer"
              >
                + Add Variable
              </button>
            </div>

            {properties.map((prop, idx) => (
              <div key={idx} className="flex gap-3 items-end bg-white dark:bg-zinc-900 p-4 rounded-xl border border-gray-200 dark:border-zinc-800 shadow-sm relative group">
                <div className="flex-1 space-y-1">
                  <label className="text-[9px] font-black uppercase text-gray-400 block">Variable Name</label>
                  <Input
                    placeholder="e.g. Size, Storage, RAM"
                    value={prop.key}
                    onChange={(e) => {
                      const newProps = [...properties];
                      newProps[idx].key = e.target.value;
                      setProperties(newProps);
                    }}
                    className="rounded-lg text-xs"
                  />
                </div>
                <div className="flex-[2] space-y-1">
                  <label className="text-[9px] font-black uppercase text-gray-400 block">Values / Options (comma separated)</label>
                  <Input
                    placeholder="e.g. S, M, L or 128GB, 256GB"
                    value={prop.values}
                    onChange={(e) => {
                      const newProps = [...properties];
                      newProps[idx].values = e.target.value;
                      setProperties(newProps);
                    }}
                    className="rounded-lg text-xs"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setProperties(properties.filter((_, i) => i !== idx))}
                  className="rounded-lg p-2 text-red-500 border border-red-200 dark:border-red-900/50 bg-white dark:bg-zinc-900 hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-655 dark:hover:text-red-400 transition duration-150 h-10 w-10 flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Images configuration */}
          <div className="space-y-3 p-5 bg-gray-50 dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800">
            <div className="flex justify-between items-center">
              <div className="space-y-0.5">
                <label className="text-[10px] font-black uppercase tracking-wider text-gray-500 dark:text-gray-400 block">Catalog Images *</label>
                <p className="text-[9px] text-gray-400 font-semibold">Paste comma-separated URLs or select files to upload</p>
              </div>
              <div className="relative cursor-pointer bg-white dark:bg-zinc-900 border dark:border-zinc-800 rounded-lg px-2.5 py-1 text-[10px] font-black text-blue-600 hover:text-blue-500 transition duration-150 shadow-sm flex items-center gap-1">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full"
                  disabled={uploading}
                />
                {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                <span>Upload Files</span>
              </div>
            </div>

            <Input
              placeholder="https://image-url-1.jpg, https://image-url-2.jpg"
              value={pImages}
              onChange={(e) => setPImages(e.target.value)}
              required
              className="rounded-xl border-gray-200 dark:border-zinc-800 text-xs bg-white dark:bg-zinc-900"
            />

            {uploading && (
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between text-[9px] font-bold text-gray-500 dark:text-zinc-400">
                  <span>Uploading files to Cloudinary...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-zinc-800 h-1 rounded-full overflow-hidden">
                  <div 
                    className="bg-blue-600 h-1 rounded-full transition-all duration-150"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Multi image preview panel */}
            {currentImagesList.length > 0 && (
              <div className="pt-2">
                <p className="text-[9px] font-bold text-gray-450 uppercase mb-2">Selected Images Preview ({currentImagesList.length})</p>
                <div className="flex flex-wrap gap-3">
                  {currentImagesList.map((url, idx) => (
                    <div key={idx} className="relative w-16 h-16 rounded-xl overflow-hidden border bg-white shadow-sm group">
                      <img src={url} alt={`preview-${idx}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute top-1 right-1 p-0.5 bg-black/60 hover:bg-red-600 text-white rounded-full transition duration-150 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Colors configuration */}
          <div className="space-y-3 p-5 bg-gray-50 dark:bg-zinc-950 rounded-2xl border border-gray-200 dark:border-zinc-800">
            <div className="space-y-0.5">
              <label className="text-[10px] font-black uppercase tracking-wider text-gray-500 dark:text-gray-400 block">Catalog Colors (Comma Sep Hex Codes)</label>
              <p className="text-[9px] text-gray-400 font-semibold">Define color options available for selection</p>
            </div>

            <Input
              placeholder="#3b82f6, #ea580c, #10b981, #000000"
              value={pColors}
              onChange={(e) => setPColors(e.target.value)}
              className="rounded-xl border-gray-200 dark:border-zinc-800 text-xs bg-white dark:bg-zinc-900"
            />

            {/* Colors preview */}
            {colorsList.length > 0 && (
              <div className="flex flex-wrap gap-2.5 pt-1">
                {colorsList.map((hex, index) => {
                  const isHex = /^#([0-9A-F]{3}){1,2}$/i.test(hex);
                  return (
                    <div key={index} className="flex items-center gap-1 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 px-2 py-1 rounded-lg text-[10px] font-bold shadow-sm">
                      <span
                        className="w-3 h-3 rounded-full border border-black/10"
                        style={{ backgroundColor: isHex ? hex : 'transparent' }}
                      />
                      <span className="text-gray-500 uppercase">{hex}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Featured and pin details */}
          <div className="flex items-center space-x-3 py-2 px-1">
            <input
              type="checkbox"
              id="pFeatured"
              checked={pFeatured}
              onChange={(e) => setPFeatured(e.target.checked)}
              className="w-4 h-4 border-gray-300 dark:border-zinc-700 rounded text-blue-600 cursor-pointer bg-white dark:bg-zinc-900"
            />
            <div className="space-y-0.5 cursor-pointer select-none">
              <label htmlFor="pFeatured" className="text-xs font-black text-gray-700 dark:text-zinc-300 cursor-pointer">
                Feature this product on the home grid
              </label>
              <p className="text-[10px] text-gray-400 font-semibold">Check this to showcase this product in premium display grids on the store's landing page.</p>
            </div>
          </div>

          {/* Cash on Delivery support */}
          <div className="flex items-center space-x-3 py-2 px-1 border-t dark:border-zinc-800 pt-4">
            <input
              type="checkbox"
              id="pSupportsCod"
              checked={pSupportsCod}
              onChange={(e) => setPSupportsCod(e.target.checked)}
              className="w-4 h-4 border-gray-300 dark:border-zinc-700 rounded text-blue-600 cursor-pointer bg-white dark:bg-zinc-900"
            />
            <div className="space-y-0.5 cursor-pointer select-none">
              <label htmlFor="pSupportsCod" className="text-xs font-black text-gray-700 dark:text-zinc-300 cursor-pointer">
                Supports Cash on Delivery (COD)
              </label>
              <p className="text-[10px] text-gray-400 font-semibold">Check this to allow customers to buy this product using Cash on Delivery payment option.</p>
            </div>
          </div>

          {/* Bottom operations toolbar */}
          <div className="pt-6 border-t dark:border-zinc-800 flex justify-end space-x-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push('/admin')}
              className="rounded-xl px-5 text-xs font-bold border-gray-200 dark:border-zinc-800 bg-transparent hover:bg-gray-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={pLoading}
              className="rounded-xl px-6 text-xs font-extrabold bg-gray-900 hover:bg-gray-800 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-black shadow flex items-center gap-1.5 cursor-pointer"
            >
              {pLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4" />Save Product</>}
            </Button>
          </div>

        </form>
      </div>

    </div>
  );
}
