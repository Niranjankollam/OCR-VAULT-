import { useState } from "react";

function UploadReceipt({ onResult }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);

  function handleFileChange(e) {
    const selected = e.target.files[0];
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  }

  async function handleUpload() {
    if (!file) {
      alert("Please select a receipt image");
      return;
    }
    
    const formData = new FormData();
    formData.append("image", file);

    const response = await fetch("http://localhost:5000/upload",{
    method: "POST",
    body: formData,
    });
    const data = await response.json();
    onResult(data);
  }
  return (

  <div className="card upload-area fade-in">
    <h2>Add Receipt Image</h2>

    <input type="file" onChange={handleFileChange} />

    {preview && (
      <img
        src={preview}
        alt="preview"
        width="200"
        className="upload-preview"
      />
    )}

    <br /><br />

    <button className="upload-btn" onClick={handleUpload}>
      ➕ Upload & Extract
    </button>
  </div>
);

}

export default UploadReceipt;

