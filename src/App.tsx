import { NavLink, Link, Outlet, useNavigate } from "react-router-dom";
import { getCurrentUser, logoutUser } from "./lib/storage";

export default function App() {
  const navigate = useNavigate();
  const me = getCurrentUser(); // read from localStorage each render

  function handleLogout() {
    logoutUser();
    navigate("/"); // re-render on navigation
  }

  return (
    <div className="container">
      <header className="header">
        <h1 className="wordmark">threadly</h1>

        <nav>
          <NavLink to="/" className={({ isActive }) => (isActive ? "active" : "")}>Threads</NavLink>
          <NavLink to="/new" className={({ isActive }) => (isActive ? "active" : "")}>New Thread</NavLink>

   {!me ? (
  <>
    <Link to="/register" className="pillButton">Register</Link>
    <Link to="/login" className="pillButton">Login</Link>
  </>
) : (
  <span style={{ display: "inline-flex", gap: 8, alignItems: "center" }}>
    <span className="muted">
      Hello, {me.userName}{me.isModerator ? " (mod)" : ""}
    </span>
    <button type="button" onClick={handleLogout} className="pillButton logout">
      Logout
    </button>
  </span>
)}

        </nav>
      </header>

      <main>
        <Outlet/>
      </main>
    </div>
  );
}
