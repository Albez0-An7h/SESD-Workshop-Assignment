import App from "./app";
import TodoRoutes from "./routes/todo.routes";
import { UserRoutes } from "./routes/user.routes";
import { AuthorRoutes } from "./routes/author.routes";
import { CategoryRoutes } from "./routes/category.routes";
import { BookRoutes } from "./routes/book.routes";
import { LoanRoutes } from "./routes/loan.routes";
import { ApiDocRoutes } from "./routes/api.routes";
import "dotenv/config";


const routes = [
    new TodoRoutes(),
    new ApiDocRoutes(),
    new UserRoutes(),
    new AuthorRoutes(),
    new CategoryRoutes(),
    new BookRoutes(),
    new LoanRoutes()
];

const app = new App(routes);
app.startServer();
