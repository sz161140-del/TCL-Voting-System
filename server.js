const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const fs = require("fs");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "TCL2027";
const DATA_FILE = path.join(__dirname, "data.json");

const defaultState = {
  votingOpen: false,
  teams: Array.from({length: 8}, (_, i) => ({
    id: i + 1, name: `Đội văn nghệ ${String(i+1).padStart(2,"0")}`,
    performance: `Tiết mục ${i+1}`, department: "", votes: 0
  }))
};
let state = defaultState;
try {
  if (fs.existsSync(DATA_FILE)) {
    const saved = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
    if (Array.isArray(saved.teams) && saved.teams.length === 8) state = saved;
  }
} catch (e) { console.error("Không đọc được data.json:", e.message); }

function save() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), "utf8");
}
function publicState() {
  return {
    votingOpen: state.votingOpen,
    teams: state.teams.map(({id,name,performance,department,votes}) =>
      ({id,name,performance,department,votes})),
    totalVotes: state.teams.reduce((sum, t) => sum + t.votes, 0)
  };
}
function publish() { io.emit("state", publicState()); }

app.use(express.json({limit:"100kb"}));
app.use(express.static(path.join(__dirname, "public")));
app.get("/api/state", (req,res) => res.json(publicState()));

app.post("/api/vote", (req,res) => {
  if (!state.votingOpen) return res.status(403).json({error:"Bình chọn hiện đang đóng."});
  const id = Number(req.body.teamId);
  const team = state.teams.find(t => t.id === id);
  if (!team) return res.status(400).json({error:"Đội bình chọn không hợp lệ."});
  team.votes += 1;
  save(); publish();
  res.json({ok:true, message:`Đã ghi nhận bình chọn cho ${team.name}.`});
});

function adminOnly(req,res,next) {
  const token = req.get("x-admin-password") || req.body.password;
  if (token !== ADMIN_PASSWORD) return res.status(401).json({error:"Mật khẩu quản trị không đúng."});
  next();
}
app.post("/api/admin/teams", adminOnly, (req,res) => {
  const incoming = req.body.teams;
  if (!Array.isArray(incoming) || incoming.length !== 8) {
    return res.status(400).json({error:"Cần gửi đủ thông tin của 8 đội."});
  }
  state.teams = state.teams.map((old, index) => ({
    ...old,
    name: String(incoming[index].name || "").trim().slice(0,100) || `Đội ${index+1}`,
    performance: String(incoming[index].performance || "").trim().slice(0,140),
    department: String(incoming[index].department || "").trim().slice(0,100)
  }));
  save(); publish(); res.json({ok:true});
});
app.post("/api/admin/control", adminOnly, (req,res) => {
  const action = req.body.action;
  if (action === "open") state.votingOpen = true;
  else if (action === "close") state.votingOpen = false;
  else if (action === "reset") {
    state.votingOpen = false;
    state.teams.forEach(t => t.votes = 0);
  } else return res.status(400).json({error:"Thao tác không hợp lệ."});
  save(); publish(); res.json({ok:true, state:publicState()});
});

io.on("connection", socket => socket.emit("state", publicState()));
server.listen(PORT, () => console.log(`TCL voting server listening on port ${PORT}`));
