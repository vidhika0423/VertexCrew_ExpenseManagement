import { useEffect, useState, useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../AuthContext";
import api from "../api";

export default function Expenses() {
  const { user } = useContext(AuthContext);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadExpenses();
  }, []);

  const loadExpenses = async () => {
    try {
      setLoading(true);
      const response = await api.get("/expenses/");
      setExpenses(response.data);
    } catch (error) {
      console.error("Error loading expenses:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount, currency = "USD") => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "approved": return "#10b981";
      case "pending": return "#f59e0b";
      case "rejected": return "#ef4444";
      default: return "#6b7280";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "approved": return "✅";
      case "pending": return "⏳";
      case "rejected": return "❌";
      default: return "❓";
    }
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.loadingSpinner}>⏳</div>
        <p style={styles.loadingText}>Loading expenses...</p>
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
            📝 Submit New Expense
          </Link>
          {(user?.role === "admin" || user?.role === "manager") && (
            <Link to="/approvals" style={styles.approvalsButton}>
              ✅ Review Approvals
            </Link>
          )}
        </div>
      </div>

      <div style={styles.header}>
        <h1 style={styles.title}>All Expenses</h1>
        <p style={styles.subtitle}>
          {user?.role === "admin" 
            ? "All expenses in your company"
            : user?.role === "manager"
            ? "Your expenses and expenses you need to approve"
            : "Your submitted expenses"
          }
        </p>
        <div style={styles.roleInfo}>
          <span style={styles.roleBadge}>
            {user?.role === "admin" ? "👑 Admin View" : 
             user?.role === "manager" ? "👨‍💼 Manager View" : 
             "👤 Employee View"}
          </span>
        </div>
      </div>

      {expenses.length === 0 ? (
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>📊</div>
          <h3 style={styles.emptyTitle}>No expenses found</h3>
          <p style={styles.emptyText}>
            {user?.role === "admin" || user?.role === "manager"
              ? "No expenses have been submitted yet."
              : "You haven't submitted any expenses yet."
            }
          </p>
          <Link to="/submit-expense" style={styles.submitButton}>
            📝 Submit Your First Expense
          </Link>
        </div>
      ) : (
        <div style={styles.expensesList}>
          {expenses.map(expense => (
            <div key={expense.id} style={styles.expenseCard}>
              <div style={styles.expenseHeader}>
                <div style={styles.expenseInfo}>
                  <h3 style={styles.expenseTitle}>
                    Expense #{expense.id}
                  </h3>
                  <p style={styles.expenseDescription}>
                    {expense.description || "No description provided"}
                  </p>
                  <div style={styles.expenseDetails}>
                    <span style={styles.expenseCategory}>
                      {expense.category || "Uncategorized"}
                    </span>
                    <span style={styles.expenseDate}>
                      {formatDate(expense.created_at)}
                    </span>
                  </div>
                </div>
                <div style={styles.expenseAmount}>
                  {formatCurrency(expense.amount, expense.currency)}
                </div>
              </div>
              
              <div style={styles.expenseFooter}>
                <div style={styles.statusContainer}>
                  <span style={styles.statusIcon}>
                    {getStatusIcon(expense.status)}
                  </span>
                  <span style={{
                    ...styles.statusText,
                    color: getStatusColor(expense.status)
                  }}>
                    {expense.status.charAt(0).toUpperCase() + expense.status.slice(1)}
                  </span>
                </div>
                
                {(user?.role === "admin" || user?.role === "manager") && (
                  <div style={styles.actionsContainer}>
                    <Link 
                      to="/approvals" 
                      style={styles.actionButton}
                    >
                      Review
                    </Link>
                  </div>
                )}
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
  loadingContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "100vh",
    backgroundColor: "#f8fafc"
  },
  loadingSpinner: {
    fontSize: "48px",
    marginBottom: "16px"
  },
  loadingText: {
    fontSize: "18px",
    color: "#6b7280"
  },
  header: {
    textAlign: "center",
    marginBottom: "32px",
    backgroundColor: "white",
    padding: "32px",
    borderRadius: "12px",
    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)"
  },
  title: {
    fontSize: "32px",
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
    fontSize: "64px",
    marginBottom: "16px"
  },
  emptyTitle: {
    fontSize: "24px",
    fontWeight: "600",
    color: "#1f2937",
    margin: "0 0 8px 0"
  },
  emptyText: {
    fontSize: "16px",
    color: "#6b7280",
    margin: "0 0 24px 0"
  },
  expensesList: {
    display: "flex",
    flexDirection: "column",
    gap: "16px"
  },
  expenseCard: {
    backgroundColor: "white",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
    border: "1px solid #e5e7eb"
  },
  expenseHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "16px"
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
    backgroundColor: "#e0e7ff",
    color: "#3730a3",
    padding: "4px 8px",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: "500"
  },
  expenseDate: {
    color: "#6b7280",
    fontSize: "14px"
  },
  expenseAmount: {
    fontSize: "24px",
    fontWeight: "bold",
    color: "#059669"
  },
  expenseFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: "16px",
    borderTop: "1px solid #e5e7eb"
  },
  statusContainer: {
    display: "flex",
    alignItems: "center",
    gap: "8px"
  },
  statusIcon: {
    fontSize: "16px"
  },
  statusText: {
    fontSize: "14px",
    fontWeight: "600"
  },
  actionsContainer: {
    display: "flex",
    gap: "8px"
  },
  actionButton: {
    backgroundColor: "#f3f4f6",
    color: "#374151",
    textDecoration: "none",
    borderRadius: "6px",
    padding: "6px 12px",
    fontSize: "14px",
    fontWeight: "500",
    transition: "background-color 0.2s"
  }
};
