#!/usr/bin/env node

const args = process.argv.slice(2);
const username = args[0];
const filterType = args[1]; 

if (!username) {
  console.error("❌ Please provide a GitHub username");
  console.log("Usage: github-activity <username>");
  process.exit(1);
}

const API_URL = `https://api.github.com/users/${username}/events`;

async function fetchActivity() {
  try {
    const response = await fetch(API_URL, {
  headers: {
    "User-Agent": "github-activity-cli",
    "Accept": "application/vnd.github+json"
  },
 });


    if (!response.ok) {
      if (response.status === 404) throw new Error("GitHub user not found");
      if (response.status === 403) throw new Error("Rate limit exceeded");
      throw new Error("GitHub API error");
    }

    const events = await response.json();
    displayActivity(events);

  } catch (error) {
    if (error.message === "fetch failed") {
      console.error("❌ Network error. Check your internet connection.");
    } else {
      console.error("❌ Error:", error.message);
    }
  }
}

fetchActivity();

function displayActivity(events) {
   let filteredEvents = events;

  if (filterType) {
    filteredEvents = events.filter(event => event.type === filterType);
  }

  if (filteredEvents.length === 0) {
    console.log("No matching activity found.");
    return;
  }

  filteredEvents.slice(0, 10).forEach((event) => {
    const type = event?.type || "UnknownEvent";
    const repo = event?.repo?.name || "Unknown repository";

    switch (type) {
      case "PushEvent": {
        const commits = event?.payload?.commits;
        const commitCount = Array.isArray(commits) ? commits.length : 0;
        console.log(`- Pushed ${commitCount} commits to ${repo}`);
        break;
      }

      case "IssuesEvent": {
        const action = event?.payload?.action || "did something with";
        console.log(`- ${action} an issue in ${repo}`);
        break;
      }

      case "WatchEvent":
        console.log(`- Starred ${repo}`);
        break;

      case "ForkEvent":
        console.log(`- Forked ${repo}`);
        break;

      case "CreateEvent": {
        const refType = event?.payload?.ref_type || "something";
        console.log(`- Created ${refType} in ${repo}`);
        break;
      }

      default:
        console.log(`- ${type} in ${repo}`);
    }
  });
}

