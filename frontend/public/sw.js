self.addEventListener("push", (event) => {
  let data = {
    title: "MediTrack 💊",
    body: "You have a new notification."
  };

  if (event.data) {
    const message = event.data.text();

    try {
      data = { ...data, ...JSON.parse(message) };
    } catch {
      data.body = message;
    }
  }

  const options = {
    body: data.body,
    icon: "/logo192.png",
    badge: "/logo192.png",
    vibrate: [200, 100, 200],
    data: {
      url: "/"
    }
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  event.waitUntil(
    clients.openWindow("/")
  );
});