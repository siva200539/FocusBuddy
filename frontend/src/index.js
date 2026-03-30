import React from "react";
import ReactDOM from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import { Toaster } from "react-hot-toast";
import App from "./App";
import { AppProvider } from "./context/AppContext";
import "./App.css";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <HelmetProvider>
      <AppProvider>
        <App />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#12122e",
              color: "#f0f0ff",
              border: "1px solid rgba(255,255,255,0.1)",
              fontFamily: "'DM Sans', sans-serif",
              fontSize: "14px",
            },
            success: { iconTheme: { primary: "#00e5ff", secondary: "#050511" } },
            error: { iconTheme: { primary: "#f43f5e", secondary: "#050511" } },
          }}
        />
      </AppProvider>
    </HelmetProvider>
  </React.StrictMode>
);
