import express from "express";
import { Routes } from "./utils/route.Interface";
import { connect } from "mongoose";
import { ErrorHandler } from "./middleware/error.middleware";
import cors from "cors";

class App {
  public app: express.Application;
  public port: string | number;

  constructor(routes: Routes[]) {
    this.app = express();
    this.port = 8080;
    this.initializeMiddlewares();
    this.initializeRoutes(routes);
    this.initializeErrorHandling();
    this.connectDatabase();
  }

  public startServer() {
    this.app.listen(this.port, () => {
      console.log(`Server listening on http://localhost:${this.port}`);
    });
  }

  private initializeRoutes(routes: Routes[]) {
    routes.forEach((route) => {
      this.app.use("/", route.router);
    });
  }

  private initializeMiddlewares() {
    this.app.use(cors({
      origin: '*',
      credentials: true
    }));

    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    if (true) {
      this.app.use((req, res, next) => {
        console.log(`${req.method} ${req.path} - ${new Date().toISOString()}`);
        next();
      });
    }
  }

  private initializeErrorHandling() {
    this.app.use(ErrorHandler.notFound);

    this.app.use(ErrorHandler.handle);
  }

  private async connectDatabase() {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      throw new Error("MONGODB_URI is missing in environment variables");
    }
    try {
      await connect(uri);
      console.log(" Database connected successfully");
    } catch (err) {
      console.error(" Database connection failed:", err);
      process.exit(1);
    }
  }
}

export default App;
