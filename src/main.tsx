import "./index.css";
import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import App from "./App.tsx";
import ThreadList from "./routes/ThreadList.tsx";
import ThreadDetail from "./routes/ThreadDetail.tsx";
import CreateThread from "./routes/CreateThread.tsx";

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <ThreadList /> },
      { path: "thread/:id", element: <ThreadDetail /> },
      { path: "new", element: <CreateThread /> },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
