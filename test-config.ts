const processEnv = process.env.TEST_ENV;
const env = processEnv || "TEST";

const config = {
  username: "admin",
  password: "password123",
};

if (env === "DEV") {
  config.username = "adminDEV";
  config.password = "password123";
}
if (env === "PROD") {
  config.username = "adminPROD";
  config.password = "password123";
}

export { config };