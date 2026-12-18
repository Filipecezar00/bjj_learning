import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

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
    <div
      className="auth-container"
      style={{
        display: "flex",
        justifyContent: "center",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          display: "flex",
          justifyContent: "center",
          flexDirection: "column",
          alignItems: "center",
          gap:"8px"
        }}
      >
        <h1 style={{ textAlign: "center" }}>Recuperar Senha</h1>
        <p style={{ textAlign: "center" }}>
          Digite seu e-mail para receber o link de redefinição.
        </p>
        <label htmlFor="forgot-email" style={{display:"none"}}>
          Email
        </label>
        <input
          id="forgot-email"
          type="email"
          placeholder="Seu e-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{ padding: "10px", width: "50%",minWidth:"220px" }}
        />
        <button type="submit" disabled={loading} style={{ margin: "10px" }}>
          {loading ? "Enviando..." : "Enviar Link"}
        </button>
        <div aria-live="polite">
          {message && <p className="status-message">{message}</p>}
          {error && (
            <p className="status-message" style={{color:"#d32f2f"}}>
              {error}
            </p>
          )}
        </div>
        <Link to="/login" style={{fontSize:"12px",color:"#ccc"}}>
          Voltar para o login
        </Link>
        {message && <p className="status-message">{message}</p>}
      </form>
    </div>
  );
}
