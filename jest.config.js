export default{
    testEnvironment: "node",
    setupFiles:["dotenv/config"],
    testTimeout:30000,

    globalSetup:'<rootDir>/test/globalSetup.js',
    globalTeardown:'<rootDir>/test/globalTeardown.js',
    maxWorkers:1,
    workerIdleMemoryLimit: "512MB",
    cache:false,
};