function ExtractedData({ data }) {
  if (!data) return null;

  // Function to copy the OCR text to clipboard
  const handleCopy = () => {
    navigator.clipboard.writeText(data.raw_text);
    alert("OCR text copied!");
  };

  return (
    <div className="card extracted-card fade-in">
      <h2>Extracted Information</h2>

      {/* Grid updated to 3 items only */}
      <div className="data-grid">
        <div className="data-item"><b>Merchant:</b> {data.merchant}</div>
        <div className="data-item"><b>Date:</b> {data.date}</div>
        <div className="data-item"><b>Amount:</b> ₹{data.amount}</div>
        {/* WARRANTY EXPIRY REMOVED FROM HERE */}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px' }}>
        <h3>Raw OCR Text</h3>
        <button 
          onClick={handleCopy}
          style={{ padding: '5px 10px', cursor: 'pointer', borderRadius: '5px', border: '1px solid #ddd' }}
        >
          📋 Copy Text
        </button>
      </div>
      
      <textarea 
        className="ocr-textarea-small" 
        rows="8" 
        value={data.raw_text} 
        readOnly 
        style={{ width: '100%', fontFamily: 'monospace', padding: '10px', backgroundColor: '#f9f9f9' }}
      />
    </div>
  );
}

export default ExtractedData;