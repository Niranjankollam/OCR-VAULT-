import { useState } from "react";

function ReceiptList({ receipts, setReceipts }) {
  const [search, setSearch] = useState("");
  
  // Modal state for viewing OCR text
  const [selectedText, setSelectedText] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // 1. Function to open the modal with OCR text
  const showDetails = (text) => {
    setSelectedText(text || "No raw text available.");
    setIsModalOpen(true);
  };

  // 2. Function to copy text to clipboard
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(selectedText);
      alert("Text copied to clipboard!");
    } catch (err) {
      alert("Failed to copy text.");
    }
  };

  // 3. Delete Logic
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this receipt?")) {
      try {
        const response = await fetch(`http://localhost:5000/receipts/${id}`, {
          method: "DELETE",
        });

        if (response.ok) {
          // Update the UI state
          setReceipts(receipts.filter((r) => r.id !== id));
        } else {
          alert("Failed to delete the receipt.");
        }
      } catch (err) {
        console.error("Delete error:", err);
      }
    }
  };

  // 4. Simplified Search Logic (Filter removed)
  const filteredReceipts = receipts.filter((r) => {
    const searchTerm = search.toLowerCase();
    return (
      r.merchant?.toLowerCase().includes(searchTerm) ||
      r.date?.includes(searchTerm) ||
      (r.raw_text && r.raw_text.toLowerCase().includes(searchTerm))
    );
  });

  if (receipts.length === 0) {
    return (
      <div className="card receipt-card">
        <h2>Stored Receipts</h2>
        <p style={{ textAlign: "center", padding: "20px" }}>No receipts stored in the database.</p>
      </div>
    );
  }

  return (
    <div className="card receipt-card fade-in">
      <h2>Stored Receipts</h2>

      {/* Simplified Search Control */}
      <div className="search-filter-section">
        <div className="search-filter">
          <input
            type="text"
            style={{ width: "100%" }} // Full width since filter is gone
            placeholder="Search merchant, date, or items..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Results Table - Status Column Removed */}
      <table>
        <thead>
          <tr>
            <th>Merchant</th>
            <th>Date</th>
            <th>Amount</th>
            <th style={{ textAlign: "right" }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredReceipts.length === 0 ? (
            <tr>
              <td colSpan="4" style={{ textAlign: "center" }}>No matching receipts found.</td>
            </tr>
          ) : (
            filteredReceipts.map((r) => (
              <tr key={r.id}>
                <td>{r.merchant}</td>
                <td>{r.date}</td>
                <td>₹{r.amount}</td>
                <td>
                  <div className="action-buttons" style={{ justifyContent: "flex-end" }}>
                    <button className="view-btn" onClick={() => showDetails(r.raw_text)}>
                      👁 View
                    </button>
                    <button className="delete-btn" onClick={() => handleDelete(r.id)}>
                      🗑 Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Modal UI */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Extracted OCR Text</h3>
              <button className="close-x" onClick={() => setIsModalOpen(false)}>×</button>
            </div>
            <textarea 
              className="ocr-textarea"
              readOnly 
              value={selectedText}
            />
            <div className="modal-footer">
              <button className="copy-btn" onClick={handleCopy}>📋 Copy Text</button>
              <button className="close-btn" onClick={() => setIsModalOpen(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ReceiptList;