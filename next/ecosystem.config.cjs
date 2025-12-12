module.exports = {
  apps: [
    {
      name: "rainbow-backend",
      script: "./server.js",
      env: {
        NODE_ENV: "production",
        PORT: 3000
      }
    },
    {
      name: "rainbow-frontend",
      script: "npm",
      args: "start -- -p 3001",
      env: {
        NODE_ENV: "production"
      }
    }
  ]
};
