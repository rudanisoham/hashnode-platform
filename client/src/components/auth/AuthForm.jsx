export default function AuthForm({ title, subtitle, children, submitLabel, loading, onSubmit }) {
  return (
    <section className="auth-card">
      <div className="auth-heading">
        <span className="brand-mark large">H</span>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <form onSubmit={onSubmit}>
        {children}
        <button className="primary-button full" disabled={loading}>
          {loading ? 'Please wait...' : submitLabel}
        </button>
      </form>
    </section>
  );
}
