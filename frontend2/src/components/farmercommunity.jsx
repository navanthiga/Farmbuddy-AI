import React, { useState } from "react";
import "../css/farmercommunity.css";

function FarmerCommunity() {
  // Hardcoded posts from Tamil Nadu
  const [posts, setPosts] = useState([
    
  ]);
  
  const [newPost, setNewPost] = useState({ name: "", location: "", content: "" });

  const handleInput = e => {
    setNewPost({ ...newPost, [e.target.name]: e.target.value });
  };

  const handleAddPost = () => {
    if (newPost.name && newPost.location && newPost.content) {
      setPosts([
        { ...newPost, time: "Just now" },
        ...posts
      ]);
      setNewPost({ name: "", location: "", content: "" });
    }
  };

  // Chat state
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState([
  ]);
  
  const handleSend = () => {
    if (chatInput.trim() !== "") {
      setChatMessages([
        ...chatMessages,
        { sender: "You", message: chatInput }
      ]);
      setChatInput("");
    }
  };

  return (
    <div className="container">
      <div className="header">
        <h1 className="title">🌾 Tamil Nadu Farmer Machinery Exchange</h1>
        <p className="subtitle">Connect with fellow farmers to exchange machinery and equipment</p>
      </div>

      {/* Option to Add New Post */}
      <div className="add-post-card">
        <h2 className="card-title">📝 Post Machinery Exchange</h2>
        <div className="form-grid">
          <input
            type="text"
            name="name"
            value={newPost.name}
            onChange={handleInput}
            placeholder="Your name"
            className="input"
          />
          <input
            type="text"
            name="location"
            value={newPost.location}
            onChange={handleInput}
            placeholder="Location (e.g., Erode, Tamil Nadu)"
            className="input"
          />
          <textarea
            name="content"
            value={newPost.content}
            onChange={handleInput}
            placeholder="Describe what you're offering or seeking..."
            className="textarea"
          />
          <button onClick={handleAddPost} className="add-button">
            ✓ Add Post
          </button>
        </div>
      </div>

      {/* Display Posts */}
      <div className="posts-section">
        <h2 className="section-title">📢 Recent Exchange Posts</h2>
        <div className="posts-grid">
          {posts.map((post, idx) => (
            <div key={idx} className="post-card">
              <div className="post-header">
                <div className="avatar-circle">
                  {post.name.charAt(0).toUpperCase()}
                </div>
                <div className="post-meta">
                  <strong className="post-name">{post.name}</strong>
                  <div className="post-location">
                    📍 {post.location}
                  </div>
                </div>
              </div>
              <p className="post-content">{post.content}</p>
              <div className="post-footer">
                <small className="post-time">🕒 {post.time}</small>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Community Chat Section */}
      <div className="chat-section">
        <h2 className="card-title">💬 Community Chat</h2>
        <div className="chat-box">
          {chatMessages.map((msg, idx) => (
            <div 
              key={idx} 
              className={`chat-message ${msg.sender === "You" ? "chat-message-self" : ""}`}
            >
              <div className="chat-sender">{msg.sender}</div>
              <div className="chat-bubble">
                {msg.message}
              </div>
            </div>
          ))}
        </div>
        <div className="chat-input-container">
          <input
            type="text"
            value={chatInput}
            onChange={e => setChatInput(e.target.value)}
            onKeyPress={e => e.key === 'Enter' && handleSend()}
            placeholder="Type your message..."
            className="chat-input"
          />
          <button onClick={handleSend} className="send-button">
            📤 Send
          </button>
        </div>
      </div>
    </div>
  );
}

export default FarmerCommunity;