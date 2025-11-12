const socket = io();

socket.on("sensorData", (data) => {
  document.getElementById("temp").textContent = data.temperature.toFixed(1);
  document.getElementById("hum").textContent = data.humidity.toFixed(1);
  document.getElementById("light").textContent = data.light;
  
  // Relay
  const relayElem = document.getElementById("relay");
  relayElem.textContent = data.relay;
  relayElem.className = data.relay === "ON" ? "value status-on" : "value status-off";

  // LED ikut relay
  const ledElem = document.getElementById("led");
  ledElem.textContent = data.relay;
  ledElem.className = data.relay === "ON" ? "value status-on" : "value status-off";
});
