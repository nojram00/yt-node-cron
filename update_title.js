import fs from "fs";
import fetch from "node-fetch";
import { google } from "googleapis";

const API_KEY = "AIzaSyCHc9GW6GfR6qlt-gfUZxOklAJ1ZqQuC78";
const VIDEO_ID = "SOjKf6bDVHo";
const TOKEN_PATH = "token.json";

// OAuth client
const oAuth2Client = new google.auth.OAuth2(
  process.env.CLIENT_ID,
  process.env.CLIENT_SECRET
);
oAuth2Client.setCredentials(JSON.parse(process.env.TOKEN_JSON));

const youtube = google.youtube({
  version: "v3",
  auth: oAuth2Client,
});

// 1️⃣ Get likes using API key
async function getStats() {
  const res = await fetch(
    `https://www.googleapis.com/youtube/v3/videos?part=statistics&id=${VIDEO_ID}&key=${API_KEY}`
  );
  const data = await res.json();
  return {
    likes: parseInt(data.items[0].statistics.likeCount),
    views: parseInt(data.items[0].statistics.viewCount)
  }
}

// 2️⃣ Update title using OAuth
async function updateTitle() {
  const { likes, views } = await getStats();

  const videoRes = await youtube.videos.list({
    part: ["snippet"],
    id: [VIDEO_ID],
  });

  const snippet = videoRes.data.items[0].snippet;

  let newTitle = snippet.title;

  if (likes >= 1000 && likes < 5000) {
    newTitle = "🎉 1K Likes! Thank You!";
  } else if (likes >= 5000) {
    newTitle = "🔥 5K Likes! Appreciate the Love!";
  }
  else {
    newTitle = `This video has ${likes} likes and ${views} views`;
  }

  if (snippet.title !== newTitle) {
    await youtube.videos.update({
      part: ["snippet"],
      requestBody: {
        id: VIDEO_ID,
        snippet: {
          ...snippet,
          title: newTitle,
        },
      },
    });

    console.log("Title updated:", newTitle);
  } else {
    console.log("No title change needed");
  }
}

updateTitle();
