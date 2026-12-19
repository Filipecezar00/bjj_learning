import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import "./ForgotPassword.css";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error,setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      await api.post("/auth/forgot-password", { email });
      setMessage(
        "Se o e-mail estiver cadastrado, você receberá um link de recuperação",
      );
    } catch (error) {
      setError(error.response?.data?.error || "Erro ao processar solicitação. Tente novamente.");
     } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1 className="auth-title">Recuperar Senha</h1>
        <p className="auth-subtitle">
          Digite seu e-mail para receber o link de redefinição.
        </p>
        <label htmlFor="forgot-email" className="sr-only">
          Email
        </label>
        <input
          id="forgot-email"
          className="auth-input"
          type="email"
          placeholder="Seu e-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <button
          type="submit"
          className="auth-submit-btn"
          disabled={loading}
        >
          {loading ? "Enviando..." : "Enviar Link"}
        </button>
        <div aria-live="polite">
          {message && (
            <p className="status-message status-message--success">{message}</p>
          )}
          {error && (
            <p className="status-message status-message--error">{error}</p>
          )}
        </div>
        <Link to="/login" className="auth-back-link">
          Voltar para o login
        </Link>
      </form>
    </div>
  );
}
