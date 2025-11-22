# AI Development Rules for This Application

These rules define the technical guidelines and conventions for developing this Next.js application, especially when interacting with the AI editor. The AI will adhere to these principles for all new features and modifications to ensure a consistent, maintainable, and scalable codebase.

## 1. Tech Stack

*   **Core Framework**: Next.js (React) for building server-rendered and client-side interactive user interfaces.
*   **Language**: TypeScript for all new components, hooks, and logic, ensuring strong type safety and improved developer experience.
*   **Routing**: Next.js file-system based routing, utilizing the `app` directory for defining pages and routes.
*   **Styling**: Tailwind CSS for a utility-first approach to styling, enabling rapid development of responsive and consistent designs.
*   **UI Components**: shadcn/ui for a collection of accessible and customizable UI components, providing a solid foundation for the application's visual elements.
*   **Icons**: Lucide React for a comprehensive and easily customizable set of SVG icons.
*   **Fonts**: Geist and Geist Mono, utilized via `next/font/google` for optimized typography.
*   **Linting**: ESLint for enforcing code quality, consistency, and identifying potential issues early in development.

## 2. Project Structure

*   Application pages and their layouts will be organized within the `app/` directory, following Next.js conventions.
*   Reusable UI components will be located in a `components/` directory, ideally at the root level or within `app/components/` as appropriate.
*   Utility functions, hooks, and other non-UI logic can be placed in a `lib/` or `utils/` directory.

## 3. Development Guidelines

*   **Component Granularity**: Components should be small, focused, and responsible for a single piece of UI or functionality. Aim for components that are 100 lines of code or less.
*   **Dedicated Files**: Every new component or hook must be created in its own dedicated file. Avoid adding new components to existing files.
*   **Responsive Design**: All UI elements and layouts must be designed to be fully responsive across various screen sizes, leveraging Tailwind CSS utilities.
*   **Complete Implementations**: All code changes will be complete, syntactically correct, and fully functional, without placeholders or partial features.
*   **Simplicity and Elegance**: Prioritize straightforward and elegant solutions. Avoid over-engineering or introducing unnecessary complexity.
*   **Error Handling**: Errors should generally be allowed to bubble up for centralized handling and debugging, unless specific `try/catch` blocks are explicitly requested.
*   **Toasts for User Feedback**: Utilize toast notifications to provide clear and timely feedback to the user for important events (e.g., success messages, errors).