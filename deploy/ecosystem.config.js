module.exports = {
  apps: [
    {
      name: "plaster-and-bloom",
      script: "node_modules/.bin/next",
      args: "start",
      cwd: "/var/www/plasterandbloom",
      instances: 1,
      exec_mode: "fork",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
      },
      out_file: "/var/log/pm2/plaster-bloom-out.log",
      error_file: "/var/log/pm2/plaster-bloom-error.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      watch: false,
      restart_delay: 3000,
      max_memory_restart: "500M",
      // Graceful reload timeout
      kill_timeout: 5000,
      wait_ready: true,
      listen_timeout: 10000,
    },
  ],
};
