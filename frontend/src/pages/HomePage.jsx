import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';
import ProductCard from '../components/ProductCard.jsx';
import SupplierCard from '../components/SupplierCard.jsx';
import Alert from '../components/Alert.jsx';

const initialFilters = {
  category: '',
  moq: '',
  leadTime: '',
  city: '',
};

const buildFilterParams = (state) =>
  Object.fromEntries(
    Object.entries(state)
      .filter(([, value]) => value !== '' && value !== null && value !== undefined)
      .map(([key, value]) => [key, value]),
  );

const HomePage = () => {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [filters, setFilters] = useState(() => ({ ...initialFilters }));
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [savedIds, setSavedIds] = useState({ products: {}, suppliers: {} });

  useEffect(() => {
    document.title = `${t('appName')} | ${t('home')}`;
  }, [t]);

  useEffect(() => {
    const fetchSuppliers = async () => {
      try {
        const { data } = await api.get('/suppliers');
        setSuppliers(data.suppliers || []);
      } catch (err) {
        console.error(err);
        setError(t('error'));
      }
    };

    fetchSuppliers();
  }, [t]);

  const fetchProducts = async (filterState = filters, sortValue = sort) => {
    setLoading(true);
    setError(null);

    const params = buildFilterParams(filterState);
    if (sortValue) {
      params.sort = sortValue;
    }

    try {
      const { data } = await api.get('/products', { params });
      setProducts(data.products || []);
      if (Array.isArray(data.categories)) {
        setCategoryOptions(data.categories);
      }
    } catch (err) {
      console.error(err);
      setError(t('error'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(initialFilters, 'newest');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const fetchSaved = async () => {
      if (!isAuthenticated) {
        setSavedIds({ products: {}, suppliers: {} });
        return;
      }
      try {
        const { data } = await api.get('/saved');
        const productMap = {};
        const supplierMap = {};
        (data.items || []).forEach((item) => {
          if (item.product) {
            productMap[item.product.id] = item.id;
          }
          if (item.supplier) {
            supplierMap[item.supplier.id] = item.id;
          }
        });
        setSavedIds({ products: productMap, suppliers: supplierMap });
      } catch (err) {
        console.error(err);
      }
    };

    fetchSaved();
  }, [isAuthenticated]);

  useEffect(() => {
    if (!message && !error) return;
    const timer = setTimeout(() => {
      setMessage(null);
      setError(null);
    }, 4000);
    return () => clearTimeout(timer);
  }, [message, error]);

  const handleFilterChange = (event) => {
    const { name, value } = event.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleApplyFilters = (event) => {
    event.preventDefault();
    fetchProducts(filters, sort);
    setMessage(t('filtersApplied'));
  };

  const handleResetFilters = () => {
    setFilters({ ...initialFilters });
    setSort('newest');
    fetchProducts(initialFilters, 'newest');
    setMessage(t('reset'));
  };

  const handleSortChange = (event) => {
    const value = event.target.value;
    setSort(value);
    fetchProducts(filters, value);
  };

  const handleSaveProduct = async (productId) => {
    if (!isAuthenticated) {
      setError(t('signinPrompt'));
      return;
    }
    try {
      const { data } = await api.post('/saved', { productId });
      setSavedIds((prev) => ({
        ...prev,
        products: { ...prev.products, [productId]: data.item.id },
      }));
      setMessage(t('saveSuccess'));
    } catch (err) {
      console.error(err);
      setError(t('error'));
    }
  };

  const handleRemoveProduct = async (productId) => {
    const savedId = savedIds.products[productId];
    if (!savedId) return;
    try {
      await api.delete(`/saved/${savedId}`);
      setSavedIds((prev) => {
        const updated = { ...prev.products };
        delete updated[productId];
        return { ...prev, products: updated };
      });
      setMessage(t('removeSuccess'));
    } catch (err) {
      console.error(err);
      setError(t('error'));
    }
  };

  const handleSaveSupplier = async (supplierId) => {
    if (!isAuthenticated) {
      setError(t('signinPrompt'));
      return;
    }
    try {
      const { data } = await api.post('/saved', { supplierId });
      setSavedIds((prev) => ({
        ...prev,
        suppliers: { ...prev.suppliers, [supplierId]: data.item.id },
      }));
      setMessage(t('saveSuccess'));
    } catch (err) {
      console.error(err);
      setError(t('error'));
    }
  };

  const handleRemoveSupplier = async (supplierId) => {
    const savedId = savedIds.suppliers[supplierId];
    if (!savedId) return;
    try {
      await api.delete(`/saved/${savedId}`);
      setSavedIds((prev) => {
        const updated = { ...prev.suppliers };
        delete updated[supplierId];
        return { ...prev, suppliers: updated };
      });
      setMessage(t('removeSuccess'));
    } catch (err) {
      console.error(err);
      setError(t('error'));
    }
  };

  const featuredCategories = useMemo(() => {
    const set = new Set(products.map((product) => product.category));
    return Array.from(set);
  }, [products]);

  const cityOptions = useMemo(() => {
    const set = new Set(suppliers.map((supplier) => supplier.city).filter(Boolean));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [suppliers]);

  const sortOptions = useMemo(
    () => [
      { value: 'newest', label: t('sortNewest') },
      { value: 'moq_asc', label: t('sortMoqLow') },
      { value: 'moq_desc', label: t('sortMoqHigh') },
      { value: 'leadtime_asc', label: t('sortLeadtimeLow') },
      { value: 'leadtime_desc', label: t('sortLeadtimeHigh') },
    ],
    [t],
  );

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-r from-primary to-accent p-8 text-white shadow-lg">
        <h1 className="text-3xl font-bold md:text-4xl">{t('welcomeHeadline')}</h1>
        <p className="mt-2 max-w-2xl text-base text-white/90 md:text-lg">{t('homeSubtitle')}</p>
        {featuredCategories.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-3">
            {featuredCategories.slice(0, 6).map((category) => (
              <span key={category} className="rounded-full bg-white/20 px-4 py-2 text-sm font-medium">
                {category}
              </span>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <form onSubmit={handleApplyFilters} className="grid gap-4 md:grid-cols-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-600" htmlFor="category">
              {t('category')}
            </label>
            <select
              id="category"
              name="category"
              value={filters.category}
              onChange={handleFilterChange}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
              <option value="">{t('allCategories')}</option>
              {categoryOptions.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-600" htmlFor="moq">
              {t('moq')}
            </label>
            <input
              id="moq"
              name="moq"
              type="number"
              value={filters.moq}
              onChange={handleFilterChange}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
              placeholder="100"
              min="0"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-600" htmlFor="leadTime">
              {t('leadTime')}
            </label>
            <input
              id="leadTime"
              name="leadTime"
              type="number"
              value={filters.leadTime}
              onChange={handleFilterChange}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
              placeholder="20"
              min="0"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-600" htmlFor="city">
              {t('city')}
            </label>
            <select
              id="city"
              name="city"
              value={filters.city}
              onChange={handleFilterChange}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
              <option value="">{t('allCities')}</option>
              {cityOptions.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-slate-400">{t('moroccoOnlyHint')}</p>
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-sm font-medium text-slate-600" htmlFor="sort">
              {t('sort')}
            </label>
            <select
              id="sort"
              name="sort"
              value={sort}
              onChange={handleSortChange}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-4 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleResetFilters}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"
            >
              {t('clear')}
            </button>
            <button
              type="submit"
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary/90"
            >
              {t('applyFilters')}
            </button>
          </div>
        </form>
        <div className="mt-4 space-y-2">
          {message && <Alert type="success" message={message} />}
          {error && <Alert type="error" message={error} />}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-800">{t('products')}</h2>
          {loading && <span className="text-sm text-slate-500">{t('loading')}</span>}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSave={handleSaveProduct}
              onRemove={handleRemoveProduct}
              isSaved={Boolean(savedIds.products[product.id])}
            />
          ))}
        </div>
        {!loading && products.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
            {t('savedEmpty')}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-800">{t('suppliers')}</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {suppliers.map((supplier) => (
            <SupplierCard
              key={supplier.id}
              supplier={supplier}
              onSave={handleSaveSupplier}
              onRemove={handleRemoveSupplier}
              isSaved={Boolean(savedIds.suppliers[supplier.id])}
            />
          ))}
        </div>
        {suppliers.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
            {t('savedEmpty')}
          </div>
        )}
      </section>
    </div>
  );
};

export default HomePage;
