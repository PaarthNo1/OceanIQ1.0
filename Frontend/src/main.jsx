import React from "react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { BrowserRouter, Routes, Route } from "react-router";
import { Provider } from "react-redux";
import { store } from "./Redux/stores";

function Main() {
  return (
    <StrictMode>
          <Provider store={store}>

      <App />
          </Provider>

    </StrictMode>

  );
}

createRoot(document.getElementById("root")).render(<Main />);
