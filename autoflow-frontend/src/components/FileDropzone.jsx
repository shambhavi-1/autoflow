import { CheckCircle2, UploadCloud, X } from "lucide-react";
import { useRef, useState } from "react";

export default function FileDropzone({ file, onFileChange }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  function handleDragOver(e) {
    e.preventDefault();
    setDragging(true);
  }

  function handleDragLeave(e) {
    e.preventDefault();
    setDragging(false);
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped && dropped.name.toLowerCase().endsWith(".csv")) {
      onFileChange(dropped);
    }
  }

  function handleChange(e) {
    const picked = e.target.files?.[0] || null;
    if (picked) onFileChange(picked);
  }

  return (
    <button
      type="button"
      className={`dropzone ${file ? "has-file" : ""} ${dragging ? "dragging" : ""}`}
      onClick={() => inputRef.current?.click()}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {file ? (
        <>
          <CheckCircle2 size={22} style={{ color: "var(--teal, #58d6c3)" }} />
          <div>
            <strong>{file.name}</strong>
            <p style={{ fontSize: "0.78rem", opacity: 0.65 }}>
              {(file.size / 1024).toFixed(1)} KB · tap to replace
            </p>
          </div>
          <span
            className="dropzone-remove"
            role="button"
            tabIndex={0}
            onClick={(e) => { e.stopPropagation(); onFileChange(null); }}
            onKeyDown={(e) => e.key === "Enter" && onFileChange(null)}
            aria-label="Remove file"
          >
            <X size={14} />
          </span>
        </>
      ) : (
        <>
          <UploadCloud size={22} />
          <div>
            <strong>{dragging ? "Drop to attach" : "Drop CSV here or click to browse"}</strong>
            <p style={{ fontSize: "0.78rem", opacity: 0.65 }}>
              CSV files only · max 5 MB
            </p>
          </div>
        </>
      )}

      <input
        ref={inputRef}
        type="file"
        hidden
        accept=".csv"
        onChange={handleChange}
      />
    </button>
  );
}
