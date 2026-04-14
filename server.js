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
  service: "gmail",
  auth: {
    user: process.env.EMAIL,
    pass: process.env.APP_PASSWORD
  }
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
  try {
    const { name, email, message } = req.body

    console.log("📨 Incoming message:", { name, email })

    if (!name || !email || !message) {
      return res.status(400).json({ error: "Missing fields" })
    }

    const mailOptions = {
      from: `"Portfolio Contact" <${process.env.EMAIL}>`, // safer for Gmail
      to: process.env.EMAIL,
      subject: `🔥 New Message from ${name}`,
      text: `
You received a new message from your portfolio:

Name: ${name}
Email: ${email}

Message:
${message}
      `
    }

    await transporter.sendMail(mailOptions)

    console.log("✅ Email sent successfully")

    res.json({ success: true })
  } catch (err) {
    console.error("❌ Email failed:", err)
    res.status(500).json({ error: "Email failed" })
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