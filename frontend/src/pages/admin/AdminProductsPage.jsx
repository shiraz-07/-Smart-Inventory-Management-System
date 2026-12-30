import { useCallback, useEffect, useState } from 'react';
import { Plus, Search, Pencil, Trash2, UploadCloud } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { PageLoader, Spinner } from '../../components/common/Spinner';
import { FALLBACK_IMAGE, formatCurrency, getStockBadge } from '../../utils/format';

const EMPTY_FORM = {
  name: '',
  sku: '',
  description: '',
  category: '',
  price: '',
  quantity: '',
  lowStockThreshold: '10',
  imageUrl: '',
  isActive: true,
};

export function AdminProductsPage() {
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [stockFilter, setStockFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '100' });
      if (search.trim()) params.set('search', search.trim());
      if (catFilter) params.set('category', catFilter);
      if (stockFilter) params.set('stockStatus', stockFilter);

      const [pRes, cRes] = await Promise.all([
        api.get(`/products?${params.toString()}`),
        api.get('/categories'),
      ]);
      setProducts(pRes.data.data || []);
      setCategories(cRes.data.data || []);
    } catch (err) {
      toast.error(err.userMessage || 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  }, [search, catFilter, stockFilter, toast]);

  useEffect(() => {
    const t = setTimeout(loadData, 200);
    return () => clearTimeout(t);
  }, [loadData]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, category: categories[0]?._id || '' });
    setImageFile(null);
    setImagePreview('');
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      name: p.name || '',
      sku: p.sku || '',
      description: p.description || '',
      category: p.category?._id || p.category || '',
      price: String(p.price ?? ''),
      quantity: String(p.quantity ?? ''),
      lowStockThreshold: String(p.lowStockThreshold ?? 10),
      imageUrl: p.image?.url || '',
      isActive: Boolean(p.isActive),
    });
    setImageFile(null);
    setImagePreview(p.image?.url || '');
    setModalOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      if (form.sku.trim()) fd.append('sku', form.sku.trim());
      fd.append('description', form.description);
      fd.append('category', form.category);
      fd.append('price', form.price);
      fd.append('quantity', form.quantity);
      fd.append('lowStockThreshold', form.lowStockThreshold);
      fd.append('isActive', String(form.isActive));
      if (imageFile) {
        fd.append('image', imageFile);
      } else {
        fd.append('imageUrl', form.imageUrl);
      }

      if (editing) {
        await api.put(`/products/${editing._id}`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Product updated successfully.');
      } else {
        await api.post('/products', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Product created successfully.');
      }

      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.userMessage || 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${deleteTarget._id}`);
      toast.success('Product deleted from inventory.');
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      toast.error(err.userMessage || 'Failed to delete product.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Product Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Add, update, search, and monitor stock levels across your catalog.
          </p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      {/* Filter Bar */}
      <div className="card flex flex-wrap items-center gap-3 p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, SKU, or description..."
            className="input-field py-2 pl-10"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="input-field w-auto min-w-[170px] py-2"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value)}
          className="input-field w-auto min-w-[150px] py-2"
        >
          <option value="">All Stock Status</option>
          <option value="in_stock">In Stock</option>
          <option value="low_stock">Low Stock</option>
          <option value="out_of_stock">Out of Stock</option>
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <PageLoader label="Loading inventory..." />
        ) : products.length === 0 ? (
          <div className="px-6 py-14 text-center text-sm text-slate-500">
            No products found matching your criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Price</th>
                  <th className="px-5 py-3">Stock</th>
                  <th className="px-5 py-3">Visibility</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((p) => {
                  const stock = getStockBadge(p);
                  return (
                    <tr key={p._id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.image?.url || FALLBACK_IMAGE}
                            alt={p.name}
                            onError={(e) => {
                              e.currentTarget.src = FALLBACK_IMAGE;
                            }}
                            className="h-11 w-11 shrink-0 rounded-lg border border-slate-200 bg-slate-100 object-cover"
                          />
                          <div className="min-w-0">
                            <p className="max-w-[240px] truncate font-semibold text-slate-900">
                              {p.name}
                            </p>
                            <p className="font-mono text-[11px] text-slate-400">{p.sku}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">{p.category?.name || '—'}</td>
                      <td className="px-5 py-3.5 tabular-nums font-bold text-slate-900">
                        {formatCurrency(p.price)}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge tone={stock.tone}>{stock.label}</Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge tone={p.isActive ? 'emerald' : 'slate'}>
                          {p.isActive ? 'Active' : 'Hidden'}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => openEdit(p)}
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-brand-50 hover:text-brand-600"
                            title="Edit product"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(p)}
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                            title="Delete product"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Product' : 'Add New Product'}
        subtitle="Upload an image file or provide an image URL."
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label-text">Product Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field"
                placeholder="e.g., Wireless Studio Headphones"
              />
            </div>

            <div>
              <label className="label-text">Category *</label>
              <select
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="input-field"
              >
                <option value="">Select category...</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-text">SKU (Optional — auto-generated)</label>
              <input
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value.toUpperCase() })}
                className="input-field font-mono"
                placeholder="AUD-1001"
              />
            </div>

            <div>
              <label className="label-text">Price (USD) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="input-field tabular-nums"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label-text">Quantity *</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  className="input-field tabular-nums"
                />
              </div>
              <div>
                <label className="label-text">Low Alert At</label>
                <input
                  type="number"
                  min="0"
                  value={form.lowStockThreshold}
                  onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })}
                  className="input-field tabular-nums"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="label-text">Description *</label>
              <textarea
                rows={3}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="input-field"
                placeholder="Highlight specifications, features, and warranty..."
              />
            </div>

            {/* Image Upload */}
            <div className="sm:col-span-2">
              <label className="label-text">Product Image</label>
              <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-12">
                <div className="sm:col-span-4">
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center transition hover:border-brand-400 hover:bg-brand-50/40">
                    <UploadCloud className="mb-1.5 h-6 w-6 text-slate-400" />
                    <span className="text-xs font-semibold text-slate-600">
                      {imageFile ? imageFile.name : 'Upload Image File'}
                    </span>
                    <span className="mt-0.5 text-[10px] text-slate-400">PNG, JPG, WEBP up to 5MB</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="space-y-2 sm:col-span-6">
                  <input
                    type="url"
                    value={form.imageUrl}
                    onChange={(e) => {
                      setForm({ ...form, imageUrl: e.target.value });
                      if (!imageFile) setImagePreview(e.target.value);
                    }}
                    className="input-field text-xs"
                    placeholder="Or paste an image URL (https://...)"
                  />
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                      className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                    />
                    Visible in customer catalog
                  </label>
                </div>

                <div className="sm:col-span-2">
                  <img
                    src={imagePreview || FALLBACK_IMAGE}
                    alt="Preview"
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMAGE;
                    }}
                    className="h-20 w-full rounded-lg border border-slate-200 bg-slate-100 object-cover"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving && <Spinner size="sm" className="text-white" />}
              {editing ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Product"
        message={`Are you sure you want to permanently remove "${deleteTarget?.name}" from your inventory?`}
        confirmLabel="Delete Product"
      />
    </div>
  );
}
