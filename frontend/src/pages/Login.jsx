import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import "./Login.css";
import toast from "react-hot-toast";
import api from "../services/api";
import { Link } from "react-router-dom";

export function Login() {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading,setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const endpoint = mode === "login" ? "/auth/login" : "/auth/register";
    const payload =
      mode === "login" ? { email, password } : { name, email, password };

    try {
      const response = await api.post(endpoint, payload);

      if(mode === "signup"){
        toast.success("Conta criada com sucesso!"); 
        setMode("login");
        setPassword("");
        return;
      }

      const { accessToken, refreshToken, user } = response.data;

      localStorage.setItem("token", accessToken);
      localStorage.setItem("refreshToken", refreshToken);
      localStorage.setItem("user", JSON.stringify(user));

      if (user?.name) localStorage.setItem("userName", user.name);
      let name_user = user?.name ? user?.name : "Guerreiro"
      
      toast.success(`Bem vindo de volta ${name_user}`);
      navigate("/home");
    } catch(err){
      const mensagemDeErro =
        err.response?.data?.error || err.response?.data?.message || "E-mail ou senha inválidos";
      toast.error(mensagemDeErro);
      setError(mensagemDeErro);
    }finally{
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <h2>BEM VINDO AO BJJ LEARNING</h2>
      {error && <p className="error-msg">
      {error}  
      </p>
      }
      <form onSubmit={handleSubmit} className="login-form">
        <h2>
          {mode === "login"
            ? "Bem vindo"
            : mode === "signup"
            ? "Crie sua Conta"
            : "Recuperar Senha"}
        </h2>
        <p className="title">Preencha seus Dados de Cadastro</p>
        {mode === "signup" && (
          <input
            type="text"
            placeholder="Nome Completo"
            onChange={(e) => setName(e.target.value)}
            className="inputs"
          ></input>
        )}
        <input
          type="email"
          placeholder="Seu E-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="inputs"
          required
        />
        <div className="password-field">
          {mode !== "forgot" && (
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Sua Senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="inputs"
              required
            />
          )}
          {mode !== "forgot" && (
            <button
              type="button"
              className="password-toggle"
              aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
            </button>
          )}
        </div>

        <button type="submit" disabled={loading}>
          {mode === "login"
            ? "Entrar"
            : mode === "signup"
            ? "Cadastrar"
            : "Enviar E-mail"}
        </button>

        <div className="auth-links">
          {mode === "login" ? (
            <>
              <p onClick={() => setMode("signup")}>
                Não Possui conta? <span>Crie Cadastro</span>
              </p>
              <div className="forgot-password-wrapper">
                <Link to="/forgot-password" className="forgot-password-link">
                  Esqueceu sua Senha?
                </Link>
              </div>
            </>
          ) : (
            <p onClick={() => setMode("login")}>
              Voltar para o <span>Login</span>
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
