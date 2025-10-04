import { useEffect, useState, useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../AuthContext";
import api from "../api";

export default function Approvals() {
  const { user } = useContext(AuthContext);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    try {
      setLoading(true);
      console.log("Loading approvals for user:", user);
      const res = await api.get("/approvals/pending");
      console.log("Approvals response:", res.data);
      setTasks(res.data);
    } catch (error) {
      console.error("Error loading approvals:", error);
      console.error("Error details:", error.response?.data);
    } finally {
      setLoading(false);
    }
  }

  async function decide(id, action, comment = "") {
    try {
      setProcessing(id);
      // Send as query parameters since backend expects them as function parameters
      const params = new URLSearchParams();
      params.append('action', action);
      if (comment) {
        params.append('comment', comment);
      }
      
      await api.post(`/approvals/${id}/decide?${params.toString()}`);
      load();
    } catch (error) {
      console.error("Error processing approval:", error);
      console.error("Error details:", error.response?.data);
      alert("Failed to process approval. Please try again.");
    } finally {
      setProcessing(null);
    }
  }

  const formatCurrency = (amount, currency = "USD") => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (user?.role !== "manager" && user?.role !== "admin") {
    return (
      <div style={styles.container}>
        <div style={styles.accessDenied}>
          <h2>Access Denied</h2>
          <p>You need manager or admin privileges to access this page.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loadingContainer}>
          <div style={styles.spinner}></div>
          <p>Loading approvals...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Navigation Header */}
      <div style={styles.navHeader}>
        <Link to="/dashboard" style={styles.backButton}>
          ← Back to Dashboard
        </Link>
        <div style={styles.navActions}>
          <Link to="/submit-expense" style={styles.submitButton}>
            📝 Submit Expense
          </Link>
        </div>
      </div>

      <div style={styles.header}>
        <h1 style={styles.title}>Pending Approvals</h1>
        <p style={styles.subtitle}>
          {user?.role === "admin" 
            ? `${tasks.length} expense${tasks.length !== 1 ? 's' : ''} pending review in your company`
            : `${tasks.length} expense${tasks.length !== 1 ? 's' : ''} assigned to you for review`
          }
        </p>
        <div style={styles.roleInfo}>
          <span style={styles.roleBadge}>
            {user?.role === "admin" ? "👑 Admin View" : "👨‍💼 Manager View"}
          </span>
        </div>
      </div>

      {tasks.length === 0 ? (
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>✅</div>
          <h3 style={styles.emptyTitle}>All caught up!</h3>
          <p style={styles.emptyText}>No expenses are currently pending your approval.</p>
        </div>
      ) : (
        <div style={styles.approvalsList}>
          {tasks.map(task => (
            <div key={task.approval_id} style={styles.approvalCard}>
              <div style={styles.approvalHeader}>
                <div style={styles.expenseInfo}>
                  <h3 style={styles.expenseTitle}>
                    Expense #{task.expense.id}
                  </h3>
                  <p style={styles.expenseDescription}>
                    {task.expense.description || "No description provided"}
                  </p>
                  <div style={styles.expenseDetails}>
                    <span style={styles.expenseCategory}>
                      {task.expense.category || "Uncategorized"}
                    </span>
                    <span style={styles.expenseDate}>
                      {formatDate(task.expense.created_at)}
                    </span>
                  </div>
                  {task.employee && (
                    <div style={styles.employeeInfo}>
                      <span style={styles.employeeLabel}>Submitted by:</span>
                      <span style={styles.employeeName}>{task.employee.name}</span>
                      <span style={styles.employeeEmail}>({task.employee.email})</span>
                    </div>
                  )}
                </div>
                <div style={styles.expenseAmount}>
                  {formatCurrency(task.expense.amount, task.expense.currency)}
                </div>
              </div>
              
              <div style={styles.approvalActions}>
                <button
                  onClick={() => decide(task.approval_id, "approve")}
                  disabled={processing === task.approval_id}
                  style={styles.approveButton}
                >
                  {processing === task.approval_id ? "Processing..." : "✅ Approve"}
                </button>
                <button
                  onClick={() => decide(task.approval_id, "reject")}
                  disabled={processing === task.approval_id}
                  style={styles.rejectButton}
                >
                  {processing === task.approval_id ? "Processing..." : "❌ Reject"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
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
  submitButton: {
    backgroundColor: "#3b82f6",
    color: "white",
    textDecoration: "none",
    borderRadius: "8px",
    padding: "8px 16px",
    fontSize: "14px",
    fontWeight: "500",
    transition: "background-color 0.2s"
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
    marginBottom: "24px"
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
    margin: "0 0 12px 0"
  },
  roleInfo: {
    display: "flex",
    justifyContent: "center"
  },
  roleBadge: {
    backgroundColor: "#f3f4f6",
    color: "#374151",
    padding: "6px 12px",
    borderRadius: "20px",
    fontSize: "14px",
    fontWeight: "500"
  },
  emptyState: {
    textAlign: "center",
    padding: "60px 20px",
    backgroundColor: "white",
    borderRadius: "12px",
    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)"
  },
  emptyIcon: {
    fontSize: "48px",
    marginBottom: "16px"
  },
  emptyTitle: {
    fontSize: "24px",
    fontWeight: "bold",
    color: "#1f2937",
    margin: "0 0 8px 0"
  },
  emptyText: {
    fontSize: "16px",
    color: "#6b7280",
    margin: 0
  },
  approvalsList: {
    display: "flex",
    flexDirection: "column",
    gap: "16px"
  },
  approvalCard: {
    backgroundColor: "white",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
    border: "1px solid #e5e7eb"
  },
  approvalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "20px"
  },
  expenseInfo: {
    flex: 1
  },
  expenseTitle: {
    fontSize: "20px",
    fontWeight: "600",
    color: "#1f2937",
    margin: "0 0 8px 0"
  },
  expenseDescription: {
    fontSize: "16px",
    color: "#4b5563",
    margin: "0 0 12px 0",
    lineHeight: "1.5"
  },
  expenseDetails: {
    display: "flex",
    gap: "16px",
    alignItems: "center"
  },
  expenseCategory: {
    backgroundColor: "#f3f4f6",
    color: "#374151",
    padding: "4px 8px",
    borderRadius: "4px",
    fontSize: "14px",
    fontWeight: "500"
  },
  expenseDate: {
    fontSize: "14px",
    color: "#6b7280"
  },
  expenseAmount: {
    fontSize: "24px",
    fontWeight: "bold",
    color: "#1f2937"
  },
  approvalActions: {
    display: "flex",
    gap: "12px",
    justifyContent: "flex-end"
  },
  approveButton: {
    backgroundColor: "#10b981",
    color: "white",
    border: "none",
    borderRadius: "8px",
    padding: "12px 24px",
    fontSize: "16px",
    fontWeight: "500",
    cursor: "pointer",
    transition: "background-color 0.2s"
  },
  rejectButton: {
    backgroundColor: "#ef4444",
    color: "white",
    border: "none",
    borderRadius: "8px",
    padding: "12px 24px",
    fontSize: "16px",
    fontWeight: "500",
    cursor: "pointer",
    transition: "background-color 0.2s"
  },
  employeeInfo: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginTop: "12px",
    padding: "8px 12px",
    backgroundColor: "#f3f4f6",
    borderRadius: "8px",
    fontSize: "14px",
    color: "#6b7280"
  },
  employeeLabel: {
    fontWeight: "600",
    color: "#374151"
  },
  employeeName: {
    fontWeight: "700",
    color: "#1f2937",
    fontSize: "15px"
  },
  employeeEmail: {
    color: "#6b7280",
    fontSize: "13px"
  }
};
