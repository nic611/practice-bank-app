import React from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";

import App from "./App";
import store from "./store";

import "./styles/variables.css";
import "./styles/main.css";
import "./styles/components.css";

// React 18: createRoot() 启用并发渲染 (Concurrent Rendering)
// 替代 React 16 的 ReactDOM.render() 同步渲染
const root = createRoot(document.getElementById("root"));
root.render(
  <Provider store={store}>
    <App />
  </Provider>,
);
