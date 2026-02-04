const { encrypt, decrypt } = require("./utils/crypto");
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const EmployeeModel = require("./models/Employee");
const MessageModel = require("./models/Message");

const app = express();
app.use(express.json());
app.use(cors());

mongoose.connect("mongodb://localhost:27017/employee", {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

// ================= AUTH =================
app.post("/login", (req, res) => {
  const { email, password } = req.body;
  EmployeeModel.findOne({ email }).then(user => {
    if (user) {
      if (user.password === password) res.json("Success");
      else res.json("Password incorrect");
    } else {
      res.json("No record exists");
    }
  });
});

app.post("/register", (req, res) => {
  EmployeeModel.create(req.body)
    .then(user => res.json(user))
    .catch(err => res.json(err));
});

// ================= GET USERS =================
app.get("/users", async (req, res) => {
  try {
    const users = await EmployeeModel.find({}, "email");
    res.json(users);
  } catch (err) {
    res.status(500).json(err);
  }
});

// ================= GET MESSAGES =================
/*app.get("/messages", async (req, res) => {
  const { user, otherUser, isGroup } = req.query;

  try {
    let messages;
    if (isGroup === "true") {
      messages = await MessageModel.find({ isGroup: true }).sort({ createdAt: 1 });
    } else {
      messages = await MessageModel
        .find({
          isGroup: false,
          $or: [
            { sender: user, receiver: otherUser },
            { sender: otherUser, receiver: user }
          ]
        })
        .sort({ createdAt: 1 });
    }
    res.json(messages);
  } catch (err) {
    res.status(500).json(err);
  }
});*/
app.get("/messages", async (req, res) => {
  const { user, otherUser, isGroup } = req.query;

  try {
    let messages;

    if (isGroup === "true") {
      messages = await MessageModel
        .find({ isGroup: true })
        .sort({ createdAt: 1 });
    } else {
      messages = await MessageModel
        .find({
          isGroup: false,
          $or: [
            { sender: user, receiver: otherUser },
            { sender: otherUser, receiver: user }
          ]
        })
        .sort({ createdAt: 1 });
    }

    const decryptedMessages = messages.map(m => ({
      ...m._doc,
      message: decrypt(m.message)
    }));

    res.json(decryptedMessages);
  } catch (err) {
    res.status(500).json(err);
  }
});



// ================= MARK AS READ =================
app.post("/read", async (req, res) => {
  const { user, otherUser } = req.body;

  try {
    await MessageModel.updateMany(
      { sender: otherUser, receiver: user, read: false },
      { read: true }
    );

    // Notify the sender in real-time
    const senderSocket = onlineUsers.get(otherUser);
    if (senderSocket) {
      io.to(senderSocket).emit("messageRead", { reader: user });
    }

    res.json("updated");
  } catch (err) {
    res.status(500).json(err);
  }
});


// ================= SOCKET =================
const onlineUsers = new Map();

io.on("connection", socket => {
  console.log("User connected:", socket.id);

  // Online status
  socket.on("userOnline", email => {
    if (email) {
      onlineUsers.set(email, socket.id);
      io.emit("onlineUsers", Array.from(onlineUsers.keys()));
    }
  });

  socket.on("sendMessage", async (data) => {
  try {
    if (!data.message) return;

    const encryptedMessage = encrypt(data.message);

    const msg = await MessageModel.create({
      sender: data.sender,
      receiver: data.receiver,
      message: encryptedMessage,
      isGroup: data.isGroup,
      read: false
    });

    io.emit("receiveMessage", {
      ...msg._doc,
      message: decrypt(msg.message)
    });

  } catch (err) {
    console.error("sendMessage error:", err);
  }
});



  // Send message
  /*socket.on("sendMessage", async data => {
    const msg = await MessageModel.create(data);

    if (data.isGroup) {
      io.emit("receiveMessage", msg); // group chat
    } else {
      // private chat → send to sender & receiver
      const receiverSocket = onlineUsers.get(data.receiver);
      if (receiverSocket) io.to(receiverSocket).emit("receiveMessage", msg);
      socket.emit("receiveMessage", msg);
    }
  });
  */
  // Disconnect
  socket.on("disconnect", () => {
    for (let [key, value] of onlineUsers.entries()) {
      if (value === socket.id) {
        onlineUsers.delete(key);
        break;
      }
    }
    io.emit("onlineUsers", Array.from(onlineUsers.keys()));
    console.log("User disconnected:", socket.id);
  });
});

server.listen(3001, () => console.log("Server running on 3001"));






/*const express = require("express")
const mongoose = require('mongoose')
const cors = require("cors")
const EmployeeModel = require('./models/Employee')

const app= express()
app.use(express.json())
app.use(cors())

mongoose.connect("mongodb://localhost:27017/employee")
app.post("/login",(req,res)=>{
    const {email,password}=req.body;
    EmployeeModel.findOne({email: email})
    .then(user =>{
        if(user){
            if(user.password===password)
                res.json("Success")
            else{
                res.json("the password is incorrect")
            }
        }
        else{
            res.json("No record exited")
        }
    })
})
app.post('/register',(req,res)=>{
    EmployeeModel.create(req.body)
    .then(employees => res.json(employees))
    .catch(err => res.json(err))
})
app.listen(3001,()=>{
    console.log("server is running")
})*/