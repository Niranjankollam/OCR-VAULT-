import { useState, useEffect } from "react";
import DashboardSummary from "./components/DashboardSummary";
import UploadReceipt from "./components/UploadReceipt";
import ExtractedData from "./components/ExtractedData";
import ReceiptList from "./components/ReceiptList";
import "./styles.css";

function App() {
  const [result, setResult] = useState(null);
  const [receipts, setReceipts] = useState([]);

  // 1. FETCH FROM DATABASE ON LOAD
  useEffect(() => {
    fetch("http://127.0.0.1:5000/receipts")
      .then((res) => res.json())
      .then((data) => setReceipts(data))
      .catch((err) => console.error("Error loading database:", err));
  }, []);

  // 2. UPDATED HANDLE RESULT
  function handleResult(data) {
    setResult(data);
    // Add the new receipt to the top of the list
    setReceipts([data, ...receipts]);
  }

  return (
    <div className="app-container">
      <div className="header">
        <h1>Intelligent Receipt OCR System</h1>
        <p>upload, extract and manage them digitally</p>
      </div>

      <DashboardSummary receipts={receipts} />
      <UploadReceipt onResult={handleResult} />
      <ExtractedData data={result} />
      
      {/* FIX: Changed filteredReceipts to receipts */}
      <ReceiptList receipts={receipts} />
    </div>
  );
}

export default App;