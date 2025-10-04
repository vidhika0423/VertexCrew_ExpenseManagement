import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api";
import { AuthContext } from "../AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    }
    if (!formData.password) {
      newErrors.password = "Password is required";
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.email && !emailRegex.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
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
      const data = new URLSearchParams();
      data.append("username", formData.email);
      data.append("password", formData.password);
      
      const res = await api.post("/auth/login", data);
      const token = res.data.access_token;
      localStorage.setItem("token", token);
      
      // Fetch user info to get role and company details
      const me = await api.get("/users/me");
      login(token, me.data);
      
      // Redirect based on role
      const userRole = me.data.role;
      if (userRole === "admin") {
        navigate("/admin/users");
      } else if (userRole === "manager") {
        navigate("/approvals");
      } else {
        navigate("/dashboard");
      }
      
    } catch (error) {
      console.error("Login error:", error);
      
      if (error.response?.status === 400) {
        setErrors({ general: "Invalid email or password" });
      } else {
        setErrors({ general: "Login failed. Please try again." });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.title}>Welcome Back</h1>
          <p style={styles.subtitle}>Sign in to your expense management account</p>
        </div>
        
        {errors.general && (
          <div style={styles.errorAlert}>
            {errors.general}
          </div>
        )}
        
        <form onSubmit={submit} style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={e => handleInputChange("email", e.target.value)}
              style={{...styles.input, ...(errors.email ? styles.inputError : {})}}
            />
            {errors.email && <span style={styles.errorText}>{errors.email}</span>}
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={e => handleInputChange("password", e.target.value)}
              style={{...styles.input, ...(errors.password ? styles.inputError : {})}}
            />
            {errors.password && <span style={styles.errorText}>{errors.password}</span>}
          </div>
          
          <button
            type="submit"
            disabled={loading}
            style={{...styles.submitButton, ...(loading ? styles.submitButtonDisabled : {})}}
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>
        
        <div style={styles.loginLink}>
          <span>Don't have an account? </span>
          <Link to="/signup" style={styles.link}>Create company account</Link>
        </div>
        
        <div style={styles.roleInfo}>
          <h3 style={styles.roleTitle}>Role-Based Access</h3>
          <div style={styles.roleCards}>
            <div style={styles.roleCard}>
              <h4 style={styles.roleName}>👑 Admin</h4>
              <p style={styles.roleDescription}>Manage users, configure approval rules, and oversee the entire system</p>
            </div>
            <div style={styles.roleCard}>
              <h4 style={styles.roleName}>👨‍💼 Manager</h4>
              <p style={styles.roleDescription}>Review and approve employee expenses, manage your team</p>
            </div>
            <div style={styles.roleCard}>
              <h4 style={styles.roleName}>👤 Employee</h4>
              <p style={styles.roleDescription}>Submit expenses, track your spending, and view your history</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f5f5f5",
    padding: "20px"
  },
  card: {
    backgroundColor: "white",
    borderRadius: "12px",
    padding: "40px",
    boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
    width: "100%",
    maxWidth: "500px"
  },
  header: {
    textAlign: "center",
    marginBottom: "32px"
  },
  title: {
    fontSize: "28px",
    fontWeight: "bold",
    color: "#333",
    marginBottom: "8px"
  },
  subtitle: {
    fontSize: "16px",
    color: "#666",
    margin: 0
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
    marginBottom: "24px"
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
    marginBottom: "20px"
  },
  submitButton: {
    backgroundColor: "#3b82f6",
    color: "white",
    border: "none",
    borderRadius: "8px",
    padding: "14px 24px",
    fontSize: "16px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "background-color 0.2s",
    marginTop: "10px"
  },
  submitButtonDisabled: {
    backgroundColor: "#9ca3af",
    cursor: "not-allowed"
  },
  loginLink: {
    textAlign: "center",
    marginBottom: "32px",
    fontSize: "14px",
    color: "#666"
  },
  link: {
    color: "#3b82f6",
    textDecoration: "none",
    fontWeight: "600"
  },
  roleInfo: {
    backgroundColor: "#f8fafc",
    borderRadius: "8px",
    padding: "20px",
    border: "1px solid #e5e7eb"
  },
  roleTitle: {
    fontSize: "18px",
    fontWeight: "600",
    color: "#1f2937",
    margin: "0 0 16px 0",
    textAlign: "center"
  },
  roleCards: {
    display: "flex",
    flexDirection: "column",
    gap: "12px"
  },
  roleCard: {
    backgroundColor: "white",
    borderRadius: "6px",
    padding: "12px",
    border: "1px solid #e5e7eb"
  },
  roleName: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#1f2937",
    margin: "0 0 4px 0"
  },
  roleDescription: {
    fontSize: "12px",
    color: "#6b7280",
    margin: 0,
    lineHeight: "1.4"
  }
};
