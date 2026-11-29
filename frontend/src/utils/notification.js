import axios from "axios";

const publicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY;

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const enableNotifications = async () => {
  if (!("serviceWorker" in navigator)) {
    throw new Error("Service Worker not supported");
  }

  if (!("PushManager" in window)) {
    throw new Error("Push notifications not supported");
  }

  if (!publicKey) {
    throw new Error("VAPID public key is missing");
  }

  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Please login before enabling notifications");
  }

  const permission = await Notification.requestPermission();

  if (permission !== "granted") {
    throw new Error("Notification permission denied");
  }

  // Register Service Worker
  await navigator.serviceWorker.register("/sw.js");

  // Wait until Service Worker becomes active
  const registration = await navigator.serviceWorker.ready;

  if (!registration.active) {
    throw new Error("Service Worker is not active");
  }

  // Subscribe to push notifications
  let subscription = await registration.pushManager.getSubscription();

  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey),
    });
  }

  await axios.post(
    `${API_URL}/notifications/subscribe`,
    subscription,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  return true;
};

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);

  const base64 = (base64String + padding)
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const rawData = window.atob(base64);

  return Uint8Array.from(
    [...rawData].map((char) => char.charCodeAt(0))
  );
}