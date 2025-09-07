import { NavLink, Outlet } from "react-router-dom";

export default function App() {
  return (
    <div className="container">
      <header className="header">
        <h1 className="wordmark">threadly</h1>
        <nav>
          <NavLink to="/" className={({ isActive }) => (isActive ? "active" : "")}>Threads</NavLink>
          <NavLink to="/new" className={({ isActive }) => (isActive ? "active" : "")}>New Thread</NavLink>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
