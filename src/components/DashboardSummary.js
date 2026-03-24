function DashboardSummary({ receipts }) {
  const total = receipts.length;
  const active = receipts.filter(
    (r) => new Date(r.warranty_expiry) > new Date()
  ).length;
  const expired = total - active;

  return (
    <div className="summary-container fade-in">
      <div className="summary-card total">
        <h3>Total Receipts</h3>
        <p>{total}</p>
      </div>

      <div className="summary-card active">
        <h3>Active Warranties</h3>
        <p>{active}</p>
      </div>

      <div className="summary-card expired">
        <h3>Expired Warranties</h3>
        <p>{expired}</p>
      </div>
    </div>
  );
}

export default DashboardSummary;
