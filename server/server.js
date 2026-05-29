require("dotenv").config();

const express = require("express");
const axios = require("axios");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();

app.use(cors());
app.use(express.json());

/* ------------------------------
   MongoDB Connection
--------------------------------*/
let isDbConnected = false;
mongoose.connect(process.env.MONGO_URI)
.then(() => {
  console.log("MongoDB Connected");
  isDbConnected = true;
})
.catch(err => {
  console.log("MongoDB Error:", err);
  isDbConnected = false;
});


/* ------------------------------
   Root Route
--------------------------------*/
app.get("/", (req, res) => {
  res.send("GitHub Analytics Backend Running 🚀");
});


/* ------------------------------
   GitHub User Analytics Route
--------------------------------*/
app.get("/api/user/:username", async (req, res) => {

  if (!isDbConnected) {
    console.log("Database not connected, using GitHub API only.");
  }

  try {

    const username = req.params.username;

    const headers = {
      "User-Agent": "github-analytics-app",
      ...(process.env.GITHUB_TOKEN && {
        Authorization: `token ${process.env.GITHUB_TOKEN}`
      })
    };

    /* Get user info */
    const userResponse = await axios.get(
      `https://api.github.com/users/${username}`,
      { headers }
    );

    /* Get repositories */
    const reposResponse = await axios.get(
      `https://api.github.com/users/${username}/repos`,
      { headers }
    );

    const user = userResponse.data;
    const repos = reposResponse.data;

    /* Calculate total stars */
    const totalStars = repos.reduce(
      (sum, repo) => sum + repo.stargazers_count,
      0
    );

    /* Developer score formula */
    const score =
      user.followers * 2 +
      totalStars * 3 +
      user.public_repos;

    res.json({
      user,
      repos,
      score
    });

  } catch (error) {

    console.log("GitHub API Error:", error.response?.data || error.message);

    res.status(500).json({
      message: "User not found or GitHub API error"
    });

  }

});


/* ------------------------------
   Start Server
--------------------------------*/
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});