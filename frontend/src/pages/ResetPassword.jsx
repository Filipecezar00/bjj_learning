import { useState } from "react";
import { useParams, useNavigate,Link } from "react-router-dom";
import api from "../services/api";
import toast from "react-hot-toast"
import { Eye, EyeOff } from "lucide-react";

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading,setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const isPasswordStrong = password.length >= 6;
  const doPasswordsMatch =
    password === confirmPassword && confirmPassword !== "";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!isPasswordStrong) return setError("Senha muito curta.");
    if (!doPasswordsMatch) return setError("As Senhas não coincidem.");

    setLoading(true);

    try {
      await api.post(`/auth/reset-password/${token}`, { password });
      toast.success("Senha alterada com sucesso! Faça login agora.");
      navigate("/login",{replace:true});
    } catch (error) {
      const mensagem = error.response?.data.error || error.response?.data?.message || "Link expirado ou inválido."
      setError(mensagem);
      toast.error(mensagem);
    } finally{
      setLoading(false);
    }
  };

  return (
    <div
      className="auth-container"
      style={{
        minHeight: "80vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          width: "100%",
          maxWidth: "400px",
          padding: "2rem",
          borderRadius: "8px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
          border: "5px solid #ccc",
        }}
      >
        <h2 style={{ textAlign: "center", marginBottom: "1.5rem" }}>
          Redefinir Senha
        </h2>
        <div style={{marginBottom: "1rem" }}>
          <label style={{ fontSize: "12px", fontWeight: "bold",display:"block" }}>
            Nova Senha
          </label>
          <div style={{ position: "relative" }}>
            <input
              id="new-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => {
              setPassword(e.target.value)
              if(error) setError("")
              }}
              required
              style={{
                width: "100%",
                boxSizing:"border-box",
                padding: "12px",
                paddingRight: "45px",
                borderRadius: "4px",
                border: `1px solid ${isPasswordStrong ? "#4CAF50" : "#ccc"}`,
                outline: "none",
              }}
            />
            <button
              type="button"
              aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: "absolute",
                right: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                cursor: "pointer",
              }}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {password && (
            <span
              style={{
                fontSize: "11px",
                color: isPasswordStrong ? "#4CAF50" : "#d32f2f",
              }}
            >
              {isPasswordStrong ? "Senha válida" : "Mínimo de 6 caracteres"}
            </span>
          )}
        </div>
        <div style={{ marginBottom: "1.5rem" }}>
          <label style={{ fontSize: "12px", fontWeight: "bold",display:"block" }} htmlFor="confirm-password">
            Confirmar Senha
          </label>
            <input
              id="confirm-password"
              type={showPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) =>{
              setConfirmPassword(e.target.value)
              if(error) setError("");
              }}
              required
              style={{
                width: "100%",
                boxSizing:"border-box",
                padding: "12px",
                borderRadius: "4px",
                border: `1px solid ${doPasswordsMatch ? "#4CAF50" : "#CCC"}`,
                outline: "none",
              }}
            />
            {confirmPassword && !doPasswordsMatch && (
              <span style={{ fontSize: "11px", color: "#d32f2f" }}>
                As Senhas não coincidem
              </span>
            )}
        </div>
        {error && (
          <p
            style={{
              color: "white",
              background: "#d32f2f",
              padding: "10px",
              borderRadius: "4px",
              fontSize: "14px",
              textAlign: "center",
            }}
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={!isPasswordStrong || !doPasswordsMatch || loading}
          style={{
            width: "100%",
            padding: "14px",
            border: "none",
            borderRadius: "4px",
            cursor: !isPasswordStrong || !doPasswordsMatch || loading ?
            "not-allowed" : "pointer",
            fontWeight: "bold",
            transition: "0.3s",
            opacity:!isPasswordStrong || !doPasswordsMatch || loading ? 0.6:1,
          }}
        >
          {loading ? "Atualizando...":"Atualizar Senha"}
        </button>
        <div style={{textAlign:"center",marginTop:"1rem"}}>
            <Link to="/login" style={{fontSize:"12px",color:"#ccc"}}>
              Voltar para o login
            </Link>
        </div>
      </form>
    </div>
  );
}
