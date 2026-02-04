import axios from "axios";
import { useEffect, useState, useRef } from "react";
import { socket } from "./socket";
import "./Chat.css";

export default function Chat() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);

  const user = localStorage.getItem("user");
  const messagesEndRef = useRef(null);

  // 🔹 Fetch all users
  useEffect(() => {
    fetch("http://localhost:3001/users")
      .then(res => res.json())
      .then(data => {
        const emails = data.map(u => u.email).filter(e => e !== user);
        setUsers(emails);
      });
  }, [user]);

  // 🔹 Receive messages
  useEffect(() => {
    const handleMessage = (msg) => setMessages(prev => [...prev, msg]);
    socket.on("receiveMessage", handleMessage);
    return () => socket.off("receiveMessage", handleMessage);
  }, []);

  // 🔹 Online users
  useEffect(() => {
    if (!user) return;
    socket.emit("userOnline", user);
    socket.on("onlineUsers", (users) => setOnlineUsers(users));
    return () => socket.off("onlineUsers");
  }, [user]);

  // 🔹 Load messages (group / private)
  useEffect(() => {
    if (!user) return;

    if (selectedUser === null) {
      axios.get("http://localhost:3001/messages", { params: { isGroup: true } })
        .then(res => setMessages(res.data));
    } else {
      axios.get("http://localhost:3001/messages", {
        params: { user, otherUser: selectedUser, isGroup: false }
      }).then(res => setMessages(res.data));
    }
  }, [selectedUser, user]);

  // 🔹 Mark messages as read when opening chat
  useEffect(() => {
    if (selectedUser) {
      axios.post("http://localhost:3001/read", { user, otherUser: selectedUser });
    }
  }, [selectedUser, user]);

  // 🔹 Mark newly received messages as read in real-time
useEffect(() => {
  if (!selectedUser) return; // Only for private chats

  // Check if there are any unread messages from the selectedUser
  const unreadMessages = messages.filter(
    m => m.sender === selectedUser && !m.read
  );

  if (unreadMessages.length > 0) {
    // Call backend to mark them as read
    axios.post("http://localhost:3001/read", {
      user,           // current logged-in user
      otherUser: selectedUser // the sender of those messages
    });
  }
}, [messages, selectedUser, user]);

  // 🔹 Real-time read receipts
  useEffect(() => {
  const handleRead = ({ reader }) => {
    setMessages(prev =>
      prev.map(m =>
        m.sender === user && m.receiver === reader
          ? { ...m, read: true }
          : m
      )
    );
  };
  socket.on("messageRead", handleRead);
  return () => socket.off("messageRead", handleRead);
}, [user]);

  // 🔹 Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // 🔹 Send message
  /*const sendMessage = () => {
    if (!message) return;
    socket.emit("sendMessage", {
      sender: user,
      receiver: selectedUser || "All",
      message,
      isGroup: selectedUser ? false : true
    });
    setMessage("");
  };
*/
  const sendMessage = () => {
  if (!message) return;

  socket.emit("sendMessage", {
    sender: user,
    receiver: selectedUser || "All",
    message: message,        // 🔑 IMPORTANT: must be "message"
    isGroup: selectedUser ? false : true
  });

  setMessage("");
};

  return (
    <div className="chat-container">
      <h3>Real-Time Chat</h3>

      {/* User selector */}
      <div className="chat-selector">
        <button className={!selectedUser ? "active-chat" : ""} onClick={() => setSelectedUser(null)}>
          Group Chat
        </button>

        {users.map(u => (
          <button
            key={u}
            className={selectedUser === u ? "active-chat" : ""}
            onClick={() => setSelectedUser(u)}
          >
            {u} {onlineUsers.includes(u) && " 🟢"}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="messages-box">
        {messages
          .filter(m => {
            if (!selectedUser && m.isGroup) return true;
            if (selectedUser && !m.isGroup) {
              return (m.sender === user && m.receiver === selectedUser) ||
                     (m.sender === selectedUser && m.receiver === user);
            }
            return false;
          })
          .map((m, i) => (
            <p key={i} className={m.sender === user ? "user" : "other"}>
              <b>{m.sender === user ? "You" : m.sender}:</b> {m.message}
              {m.sender === user && (
                <span style={{ fontSize: "10px", marginLeft: "5px" }}>
                  {m.read ? " ✓✓" : " ✓"}
                </span>
              )}
            </p>
          ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="chat-input">
        <input
          type="text"
          placeholder={selectedUser ? `Message to ${selectedUser}` : "Message to Group"}
          value={message}
          onChange={e => setMessage(e.target.value)}
          onKeyDown={e => e.key === "Enter" && sendMessage()}
        />
        <button onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
}

