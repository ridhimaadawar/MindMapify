/* src/service-worker.js */

// This script runs in the background — even when your app is closed.
self.addEventListener("install", (e) => {
  console.log("🧠 MindMapify service worker installed.");
  self.skipWaiting();
});

self.addEventListener("activate", () => {
  console.log("Service worker active and ready!");
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  // Optional: open MindMapify when user clicks notification
  event.waitUntil(clients.openWindow("/app/dashboard"));
});

// Background reminder handling
self.addEventListener("sync", (event) => {
  if (event.tag === "check-reminders") {
    event.waitUntil(checkReminders());
  }
});

async function checkReminders() {
  const stored = await self.registration.storage?.get("calendarEvents");
  if (!stored) return;

  const events = JSON.parse(stored);
  const now = Date.now();

  Object.keys(events).forEach((date) => {
    events[date].forEach((ev) => {
      if (ev.reminder && !ev.triggered && new Date(ev.reminder).getTime() <= now) {
        self.registration.showNotification("🧠 MindMapify Reminder", {
          body: `${ev.title} — ${new Date(date).toDateString()}`,
          icon: "/icon.png",
          tag: ev.id,
        });
        ev.triggered = true;
      }
    });
  });

  await self.registration.storage?.set("calendarEvents", JSON.stringify(events));
}

self.addEventListener("message", (event) => {
  if (event.data?.type === "SAVE_EVENTS") {
    self.registration.storage?.set("calendarEvents", event.data.data);
  }
});
self.addEventListener("install", () => {
  console.log("🧠 MindMapify Service Worker installed");
  self.skipWaiting();
});

self.addEventListener("activate", () => {
  console.log("Service Worker active!");
});

self.addEventListener("message", async (event) => {
  if (event.data?.type === "SAVE_EVENTS") {
    const events = event.data.data;
    await self.registration.sync.register("check-reminders");
    self.eventsData = events; // store in memory
  }
});

self.addEventListener("sync", (event) => {
  if (event.tag === "check-reminders") {
    checkReminders();
  }
});

function checkReminders() {
  if (!self.eventsData) return;
  const events = JSON.parse(self.eventsData);
  const now = Date.now();

  Object.keys(events).forEach((date) => {
    events[date].forEach((ev) => {
      if (ev.reminder && !ev.triggered && new Date(ev.reminder).getTime() <= now) {
        self.registration.showNotification("🧠 MindMapify Reminder", {
          body: `${ev.title} (${new Date(date).toDateString()})`,
          icon: "/icon.png",
        });
        ev.triggered = true;
      }
    });
  });
}
