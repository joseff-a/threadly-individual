import "./index.css";
import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import App from "./App.tsx";

// Alias page components to avoid name collisions and keep PascalCase usage
import ThreadListPage from "./routes/ThreadList.tsx";
import ThreadDetailPage from "./routes/ThreadDetail.tsx";
import CreateThreadPage from "./routes/CreateThread.tsx";
import RegisterPage from "./routes/Register.tsx";
import LoginPage from "./routes/Login.tsx";

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      
      { index: true, element: <ThreadListPage /> },

      
      { path: "thread/:id", element: <ThreadDetailPage /> },

      // Create, login, register
      { path: "new", element: <CreateThreadPage /> },
      { path: "register", element: <RegisterPage /> },
      { path: "login", element: <LoginPage /> },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
