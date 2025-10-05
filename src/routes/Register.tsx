import { useState, FormEvent } from "react";
import { addUser, setCurrentUser } from "../lib/storage";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [isModerator, setIsModerator] = useState(false);
  const navigate = useNavigate();

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      const user = addUser({
        userName: userName.trim(),
        password: password.trim(),
        isModerator,
      });
      setCurrentUser(user); 
      navigate("/");
    } catch (err: any) {
      alert(err.message || "Could not register.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="form">
      <h2>Register</h2>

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

      <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <input
          type="checkbox"
          checked={isModerator}
          onChange={(e) => setIsModerator(e.target.checked)}
        />
        Moderator
      </label>

      <button type="submit" className="pillButton">Create account</button>
    </form>
  );
}
