const express = require("express");
const fetch = require("node-fetch");
const app = express();
const PORT = 4000;

// Weather API (Backend)
app.get("/api/weather/:city", async (req, res) => {
  try {
    const city = req.params.city;
    // Free geocoding + weather
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`
    );
    const geo = await geoRes.json();

    if (!geo.results || geo.results.length === 0) {
      return res.status(404).json({ error: "City not found" });
    }

    const { latitude, longitude, name, country } = geo.results[0];

    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
    );
    const weather = await weatherRes.json();

    const data = {
      city: name,
      country,
      temperature: weather.current_weather.temperature,
      windspeed: weather.current_weather.windspeed,
      time: weather.current_weather.time,
    };

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: "Something went wrong" });
  }
});

// Advice API
app.get("/api/advice", async (req, res) => {
  try {
    const adviceRes = await fetch("https://api.adviceslip.com/advice");
    const advice = await adviceRes.json();
    res.json({ advice: advice.slip.advice });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch advice" });
  }
});

app.use(express.static("public"));
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
