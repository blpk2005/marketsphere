
import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [apiStatus, setApiStatus] = useState("Checking API...");

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/health`)
      .then((res) => {
        if (!res.ok) throw new Error("API unavailable");
        return res.json();
      })
      .then((data) => setApiStatus(data.message))
      .catch(() => setApiStatus("Backend connection failed"));
  }, []);

  return (
    <main style={{ padding: "40px", fontFamily: "Arial" }}>
      <h1>MarketSphere</h1>
      <p>Multi-vendor commerce platform</p>

      <hr />

      <h2>Application Status</h2>
      <p>{apiStatus}</p>

      <p>Buyer Portal | Seller Portal | Admin Portal</p>
    </main>
  );
}

export default App;
