import  express  from "express";
import router from "./routes/api"

const app = express();

const port = 3000;

app.use('/api', router);


app.listen(port, () => {
    console.log(`SERVER IS RUNNING ON http://localhost:${port}`)
}) 