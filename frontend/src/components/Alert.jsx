const Alert = ({ type = 'info', message }) => {
  if (!message) return null;

  const baseClasses = 'rounded-md px-4 py-3 text-sm font-medium';
  const styles = {
    success: 'bg-emerald-100 text-emerald-700 border border-emerald-200',
    error: 'bg-rose-100 text-rose-700 border border-rose-200',
    info: 'bg-blue-100 text-blue-700 border border-blue-200',
  };

  return <div className={`${baseClasses} ${styles[type]}`}>{message}</div>;
};

export default Alert;
