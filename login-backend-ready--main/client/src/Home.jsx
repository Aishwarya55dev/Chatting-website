import { useNavigate } from "react-router-dom";

function Home() {
  const navigate = useNavigate();
  const user = localStorage.getItem("user");

  return (
    <div className="container mt-3">
      <h2>Welcome, {user}</h2>
      <button className="btn btn-success mt-3" onClick={() => navigate("/chat")}>
        Go to Chat
      </button>
    </div>
  );
}

export default Home;


