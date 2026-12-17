import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  RotateCcw,
  X,
  PackageOpen,
  Bell
} from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import NotifyMeModal from '../components/NotifyMeModal';
import { useSettings } from '../context/SettingsContext';

export default function ProductListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { settings } = useSettings();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isNotifyModalOpen, setIsNotifyModalOpen] = useState(false);
  const [notifyProduct, setNotifyProduct] = useState(null);

  // Filters state from URL (supports both category_id and legacy category param)
  const search = searchParams.get('search') || '';
  const categoryId = searchParams.get('category_id') || searchParams.get('category') || '';
  const sort = searchParams.get('sort') || 'latest';

  // Load categories
  useEffect(() => {
    async function fetchCategories() {
      try {
        const res = await api.get('/categories');
        if (res.data?.categories) {
          setCategories(res.data.categories);
        }
      } catch (err) {
        console.error('Error fetching categories:', err);
      }
    }
    fetchCategories();
  }, []);

  // Fetch products: when searching, allow out-of-stock items so user can see & click "Notify Me"
  useEffect(() => {
    const controller = new AbortController();
    async function fetchProducts() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search) {
          params.set('search', search);
        } else {
          // In standard category/storefront browse, show in-stock items
          params.set('in_stock', 'true');
        }
        if (categoryId) params.set('category_id', categoryId);
        if (sort) params.set('sort', sort);
        params.set('limit', '50');

        const res = await api.get(`/products?${params.toString()}`, { signal: controller.signal });
        if (res.data?.products) {
          setProducts(res.data.products);
        }
      } catch (err) {
        if (err?.name !== 'CanceledError' && err?.code !== 'ERR_CANCELED') {
          console.error('Error fetching products:', err);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchProducts();
    return () => controller.abort();
  }, [searchParams]);

  const updateParam = (key, value) => {
    const nextParams = new URLSearchParams(searchParams);
    if (key === 'category_id') {
      nextParams.delete('category'); // clean up legacy param if present
    }
    if (value === null || value === '' || value === false) {
      nextParams.delete(key);
    } else {
      nextParams.set(key, value);
    }
    setSearchParams(nextParams);
  };

  const resetAllFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  const hasActiveFilters = !!(search || categoryId || sort !== 'latest');

  const selectedCategoryName = categories.find((c) => String(c.id) === String(categoryId))?.category_name;

  return (
    <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-10 space-y-5 sm:space-y-6">
      {/* Clean Page Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/80">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Our Products
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Browse our complete catalog of quality groceries, provisions, cleaning supplies, and food essentials.
          </p>
        </div>
        <div className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200/80 px-3.5 py-1.5 rounded-full shrink-0 self-start sm:self-auto shadow-2xs">
          {products.length} {products.length === 1 ? 'Product' : 'Products'} Available
        </div>
      </div>

      {/* Category Quick Pills (Mobile & Desktop) */}
      <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 scrollbar-none -mx-3.5 px-3.5 sm:mx-0 sm:px-0">
        <button
          type="button"
          onClick={() => updateParam('category_id', '')}
          className={`px-3 sm:px-4 py-1.5 rounded-full text-xs font-bold transition-all shrink-0 cursor-pointer shadow-2xs ${
            !categoryId
              ? 'bg-emerald-800 text-white shadow-xs scale-102'
              : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
          }`}
        >
          All Products
        </button>
        {categories.map((c) => {
          const isSelected = String(c.id) === String(categoryId);
          return (
            <button
              type="button"
              key={c.id}
              onClick={() => updateParam('category_id', String(c.id))}
              className={`px-3 sm:px-4 py-1.5 rounded-full text-xs font-bold transition-all shrink-0 cursor-pointer shadow-2xs ${
                isSelected
                  ? 'bg-emerald-800 text-white shadow-xs scale-102'
                  : 'bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200'
              }`}
            >
              <span>{c.category_name}</span>
              {c.tamil_name && (
                <span className={`text-[10px] ml-1 ${isSelected ? 'text-emerald-200' : 'text-slate-400'}`}>
                  ({c.tamil_name})
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 border border-gray-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          {/* 1. Category Dropdown */}
          <div className="flex items-center gap-2">
            <label htmlFor="category-select" className="text-xs font-bold text-gray-700 whitespace-nowrap">
              Category:
            </label>
            <select
              id="category-select"
              value={categoryId}
              onChange={(e) => updateParam('category_id', e.target.value)}
              className="bg-gray-50 hover:bg-gray-100 focus:bg-white border border-gray-200 rounded-2xl px-3.5 py-2 text-xs font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-xs cursor-pointer min-w-[190px] sm:min-w-[240px] transition-all"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={String(c.id)}>
                  {c.category_name}
                </option>
              ))}
            </select>
          </div>

          {/* 2. Sort Dropdown */}
          <div className="flex items-center gap-2">
            <label htmlFor="sort-select" className="text-xs font-bold text-gray-700 whitespace-nowrap">
              Sort:
            </label>
            <div className="relative">
              <select
                id="sort-select"
                value={sort}
                onChange={(e) => updateParam('sort', e.target.value)}
                className="bg-gray-50 hover:bg-gray-100 focus:bg-white border border-gray-200 rounded-2xl px-3.5 py-2 text-xs font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-xs cursor-pointer min-w-[160px] sm:min-w-[180px] transition-all"
              >
                <option value="latest">Latest Arrivals</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="name_asc">Name: A to Z</option>
                <option value="featured">Best In Stock</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results Counter & Search Indicator */}
        <div className="flex flex-wrap items-center gap-2">
          {search && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 border border-emerald-200 rounded-full text-xs text-emerald-800 font-medium">
              <span>Search: <strong>"{search}"</strong></span>
              <button
                onClick={() => updateParam('search', '')}
                className="p-0.5 hover:bg-emerald-200 rounded-full text-emerald-600 cursor-pointer"
                title="Clear navbar search"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          {selectedCategoryName && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-teal-50 border border-teal-200 rounded-full text-xs text-teal-800 font-medium">
              <span>Category: <strong>{selectedCategoryName}</strong></span>
              <button
                onClick={() => updateParam('category_id', '')}
                className="p-0.5 hover:bg-teal-200 rounded-full text-teal-600 cursor-pointer"
                title="Clear category filter"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          {hasActiveFilters && (
            <button
              onClick={resetAllFilters}
              className="inline-flex items-center gap-1 text-xs text-rose-600 hover:text-rose-700 font-semibold px-2.5 py-1 rounded-xl hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Products Grid (Spacious 4-Column Layout) */}
      <div>
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="bg-white rounded-3xl p-3 sm:p-4 border border-gray-100 animate-pulse space-y-3">
                <div className="aspect-square bg-gray-200 rounded-2xl" />
                <div className="h-4 bg-gray-200 rounded-md w-3/4" />
                <div className="h-3 bg-gray-200 rounded-md w-1/2" />
                <div className="h-9 bg-gray-200 rounded-xl" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 sm:p-14 text-center border border-gray-100 shadow-sm space-y-4">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto text-gray-400">
              <PackageOpen className="w-8 h-8" />
            </div>
            <h3 className="text-base font-bold text-gray-900">No matching products found</h3>
            <p className="text-xs text-gray-500 max-w-sm mx-auto">
              We couldn't find any products matching the selected category or filters. Try choosing a different category or clearing filters.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              {search && (
                <button
                  onClick={() => {
                    setNotifyProduct({ product_name: search });
                    setIsNotifyModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold rounded-xl transition-all shadow-md cursor-pointer border border-amber-400"
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span>Notify Me When "{search}" Arrives</span>
                </button>
              )}
              {hasActiveFilters && (
                <button
                  onClick={resetAllFilters}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-md cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear All Filters</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>

      {/* Out of Stock Notify Me Modal */}
      <NotifyMeModal
        isOpen={isNotifyModalOpen}
        onClose={() => setIsNotifyModalOpen(false)}
        product={notifyProduct}
      />
    </div>
  );
}
