const express = require("express");
const http = require("http");
const mqtt = require("mqtt");
const { Server } = require("socket.io");
const mysql = require("mysql2");

// --- Inisialisasi Express ---
const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Folder public untuk tampilan web
app.use(express.static("public"));

// --- Koneksi ke MySQL ---
const db = mysql.createConnection({
  host: "localhost",
  user: "root",       // ganti sesuai user MySQL kamu
  password: "",       // ganti sesuai password MySQL kamu
  database: "utsiot"
});

db.connect((err) => {
  if (err) throw err;
  console.log("✅ Terhubung ke database MySQL!");
});

// --- Koneksi ke MQTT Broker ---
const MQTT_BROKER = "mqtt://broker.mqttdashboard.com";
const MQTT_TOPIC = "wokwi-weather";

const client = mqtt.connect(MQTT_BROKER);

client.on("connect", () => {
  console.log("✅ Terhubung ke MQTT broker...");
  client.subscribe(MQTT_TOPIC, (err) => {
    if (!err) console.log("📡 Subscribe ke topic:", MQTT_TOPIC);
  });
});

// --- Saat menerima pesan dari MQTT ---
client.on("message", (topic, message) => {
  try {
    const data = JSON.parse(message.toString());
    console.log("📩 Data diterima:", data);

    // Kirim ke semua client web lewat socket.io
    io.emit("sensorData", data);

    // Simpan ke database
    const sql = "INSERT INTO sensor_data (temperature, humidity, light, relay) VALUES (?, ?, ?, ?)";
    db.query(sql, [data.temperature, data.humidity, data.light, data.relay], (err) => {
      if (err) console.error("❌ Gagal simpan ke DB:", err);
      else console.log("✅ Data disimpan ke database!");
    });

  } catch (err) {
    console.error("⚠️ Gagal parse JSON:", err);
  }
});

// --- WebSocket: kirim data ke client ---
io.on("connection", (socket) => {
  console.log("🌐 Client web terhubung");
});

// --- Jalankan server ---
const PORT = process.env.PORT || 4000;
server.listen(PORT, () => console.log(`🚀 Server berjalan di http://localhost:${PORT}`));
