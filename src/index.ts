import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";

const app = express();

const PORT = 3000;

interface MessageRequestBody {
  message?: unknown;
}

interface MessageResponse {
  success: boolean;
  message: string;
}

interface ErrorResponse {
  success: false;
  message: string;
}

app.use(express.json());

/**
 * GET /
 *
 * Возвращает простой текстовый ответ.
 */
app.get("/", (_request: Request, response: Response): void => {
  response.status(200).send("Express TypeScript application is running.");
});

/**
 * POST /message
 *
 * Принимает JSON:
 *
 * {
 *   "message": "Hello"
 * }
 *
 * И возвращает полученные данные.
 */
app.post(
  "/message",
  (
    request: Request<
      Record<string, never>,
      MessageResponse | ErrorResponse,
      MessageRequestBody
    >,
    response: Response<MessageResponse | ErrorResponse>,
  ): void => {
    const { message } = request.body;

    if (typeof message !== "string") {
      response.status(400).json({
        success: false,
        message: "The message field must be a string.",
      });

      return;
    }

    const normalizedMessage = message.trim();

    if (normalizedMessage.length === 0) {
      response.status(400).json({
        success: false,
        message: "The message field cannot be empty.",
      });

      return;
    }

    response.status(200).json({
      success: true,
      message: normalizedMessage,
    });
  },
);

/**
 * Middleware для несуществующих маршрутов.
 */
app.use((_request: Request, response: Response<ErrorResponse>): void => {
  response.status(404).json({
    success: false,
    message: "Route not found.",
  });
});

/**
 * Централизованный обработчик ошибок Express.
 *
 * Для error middleware обязательны четыре параметра.
 */
app.use(
  (
    error: unknown,
    _request: Request,
    response: Response<ErrorResponse>,
    _next: NextFunction,
  ): void => {
    console.error("Unhandled application error:", error);

    response.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  },
);

app.listen(PORT, (): void => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
