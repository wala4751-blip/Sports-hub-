require("dotenv").config();
const express = require("express");
const path = require("path");
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const db = require("better-sqlite3")(process.env.DB_FILE || "sports-hub.db");
db.exec(`
  CREATE TABLE IF NOT EXISTS matches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    home TEXT NOT NULL, away TEXT NOT NULL,
    home_score INTEGER DEFAULT 0, away_score INTEGER DEFAULT 0,
    competition TEXT DEFAULT '', kickoff TEXT DEFAULT '',
    status TEXT DEFAULT 'Scheduled'
  );
  CREATE TABLE IF NOT EXISTS news (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL, body TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`);
const allMatches = db.prepare("SELECT * FROM matches ORDER BY kickoff DESC");
const allNews = db.prepare("SELECT * FROM news ORDER BY created_at DESC");
app.get("/api/matches", (req,res)=>res.json(allMatches.all()));
app.get("/api/news", (req,res)=>res.json(allNews.all()));

// Public deployments must set ADMIN_WRITE_TOKEN. No-password writes are allowed only locally.
function adminOnly(req,res,next) {
  const local = ["127.0.0.1","::1","::ffff:127.0.0.1"].includes(req.ip);
  const token = process.env.ADMIN_WRITE_TOKEN;
  if (local && !token) return next();
  if (token && req.get("x-admin-token") === token) return next();
  return res.status(403).json({error:"Admin access required. Configure ADMIN_WRITE_TOKEN."});
}
app.post("/api/matches", adminOnly, (req,res)=>{
  const {home,away,home_score=0,away_score=0,competition="",kickoff="",status="Scheduled"} = req.body || {};
  if (!home || !away) return res.status(400).json({error:"Home and away teams are required."});
  const info = db.prepare(`INSERT INTO matches(home,away,home_score,away_score,competition,kickoff,status)
    VALUES(?,?,?,?,?,?,?)`).run(home,away,home_score,away_score,competition,kickoff,status);
  res.json({id:info.lastInsertRowid});
});
app.patch("/api/matches/:id", adminOnly, (req,res)=>{
  const fields = ["home","away","home_score","away_score","competition","kickoff","status"];
  const keys = fields.filter(k => req.body && req.body[k] !== undefined);
  if (!keys.length) return res.status(400).json({error:"No editable fields supplied."});
  const sql = `UPDATE matches SET ${keys.map(k=>`${k}=?`).join(",")} WHERE id=?`;
  const info = db.prepare(sql).run(...keys.map(k=>req.body[k]), req.params.id);
  res.json({updated:info.changes});
});
app.delete("/api/matches/:id", adminOnly, (req,res)=>{
  const info=db.prepare("DELETE FROM matches WHERE id=?").run(req.params.id);
  res.json({deleted:info.changes});
});
app.post("/api/news", adminOnly, (req,res)=>{
  const {title,body}=req.body||{};
  if(!title||!body) return res.status(400).json({error:"Title and body are required."});
  const info=db.prepare("INSERT INTO news(title,body) VALUES(?,?)").run(title,body);
  res.json({id:info.lastInsertRowid});
});

// Football API proxy: keep the provider key on the server, never in browser code.
app.get("/api/football/:resource", async (req,res)=>{
  const key=process.env.API_FOOTBALL_KEY;
  if(!key) return res.status(503).json({error:"Football API key is not configured on the server."});
  const allowed=["fixtures","leagues","standings"];
  if(!allowed.includes(req.params.resource)) return res.status(404).json({error:"Unknown resource."});
  const params=new URLSearchParams(req.query);
  try {
    const upstream=await fetch(`https://v3.football.api-sports.io/${req.params.resource}?${params}`, {
      headers:{"x-apisports-key":key}
    });
    const data=await upstream.json();
    res.status(upstream.status).json(data);
  } catch(e) { res.status(502).json({error:"Could not reach football data provider."}); }
});

app.get("*",(req,res)=>res.sendFile(path.join(__dirname,"public","index.html")));
app.listen(PORT,()=>console.log(`SPORTS HUB running on port ${PORT}`));
