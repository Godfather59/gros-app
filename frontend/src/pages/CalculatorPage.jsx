import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Alert from '../components/Alert.jsx';
import api from '../services/api.js';

const defaultForm = {
  productId: '',
  productCost: '',
  shipping: '',
  insurancePercent: '',
  dutyPercent: '',
  vatPercent: '',
};

const CalculatorPage = () => {
  const { t } = useTranslation();
  const [form, setForm] = useState(defaultForm);
  const [products, setProducts] = useState([]);
  const [results, setResults] = useState(null);
  const [history, setHistory] = useState([]);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [productResponse, calculationsResponse] = await Promise.all([
          api.get('/products'),
          api.get('/calculations'),
        ]);
        setProducts(productResponse.data.products || []);
        setHistory(calculationsResponse.data.calculations || []);
      } catch (err) {
        console.error(err);
        setError(t('error'));
      }
    };

    loadData();
  }, [t]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const payload = {
        productId: form.productId || undefined,
        productCost: Number(form.productCost) || 0,
        shipping: Number(form.shipping) || 0,
        insurancePercent: Number(form.insurancePercent) || 0,
        dutyPercent: Number(form.dutyPercent) || 0,
        vatPercent: Number(form.vatPercent) || 0,
      };
      const { data } = await api.post('/calculations', payload);
      setResults(data.calculation);
      setHistory((prev) => [data.calculation, ...prev]);
      setMessage(t('calculatorSaved'));
    } catch (err) {
      console.error(err);
      setError(t('error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-800">{t('calculator')}</h1>
        <p className="mt-2 text-sm text-slate-500">{t('calculatorDescription')}</p>
        <form onSubmit={handleSubmit} className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-1 block text-sm font-medium text-slate-600" htmlFor="productId">
              {t('products')}
            </label>
            <select
              id="productId"
              name="productId"
              value={form.productId}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
              <option value="">--</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-600" htmlFor="productCost">
              {t('productCost')}
            </label>
            <input
              id="productCost"
              name="productCost"
              type="number"
              min="0"
              step="0.01"
              value={form.productCost}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-600" htmlFor="shipping">
              {t('shippingCost')}
            </label>
            <input
              id="shipping"
              name="shipping"
              type="number"
              min="0"
              step="0.01"
              value={form.shipping}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-600" htmlFor="insurancePercent">
              {t('insurancePercent')}
            </label>
            <input
              id="insurancePercent"
              name="insurancePercent"
              type="number"
              min="0"
              step="0.01"
              value={form.insurancePercent}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-600" htmlFor="dutyPercent">
              {t('dutyPercent')}
            </label>
            <input
              id="dutyPercent"
              name="dutyPercent"
              type="number"
              min="0"
              step="0.01"
              value={form.dutyPercent}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-600" htmlFor="vatPercent">
              {t('vatPercent')}
            </label>
            <input
              id="vatPercent"
              name="vatPercent"
              type="number"
              min="0"
              step="0.01"
              value={form.vatPercent}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          {message && (
            <div className="md:col-span-2">
              <Alert type="success" message={message} />
            </div>
          )}
          {error && (
            <div className="md:col-span-2">
              <Alert type="error" message={error} />
            </div>
          )}
          <div className="md:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-primary/60"
            >
              {loading ? t('loading') : t('calculate')}
            </button>
          </div>
        </form>
        {results && (
          <div className="mt-6 grid gap-3 rounded-xl bg-slate-50 p-4 md:grid-cols-2">
            <div>
              <p className="text-sm text-slate-500">{t('cif')}</p>
              <p className="text-xl font-semibold text-slate-800">${results.cif.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">{t('duty')}</p>
              <p className="text-xl font-semibold text-slate-800">${results.duty.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">{t('vat')}</p>
              <p className="text-xl font-semibold text-slate-800">${results.vat.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">{t('total')}</p>
              <p className="text-xl font-semibold text-slate-800">${results.total.toFixed(2)}</p>
            </div>
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-800">{t('calculationResults')}</h2>
          <p className="text-sm text-slate-500">{t('saved')}</p>
          <div className="mt-4 space-y-3">
            {history.map((item) => (
              <div key={item.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="grid grid-cols-2 gap-2 text-sm text-slate-600">
                  <span>{t('cif')}: ${item.cif.toFixed(2)}</span>
                  <span>{t('duty')}: ${item.duty.toFixed(2)}</span>
                  <span>{t('vat')}: ${item.vat.toFixed(2)}</span>
                  <span>{t('total')}: ${item.total.toFixed(2)}</span>
                </div>
                {item.product && (
                  <p className="mt-2 text-sm text-slate-500">
                    {t('products')}: {item.product.name}
                  </p>
                )}
              </div>
            ))}
            {history.length === 0 && <p className="text-sm text-slate-500">{t('savedEmpty')}</p>}
          </div>
        </div>
      </section>
    </div>
  );
};

export default CalculatorPage;
