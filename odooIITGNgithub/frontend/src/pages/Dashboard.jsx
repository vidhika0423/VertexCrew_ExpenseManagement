import { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../AuthContext";
import api from "../api";

export default function Dashboard() {
  const { user, logout } = useContext(AuthContext);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalExpenses: 0,
    pendingExpenses: 0,
    approvedExpenses: 0,
    totalAmount: 0,
    pendingApprovals: 0
  });

  useEffect(() => {
    loadExpenses();
  }, []);

  const loadExpenses = async () => {
    try {
      setLoading(true);
      const response = await api.get("/expenses/");
      setExpenses(response.data);
      
      // Calculate stats
      const total = response.data.length;
      const pending = response.data.filter(e => e.status === "pending").length;
      const approved = response.data.filter(e => e.status === "approved").length;
      const totalAmount = response.data
        .filter(e => e.status === "approved")
        .reduce((sum, e) => sum + e.amount, 0);
      
      // Load pending approvals for managers and admins
      let pendingApprovals = 0;
      if (user?.role === "admin" || user?.role === "manager") {
        try {
          const approvalsResponse = await api.get("/approvals/pending");
          pendingApprovals = approvalsResponse.data.length;
        } catch (error) {
          console.error("Error loading pending approvals:", error);
        }
      }
      
      setStats({
        totalExpenses: total,
        pendingExpenses: pending,
        approvedExpenses: approved,
        totalAmount: totalAmount,
        pendingApprovals: pendingApprovals
      });
    } catch (error) {
      console.error("Error loading expenses:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "approved": return "#10b981";
      case "pending": return "#f59e0b";
      case "rejected": return "#ef4444";
      case "draft": return "#6b7280";
      default: return "#6b7280";
    }
  };

  const formatCurrency = (amount, currency = "USD") => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency
    }).format(amount);
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loadingContainer}>
          <div style={styles.spinner}></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div style={styles.headerContent}>
          <h1 style={styles.title}>Expense Management Dashboard</h1>
          <div style={styles.userInfo}>
            <span style={styles.welcomeText}>
              Welcome, {user?.name || "User"}!
              {user?.role === "admin" && " (Admin)"}
              {user?.role === "manager" && " (Manager)"}
            </span>
            <button onClick={logout} style={styles.logoutButton}>
              Logout
            </button>
          </div>
        </div>
      </header>

      <main style={styles.main}>
        {/* Stats Cards */}
        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <h3 style={styles.statNumber}>{stats.totalExpenses}</h3>
            <p style={styles.statLabel}>Total Expenses</p>
          </div>
          <div style={styles.statCard}>
            <h3 style={styles.statNumber}>{stats.pendingExpenses}</h3>
            <p style={styles.statLabel}>Pending Approval</p>
          </div>
          <div style={styles.statCard}>
            <h3 style={styles.statNumber}>{stats.approvedExpenses}</h3>
            <p style={styles.statLabel}>Approved</p>
          </div>
          <div style={styles.statCard}>
            <h3 style={styles.statNumber}>
              {formatCurrency(stats.totalAmount)}
            </h3>
            <p style={styles.statLabel}>Total Amount</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div style={styles.quickActions}>
          <h2 style={styles.sectionTitle}>Quick Actions</h2>
          <div style={styles.actionButtons}>
            <Link to="/submit-expense" style={styles.actionButton}>
              📝 Submit New Expense
            </Link>
            {(user?.role === "admin" || user?.role === "manager") && (
              <Link to="/approvals" style={styles.approvalButton}>
                ✅ Review Approvals
                {stats.pendingApprovals > 0 && (
                  <span style={styles.pendingBadge}>{stats.pendingApprovals}</span>
                )}
              </Link>
            )}
            {user?.role === "admin" && (
              <>
                <Link to="/admin/users" style={styles.adminButton}>
                  👥 Manage Users
                </Link>
                <Link to="/admin/rules" style={styles.adminButton}>
                  ⚙️ Approval Rules
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Recent Expenses */}
        <div style={styles.recentExpenses}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>Recent Expenses</h2>
            <Link to="/expenses" style={styles.viewAllLink}>
              View All
            </Link>
          </div>
          
          {expenses.length === 0 ? (
            <div style={styles.emptyState}>
              <p style={styles.emptyText}>No expenses yet</p>
              <Link to="/submit-expense" style={styles.submitFirstButton}>
                Submit Your First Expense
              </Link>
            </div>
          ) : (
            <div style={styles.expensesList}>
              {expenses.slice(0, 5).map((expense) => (
                <div key={expense.id} style={styles.expenseCard}>
                  <div style={styles.expenseInfo}>
                    <h4 style={styles.expenseDescription}>
                      {expense.description || "No description"}
                    </h4>
                    <p style={styles.expenseCategory}>
                      {expense.category || "Uncategorized"}
                    </p>
                    <p style={styles.expenseDate}>
                      {new Date(expense.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div style={styles.expenseDetails}>
                    <span style={styles.expenseAmount}>
                      {formatCurrency(expense.amount, expense.currency)}
                    </span>
                    <span 
                      style={{
                        ...styles.expenseStatus,
                        backgroundColor: getStatusColor(expense.status)
                      }}
                    >
                      {expense.status.toUpperCase()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#f8fafc"
  },
  loadingContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "100vh",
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
  header: {
    backgroundColor: "white",
    borderBottom: "1px solid #e5e7eb",
    padding: "20px 0"
  },
  headerContent: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "0 20px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  title: {
    fontSize: "24px",
    fontWeight: "bold",
    color: "#1f2937",
    margin: 0
  },
  userInfo: {
    display: "flex",
    alignItems: "center",
    gap: "16px"
  },
  welcomeText: {
    fontSize: "16px",
    color: "#6b7280"
  },
  logoutButton: {
    backgroundColor: "#ef4444",
    color: "white",
    border: "none",
    borderRadius: "6px",
    padding: "8px 16px",
    fontSize: "14px",
    cursor: "pointer",
    transition: "background-color 0.2s"
  },
  main: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "32px 20px"
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "20px",
    marginBottom: "32px"
  },
  statCard: {
    backgroundColor: "white",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
    textAlign: "center"
  },
  statNumber: {
    fontSize: "32px",
    fontWeight: "bold",
    color: "#1f2937",
    margin: "0 0 8px 0"
  },
  statLabel: {
    fontSize: "14px",
    color: "#6b7280",
    margin: 0
  },
  quickActions: {
    backgroundColor: "white",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
    marginBottom: "32px"
  },
  sectionTitle: {
    fontSize: "20px",
    fontWeight: "600",
    color: "#1f2937",
    margin: "0 0 16px 0"
  },
  actionButtons: {
    display: "flex",
    gap: "16px",
    flexWrap: "wrap"
  },
  actionButton: {
    backgroundColor: "#3b82f6",
    color: "white",
    textDecoration: "none",
    borderRadius: "8px",
    padding: "12px 24px",
    fontSize: "16px",
    fontWeight: "500",
    transition: "background-color 0.2s",
    display: "inline-block"
  },
  approvalButton: {
    backgroundColor: "#10b981",
    color: "white",
    textDecoration: "none",
    borderRadius: "8px",
    padding: "12px 24px",
    fontSize: "16px",
    fontWeight: "500",
    transition: "background-color 0.2s",
    display: "inline-block",
    position: "relative"
  },
  pendingBadge: {
    position: "absolute",
    top: "-8px",
    right: "-8px",
    backgroundColor: "#ef4444",
    color: "white",
    borderRadius: "50%",
    width: "20px",
    height: "20px",
    fontSize: "12px",
    fontWeight: "bold",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  adminButton: {
    backgroundColor: "#7c3aed",
    color: "white",
    textDecoration: "none",
    borderRadius: "8px",
    padding: "12px 24px",
    fontSize: "16px",
    fontWeight: "500",
    transition: "background-color 0.2s",
    display: "inline-block"
  },
  recentExpenses: {
    backgroundColor: "white",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)"
  },
  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px"
  },
  viewAllLink: {
    color: "#3b82f6",
    textDecoration: "none",
    fontSize: "14px",
    fontWeight: "500"
  },
  emptyState: {
    textAlign: "center",
    padding: "40px 20px"
  },
  emptyText: {
    fontSize: "16px",
    color: "#6b7280",
    marginBottom: "16px"
  },
  submitFirstButton: {
    backgroundColor: "#10b981",
    color: "white",
    textDecoration: "none",
    borderRadius: "8px",
    padding: "12px 24px",
    fontSize: "16px",
    fontWeight: "500",
    display: "inline-block"
  },
  expensesList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px"
  },
  expenseCard: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "16px",
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    backgroundColor: "#f9fafb"
  },
  expenseInfo: {
    flex: 1
  },
  expenseDescription: {
    fontSize: "16px",
    fontWeight: "500",
    color: "#1f2937",
    margin: "0 0 4px 0"
  },
  expenseCategory: {
    fontSize: "14px",
    color: "#6b7280",
    margin: "0 0 4px 0"
  },
  expenseDate: {
    fontSize: "12px",
    color: "#9ca3af",
    margin: 0
  },
  expenseDetails: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: "8px"
  },
  expenseAmount: {
    fontSize: "16px",
    fontWeight: "600",
    color: "#1f2937"
  },
  expenseStatus: {
    fontSize: "12px",
    fontWeight: "500",
    color: "white",
    padding: "4px 8px",
    borderRadius: "4px",
    textTransform: "uppercase"
  }
};
