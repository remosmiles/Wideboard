import Pusher from "pusher";

// Hier konfigurieren wir das "Postamt"
const pusher = new Pusher({
  appId: process.env.PUSHER_APP_ID,
  key: process.env.PUSHER_KEY,
  secret: process.env.PUSHER_SECRET,
  cluster: process.env.PUSHER_CLUSTER,
  useTLS: true,
});

export default async function handler(req, res) {
  const { x, y, lastX, lastY, color } = JSON.parse(req.body);

  // Diese Zeile schickt die Daten an ALLE anderen Nutzer
  await pusher.trigger("drawing-channel", "draw-event", {
    x,
    y,
    lastX,
    lastY,
    color,
  });

  res.status(200).json({ message: "Gesendet!" });
}
