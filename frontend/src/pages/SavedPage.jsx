import { useEffect, useState } from 'react';
import fileDownload from 'js-file-download';
import { useTranslation } from 'react-i18next';
import api from '../services/api.js';
import ProductCard from '../components/ProductCard.jsx';
import SupplierCard from '../components/SupplierCard.jsx';
import Alert from '../components/Alert.jsx';

const SavedPage = () => {
  const { t } = useTranslation();
  const [items, setItems] = useState([]);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  const loadItems = async () => {
    try {
      const { data } = await api.get('/saved');
      setItems(data.items || []);
    } catch (err) {
      console.error(err);
      setError(t('error'));
    }
  };

  useEffect(() => {
    document.title = `${t('appName')} | ${t('savedList')}`;
    loadItems();
  }, [t]);

  useEffect(() => {
    if (!message && !error) return;
    const timer = setTimeout(() => {
      setMessage(null);
      setError(null);
    }, 4000);
    return () => clearTimeout(timer);
  }, [message, error]);

  const handleRemove = async (savedId) => {
    try {
      await api.delete(`/saved/${savedId}`);
      setItems((prev) => prev.filter((item) => item.id !== savedId));
      setMessage(t('removeSuccess'));
    } catch (err) {
      console.error(err);
      setError(t('error'));
    }
  };

  const handleExport = async () => {
    try {
      const response = await api.get('/saved/export/csv', { responseType: 'blob' });
      fileDownload(response.data, 'saved-items.csv');
    } catch (err) {
      console.error(err);
      setError(t('error'));
    }
  };

  const productItems = items.filter((item) => item.product);
  const supplierItems = items.filter((item) => item.supplier);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800">{t('savedList')}</h1>
          <p className="text-sm text-slate-500">{t('saved')}</p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="rounded-lg border border-primary px-4 py-2 text-sm font-semibold text-primary hover:bg-primary/5"
        >
          {t('exportCsv')}
        </button>
      </div>
      {message && <Alert type="success" message={message} />}
      {error && <Alert type="error" message={error} />}

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-800">{t('products')}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {productItems.map((item) => (
            <ProductCard
              key={item.id}
              product={item.product}
              onRemove={() => handleRemove(item.id)}
              onSave={() => {}}
              isSaved
            />
          ))}
        </div>
        {productItems.length === 0 && <p className="text-sm text-slate-500">{t('savedEmpty')}</p>}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-800">{t('suppliers')}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {supplierItems.map((item) => (
            <SupplierCard
              key={item.id}
              supplier={item.supplier}
              onRemove={() => handleRemove(item.id)}
              onSave={() => {}}
              isSaved
            />
          ))}
        </div>
        {supplierItems.length === 0 && <p className="text-sm text-slate-500">{t('savedEmpty')}</p>}
      </section>
    </div>
  );
};

export default SavedPage;
