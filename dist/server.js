import config from "./config/env";
import connectDB, { pool } from "./config/db";
import app from "./app";
// Only Initialize DB and Start Server from here
const main = async () => {
    connectDB();
    app.listen(config.port, () => {
        console.log("Server is running on Port: ", config.port);
    });
};
main();
//# sourceMappingURL=server.js.map