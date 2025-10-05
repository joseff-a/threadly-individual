import { useState, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../lib/storage";

export default function LoginPage() {
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const user = login(userName.trim(), password.trim());
    if (!user) {
      alert("Invalid username or password");
      return;
    }
    navigate("/"); // header picks up current user
  }

  return (
    <form onSubmit={handleSubmit} className="form">
      <h2>Login</h2>

      <label>
        Username
        <input
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
          required
        />
      </label>

      <label>
        Password
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </label>

      <button type="submit" className="pillButton">Log in</button>
    </form>
  );
}
