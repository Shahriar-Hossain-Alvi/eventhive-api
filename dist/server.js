import express, {} from 'express';
import config from './config/env';
const app = express();
app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Hello World!',
    });
});
app.listen(config.port, () => {
    console.log("Server is running on Port: ", config.port);
});
//# sourceMappingURL=server.js.map