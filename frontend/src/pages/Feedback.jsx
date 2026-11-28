import { useState } from "react";

function Feedback({ onBack }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [feedback, setFeedback] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const API_URL =
        import.meta.env.VITE_API_URL || "http://localhost:5000/api";

      const response = await fetch(`${API_URL}/feedback`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          message: feedback,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert(data.message || "Feedback submitted successfully!");
        setName("");
        setEmail("");
        setFeedback("");
      } else {
        alert(data.message || "Failed to submit feedback.");
      }
    } catch (error) {
      console.error("Feedback error:", error);
      alert("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="app-container">
      <h2>Feedback</h2>

      <form onSubmit={handleSubmit}>
        <label>Name</label>
        <input
          type="text"
          placeholder="Enter your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <label>Email</label>
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label>Feedback</label>
        <textarea
          placeholder="Write your feedback here..."
          rows="5"
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          required
        />

        <button type="submit">Submit Feedback</button>

        <button type="button" onClick={onBack}>
          ← Back to Dashboard
        </button>
      </form>
    </div>
  );
}

export default Feedback;