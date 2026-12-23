const path = require("node:path");
const web = path.resolve(__dirname, "../web");

// The lessons are the web app's own pages, so they're styled by the web app's own settings.
module.exports = {
  plugins: {
    tailwindcss: {
      config: {
        ...require("tailwindcss/loadConfig")(path.join(web, "tailwind.config.ts")),
        content: [path.join(web, "src/**/*.{ts,tsx}").split(path.sep).join("/")],
      },
    },
    autoprefixer: {},
  },
};
