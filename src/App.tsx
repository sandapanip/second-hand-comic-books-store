import "./App.css";
import { useEffect } from "react";
import { testSupabaseConnection } from "./services/connectionTest";

function App() {
  useEffect(() => {
    testSupabaseConnection();
  }, []);

  return (
    <div className="App">
      <h1>Second-Hand Comic Books Store</h1>
    </div>
  );
}

export default App;
