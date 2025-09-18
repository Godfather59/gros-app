import { useTranslation } from 'react-i18next';

const SupplierCard = ({ supplier, onSave, onRemove, isSaved, disableActions }) => {
  const { t } = useTranslation();

  return (
    <div className="flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="space-y-3">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-800">{supplier.name}</h3>
            <p className="text-sm text-slate-500">{supplier.city}</p>
          </div>
          {supplier.verified ? (
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
              {t('verified')}
            </span>
          ) : (
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
              {t('notVerified')}
            </span>
          )}
        </div>
        <div className="space-y-2 text-sm text-slate-600">
          <p>
            {t('products')}: <span className="font-medium text-slate-800">{supplier.products?.length ?? 0}</span>
          </p>
          <p>
            {t('whatsapp')}: <span className="font-medium text-slate-800">{supplier.phone}</span>
          </p>
        </div>
      </div>
      {!disableActions && (
        <div className="mt-4 flex items-center justify-between">
          <a
            href={`https://wa.me/${supplier.phone?.replace(/[^\d]/g, '') || ''}`}
            target="_blank"
            rel="noreferrer"
            className="rounded-md bg-emerald-500 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-emerald-600"
          >
            {t('contactWhatsapp')}
          </a>
          {isSaved ? (
            <button
              type="button"
              onClick={() => onRemove(supplier.id)}
              className="rounded-md border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"
            >
              {t('remove')}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSave(supplier.id)}
              className="rounded-md border border-primary bg-white px-4 py-2 text-sm font-semibold text-primary hover:bg-primary/5"
            >
              {t('save')}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default SupplierCard;
