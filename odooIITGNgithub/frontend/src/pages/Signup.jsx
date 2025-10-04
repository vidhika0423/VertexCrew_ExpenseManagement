import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api";

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    company: "",
    country: "",
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const validateForm = () => {
    const newErrors = {};
    
    // Required field validation
    if (!form.company.trim()) newErrors.company = "Company name is required";
    if (!form.name.trim()) newErrors.name = "Name is required";
    if (!form.email.trim()) newErrors.email = "Email is required";
    if (!form.password) newErrors.password = "Password is required";
    if (!form.confirmPassword) newErrors.confirmPassword = "Please confirm your password";
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (form.email && !emailRegex.test(form.email)) {
      newErrors.email = "Please enter a valid email address";
    }
    
    // Password validation
    if (form.password && form.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters long";
    }
    if (form.password && form.password.length > 72) {
      newErrors.password = "Password must be less than 72 characters long";
    }
    
    // Password confirmation
    if (form.password !== form.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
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
      // Prepare combined payload as expected by backend
      const signupPayload = {
        name: form.name,
        email: form.email,
        password: form.password,
        company_name: form.company,
        country: form.country || "US",
        currency: "USD"
      };
      
      // Send signup request
      const response = await api.post("/auth/signup", signupPayload);
      
      setSuccess(true);
      setTimeout(() => {
        navigate("/login");
      }, 2000);
      
    } catch (error) {
      console.error("Signup error:", error);
      
      if (error.response?.status === 400) {
        if (error.response.data.detail === "Email already registered") {
          setErrors({ email: "This email is already registered" });
        } else {
          setErrors({ general: error.response.data.detail });
        }
      } else {
        setErrors({ general: "An error occurred during signup. Please try again." });
      }
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div style={styles.container}>
        <div style={styles.successCard}>
          <h2 style={styles.successTitle}>🎉 Company Account Created!</h2>
          <p style={styles.successText}>
            Your company account has been created and you are now the <strong>Admin</strong>.
          </p>
          <p style={styles.successText}>
            You can now log in and start managing your expense system.
          </p>
          <div style={styles.nextSteps}>
            <h4 style={styles.nextStepsTitle}>Next Steps:</h4>
            <ul style={styles.nextStepsList}>
              <li>👥 Add managers and employees to your company</li>
              <li>⚙️ Configure approval rules and workflows</li>
              <li>📝 Start submitting and managing expenses</li>
            </ul>
          </div>
          <p style={styles.redirectText}>Redirecting to login page...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Create Company Account</h2>
        <p style={styles.subtitle}>Set up your expense management system and become the admin</p>
        
        {errors.general && (
          <div style={styles.errorAlert}>
            {errors.general}
          </div>
        )}
        
        <form onSubmit={submit} style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Company Name *</label>
            <input
              type="text"
              placeholder="Enter your company name"
              value={form.company}
              onChange={e => handleInputChange("company", e.target.value)}
              style={{...styles.input, ...(errors.company ? styles.inputError : {})}}
            />
            {errors.company && <span style={styles.errorText}>{errors.company}</span>}
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Country</label>
            <select
              value={form.country}
              onChange={e => handleInputChange("country", e.target.value)}
              style={styles.input}
            >
              <option value="">Select Country</option>
              <option value="US">United States</option>
              <option value="CA">Canada</option>
              <option value="UK">United Kingdom</option>
              <option value="IN">India</option>
              <option value="AU">Australia</option>
              <option value="DE">Germany</option>
              <option value="FR">France</option>
              <option value="JP">Japan</option>
            </select>
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Your Name *</label>
            <input
              type="text"
              placeholder="Enter your full name"
              value={form.name}
              onChange={e => handleInputChange("name", e.target.value)}
              style={{...styles.input, ...(errors.name ? styles.inputError : {})}}
            />
            {errors.name && <span style={styles.errorText}>{errors.name}</span>}
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Email Address *</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={e => handleInputChange("email", e.target.value)}
              style={{...styles.input, ...(errors.email ? styles.inputError : {})}}
            />
            {errors.email && <span style={styles.errorText}>{errors.email}</span>}
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Password *</label>
            <input
              type="password"
              placeholder="Create a strong password"
              value={form.password}
              onChange={e => handleInputChange("password", e.target.value)}
              style={{...styles.input, ...(errors.password ? styles.inputError : {})}}
            />
            {errors.password && <span style={styles.errorText}>{errors.password}</span>}
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Confirm Password *</label>
            <input
              type="password"
              placeholder="Confirm your password"
              value={form.confirmPassword}
              onChange={e => handleInputChange("confirmPassword", e.target.value)}
              style={{...styles.input, ...(errors.confirmPassword ? styles.inputError : {})}}
            />
            {errors.confirmPassword && <span style={styles.errorText}>{errors.confirmPassword}</span>}
          </div>
          
          <button
            type="submit"
            disabled={loading}
            style={{...styles.submitButton, ...(loading ? styles.submitButtonDisabled : {})}}
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>
        
        <div style={styles.loginLink}>
          <span>Already have an account? </span>
          <Link to="/login" style={styles.link}>Sign in here</Link>
        </div>
        
        <div style={styles.adminInfo}>
          <h3 style={styles.adminTitle}>👑 You'll become the Admin</h3>
          <p style={styles.adminDescription}>
            As the first user, you'll automatically become the company admin with full access to:
          </p>
          <ul style={styles.adminFeatures}>
            <li>👥 Manage users and assign roles (Manager, Employee)</li>
            <li>⚙️ Configure approval workflows and rules</li>
            <li>📊 View company-wide expense analytics</li>
            <li>🔧 System administration and settings</li>
          </ul>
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
  successCard: {
    backgroundColor: "white",
    borderRadius: "12px",
    padding: "40px",
    boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
    width: "100%",
    maxWidth: "500px",
    textAlign: "center"
  },
  title: {
    fontSize: "28px",
    fontWeight: "bold",
    color: "#333",
    marginBottom: "8px",
    textAlign: "center"
  },
  subtitle: {
    fontSize: "16px",
    color: "#666",
    marginBottom: "32px",
    textAlign: "center"
  },
  successTitle: {
    fontSize: "24px",
    fontWeight: "bold",
    color: "#10b981",
    marginBottom: "16px"
  },
  successText: {
    fontSize: "16px",
    color: "#666",
    marginBottom: "8px"
  },
  redirectText: {
    fontSize: "14px",
    color: "#999",
    fontStyle: "italic",
    marginTop: "20px"
  },
  nextSteps: {
    backgroundColor: "#f0f9ff",
    borderRadius: "8px",
    padding: "16px",
    margin: "16px 0",
    border: "1px solid #bae6fd"
  },
  nextStepsTitle: {
    fontSize: "16px",
    fontWeight: "600",
    color: "#1e40af",
    margin: "0 0 8px 0"
  },
  nextStepsList: {
    fontSize: "14px",
    color: "#1e40af",
    margin: 0,
    paddingLeft: "20px",
    lineHeight: "1.5"
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "20px"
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
    marginTop: "24px",
    fontSize: "14px",
    color: "#666"
  },
  link: {
    color: "#3b82f6",
    textDecoration: "none",
    fontWeight: "600"
  },
  adminInfo: {
    backgroundColor: "#f0f9ff",
    borderRadius: "8px",
    padding: "20px",
    border: "1px solid #bae6fd",
    marginTop: "24px"
  },
  adminTitle: {
    fontSize: "18px",
    fontWeight: "600",
    color: "#1e40af",
    margin: "0 0 12px 0",
    textAlign: "center"
  },
  adminDescription: {
    fontSize: "14px",
    color: "#1e40af",
    margin: "0 0 12px 0",
    textAlign: "center"
  },
  adminFeatures: {
    fontSize: "13px",
    color: "#1e40af",
    margin: 0,
    paddingLeft: "20px",
    lineHeight: "1.5"
  }
};
