import express from "express"
import nodemailer from "nodemailer"
import cors from "cors"
import dotenv from "dotenv"

dotenv.config()

const app = express()

/* ================= MIDDLEWARE ================= */
app.use(cors())
app.use(express.json())

/* ================= DEBUG ENV ================= */
console.log("📧 EMAIL LOADED:", process.env.EMAIL ? "YES ✅" : "NO ❌")
console.log("🔐 APP PASSWORD LOADED:", process.env.APP_PASSWORD ? "YES ✅" : "NO ❌")

/* ================= EMAIL SETUP ================= */
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL,
    pass: process.env.APP_PASSWORD
  },
  connectionTimeout: 10000, // 🔥 prevent hanging
  greetingTimeout: 10000,
  socketTimeout: 10000
})

/* ================= VERIFY CONNECTION ================= */
transporter.verify((err, success) => {
  if (err) {
    console.error("❌ Email server error:", err)
  } else {
    console.log("✅ Email server ready")
  }
})

/* ================= ROUTE ================= */
app.post("/api/contact", async (req, res) => {
  console.log("🔥 CONTACT HIT")

  try {
    const { name, email, message } = req.body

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

/* ================= HEALTH CHECK ================= */
app.get("/", (req, res) => {
  res.send("🚀 Server is running")
})

/* ================= SERVER ================= */
const PORT = 5050

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`)
})