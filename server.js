import express from "express"
import nodemailer from "nodemailer"
import cors from "cors"
import dotenv from "dotenv"

dotenv.config()

const app = express()

/* ================= CORS ================= */
app.use(cors({
  origin: [
    "https://ajimenez.studio",
    "https://www.ajimenez.studio",
    "http://localhost:5173"
  ],
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type"],
  credentials: true
}))

/* ================= MIDDLEWARE ================= */
app.use(express.json())

/* ================= ROOT ================= */
app.get("/", (req, res) => {
  res.send("🚀 Server is running")
})

/* ================= EMAIL SETUP ================= */
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL,
    pass: process.env.APP_PASSWORD
  },
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 10000
})

/* ================= CONTACT ROUTE ================= */
app.post("/api/contact", async (req, res) => {
  console.log("🔥 CONTACT HIT")

  try {
    const { name, email, message } = req.body

    console.log("📩 Incoming:", { name, email, message })

    if (!name || !email || !message) {
      return res.status(400).json({ error: "Missing fields" })
    }

    const info = await transporter.sendMail({
      from: `"${name}" <${process.env.EMAIL}>`,
      replyTo: email,
      to: process.env.EMAIL,
      subject: `New Message from ${name}`,
      text: message
    })

    console.log("✅ EMAIL SENT:", info.messageId)

    res.json({ success: true })
  } catch (err) {
    console.error("❌ EMAIL ERROR:", err)

    res.status(500).json({
      error: "Email failed",
      details: err.message
    })
  }
})

/* ================= SERVER ================= */
const PORT = process.env.PORT || 5050

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`)
})