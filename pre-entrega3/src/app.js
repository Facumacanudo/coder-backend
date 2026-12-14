import app from "./server.js";
import env from "../config/env.config.js";

const port = env.port;

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
