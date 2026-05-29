import { useState, useRef } from "react";
import axios from "axios";
import html2pdf from "html2pdf.js";
import GitHubCalendar from "react-github-calendar";
import { Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

function App() {
  const [username, setUsername] = useState("");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const profileRef = useRef();

  const searchUser = async () => {
    if (!username.trim()) return;
    try {
      setLoading(true);
      setError("");
      const res = await axios.get(
        `http://localhost:5000/api/user/${username}`
      );
      setData(res.data);
    } catch {
      setError("User not found");
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = () => {
    html2pdf()
      .from(profileRef.current)
      .save(`${data.user.login}_GitHub_Profile.pdf`);
  };

  const getStatus = (score) => {
    if (score > 100000) return "🏆 Elite Developer";
    if (score > 50000) return "💎 Pro Developer";
    if (score > 10000) return "🚀 Rising Developer";
    return "🌱 Beginner Developer";
  };

  const getLanguageData = () => {
    if (!data) return null;
    const langCount = {};
    data.repos.forEach(repo => {
      if (repo.language) {
        langCount[repo.language] =
          (langCount[repo.language] || 0) + 1;
      }
    });

    return {
      labels: Object.keys(langCount),
      datasets: [
        {
          data: Object.values(langCount),
          backgroundColor: [
            "#58a6ff",
            "#f78166",
            "#2ea043",
            "#d29922",
            "#a371f7",
            "#ff7b72"
          ]
        }
      ]
    };
  };

  return (
    <div className={darkMode ? "dark" : "light"}>
      <div className="overlay">
        <div className="container">

          <div className="header">
            <h1>GitHub Analytics</h1>
            <button onClick={() => setDarkMode(!darkMode)}>
              {darkMode ? "Light ☀️" : "Dark 🌙"}
            </button>
          </div>

          <div className="search">
            <input
              type="text"
              placeholder="Enter GitHub username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <button onClick={searchUser} disabled={loading}>
              {loading ? "Searching..." : "Search"}
            </button>
          </div>

          {error && <p className="error">{error}</p>}

          {data && (
            <div ref={profileRef} className="profile">

              <img src={data.user.avatar_url} alt="avatar" />

              <h2>{data.user.name || data.user.login}</h2>

              <p>{data.user.bio}</p>

              <p className="location">
                📍 {data.user.location || "Location not available"}
              </p>

              <p className="joined">
                📅 Joined on{" "}
                {new Date(data.user.created_at).toDateString()}
              </p>

              <h3 className="status">
                {getStatus(data.score)}
              </h3>

              <div className="stats">
                <div>👥 {data.user.followers} Followers</div>
                <div>📁 {data.user.public_repos} Repos</div>
                <div>⭐ Score: {data.score}</div>
              </div>

              <button className="download" onClick={downloadPDF}>
                Download PDF
              </button>

              <h3>Contribution Graph</h3>
              <GitHubCalendar username={data.user.login} />

              {data.user.location && (
                <>
                  <h3>Native Place</h3>
                  <iframe
                    title="map"
                    src={`https://www.google.com/maps?q=${data.user.location}&output=embed`}
                  ></iframe>
                </>
              )}

              <h3>Language Usage</h3>
              {getLanguageData() && <Pie data={getLanguageData()} />}

              <h3>Top Repositories</h3>
              <div className="repos">
                {data.repos.slice(0, 8).map(repo => (
                  <div key={repo.id} className="repo">
                    <h4>{repo.name}</h4>
                    <p>{repo.description}</p>
                    <span>⭐ {repo.stargazers_count}</span>
                    <a href={repo.html_url} target="_blank">
                      View Repo
                    </a>
                  </div>
                ))}
              </div>

            </div>
          )}

        </div>
      </div>

      <style>{`
        body {
          margin: 0;
          font-family: Arial, sans-serif;
        }

        .dark {
          background: url("https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png") center no-repeat fixed;
          background-size: 300px;
          background-color: #0d1117;
          min-height: 100vh;
        }

        .light {
          background: url("https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png") center no-repeat fixed;
          background-size: 300px;
          background-color: #f6f8fa;
          min-height: 100vh;
        }

        .overlay {
          background: rgba(0,0,0,0.7);
          min-height: 100vh;
          padding: 30px;
        }

        .light .overlay {
          background: rgba(255,255,255,0.85);
        }

        .container {
          max-width: 1000px;
          margin: auto;
        }

        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .search {
          margin: 20px 0;
          display: flex;
          gap: 10px;
        }

        input {
          padding: 10px;
          flex: 1;
          border-radius: 8px;
          border: 1px solid #58a6ff;
        }

        button {
          padding: 10px 20px;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          background: #238636;
          color: white;
        }

        .profile {
          background: rgba(22,27,34,0.85);
          padding: 20px;
          border-radius: 12px;
        }

        .light .profile {
          background: white;
        }

        img {
          width: 150px;
          border-radius: 50%;
        }

        .stats {
          display: flex;
          gap: 20px;
          margin: 15px 0;
        }

        .repos {
          display: grid;
          grid-template-columns: repeat(auto-fill,minmax(200px,1fr));
          gap: 15px;
        }

        .repo {
          background: rgba(88,166,255,0.1);
          padding: 15px;
          border-radius: 10px;
        }

        .light .repo {
          background: #eaeef2;
        }

        .repo a {
          display: block;
          margin-top: 5px;
          color: #58a6ff;
        }

        iframe {
          width: 100%;
          height: 200px;
          border-radius: 10px;
          border: none;
        }

        .contribution {
          width: 100%;
          border-radius: 10px;
        }

        .status {
          color: #f78166;
        }

        .download {
          margin: 15px 0;
          background: #f78166;
        }

        .error {
          color: red;
        }
      `}</style>
    </div>
  );
}

export default App;