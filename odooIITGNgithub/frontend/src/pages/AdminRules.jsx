import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../AuthContext";
import api from "../api";

export default function AdminRules() {
  const { user } = useContext(AuthContext);
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingRule, setEditingRule] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    rule_type: "amount_threshold",
    conditions: {},
    approvers: [],
    is_active: true
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (user?.role === "admin") {
      loadRules();
    }
  }, [user]);

  const loadRules = async () => {
    try {
      setLoading(true);
      const response = await api.get("/approval-rules/");
      setRules(response.data);
    } catch (error) {
      console.error("Error loading rules:", error);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) newErrors.name = "Rule name is required";
    if (!formData.rule_type) newErrors.rule_type = "Rule type is required";
    if (formData.approvers.length === 0) newErrors.approvers = "At least one approver is required";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      if (editingRule) {
        await api.put(`/approval-rules/${editingRule.id}`, formData);
      } else {
        await api.post("/approval-rules/", formData);
      }
      
      setShowForm(false);
      setEditingRule(null);
      setFormData({ name: "", rule_type: "amount_threshold", conditions: {}, approvers: [], is_active: true });
      setErrors({});
      loadRules();
    } catch (error) {
      console.error("Error saving rule:", error);
      setErrors({ general: "An error occurred. Please try again." });
    }
  };

  const handleEdit = (rule) => {
    setEditingRule(rule);
    setFormData({
      name: rule.name,
      rule_type: rule.rule_type,
      conditions: rule.conditions || {},
      approvers: rule.approvers || [],
      is_active: rule.is_active === "true"
    });
    setShowForm(true);
  };

  const handleDelete = async (ruleId) => {
    if (window.confirm("Are you sure you want to delete this approval rule?")) {
      try {
        await api.delete(`/approval-rules/${ruleId}`);
        loadRules();
      } catch (error) {
        console.error("Error deleting rule:", error);
        alert("Error deleting rule. Please try again.");
      }
    }
  };

  const handleToggle = async (ruleId) => {
    try {
      await api.post(`/approval-rules/${ruleId}/toggle`);
      loadRules();
    } catch (error) {
      console.error("Error toggling rule:", error);
      alert("Error toggling rule. Please try again.");
    }
  };

  const addApprover = () => {
    setFormData(prev => ({
      ...prev,
      approvers: [...prev.approvers, { type: "user", user_id: null, step: prev.approvers.length + 1 }]
    }));
  };

  const removeApprover = (index) => {
    setFormData(prev => ({
      ...prev,
      approvers: prev.approvers.filter((_, i) => i !== index)
    }));
  };

  const updateApprover = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      approvers: prev.approvers.map((approver, i) => 
        i === index ? { ...approver, [field]: value } : approver
      )
    }));
  };

  const resetForm = () => {
    setFormData({ name: "", rule_type: "amount_threshold", conditions: {}, approvers: [], is_active: true });
    setEditingRule(null);
    setShowForm(false);
    setErrors({});
  };

  const getRuleTypeLabel = (type) => {
    const labels = {
      amount_threshold: "Amount Threshold",
      category: "Category Based",
      manager_chain: "Manager Chain",
      percentage: "Percentage Based"
    };
    return labels[type] || type;
  };

  if (user?.role !== "admin") {
    return (
      <div style={styles.container}>
        <div style={styles.accessDenied}>
          <h2>Access Denied</h2>
          <p>You need admin privileges to access this page.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loadingContainer}>
          <div style={styles.spinner}></div>
          <p>Loading approval rules...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Approval Rules</h1>
        <p style={styles.subtitle}>Configure automated approval workflows</p>
        <button 
          onClick={() => setShowForm(true)}
          style={styles.addButton}
        >
          + Add New Rule
        </button>
      </div>

      {showForm && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h2>{editingRule ? "Edit Rule" : "Add New Rule"}</h2>
              <button onClick={resetForm} style={styles.closeButton}>×</button>
            </div>
            
            {errors.general && (
              <div style={styles.errorAlert}>
                {errors.general}
              </div>
            )}
            
            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Rule Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  style={{...styles.input, ...(errors.name ? styles.inputError : {})}}
                />
                {errors.name && <span style={styles.errorText}>{errors.name}</span>}
              </div>
              
              <div style={styles.formGroup}>
                <label style={styles.label}>Rule Type *</label>
                <select
                  value={formData.rule_type}
                  onChange={e => setFormData({...formData, rule_type: e.target.value})}
                  style={{...styles.input, ...(errors.rule_type ? styles.inputError : {})}}
                >
                  <option value="amount_threshold">Amount Threshold</option>
                  <option value="category">Category Based</option>
                  <option value="manager_chain">Manager Chain</option>
                  <option value="percentage">Percentage Based</option>
                </select>
                {errors.rule_type && <span style={styles.errorText}>{errors.rule_type}</span>}
              </div>
              
              <div style={styles.formGroup}>
                <label style={styles.label}>Approvers *</label>
                {formData.approvers.map((approver, index) => (
                  <div key={index} style={styles.approverRow}>
                    <select
                      value={approver.type}
                      onChange={e => updateApprover(index, "type", e.target.value)}
                      style={styles.input}
                    >
                      <option value="user">Specific User</option>
                      <option value="manager">Employee's Manager</option>
                      <option value="role">Role Based</option>
                    </select>
                    <input
                      type="number"
                      placeholder="Step"
                      value={approver.step}
                      onChange={e => updateApprover(index, "step", parseInt(e.target.value))}
                      style={styles.input}
                    />
                    <button
                      type="button"
                      onClick={() => removeApprover(index)}
                      style={styles.removeButton}
                    >
                      Remove
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addApprover}
                  style={styles.addApproverButton}
                >
                  + Add Approver
                </button>
                {errors.approvers && <span style={styles.errorText}>{errors.approvers}</span>}
              </div>
              
              <div style={styles.formActions}>
                <button type="button" onClick={resetForm} style={styles.cancelButton}>
                  Cancel
                </button>
                <button type="submit" style={styles.saveButton}>
                  {editingRule ? "Update Rule" : "Create Rule"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div style={styles.rulesList}>
        {rules.length === 0 ? (
          <div style={styles.emptyState}>
            <h3>No approval rules configured</h3>
            <p>Create your first approval rule to automate the expense approval process.</p>
          </div>
        ) : (
          rules.map(rule => (
            <div key={rule.id} style={styles.ruleCard}>
              <div style={styles.ruleHeader}>
                <div style={styles.ruleInfo}>
                  <h3 style={styles.ruleName}>{rule.name}</h3>
                  <p style={styles.ruleType}>{getRuleTypeLabel(rule.rule_type)}</p>
                  <p style={styles.ruleStatus}>
                    Status: <span style={{color: rule.is_active === "true" ? "#10b981" : "#ef4444"}}>
                      {rule.is_active === "true" ? "Active" : "Inactive"}
                    </span>
                  </p>
                </div>
                <div style={styles.ruleActions}>
                  <button
                    onClick={() => handleToggle(rule.id)}
                    style={rule.is_active === "true" ? styles.deactivateButton : styles.activateButton}
                  >
                    {rule.is_active === "true" ? "Deactivate" : "Activate"}
                  </button>
                  <button
                    onClick={() => handleEdit(rule)}
                    style={styles.editButton}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(rule.id)}
                    style={styles.deleteButton}
                  >
                    Delete
                  </button>
                </div>
              </div>
              <div style={styles.ruleDetails}>
                <p><strong>Approvers:</strong> {rule.approvers.length} step(s)</p>
                <p><strong>Created:</strong> {new Date(rule.created_at).toLocaleDateString()}</p>
              </div>
            </div>
          ))
        )}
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
  loadingContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "50vh",
    gap: "16px"
  },
  spinner: {
    width: "40px",
    height: "40px",
    border: "4px solid #e5e7eb",
    borderTop: "4px solid #3b82f6",
    borderRadius: "50%",
    animation: "spin 1s linear infinite"
  },
  accessDenied: {
    textAlign: "center",
    padding: "40px",
    backgroundColor: "white",
    borderRadius: "12px",
    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
    maxWidth: "500px",
    margin: "0 auto"
  },
  header: {
    backgroundColor: "white",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
    marginBottom: "24px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  title: {
    fontSize: "28px",
    fontWeight: "bold",
    color: "#1f2937",
    margin: "0 0 8px 0"
  },
  subtitle: {
    fontSize: "16px",
    color: "#6b7280",
    margin: "0 0 16px 0"
  },
  addButton: {
    backgroundColor: "#3b82f6",
    color: "white",
    border: "none",
    borderRadius: "8px",
    padding: "12px 24px",
    fontSize: "16px",
    fontWeight: "500",
    cursor: "pointer"
  },
  modalOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000
  },
  modal: {
    backgroundColor: "white",
    borderRadius: "12px",
    padding: "24px",
    width: "90%",
    maxWidth: "600px",
    maxHeight: "90vh",
    overflowY: "auto"
  },
  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px"
  },
  closeButton: {
    backgroundColor: "transparent",
    border: "none",
    fontSize: "24px",
    cursor: "pointer",
    color: "#6b7280"
  },
  form: {
    display: "flex",
    flexDirection: "column",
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
    marginBottom: "16px"
  },
  approverRow: {
    display: "flex",
    gap: "8px",
    alignItems: "center",
    marginBottom: "8px"
  },
  removeButton: {
    backgroundColor: "#ef4444",
    color: "white",
    border: "none",
    borderRadius: "4px",
    padding: "8px 12px",
    fontSize: "14px",
    cursor: "pointer"
  },
  addApproverButton: {
    backgroundColor: "#10b981",
    color: "white",
    border: "none",
    borderRadius: "4px",
    padding: "8px 12px",
    fontSize: "14px",
    cursor: "pointer"
  },
  formActions: {
    display: "flex",
    gap: "12px",
    justifyContent: "flex-end",
    marginTop: "20px"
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
  saveButton: {
    backgroundColor: "#10b981",
    color: "white",
    border: "none",
    borderRadius: "8px",
    padding: "12px 24px",
    fontSize: "16px",
    cursor: "pointer"
  },
  rulesList: {
    display: "flex",
    flexDirection: "column",
    gap: "16px"
  },
  emptyState: {
    textAlign: "center",
    padding: "60px 20px",
    backgroundColor: "white",
    borderRadius: "12px",
    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)"
  },
  ruleCard: {
    backgroundColor: "white",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
    border: "1px solid #e5e7eb"
  },
  ruleHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "16px"
  },
  ruleInfo: {
    flex: 1
  },
  ruleName: {
    fontSize: "20px",
    fontWeight: "600",
    color: "#1f2937",
    margin: "0 0 8px 0"
  },
  ruleType: {
    fontSize: "16px",
    color: "#6b7280",
    margin: "0 0 8px 0"
  },
  ruleStatus: {
    fontSize: "14px",
    color: "#6b7280",
    margin: 0
  },
  ruleActions: {
    display: "flex",
    gap: "8px"
  },
  activateButton: {
    backgroundColor: "#10b981",
    color: "white",
    border: "none",
    borderRadius: "4px",
    padding: "6px 12px",
    fontSize: "14px",
    cursor: "pointer"
  },
  deactivateButton: {
    backgroundColor: "#f59e0b",
    color: "white",
    border: "none",
    borderRadius: "4px",
    padding: "6px 12px",
    fontSize: "14px",
    cursor: "pointer"
  },
  editButton: {
    backgroundColor: "#3b82f6",
    color: "white",
    border: "none",
    borderRadius: "4px",
    padding: "6px 12px",
    fontSize: "14px",
    cursor: "pointer"
  },
  deleteButton: {
    backgroundColor: "#ef4444",
    color: "white",
    border: "none",
    borderRadius: "4px",
    padding: "6px 12px",
    fontSize: "14px",
    cursor: "pointer"
  },
  ruleDetails: {
    fontSize: "14px",
    color: "#6b7280",
    lineHeight: "1.5"
  }
};
