import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api";

export default function SubmitExpense() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    amount: "",
    currency: "USD",
    category: "",
    description: "",
    date: new Date().toISOString().split('T')[0]
  });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const categories = [
    "Travel", "Meals", "Office Supplies", "Transportation", 
    "Accommodation", "Entertainment", "Training", "Other"
  ];

  const currencies = ["USD", "EUR", "GBP", "INR", "CAD", "AUD"];

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      newErrors.amount = "Please enter a valid amount";
    }
    if (!formData.category) {
      newErrors.category = "Please select a category";
    }
    if (!formData.description.trim()) {
      newErrors.description = "Please enter a description";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    setErrors({});
    
    try {
      const fd = new FormData();
      fd.append("amount", formData.amount);
      fd.append("currency", formData.currency);
      fd.append("category", formData.category);
      fd.append("description", formData.description);
      fd.append("date", formData.date);
      if (file) fd.append("receipt", file);
      
      const response = await api.post("/expenses/", fd, { 
        headers: { "Content-Type": "multipart/form-data" } 
      });
      
      alert("Expense submitted successfully!");
      navigate("/dashboard");
    } catch (error) {
      console.error("Error submitting expense:", error);
      setErrors({ general: "Failed to submit expense. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      {/* Navigation Header */}
      <div style={styles.navHeader}>
        <Link to="/dashboard" style={styles.backButton}>
          ← Back to Dashboard
        </Link>
        <div style={styles.navActions}>
          <Link to="/approvals" style={styles.approvalsButton}>
            ✅ Review Approvals
          </Link>
        </div>
      </div>

      <div style={styles.card}>
        <h1 style={styles.title}>Submit New Expense</h1>
        <p style={styles.subtitle}>Fill out the form below to submit your expense for approval</p>
        
        {errors.general && (
          <div style={styles.errorAlert}>
            {errors.general}
          </div>
        )}
        
        <form onSubmit={submit} style={styles.form}>
          <div style={styles.formRow}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Amount *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={formData.amount}
                onChange={e => handleInputChange("amount", e.target.value)}
                style={{...styles.input, ...(errors.amount ? styles.inputError : {})}}
              />
              {errors.amount && <span style={styles.errorText}>{errors.amount}</span>}
            </div>
            
            <div style={styles.formGroup}>
              <label style={styles.label}>Currency</label>
              <select
                value={formData.currency}
                onChange={e => handleInputChange("currency", e.target.value)}
                style={styles.input}
              >
                {currencies.map(currency => (
                  <option key={currency} value={currency}>{currency}</option>
                ))}
              </select>
            </div>
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Category *</label>
            <select
              value={formData.category}
              onChange={e => handleInputChange("category", e.target.value)}
              style={{...styles.input, ...(errors.category ? styles.inputError : {})}}
            >
              <option value="">Select a category</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
            {errors.category && <span style={styles.errorText}>{errors.category}</span>}
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Description *</label>
            <textarea
              placeholder="Describe your expense..."
              value={formData.description}
              onChange={e => handleInputChange("description", e.target.value)}
              rows={4}
              style={{...styles.textarea, ...(errors.description ? styles.inputError : {})}}
            />
            {errors.description && <span style={styles.errorText}>{errors.description}</span>}
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Date</label>
            <input
              type="date"
              value={formData.date}
              onChange={e => handleInputChange("date", e.target.value)}
              style={styles.input}
            />
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Receipt (Optional)</label>
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={e => setFile(e.target.files[0])}
              style={styles.fileInput}
            />
            <p style={styles.fileHelp}>Upload receipt image or PDF (max 10MB)</p>
          </div>
          
          <div style={styles.formActions}>
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              style={styles.cancelButton}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              style={{...styles.submitButton, ...(loading ? styles.submitButtonDisabled : {})}}
            >
              {loading ? "Submitting..." : "Submit Expense"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#f8fafc",
    padding: "20px"
  },
  navHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "24px",
    backgroundColor: "white",
    padding: "16px 20px",
    borderRadius: "12px",
    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)"
  },
  backButton: {
    color: "#3b82f6",
    textDecoration: "none",
    fontSize: "16px",
    fontWeight: "500",
    display: "flex",
    alignItems: "center",
    gap: "8px"
  },
  navActions: {
    display: "flex",
    gap: "12px"
  },
  approvalsButton: {
    backgroundColor: "#10b981",
    color: "white",
    textDecoration: "none",
    borderRadius: "8px",
    padding: "8px 16px",
    fontSize: "14px",
    fontWeight: "500",
    transition: "background-color 0.2s"
  },
  card: {
    maxWidth: "600px",
    margin: "0 auto",
    backgroundColor: "white",
    borderRadius: "12px",
    padding: "32px",
    boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)"
  },
  title: {
    fontSize: "28px",
    fontWeight: "bold",
    color: "#1f2937",
    marginBottom: "8px",
    textAlign: "center"
  },
  subtitle: {
    fontSize: "16px",
    color: "#6b7280",
    marginBottom: "32px",
    textAlign: "center"
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "20px"
  },
  formRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "16px"
  },
  formGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "6px"
  },
  label: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#374151"
  },
  input: {
    padding: "12px 16px",
    borderWidth: "2px",
    borderStyle: "solid",
    borderColor: "#e5e7eb",
    borderRadius: "8px",
    fontSize: "16px",
    transition: "border-color 0.2s",
    outline: "none"
  },
  textarea: {
    padding: "12px 16px",
    borderWidth: "2px",
    borderStyle: "solid",
    borderColor: "#e5e7eb",
    borderRadius: "8px",
    fontSize: "16px",
    transition: "border-color 0.2s",
    outline: "none",
    resize: "vertical",
    fontFamily: "inherit"
  },
  fileInput: {
    padding: "8px",
    borderWidth: "2px",
    borderStyle: "solid",
    borderColor: "#e5e7eb",
    borderRadius: "8px",
    fontSize: "16px"
  },
  inputError: {
    borderColor: "#ef4444"
  },
  errorText: {
    fontSize: "14px",
    color: "#ef4444",
    marginTop: "4px"
  },
  errorAlert: {
    backgroundColor: "#fef2f2",
    border: "1px solid #fecaca",
    color: "#dc2626",
    padding: "12px 16px",
    borderRadius: "8px",
    fontSize: "14px",
    marginBottom: "20px"
  },
  fileHelp: {
    fontSize: "12px",
    color: "#6b7280",
    marginTop: "4px"
  },
  formActions: {
    display: "flex",
    gap: "16px",
    justifyContent: "flex-end",
    marginTop: "24px"
  },
  cancelButton: {
    backgroundColor: "#6b7280",
    color: "white",
    border: "none",
    borderRadius: "8px",
    padding: "12px 24px",
    fontSize: "16px",
    cursor: "pointer"
  },
  submitButton: {
    backgroundColor: "#3b82f6",
    color: "white",
    border: "none",
    borderRadius: "8px",
    padding: "12px 24px",
    fontSize: "16px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "background-color 0.2s"
  },
  submitButtonDisabled: {
    backgroundColor: "#9ca3af",
    cursor: "not-allowed"
  }
};
